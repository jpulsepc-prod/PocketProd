export type TrackKind = 'drums' | 'bass' | 'lead' | 'mic';
export type SynthKind = 'bass' | 'lead';
export const INSTRUMENT_IDS = ['serum-wave', 'vital-spectral', 'sylenth-analog-4', 'surge-hybrid', 'pigment-grain'] as const;
export type InstrumentId = (typeof INSTRUMENT_IDS)[number];
export type DrumVoice = 'kick' | 'snare' | 'clap' | 'hat';

export const TRACK_KINDS: TrackKind[] = ['drums', 'bass', 'lead', 'mic'];
export const STEPS_PER_BAR = 16;
export const BEATS_PER_BAR = 4;
export const STEP_BEATS = BEATS_PER_BAR / STEPS_PER_BAR;
export const PROJECT_FORMAT = 'riffbox-project';
export const PROJECT_VERSION = 2;
export const INSERT_SLOTS = 10;
/** Piano roll range: C1 (MIDI 24) to C7 (MIDI 96), inclusive. */
export const PIANO_LOW = 24;
export const PIANO_HIGH = 96;
export const PIANO_ROWS = PIANO_HIGH - PIANO_LOW + 1;
export type InsertOrigin = 'local' | 'url';

export interface InsertAutomation {
  /** Length of one automation cycle, in bars. */
  bars: number;
  /** Sweep depth around the slider value, from 0 to 1. */
  depth: number;
}

export type AutomationCurve = 'linear' | 'ease' | 'step';

export interface AutomationPoint {
  id: string;
  /** Time position in beats from the start of the song. */
  beat: number;
  /** Normalized target value from 0 to 1 (shown as 0-100%). */
  value: number;
  /** Transition shape from this point to the next point. */
  curve: AutomationCurve;
}

export interface AutomationLane {
  id: string;
  /** 'volume', 'pan' or 'insert:<slotIndex>:<paramId>'. */
  target: string;
  bypassed: boolean;
  points: AutomationPoint[];
}

export interface InsertSlot {
  /** 'local:<id>' for a plugin in /plugins/, or an http(s) module URL. */
  source: string;
  origin: InsertOrigin;
  /** Display name shown in the mixer and in the plugin window. */
  name: string;
  bypassed: boolean;
  /** Last known WAM parameter values, keyed by parameter id. */
  params: Record<string, number>;
  /** WAM parameters bound to host automation, keyed by parameter id. */
  automation: Record<string, InsertAutomation>;
}

export const DRUM_VOICES: { id: DrumVoice; label: string; color: string }[] = [
  { id: 'kick', label: 'Kick', color: '#4ADE80' },
  { id: 'snare', label: 'Snare', color: '#FF8800' },
  { id: 'clap', label: 'Clap', color: '#FFC83D' },
  { id: 'hat', label: 'Hat', color: '#7FD3FF' },
];

export const TRACK_STYLES: Record<TrackKind, { name: string; color: string; editor: string }> = {
  drums: { name: 'Drums', color: '#4ADE80', editor: 'Step sequencer' },
  bass: { name: 'Bass', color: '#FF8800', editor: 'Piano roll' },
  lead: { name: 'Lead', color: '#FFC83D', editor: 'Piano roll' },
  mic: { name: 'Mic', color: '#FF5A4A', editor: 'Audio takes' },
};

export interface Note {
  id: string;
  step: number;
  length: number;
  pitch: number;
}

export interface MicAudio {
  sampleRate: number;
  duration: number;
  /** Mono 16-bit PCM, little-endian, base64 encoded. Kept in memory and in JSON backups only. */
  pcm16?: string;
  /** Key of the raw PCM16 ArrayBuffer in the IndexedDB audioBlobs store. */
  audioId?: string;
}

export interface Clip {
  id: string;
  /** Start position in bars. */
  start: number;
  /** Length in bars. Mic clips derive their real length from audio.duration. */
  length: number;
  audio?: MicAudio;
}

export interface DrumSample {
  name: string;
  audio: MicAudio;
}

/** Per-pad pitch (semitones) and trim (start offset fraction 0..0.75) for the 16-pad drum grid. */
export interface DrumPadSetting {
  pitch: number;
  trim: number;
}

export interface Track {
  id: string;
  name: string;
  kind: TrackKind;
  color: string;
  clips: Clip[];
  volume: number;
  pan: number;
  muted: boolean;
  soloed: boolean;
  /** Ten insert slots; null means the slot is empty. */
  inserts: (InsertSlot | null)[];
  drumSteps?: boolean[][];
  /** Custom samples loaded into drum pads. When a pad has a sample, it plays instead of the built-in voice. */
  drumSamples?: Partial<Record<DrumVoice, DrumSample>>;
  /** Custom samples loaded into one of the 16 MPC pads (key is the pad index 0-15 as a string). */
  drumPads?: Record<string, DrumSample>;
  /** Pitch and trim for each of the 16 MPC pads. */
  padSettings?: DrumPadSetting[];
  notes?: Note[];
  /** Arrangement automation lanes shown under this track. */
  automationLanes?: AutomationLane[];
  /** Built-in WAM instrument plugin for bass/lead tracks. Omit for the classic built-in synth. */
  instrument?: InstrumentId;
  /** Saved WAM parameter values for the selected instrument. */
  instrumentParams?: Record<string, number>;
}

export interface Project {
  version: number;
  id: string;
  name: string;
  bpm: number;
  bars: number;
  tracks: Track[];
}

export interface SavedProject {
  id: string;
  name: string;
  savedAt: string;
  data: Project;
  /** Album or playlist this project belongs to, or null when unfiled. */
  albumId?: string | null;
  /** Key of the custom cover image stored in IndexedDB, or null for the generated cover. */
  coverId?: string | null;
  /** Last edit time, used for the Home page date label. */
  updatedAt?: string;
}

export interface Album {
  id: string;
  name: string;
  coverId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectFile {
  format: string;
  version: number;
  savedAt: string;
  project: Project;
}

export type StepEvent =
  | { trackId: string; type: 'drum'; voice: DrumVoice }
  | { trackId: string; type: 'note'; synth: SynthKind; pitch: number; lengthSteps: number };

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
