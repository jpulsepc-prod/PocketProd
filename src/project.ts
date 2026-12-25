import {
  BEATS_PER_BAR,
  DRUM_VOICES,
  INSTRUMENT_IDS,
  INSERT_SLOTS,
  PROJECT_FORMAT,
  PROJECT_VERSION,
  STEPS_PER_BAR,
  TRACK_KINDS,
  TRACK_STYLES,
  uid,
  type AutomationCurve,
  type AutomationLane,
  type AutomationPoint,
  type Clip,
  type DrumPadSetting,
  type DrumVoice,
  type InsertAutomation,
  type InsertOrigin,
  type InsertSlot,
  type InstrumentId,
  type MicAudio,
  type Note,
  type Project,
  type ProjectFile,
  type SavedProject,
  type Track,
  type TrackKind,
} from './types';
import { normalizeAutomationTarget } from './audio/automation';

export const DRAFT_KEY = 'riffbox:draft:v1';
export const LIBRARY_KEY = 'riffbox:library:v1';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function barSeconds(bpm: number): number {
  return (60 / bpm) * BEATS_PER_BAR;
}

export function micClipBars(audio: MicAudio, bpm: number): number {
  return audio.duration / barSeconds(bpm);
}

/** Display and scheduling width of a clip, in bars. */
export function clipLengthBars(clip: Clip, bpm: number): number {
  return clip.audio ? micClipBars(clip.audio, bpm) : clip.length;
}

export function isTrackAudible(project: Project, trackId: string): boolean {
  const track = project.tracks.find((item) => item.id === trackId);
  if (!track || track.muted) return false;
  const anySolo = project.tracks.some((item) => item.soloed);
  return !anySolo || track.soloed;
}

export function gainForVolume(volume: number): number {
  const v = clamp(volume, 0, 1);
  return Math.pow(v, 1.9) * 1.1;
}

export function volumeDb(volume: number): string {
  if (volume <= 0.001) return '-∞ dB';
  const db = 20 * Math.log10(gainForVolume(volume));
  return `${db >= 0 ? '+' : ''}${db.toFixed(1)} dB`;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function pitchName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  return `${NOTE_NAMES[((pitch % 12) + 12) % 12]}${octave}`;
}

export function isBlackKey(pitch: number): boolean {
  return [1, 3, 6, 8, 10].includes(((pitch % 12) + 12) % 12);
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0.0s';
  return `${seconds.toFixed(1)}s`;
}

export function emptyDrumSteps(): boolean[][] {
  return DRUM_VOICES.map(() => new Array<boolean>(STEPS_PER_BAR).fill(false));
}

export const MIN_BARS = 1;
export const MAX_BARS = 512;
export const MAX_TRACKS = 64;
export const PAD_COUNT = 16;
export const PAD_COLORS = ['#FF8800', '#4ADE80', '#FFC83D', '#7FD3FF', '#FF5A4A', '#FFB259', '#E6EAED', '#F59E0B'];

/** 16 blank pad pitch/trim settings. */
export function emptyPadSettings(): DrumPadSetting[] {
  return Array.from({ length: PAD_COUNT }, () => ({ pitch: 0, trim: 0 }));
}

const TRACK_ID = /^[A-Za-z0-9_-]{1,64}$/;
const TRACK_COLOR = /^#[0-9a-fA-F]{6}$/;

/** A track with default mixer settings and no clips, notes or drum hits. */
function defaultTrack(kind: TrackKind, id: string = kind): Track {
  const style = TRACK_STYLES[kind];
  const base: Track = {
    id,
    name: style.name,
    kind,
    color: style.color,
    clips: [],
    volume: 0.8,
    pan: 0,
    muted: false,
    soloed: false,
    inserts: Array.from({ length: INSERT_SLOTS }, () => null),
  };
  if (kind === 'drums') {
    base.drumSteps = emptyDrumSteps();
    base.padSettings = emptyPadSettings();
    base.volume = 0.84;
  } else if (kind === 'bass') {
    base.notes = [];
    base.volume = 0.84;
    base.pan = -0.08;
  } else if (kind === 'lead') {
    base.notes = [];
    base.volume = 0.74;
    base.pan = 0.18;
  } else {
    base.volume = 0.82;
  }
  return base;
}

/** A new blank track with a unique id, for the unlimited track arrangement. */
export function createTrack(kind: TrackKind, id?: string): Track {
  return defaultTrack(kind, id && TRACK_ID.test(id) ? id : uid(kind));
}

/** A completely blank project: an empty arrangement with no clips, notes or drum hits. */
export function createDefaultProject(): Project {
  return {
    version: PROJECT_VERSION,
    id: uid('prj'),
    name: 'Untitled Song',
    bpm: 112,
    bars: 8,
    tracks: TRACK_KINDS.map((kind) => defaultTrack(kind)),
  };
}

export function cloneProject(project: Project): Project {
  return JSON.parse(JSON.stringify(project)) as Project;
}

export function trackByKind(project: Project, kind: TrackKind): Track {
  const track = project.tracks.find((item) => item.kind === kind);
  if (!track) throw new Error(`Missing ${kind} track`);
  return track;
}

/* ------------------------------------------------------------------ */
/* JSON serialization and validation                                   */
/* ------------------------------------------------------------------ */

export function serializeProject(project: Project): string {
  const file: ProjectFile = {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    savedAt: new Date().toISOString(),
    project: cloneProject(project),
  };
  return JSON.stringify(file, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function clampNumber(value: unknown, min: number, max: number, fallback: number, round = false): number {
  const n = finite(value) ? value : fallback;
  const clamped = clamp(n, min, max);
  return round ? Math.round(clamped) : clamped;
}

function cleanName(value: unknown, fallback: string, maxLength: number): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, maxLength);
  return trimmed || fallback;
}

const AUDIO_ID = /^[A-Za-z0-9_-]{1,80}$/;

function normalizeAudio(value: unknown): MicAudio | null {
  if (!isRecord(value)) return null;
  const sampleRate = clampNumber(value.sampleRate, 8000, 96000, 0, true);
  if (sampleRate <= 0) return null;
  const audioId = typeof value.audioId === 'string' && AUDIO_ID.test(value.audioId) ? value.audioId : undefined;
  const pcm16 = value.pcm16;
  if (typeof pcm16 === 'string') {
    if (pcm16.length < 4 || pcm16.length % 4 !== 0) return null;
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(pcm16)) return null;
    try {
      const binary = atob(pcm16);
      const sampleCount = Math.floor(binary.length / 2);
      if (sampleCount < 1) return null;
      const audio: MicAudio = { sampleRate, pcm16, duration: sampleCount / sampleRate };
      if (audioId) audio.audioId = audioId;
      return audio;
    } catch {
      return null;
    }
  }
  // Saved projects store only an audio reference; hydrateProjectAudio fills pcm16 from IndexedDB.
  if (audioId) {
    const duration = clampNumber(value.duration, 0.001, 7200, 0);
    if (duration <= 0) return null;
    return { sampleRate, duration, audioId };
  }
  return null;
}

const LOCAL_PLUGIN_ID = /^[a-z0-9][a-z0-9-]{0,40}$/i;

function normalizeInsertSlot(value: unknown): InsertSlot | null {
  if (!isRecord(value)) return null;
  const rawSource = typeof value.source === 'string' ? value.source.trim() : '';
  if (!rawSource || rawSource.length > 2048) return null;
  let source: string;
  let origin: InsertOrigin;
  if (rawSource.startsWith('local:')) {
    const id = rawSource.slice('local:'.length);
    if (!LOCAL_PLUGIN_ID.test(id)) return null;
    source = `local:${id}`;
    origin = 'local';
  } else {
    let url: URL;
    try {
      url = new URL(rawSource);
    } catch {
      return null;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    source = url.href;
    origin = 'url';
  }
  const name = cleanName(value.name, origin === 'local' ? source.slice('local:'.length) : 'Plugin', 48);
  const params: Record<string, number> = {};
  if (isRecord(value.params)) {
    for (const [key, raw] of Object.entries(value.params)) {
      if (Object.keys(params).length >= 64) break;
      if (!key || key.length > 120 || !finite(raw)) continue;
      params[key] = clamp(raw, -1e9, 1e9);
    }
  }
  const automation: Record<string, InsertAutomation> = {};
  if (isRecord(value.automation)) {
    for (const [key, raw] of Object.entries(value.automation)) {
      if (Object.keys(automation).length >= 64) break;
      if (!key || key.length > 120 || !isRecord(raw)) continue;
      automation[key] = {
        bars: clampNumber(raw.bars, 0.25, 16, 1),
        depth: clampNumber(raw.depth, 0, 1, 0.6),
      };
    }
  }
  return { source, origin, name, bypassed: value.bypassed === true, params, automation };
}

function normalizeTrack(kind: TrackKind, raw: Record<string, unknown>, bpm: number, bars: number, id: string): Track {
  const style = TRACK_STYLES[kind];
  const fallback = defaultTrack(kind, id);
  const track: Track = {
    id,
    name: cleanName(raw.name, style.name, 28),
    kind,
    color: typeof raw.color === 'string' && TRACK_COLOR.test(raw.color) ? raw.color : style.color,
    clips: [],
    volume: clampNumber(raw.volume, 0, 1, fallback.volume),
    pan: clampNumber(raw.pan, -1, 1, fallback.pan),
    muted: raw.muted === true,
    soloed: raw.soloed === true,
    inserts: Array.from({ length: INSERT_SLOTS }, () => null),
  };
  const rawInserts = Array.isArray(raw.inserts) ? raw.inserts : [];
  track.inserts = Array.from({ length: INSERT_SLOTS }, (_, index) => normalizeInsertSlot(rawInserts[index]));

  if (Array.isArray(raw.automationLanes)) {
    const lanes: AutomationLane[] = [];
    const totalBeats = Math.max(1, bars) * BEATS_PER_BAR;
    for (const item of raw.automationLanes) {
      if (!isRecord(item) || lanes.length >= 16) continue;
      const target = normalizeAutomationTarget(item.target);
      if (!target) continue;
      const points: AutomationPoint[] = [];
      const rawPoints = Array.isArray(item.points) ? item.points : [];
      for (const rawPoint of rawPoints) {
        if (!isRecord(rawPoint) || points.length >= 256) continue;
        const curve: AutomationCurve = rawPoint.curve === 'ease' || rawPoint.curve === 'step' ? rawPoint.curve : 'linear';
        points.push({
          id: cleanName(rawPoint.id, uid('apt'), 64),
          beat: clampNumber(rawPoint.beat, 0, totalBeats, 0),
          value: clampNumber(rawPoint.value, 0, 1, 0.5),
          curve,
        });
      }
      points.sort((a, b) => a.beat - b.beat);
      lanes.push({ id: cleanName(item.id, uid('lane'), 64), target, bypassed: item.bypassed === true, points });
    }
    if (lanes.length > 0) track.automationLanes = lanes;
  }

  const rawClips = Array.isArray(raw.clips) ? raw.clips : [];
  const clips: Clip[] = [];
  for (const item of rawClips) {
    if (!isRecord(item)) continue;
    const id = cleanName(item.id, uid('clip'), 64);
    if (kind === 'mic') {
      const audio = normalizeAudio(item.audio);
      if (!audio) continue;
      const start = clampNumber(item.start, 0, bars, 0);
      clips.push({ id, start, length: micClipBars(audio, bpm), audio });
    } else {
      const start = clampNumber(item.start, 0, bars - 1, 0, true);
      const length = clampNumber(item.length, 1, bars - start, 1, true);
      clips.push({ id, start, length });
    }
  }
  track.clips = clips;

  if (kind === 'drums') {
    const rawSteps = Array.isArray(raw.drumSteps) ? raw.drumSteps : [];
    track.drumSteps = DRUM_VOICES.map((_, row) => {
      const rawRow = Array.isArray(rawSteps[row]) ? (rawSteps[row] as unknown[]) : [];
      return Array.from({ length: STEPS_PER_BAR }, (_, step) => rawRow[step] === true);
    });
    if (isRecord(raw.drumSamples)) {
      const samples: Partial<Record<DrumVoice, { name: string; audio: MicAudio }>> = {};
      for (const voice of DRUM_VOICES) {
        const entry = raw.drumSamples[voice.id];
        if (!isRecord(entry)) continue;
        const audio = normalizeAudio(entry.audio);
        if (!audio) continue;
        samples[voice.id] = { name: cleanName(entry.name, 'Sample', 40), audio };
      }
      if (Object.keys(samples).length > 0) track.drumSamples = samples;
    }
    if (isRecord(raw.drumPads)) {
      const pads: Record<string, { name: string; audio: MicAudio }> = {};
      for (let index = 0; index < PAD_COUNT; index++) {
        const entry = raw.drumPads[String(index)];
        if (!isRecord(entry)) continue;
        const audio = normalizeAudio(entry.audio);
        if (!audio) continue;
        pads[String(index)] = { name: cleanName(entry.name, 'Sample', 40), audio };
      }
      if (Object.keys(pads).length > 0) track.drumPads = pads;
    }
    const rawPads = Array.isArray(raw.padSettings) ? raw.padSettings : [];
    track.padSettings = Array.from({ length: PAD_COUNT }, (_, index) => {
      const entry = isRecord(rawPads[index]) ? (rawPads[index] as Record<string, unknown>) : {};
      return {
        pitch: clampNumber(entry.pitch, -24, 24, 0, true),
        trim: Math.round(clampNumber(entry.trim, 0, 0.75, 0) * 1000) / 1000,
      };
    });
  } else if (kind === 'bass' || kind === 'lead') {
    const rawNotes = Array.isArray(raw.notes) ? raw.notes : [];
    const notes: Note[] = [];
    for (const item of rawNotes) {
      if (!isRecord(item)) continue;
      const step = clampNumber(item.step, 0, STEPS_PER_BAR - 1, 0, true);
      const length = clampNumber(item.length, 1, STEPS_PER_BAR - step, 1, true);
      const pitch = clampNumber(item.pitch, 0, 127, 60, true);
      notes.push({ id: cleanName(item.id, uid('note'), 64), step, length, pitch });
    }
    track.notes = notes;
    if (typeof raw.instrument === 'string' && (INSTRUMENT_IDS as readonly string[]).includes(raw.instrument)) {
      track.instrument = raw.instrument as InstrumentId;
    }
    if (isRecord(raw.instrumentParams)) {
      const params: Record<string, number> = {};
      for (const [key, value] of Object.entries(raw.instrumentParams)) {
        if (Object.keys(params).length >= 96) break;
        if (!key || key.length > 80 || !finite(value)) continue;
        params[key] = clamp(value, -1e9, 1e9);
      }
      if (Object.keys(params).length > 0) track.instrumentParams = params;
    }
  }
  return track;
}

/** Accepts a PocketProd. project file or a raw project object. Returns null for invalid input. */
export function normalizeProject(input: unknown): Project | null {
  let raw: unknown = input;
  if (isRecord(input) && 'format' in input) {
    if (input.format !== PROJECT_FORMAT) return null;
    raw = input.project;
  }
  if (!isRecord(raw) || !Array.isArray(raw.tracks)) return null;

  const rawTracks: { item: Record<string, unknown>; kind: TrackKind; id: string }[] = [];
  const usedIds = new Set<string>();
  for (const item of raw.tracks) {
    if (!isRecord(item)) return null;
    if (typeof item.kind !== 'string' || !(TRACK_KINDS as string[]).includes(item.kind)) return null;
    if (rawTracks.length >= MAX_TRACKS) break;
    const kind = item.kind as TrackKind;
    let id = typeof item.id === 'string' && TRACK_ID.test(item.id) && !usedIds.has(item.id) ? item.id : '';
    if (!id) {
      const base: string = kind;
      let candidate: string = base;
      let suffix = 2;
      while (usedIds.has(candidate)) candidate = `${base}-${suffix++}`;
      id = candidate;
    }
    usedIds.add(id);
    rawTracks.push({ item, kind, id });
  }
  if (rawTracks.length === 0) return null;

  const bpm = clampNumber(raw.bpm, 60, 180, 112, true);
  const bars = clampNumber(raw.bars, MIN_BARS, MAX_BARS, 8, true);
  const tracks = rawTracks.map(({ item, kind, id }) => normalizeTrack(kind, item, bpm, bars, id));
  let end = bars;
  for (const track of tracks) {
    for (const clip of track.clips) {
      const clipEnd = clip.start + (clip.audio ? micClipBars(clip.audio, bpm) : clip.length);
      if (clipEnd > end) end = clipEnd;
    }
  }
  const expandedBars = Math.min(MAX_BARS, Math.max(bars, Math.ceil(end - 1e-6)));

  return {
    version: PROJECT_VERSION,
    id: cleanName(raw.id, uid('prj'), 80),
    name: cleanName(raw.name, 'Untitled', 40),
    bpm,
    bars: expandedBars,
    tracks,
  };
}

export function parseProjectJson(text: string): Project {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  const project = normalizeProject(parsed);
  if (!project) throw new Error('That file is not a PocketProd project.');
  return project;
}

/* ------------------------------------------------------------------ */
/* Offline storage (draft + saved project library)                     */
/* ------------------------------------------------------------------ */

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadDraft(): Project | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(DRAFT_KEY);
    if (!raw) return null;
    return normalizeProject(JSON.parse(raw));
  } catch {
    return null;
  }
}


export function loadLibrary(): SavedProject[] {
  const store = storage();
  if (!store) return [];
  try {
    const raw = store.getItem(LIBRARY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is SavedProject => {
      if (!isRecord(item)) return false;
      if (typeof item.id !== 'string' || typeof item.name !== 'string' || typeof item.savedAt !== 'string') return false;
      return isRecord(item.data);
    });
  } catch {
    return [];
  }
}

export function saveToLibrary(project: Project): { ok: boolean; library: SavedProject[] } {
  const store = storage();
  const existing = loadLibrary();
  if (!store) return { ok: false, library: existing };
  const entry: SavedProject = {
    id: project.id,
    name: project.name,
    savedAt: new Date().toISOString(),
    data: cloneProject(project),
  };
  const library = [entry, ...existing.filter((item) => item.id !== project.id)];
  try {
    store.setItem(LIBRARY_KEY, JSON.stringify(library));
    return { ok: true, library };
  } catch {
    return { ok: false, library: existing };
  }
}

export function deleteFromLibrary(id: string): { ok: boolean; library: SavedProject[] } {
  const store = storage();
  const existing = loadLibrary();
  const library = existing.filter((item) => item.id !== id);
  if (!store) return { ok: false, library: existing };
  try {
    store.setItem(LIBRARY_KEY, JSON.stringify(library));
    return { ok: true, library };
  } catch {
    return { ok: false, library: existing };
  }
}

/** Removes the draft when it belongs to the given project (deleted from the Home page). */
export function clearDraft(projectId?: string): void {
  const store = storage();
  if (!store) return;
  try {
    if (!projectId) {
      store.removeItem(DRAFT_KEY);
      return;
    }
    const raw = store.getItem(DRAFT_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed) && isRecord(parsed.project) && parsed.project.id === projectId) {
      store.removeItem(DRAFT_KEY);
    }
  } catch {
    // A broken draft is harmless here.
  }
}
