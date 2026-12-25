import { DRUM_VOICES, PIANO_HIGH, PIANO_LOW, PIANO_ROWS, type Clip, type SynthKind, type Track } from '../types';
import { clamp, formatClock, isBlackKey, pitchName, volumeDb } from '../project';
import { waveformPeaks } from '../audio/wav';
import { CUSTOM_WAMS } from '../audio/customWamsRegistry';
import { icon } from './icons';

const SYNTH_INSTRUMENT_OPTIONS = CUSTOM_WAMS.filter((entry) => entry.instrument).map((entry) => ({
  id: entry.id,
  label: entry.name.replace(/^PocketProd\s+/, ''),
}));

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatPan(pan: number): string {
  if (pan < -0.04) return `L${Math.round(-pan * 100)}`;
  if (pan > 0.04) return `R${Math.round(pan * 100)}`;
  return 'C';
}

export function formatSavedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Earlier';
  try {
    return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function slugify(value: string): string {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'pocketprod-project'
  );
}

/* ------------------------------------------------------------------ */
/* Arrangement                                                         */
/* ------------------------------------------------------------------ */

export function clipMarkup(project: { bpm: number; bars: number }, track: Track, clip: Clip, selected: boolean): string {
  const widthBars = clip.audio ? clip.audio.duration / ((60 / project.bpm) * 4) : clip.length;
  const left = Math.max(0, Math.min(1, clip.start / project.bars)) * 100;
  const width = Math.max(0.5, Math.min(1 - Math.min(1, clip.start / project.bars), widthBars / project.bars) * 100);
  const isAudio = Boolean(clip.audio);
  let art = '';
  let meta = '';

  if (isAudio && clip.audio) {
    const peaks = waveformPeaks(clip.audio, 28);
    art = `<span class="clip-wave" aria-hidden="true">${peaks.map((peak) => `<i style="height:${Math.max(8, Math.round(peak * 88))}%"></i>`).join('')}</span>`;
    meta = formatClock(clip.audio.duration);
  } else {
    if (track.kind === 'drums') {
      const active = new Array<boolean>(16).fill(false);
      for (const row of track.drumSteps ?? []) row.forEach((on, step) => { if (on) active[step] = true; });
      art = `<span class="clip-ticks" aria-hidden="true">${active.map((on) => `<i class="${on ? 'is-on' : ''}"></i>`).join('')}</span>`;
    } else {
      // Mini MIDI preview: one small block per note, placed and pitched inside the pattern.
      const notes = (track.notes ?? []).filter((note) => note.step < 16);
      const pitches = notes.map((note) => note.pitch);
      const low = pitches.length ? Math.min(...pitches) : 48;
      const high = pitches.length ? Math.max(...pitches) : 72;
      const span = Math.max(6, high - low);
      art = `<span class="clip-notes" aria-hidden="true">${notes
        .map((note) => {
          const left = (note.step / 16) * 100;
          const width = (Math.max(1, Math.min(note.length, 16 - note.step)) / 16) * 100;
          const bottom = 8 + ((note.pitch - low) / span) * 62;
          return `<i style="left:${left.toFixed(2)}%;width:${Math.max(2, width - 1.2).toFixed(2)}%;bottom:${bottom.toFixed(1)}%"></i>`;
        })
        .join('')}</span>`;
    }
    if (clip.length > 1) meta = `×${clip.length}`;
  }

  const label = isAudio ? 'Audio' : track.name;
  const aria = `${label} clip, starts bar ${(clip.start + 1).toFixed(2)}, ${widthBars.toFixed(2)} bars${isAudio ? `, ${formatClock(clip.audio?.duration ?? 0)}` : ''}`;
  return `<div class="clip ${isAudio ? 'clip--audio' : 'clip--pattern'} ${selected ? 'is-selected' : ''}" role="button" tabindex="0" data-track-id="${track.id}" data-clip-id="${clip.id}" aria-label="${escapeHtml(aria)}" title="${escapeHtml(aria)}" style="left:${left.toFixed(3)}%;width:${width.toFixed(3)}%;">
    <span class="clip-head"><span class="clip-ico" aria-hidden="true"></span><span class="clip-label">${escapeHtml(label)}</span>${meta ? `<span class="clip-meta">${meta}</span>` : ''}</span>
    <span class="clip-body">${art}</span>
    ${isAudio ? '' : '<span class="clip-resize" aria-hidden="true"></span>'}
  </div>`;
}

export type ArrangementTool = 'move' | 'resize' | 'split';

/** Compact clip tool pill for the Arrangement view: Move, Resize or Split. */
export function arrangementToolsMarkup(tool: ArrangementTool): string {
  const tools: { id: ArrangementTool; label: string; title: string }[] = [
    { id: 'move', label: 'Move', title: 'Drag clips to move them' },
    { id: 'resize', label: 'Resize', title: 'Drag a synth clip anywhere to change its length' },
    { id: 'split', label: 'Split', title: 'Tap inside a clip to split it at that point' },
  ];
  const buttons = tools
    .map(
      (item) =>
        `<button type="button" class="tool-btn seg__btn ${tool === item.id ? 'is-active' : ''}" data-arr-tool="${item.id}" aria-pressed="${tool === item.id}" title="${item.title}">${item.label}</button>`,
    )
    .join('');
  return `<div class="seg arr-tool-pill" id="arrToolSeg" role="group" aria-label="Clip tool">${buttons}</div>`;
}

/* ------------------------------------------------------------------ */
/* Editor tools and bodies                                             */
/* ------------------------------------------------------------------ */

function clearButton(armed: boolean): string {
  return `<button type="button" class="tool-btn clear-btn ${armed ? 'is-armed' : ''}" data-action="clear" title="Clear this pattern. Tap twice to confirm.">${armed ? 'Sure?' : 'Clear'}</button>`;
}

export function rackDialsMarkup(track: Track): string {
  const tid = escapeHtml(track.id);
  const name = escapeHtml(track.name);
  const volRot = (-135 + track.volume * 270).toFixed(1);
  const panRot = (-135 + ((track.pan + 1) / 2) * 270).toFixed(1);
  return `<div class="fl-rack-dials" role="group" aria-label="${name} channel volume and pan">
    <div class="fl-knob-wrap">
      <span class="fl-knob-label">VOL</span>
      <div class="fl-knob" role="slider" tabindex="0" data-rack-dial="volume" data-track="${tid}" style="--rot:${volRot}deg" aria-label="${name} volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(track.volume * 100)}" aria-valuetext="${volumeDb(track.volume)}" title="Drag up or down to set ${name} volume"><i class="fl-knob-pointer"></i></div>
      <output class="fl-knob-out" data-rack-out="volume">${volumeDb(track.volume)}</output>
    </div>
    <div class="fl-knob-wrap">
      <span class="fl-knob-label">PAN</span>
      <div class="fl-knob" role="slider" tabindex="0" data-rack-dial="pan" data-track="${tid}" style="--rot:${panRot}deg" aria-label="${name} pan" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="${Math.round(track.pan * 100)}" aria-valuetext="${formatPan(track.pan)}" title="Drag up or down to set ${name} pan"><i class="fl-knob-pointer"></i></div>
      <output class="fl-knob-out" data-rack-out="pan">${formatPan(track.pan)}</output>
    </div>
  </div>`;
}

export function drumsToolsMarkup(armed: boolean, track?: Track): string {
  return `<span class="tool-hint">Tap steps to toggle</span>${track ? rackDialsMarkup(track) : ''}${clearButton(armed)}`;
}

function stepGroups(render: (step: number) => string): string {
  return Array.from({ length: 4 }, (_, group) => `<div class="seq-group">${Array.from({ length: 4 }, (_, i) => render(group * 4 + i)).join('')}</div>`).join('');
}

export function drumsBodyMarkup(track: Track): string {
  const head = stepGroups(
    (step) => `<span class="seq-head-step ${step % 4 === 0 ? 'is-beat' : ''}" data-step="${step}">${step + 1}</span>`,
  );
  const rows = DRUM_VOICES.map((voice, voiceIndex) => {
    const cells = stepGroups((step) => {
      const on = Boolean(track.drumSteps?.[voiceIndex]?.[step]);
      return `<button type="button" class="seq-cell ${on ? 'is-on' : ''}" data-voice="${voice.id}" data-step="${step}" aria-label="${voice.label} step ${step + 1} of 16" aria-pressed="${on}"></button>`;
    });
    const anyOn = Boolean(track.drumSteps?.[voiceIndex]?.some(Boolean));
    return `<div class="seq-row ${anyOn ? 'has-on' : ''}" style="--voice-color:${voice.color}">
      <span class="seq-label"><span class="voice-dot"></span>${voice.label}</span>
      <div class="seq-groups">${cells}</div>
    </div>`;
  }).join('');
  return `<div class="seq" role="group" aria-label="Drum pattern, 16 steps">
    <div class="seq-row seq-row--head"><span class="seq-label"></span><div class="seq-groups">${head}</div></div>
    ${rows}
  </div>`;
}

/** Draw/erase tools for the piano roll. The full keyboard C1–C7 scrolls in the grid, so there are no octave buttons. */
export function pianoToolsMarkup(mode: 'draw' | 'erase', armed: boolean, instrument?: string): string {
  const options = SYNTH_INSTRUMENT_OPTIONS.map(
    (item) => `<option value="${item.id}" ${instrument === item.id ? 'selected' : ''}>${escapeHtml(item.label)}</option>`,
  ).join('');
  return `
    <div class="seg" role="group" aria-label="Edit tool">
      <button type="button" class="tool-btn seg__btn ${mode === 'draw' ? 'is-active' : ''}" data-action="mode-draw" aria-pressed="${mode === 'draw'}" aria-label="Draw notes" title="Draw notes">${icon('pencil', 15)}</button>
      <button type="button" class="tool-btn seg__btn ${mode === 'erase' ? 'is-active' : ''}" data-action="mode-erase" aria-pressed="${mode === 'erase'}" aria-label="Erase notes" title="Erase notes">${icon('eraser', 15)}</button>
    </div>
    <div class="synth-pick">
      <select class="select synth-pick-select" data-synth-select aria-label="Synth instrument" title="Choose the synth instrument">
        <option value="" ${!instrument ? 'selected' : ''}>Classic Synth</option>
        ${options}
      </select>
      <button type="button" class="tool-btn synth-edit-btn" data-action="open-instrument" ${instrument ? '' : 'hidden'} title="Open synth interface">Synth UI</button>
    </div>
    ${clearButton(armed)}`;
}

/** Full-range piano roll: 73 rows from C7 down to C1, with keys pinned beside the scrolling note grid. */
export function pianoBodyMarkup(track: Track, kind: SynthKind, selectedNoteId: string | null): string {
  const notes = track.notes ?? [];
  const inRange = notes.filter((note) => note.pitch >= PIANO_LOW && note.pitch <= PIANO_HIGH);
  const usedPitches = new Set(inRange.map((note) => note.pitch));
  const pitchRows = Array.from({ length: PIANO_ROWS }, (_, row) => PIANO_HIGH - row);
  const keys = pitchRows
    .map((pitch, row) => {
      const black = isBlackKey(pitch);
      const hasNote = usedPitches.has(pitch);
      const label = pitch % 12 === 0 ? pitchName(pitch) : '';
      return `<button type="button" class="pr-key ${black ? 'is-black' : ''} ${hasNote ? 'has-note' : ''}" data-pitch="${pitch}" style="--row:${row}" aria-label="Play ${pitchName(pitch)}"><span>${label}</span></button>`;
    })
    .join('');
  const shades = pitchRows
    .map((pitch, row) => `<div class="pr-row-shade ${isBlackKey(pitch) ? 'is-black' : ''}" style="--row:${row}"></div>`)
    .join('');
  const beatLines = [25, 50, 75].map((left) => `<div class="pr-beatline" style="left:${left}%"></div>`).join('');
  const noteHtml = inRange
    .map((note) => {
      const row = PIANO_HIGH - note.pitch;
      const label = note.length >= 2 ? pitchName(note.pitch) : '';
      // No velocity is stored per note, so longer notes shade brighter to give the FL green velocity look.
      const vel = clamp(0.55 + Math.min(4, Math.max(0, note.length - 1)) * 0.11, 0.55, 0.99);
      return `<div class="pr-note ${note.id === selectedNoteId ? 'is-selected' : ''}" role="button" tabindex="0" data-note-id="${escapeHtml(note.id)}" aria-label="${pitchName(note.pitch)}, step ${note.step + 1}, length ${note.length} steps" style="--step:${note.step};--len:${note.length};--row:${row};--vel:${vel.toFixed(2)};">
        <span class="pr-note-label">${label}</span>
        <span class="pr-note-handle" aria-hidden="true"></span>
      </div>`;
    })
    .join('');

  return `<div class="pianoroll" data-track="${kind}" style="--pr-rows:${PIANO_ROWS}">
    <div class="pr-scroll" data-track="${kind}">
      <div class="pr-content">
        <div class="pr-keys" role="group" aria-label="Piano keys from C1 to C7">${keys}</div>
        <div class="pr-grid" data-grid="piano" role="group" aria-label="Note grid from C1 to C7. Scroll up or down for the full range. Tap an empty cell to add a note, drag a note to move it, drag its right edge to resize it.">
          ${shades}${beatLines}${noteHtml}
          <div class="pr-cursor" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 16-Pad MPC sampler & scale-locked chord pads                        */
/* ------------------------------------------------------------------ */

export type ScaleName = 'Minor' | 'Major' | 'Dorian' | 'Phrygian' | 'Pentatonic';
export type ChordMode = 'single' | 'triad' | 'seventh';

export const SCALE_NAMES: ScaleName[] = ['Minor', 'Major', 'Dorian', 'Phrygian', 'Pentatonic'];
export const ROOT_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const SCALE_STEPS: Record<ScaleName, number[]> = {
  Minor: [0, 2, 3, 5, 7, 8, 10],
  Major: [0, 2, 4, 5, 7, 9, 11],
  Dorian: [0, 2, 3, 5, 7, 9, 10],
  Phrygian: [0, 1, 3, 5, 7, 8, 10],
  Pentatonic: [0, 3, 5, 7, 10],
};
export const CHORD_MODES: { id: ChordMode; label: string }[] = [
  { id: 'single', label: 'Single Note' },
  { id: 'triad', label: 'Triad' },
  { id: 'seventh', label: '7th Chord' },
];

export interface PadsViewState {
  root: number;
  scale: ScaleName;
  chordMode: ChordMode;
  selectedPad: number;
  stepRecord: boolean;
}

/** 16 ascending scale notes starting at root in the given base octave. */
export function padPitchList(root: number, scale: ScaleName, baseMidi: number): number[] {
  const steps = SCALE_STEPS[scale];
  const list: number[] = [];
  for (let degree = 0; degree < 16; degree++) {
    const octave = Math.floor(degree / steps.length);
    const pitch = baseMidi + root + octave * 12 + steps[degree % steps.length];
    list.push(Math.max(0, Math.min(127, pitch)));
  }
  return list;
}

/** Chord intervals (in scale degrees) for each chord mode. */
export function chordDegrees(mode: ChordMode): number[] {
  if (mode === 'triad') return [0, 2, 4];
  if (mode === 'seventh') return [0, 2, 4, 6];
  return [0];
}

/** Pitches played by one scale pad, including chord notes above the pad. */
export function padChordPitches(root: number, scale: ScaleName, mode: ChordMode, padIndex: number, baseMidi: number): number[] {
  const steps = SCALE_STEPS[scale];
  return chordDegrees(mode).map((offset) => {
    const degree = padIndex + offset;
    const octave = Math.floor(degree / steps.length);
    return Math.max(0, Math.min(127, baseMidi + root + octave * 12 + steps[degree % steps.length]));
  });
}

export function padsToggleMarkup(active: boolean, available: boolean): string {
  const title = available ? 'Toggle the 16 Pad controller' : 'Pads are available on Drum, Bass and Lead tracks';
  return `<button type="button" class="tool-btn pads-toggle ${active ? 'is-active' : ''}" data-action="toggle-pads" aria-pressed="${active}" ${available ? '' : 'disabled'} title="${title}">Pads</button>`;
}

export function drumPadControlsMarkup(track: Track, selectedPad: number): string {
  const row = Math.floor(selectedPad / 4);
  const voice = DRUM_VOICES[row] ?? DRUM_VOICES[0];
  const setting = track.padSettings?.[selectedPad] ?? { pitch: 0, trim: 0 };
  const padSample = track.drumPads?.[String(selectedPad)];
  const voiceSample = track.drumSamples?.[voice.id];
  const sampleName = padSample?.name ?? voiceSample?.name ?? 'Built-in voice';
  return `<div class="pad-ctl" role="group" aria-label="Selected pad controls">
    <div class="pad-ctl-head"><span class="pad-ctl-title" style="--pad-color:${voice.color}">Pad ${selectedPad + 1} · ${voice.label}</span><span class="pad-ctl-sample">${escapeHtml(sampleName)}</span></div>
    <label class="pad-ctl-field"><span>Pitch <output data-pad-out="pitch">${setting.pitch > 0 ? '+' : ''}${setting.pitch} st</output></span>
      <input type="range" min="-24" max="24" step="1" value="${setting.pitch}" data-pad-ctl="pitch" aria-label="Pad pitch in semitones" />
    </label>
    <label class="pad-ctl-field"><span>Trim <output data-pad-out="trim">${Math.round(setting.trim * 100)}%</output></span>
      <input type="range" min="0" max="0.75" step="0.01" value="${setting.trim}" data-pad-ctl="trim" aria-label="Pad trim start offset" />
    </label>
    <div class="pad-ctl-actions">
      <button type="button" class="chip-btn" data-pad-action="load">Load sample</button>
      <button type="button" class="chip-btn chip-btn--danger" data-pad-action="clear" ${padSample ? '' : 'disabled'}>Clear pad</button>
    </div>
  </div>`;
}

export function drumPadsMarkup(track: Track, state: PadsViewState): string {
  const pads = Array.from({ length: 16 }, (_, index) => {
    const voice = DRUM_VOICES[Math.floor(index / 4)] ?? DRUM_VOICES[0];
    const setting = track.padSettings?.[index] ?? { pitch: 0, trim: 0 };
    const bank = String.fromCharCode(65 + (index % 4));
    const padSample = track.drumPads?.[String(index)];
    const voiceSample = track.drumSamples?.[voice.id];
    const sample = padSample?.name ?? voiceSample?.name ?? '';
    const pitchText = setting.pitch !== 0 ? `${setting.pitch > 0 ? '+' : ''}${setting.pitch}` : '';
    const selected = index === state.selectedPad;
    return `<button type="button" class="mpc-pad ${selected ? 'is-selected' : ''} ${sample ? 'has-sample' : ''}" data-pad-index="${index}" style="--pad-color:${voice.color}" aria-label="Pad ${index + 1}, ${voice.label} ${bank}${pitchText ? `, pitch ${pitchText} semitones` : ''}${sample ? `, sample ${escapeHtml(sample)}` : ''}" aria-pressed="${selected}">
      <span class="mpc-pad-bank">${bank}</span>
      <span class="mpc-pad-name">${voice.label}</span>
      <span class="mpc-pad-sub">${sample ? escapeHtml(sample).slice(0, 12) : pitchText || '&nbsp;'}</span>
    </button>`;
  }).join('');
  return `<div class="pads-view pads-view--drums">
    <div class="pads-bar">
      <span class="pads-hint">Tap a pad to play. Step record writes hits at the playhead.</span>
      <button type="button" class="tool-btn pads-rec ${state.stepRecord ? 'is-active' : ''}" data-pad-action="step-rec" aria-pressed="${state.stepRecord}">Step Rec</button>
    </div>
    <div class="mpc-grid" role="group" aria-label="16 drum pads">${pads}</div>
    ${drumPadControlsMarkup(track, state.selectedPad)}
  </div>`;
}

export function synthPadsMarkup(track: Track, state: PadsViewState): string {
  const baseMidi = track.kind === 'bass' ? 36 : 48;
  const pitches = padPitchList(state.root, state.scale, baseMidi);
  const rootOptions = ROOT_NAMES.map(
    (name, index) => `<option value="${index}" ${state.root === index ? 'selected' : ''}>${name}</option>`,
  ).join('');
  const scaleOptions = SCALE_NAMES.map(
    (name) => `<option value="${name}" ${state.scale === name ? 'selected' : ''}>${name}</option>`,
  ).join('');
  const modeButtons = CHORD_MODES.map(
    (item) =>
      `<button type="button" class="tool-btn seg__btn ${state.chordMode === item.id ? 'is-active' : ''}" data-chord-mode="${item.id}" aria-pressed="${state.chordMode === item.id}">${item.label}</button>`,
  ).join('');
  const pads = pitches.map((pitch, index) => {
    const chord = padChordPitches(state.root, state.scale, state.chordMode, index, baseMidi);
    const isBlack = isBlackKey(pitch);
    const chordLabel = state.chordMode === 'single' ? '' : state.chordMode === 'triad' ? 'TRIAD' : '7TH';
    return `<button type="button" class="mpc-pad mpc-pad--note ${isBlack ? 'is-black' : ''}" data-pad-index="${index}" aria-label="Play ${chord.map(pitchName).join(', ')}">
      <span class="mpc-pad-bank">${index + 1}</span>
      <span class="mpc-pad-name">${pitchName(pitch)}</span>
      <span class="mpc-pad-sub">${chordLabel || '&nbsp;'}</span>
    </button>`;
  }).join('');
  return `<div class="pads-view pads-view--synth">
    <div class="pads-bar pads-bar--synth">
      <label class="pads-select"><span>Root</span><select class="select" data-pads-select="root" aria-label="Root note">${rootOptions}</select></label>
      <label class="pads-select"><span>Scale</span><select class="select" data-pads-select="scale" aria-label="Scale">${scaleOptions}</select></label>
      <div class="seg pads-chord-seg" role="group" aria-label="Chord mode">${modeButtons}</div>
      <button type="button" class="tool-btn pads-rec ${state.stepRecord ? 'is-active' : ''}" data-pad-action="step-rec" aria-pressed="${state.stepRecord}">Step Rec</button>
    </div>
    <div class="mpc-grid mpc-grid--notes" role="group" aria-label="16 scale-locked pads">${pads}</div>
  </div>`;
}

export function editorPadsMarkup(track: Track, state: PadsViewState): string {
  if (track.kind === 'drums') return drumPadsMarkup(track, state);
  if (track.kind === 'bass' || track.kind === 'lead') return synthPadsMarkup(track, state);
  return '<div class="pads-view pads-view--empty">Pads are available on Drum, Bass and Lead tracks.</div>';
}

export function micEditorMarkup(track: Track, clip: Clip | null, recording: boolean): { tools: string; body: string } {
  const count = track.clips.length;
  const tools = recording ? '<span class="rec-timer" id="recTimer">● 0.0s</span>' : '';
  let waveBars = '';
  if (clip?.audio) {
    const peaks = waveformPeaks(clip.audio, 56);
    waveBars = peaks.map((peak) => `<i style="height:${Math.max(8, Math.round(peak * 92))}%"></i>`).join('');
  } else {
    const placeholder = [18, 34, 52, 28, 64, 44, 22, 40, 74, 48, 30, 58, 36, 20, 46, 68, 32, 24, 50, 38, 60, 26, 16];
    waveBars = placeholder.map((peak) => `<i style="height:${peak}%"></i>`).join('');
  }
  const hasTake = Boolean(clip?.audio);
  const title = recording ? 'Recording take…' : hasTake ? 'Mic take' : 'Mic input ready';
  const meta = recording
    ? 'Capturing audio now. Finish take keeps playing; Stop ends the take and the song.'
    : hasTake && clip?.audio
      ? `${formatClock(clip.audio.duration)} · bar ${(clip.start + 1).toFixed(2).replace(/\.?0+$/, '')} · ${count} take${count === 1 ? '' : 's'}`
      : 'Takes start at the playhead and stop at the song end or when you press Stop.';
  const button = recording
    ? `<button type="button" class="mic-rec-btn is-recording" data-action="stop-rec">${icon('stop', 15)}<span>Finish take</span></button>`
    : `<button type="button" class="mic-rec-btn" data-action="start-rec">${icon('mic', 15)}<span>Record take</span></button>`;
  const body = `<div class="mic-view ${hasTake ? 'has-take' : ''} ${recording ? 'is-recording' : ''}">
    <div class="mic-visual" aria-hidden="true">${waveBars}</div>
    <div class="mic-info">
      <span class="mic-title">${title}</span>
      <span class="mic-sub">${meta}</span>
      ${button}
    </div>
  </div>`;
  return { tools, body };
}

