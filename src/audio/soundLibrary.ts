import { encodeMonoWav, encodePcm16Base64 } from './wav';

/* ------------------------------------------------------------------ */
/* Sound library constants and helpers                                 */
/* ------------------------------------------------------------------ */

/** Core folders shared by Stock Sounds and My Library (Custom Sounds). */
export const SOUND_FOLDERS = ['Kicks', '808s', 'Snares', 'Hi-Hats', 'Claps & Percs', 'FX & Risers'] as const;
export type SoundFolder = (typeof SOUND_FOLDERS)[number];

export const STOCK_SAMPLE_RATE = 32000;
export const MAX_DRUM_SAMPLE_SECONDS = 2.5;
export const MAX_TIMELINE_SAMPLE_SECONDS = 12;
export const MAX_VIRTUAL_SAMPLE_SECONDS = 12;

const AUDIO_FILE_PATTERN = /\.(wav|mp3|ogg)$/i;

export function isAudioFileName(name: string): boolean {
  return AUDIO_FILE_PATTERN.test(name);
}

export function matchCoreFolder(name: string): SoundFolder | null {
  const lower = name.trim().toLowerCase();
  return SOUND_FOLDERS.find((folder) => folder.toLowerCase() === lower) ?? null;
}

export function slugifySound(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'sound'
  );
}

export function baseNameNoExt(name: string): string {
  return name.replace(/\.[^.]+$/, '');
}

export function fileExtension(name: string): string {
  const match = /\.([^.]+)$/.exec(name);
  return match ? match[1].toUpperCase() : 'AUDIO';
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0.0s';
  return `${seconds.toFixed(seconds < 1 ? 2 : 1)}s`;
}

/* ------------------------------------------------------------------ */
/* Procedural stock samples (generated locally on first launch)        */
/* ------------------------------------------------------------------ */

export interface StockSampleRecord {
  id: string;
  name: string;
  folder: SoundFolder;
  sampleRate: number;
  duration: number;
  pcm16: string;
  /** Ready-to-use WAV file generated at the same time as the PCM data. */
  wav?: Blob;
}

const SR = STOCK_SAMPLE_RATE;
const TAU = Math.PI * 2;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalizePeak(out: Float32Array, peak: number): Float32Array {
  let max = 0;
  for (let i = 0; i < out.length; i++) {
    const value = Math.abs(out[i]);
    if (value > max) max = value;
  }
  if (max > 0.0001) {
    const gain = peak / max;
    for (let i = 0; i < out.length; i++) out[i] *= gain;
  }
  return out;
}

function fadeEdges(out: Float32Array, fadeIn: number, fadeOut: number): Float32Array {
  const n = out.length;
  const inSamples = Math.min(n, Math.round(fadeIn * SR));
  const outSamples = Math.min(n, Math.round(fadeOut * SR));
  for (let i = 0; i < inSamples; i++) out[i] *= i / inSamples;
  for (let i = 0; i < outSamples; i++) out[n - 1 - i] *= i / outSamples;
  return out;
}

function softClip(value: number, drive: number): number {
  return Math.tanh(value * drive) / Math.tanh(drive);
}

function synthKick(opts: {
  start: number;
  end: number;
  pitch: number;
  decay: number;
  click: number;
  drive: number;
  length?: number;
  seed?: number;
}): Float32Array {
  const dur = opts.length ?? Math.min(1.6, opts.decay * 3.6 + 0.04);
  const out = new Float32Array(Math.ceil(dur * SR));
  const rnd = mulberry32(opts.seed ?? Math.round(opts.start + opts.end * 17));
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const freq = opts.end + (opts.start - opts.end) * Math.exp(-t / opts.pitch);
    phase += (TAU * freq) / SR;
    const attack = Math.min(1, t / 0.0012);
    let sample = Math.sin(phase) * Math.exp(-t / opts.decay) * attack;
    if (opts.click > 0) {
      sample += Math.sin(TAU * 1900 * t) * Math.exp(-t / 0.0022) * 0.22 * opts.click;
      sample += (rnd() * 2 - 1) * Math.exp(-t / 0.0012) * 0.18 * opts.click;
    }
    out[i] = softClip(sample, opts.drive);
  }
  return normalizePeak(fadeEdges(out, 0.0008, 0.02), 0.9);
}

function synth808(freq: number, decay: number, drive: number, seed: number, pitchDrop = 0.35): Float32Array {
  const dur = Math.min(1.6, decay * 4.2 + 0.06);
  const out = new Float32Array(Math.ceil(dur * SR));
  const rnd = mulberry32(seed);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const glide = 1 + pitchDrop * Math.exp(-t / 0.02);
    phase += (TAU * freq * glide) / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / decay);
    let sample = (Math.sin(phase) + 0.28 * Math.sin(phase * 2) + 0.09 * Math.sin(phase * 3)) * env;
    sample += (rnd() * 2 - 1) * Math.exp(-t / 0.003) * 0.16;
    out[i] = softClip(sample, drive);
  }
  return normalizePeak(fadeEdges(out, 0.001, 0.04), 0.9);
}

function synthSnare(
  seed: number,
  opts: { tone: number; toneDecay: number; noiseDecay: number; cutoff: number; body: number; bright: number },
): Float32Array {
  const dur = Math.min(0.45, Math.max(opts.toneDecay, opts.noiseDecay) * 4 + 0.02);
  const out = new Float32Array(Math.ceil(dur * SR));
  const rnd = mulberry32(seed);
  const hpCoeff = Math.exp((-TAU * opts.cutoff) / SR);
  let hp = 0;
  let prev = 0;
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const white = rnd() * 2 - 1;
    hp = hpCoeff * (hp + white - prev);
    prev = white;
    const noiseEnv = Math.min(1, t / 0.001) * Math.exp(-t / opts.noiseDecay);
    const toneEnv = Math.min(1, t / 0.001) * Math.exp(-t / opts.toneDecay);
    const freq = opts.tone + opts.tone * 0.6 * Math.exp(-t / 0.012);
    phase += (TAU * freq) / SR;
    const sample =
      hp * noiseEnv * opts.bright +
      (Math.sin(phase) + 0.4 * Math.sin(phase * 1.83)) * toneEnv * opts.body;
    out[i] = softClip(sample, 1.25);
  }
  return normalizePeak(fadeEdges(out, 0.0008, 0.015), 0.9);
}

function synthHat(seed: number, decay: number, length?: number, metallic = 0.2): Float32Array {
  const dur = length ?? Math.min(0.45, decay * 5 + 0.006);
  const out = new Float32Array(Math.ceil(dur * SR));
  const rnd = mulberry32(seed);
  const hpCoeff = Math.exp((-TAU * 6200) / SR);
  let hp = 0;
  let prev = 0;
  const partials = [5300, 6750, 8120].map((freq) => ({ phase: 0, freq }));
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const white = rnd() * 2 - 1;
    hp = hpCoeff * (hp + white - prev);
    prev = white;
    let metal = 0;
    for (const partial of partials) {
      partial.phase += (TAU * partial.freq) / SR;
      metal += Math.sin(partial.phase);
    }
    const env = Math.min(1, t / 0.0008) * Math.exp(-t / decay);
    out[i] = (hp + (metal / partials.length) * metallic) * env;
  }
  return normalizePeak(fadeEdges(out, 0.0004, 0.008), 0.86);
}

function synthClap(seed: number, decay: number, bursts: number[], lowCut = 750, highCut = 4200): Float32Array {
  const dur = Math.min(0.6, bursts[bursts.length - 1] + decay * 3.6 + 0.05);
  const out = new Float32Array(Math.ceil(dur * SR));
  const rnd = mulberry32(seed);
  const hpCoeff = Math.exp((-TAU * lowCut) / SR);
  const lpCoeff = 1 - Math.exp((-TAU * highCut) / SR);
  let hp = 0;
  let prev = 0;
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const white = rnd() * 2 - 1;
    hp = hpCoeff * (hp + white - prev);
    prev = white;
    lp += lpCoeff * (hp - lp);
    let env = 0;
    for (let b = 0; b < bursts.length; b++) {
      const start = bursts[b];
      if (t < start) continue;
      const isLast = b === bursts.length - 1;
      env += Math.exp(-(t - start) / (isLast ? decay : 0.011)) * (isLast ? 1 : 0.65);
    }
    out[i] = softClip(lp * env * 1.6, 1.2);
  }
  return normalizePeak(fadeEdges(out, 0.0008, 0.02), 0.9);
}

function synthPerc(seed: number, opts: { freqs: number[]; decay: number; noise: number; noiseDecay?: number; length?: number }): Float32Array {
  const dur = opts.length ?? Math.min(0.6, opts.decay * 4.5 + 0.02);
  const out = new Float32Array(Math.ceil(dur * SR));
  const rnd = mulberry32(seed);
  const phases = opts.freqs.map(() => 0);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    let sample = 0;
    for (let index = 0; index < opts.freqs.length; index++) {
      phases[index] += (TAU * opts.freqs[index]) / SR;
      sample += (Math.sin(phases[index]) + 0.3 * Math.sin(phases[index] * 2)) * (index === 0 ? 1 : 0.55);
    }
    sample *= Math.exp(-t / opts.decay) * Math.min(1, t / 0.0008);
    if (opts.noise > 0) {
      sample += (rnd() * 2 - 1) * Math.exp(-t / (opts.noiseDecay ?? 0.012)) * opts.noise;
    }
    out[i] = softClip(sample * 0.6, 1.15);
  }
  return normalizePeak(fadeEdges(out, 0.0006, 0.012), 0.86);
}

function synthNoiseRiser(seed: number, seconds: number): Float32Array {
  const out = new Float32Array(Math.ceil(seconds * SR));
  const rnd = mulberry32(seed);
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const p = t / seconds;
    const white = rnd() * 2 - 1;
    // Brightness opens up during the rise.
    const coeff = 0.02 + 0.5 * p * p;
    lp += coeff * (white - lp);
    phase += (TAU * (170 + 760 * p * p)) / SR;
    const env = Math.pow(p, 2.1);
    out[i] = (lp * 1.25 + Math.sin(phase) * 0.22 * p) * env;
  }
  return normalizePeak(fadeEdges(out, 0.02, 0.022), 0.86);
}

function synthTonalRiser(seconds: number, seed: number): Float32Array {
  const out = new Float32Array(Math.ceil(seconds * SR));
  const rnd = mulberry32(seed);
  let phase = 0;
  let noiseLp = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const p = t / seconds;
    const freq = 220 * Math.pow(5, p) * (1 + 0.012 * Math.sin(TAU * 6.5 * t));
    phase += (TAU * freq) / SR;
    noiseLp += 0.06 * (rnd() * 2 - 1 - noiseLp);
    const env = Math.pow(p, 1.6);
    out[i] = (Math.sin(phase) * 0.8 + Math.sin(phase * 2) * 0.18 + noiseLp * 0.5) * env;
  }
  return normalizePeak(fadeEdges(out, 0.02, 0.02), 0.86);
}

function synthZap(seconds: number): Float32Array {
  const out = new Float32Array(Math.ceil(seconds * SR));
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const freq = 140 + 1700 * Math.exp(-t / 0.055);
    phase += (TAU * freq) / SR;
    const env = Math.min(1, t / 0.0015) * Math.exp(-t / 0.075);
    out[i] = softClip(Math.sin(phase) * 0.9 * env + Math.sin(phase * 0.5) * 0.25 * env, 1.5);
  }
  return normalizePeak(fadeEdges(out, 0.0008, 0.02), 0.88);
}

function synthReverseSwell(seconds: number, seed: number): Float32Array {
  const out = new Float32Array(Math.ceil(seconds * SR));
  const rnd = mulberry32(seed);
  let lp = 0;
  const tonePhases = [0, 0, 0];
  const toneFreqs = [220, 329.6, 440];
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const p = t / seconds;
    lp += 0.09 * (rnd() * 2 - 1 - lp);
    let tones = 0;
    for (let index = 0; index < tonePhases.length; index++) {
      tonePhases[index] += (TAU * toneFreqs[index]) / SR;
      tones += Math.sin(tonePhases[index]);
    }
    const env = Math.pow(p, 2.4);
    out[i] = (lp * 1.1 + (tones / 3) * 0.75) * env;
  }
  return normalizePeak(fadeEdges(out, 0.02, 0.008), 0.86);
}

interface StockDefinition {
  name: string;
  folder: SoundFolder;
  make: () => Float32Array;
}

const STOCK_DEFINITIONS: StockDefinition[] = [
  // Kicks
  { folder: 'Kicks', name: 'Studio Kick', make: () => synthKick({ start: 150, end: 48, pitch: 0.045, decay: 0.2, click: 1, drive: 1.5 }) },
  { folder: 'Kicks', name: 'Deep House Kick', make: () => synthKick({ start: 125, end: 42, pitch: 0.06, decay: 0.3, click: 0.5, drive: 1.3 }) },
  { folder: 'Kicks', name: 'Punch Kick', make: () => synthKick({ start: 175, end: 55, pitch: 0.032, decay: 0.14, click: 1.3, drive: 1.8 }) },
  { folder: 'Kicks', name: 'Lo-Fi Kick', make: () => synthKick({ start: 112, end: 45, pitch: 0.05, decay: 0.24, click: 0.3, drive: 1.15 }) },
  // 808s
  { folder: '808s', name: 'Sub 808 C', make: () => synth808(32.7, 0.3, 1.6, 11) },
  { folder: '808s', name: 'Sub 808 D', make: () => synth808(36.7, 0.32, 1.6, 12) },
  { folder: '808s', name: 'Sub 808 F', make: () => synth808(43.65, 0.28, 1.6, 13) },
  { folder: '808s', name: 'Gritty 808', make: () => synth808(41.2, 0.34, 2.6, 14, 0.55) },
  // Snares
  { folder: 'Snares', name: 'Tight Snare', make: () => synthSnare(21, { tone: 195, toneDecay: 0.07, noiseDecay: 0.11, cutoff: 1400, body: 0.6, bright: 0.95 }) },
  { folder: 'Snares', name: 'Fat Snare', make: () => synthSnare(22, { tone: 168, toneDecay: 0.11, noiseDecay: 0.17, cutoff: 900, body: 0.8, bright: 0.85 }) },
  { folder: 'Snares', name: 'Noise Snare', make: () => synthSnare(23, { tone: 215, toneDecay: 0.045, noiseDecay: 0.14, cutoff: 2100, body: 0.32, bright: 1.15 }) },
  { folder: 'Snares', name: 'Rim Snare', make: () => synthSnare(24, { tone: 420, toneDecay: 0.03, noiseDecay: 0.06, cutoff: 1900, body: 0.75, bright: 0.7 }) },
  // Hi-Hats
  { folder: 'Hi-Hats', name: 'Closed Hat', make: () => synthHat(31, 0.035, 0.12, 0.25) },
  { folder: 'Hi-Hats', name: 'Tight Hat', make: () => synthHat(32, 0.022, 0.075, 0.15) },
  { folder: 'Hi-Hats', name: 'Pedal Hat', make: () => synthHat(33, 0.06, 0.18, 0.3) },
  { folder: 'Hi-Hats', name: 'Open Hat', make: () => synthHat(34, 0.22, 0.45, 0.35) },
  { folder: 'Hi-Hats', name: 'Trashy Hat', make: () => synthHat(35, 0.09, 0.28, 0.65) },
  // Claps & Percs
  { folder: 'Claps & Percs', name: 'Classic Clap', make: () => synthClap(41, 0.14, [0, 0.011, 0.023, 0.034]) },
  { folder: 'Claps & Percs', name: 'Layered Clap', make: () => synthClap(42, 0.2, [0, 0.008, 0.017, 0.03], 600, 3600) },
  { folder: 'Claps & Percs', name: 'Finger Snap', make: () => synthPerc(43, { freqs: [1850, 2900], decay: 0.026, noise: 0.7, noiseDecay: 0.018, length: 0.16 }) },
  { folder: 'Claps & Percs', name: 'Rimshot', make: () => synthPerc(44, { freqs: [460, 1730], decay: 0.03, noise: 0.35, noiseDecay: 0.008, length: 0.16 }) },
  { folder: 'Claps & Percs', name: 'Cowbell', make: () => synthPerc(45, { freqs: [552, 845], decay: 0.12, noise: 0, length: 0.4 }) },
  { folder: 'Claps & Percs', name: 'Low Tom', make: () => synthKick({ start: 165, end: 82, pitch: 0.07, decay: 0.22, click: 0.25, drive: 1.2, seed: 46 }) },
  // FX & Risers
  { folder: 'FX & Risers', name: 'Noise Riser', make: () => synthNoiseRiser(51, 1.5) },
  { folder: 'FX & Risers', name: 'Tonal Riser', make: () => synthTonalRiser(1.5, 52) },
  { folder: 'FX & Risers', name: 'Sub Drop', make: () => synthKick({ start: 120, end: 26, pitch: 0.35, decay: 0.5, click: 0, drive: 1.2, length: 1.5, seed: 53 }) },
  { folder: 'FX & Risers', name: 'Laser Zap', make: () => synthZap(0.3) },
  { folder: 'FX & Risers', name: 'Reverse Swell', make: () => synthReverseSwell(1.4, 54) },
];

function stockId(folder: string, name: string): string {
  return `stock:${slugifySound(folder)}:${slugifySound(name)}`;
}

function buildStockRecord(def: StockDefinition): StockSampleRecord {
  const samples = def.make();
  const pcm16 = encodePcm16Base64(samples);
  const wav = encodeMonoWav(samples, SR);
  return {
    id: stockId(def.folder, def.name),
    name: def.name,
    folder: def.folder,
    sampleRate: SR,
    duration: samples.length / SR,
    pcm16,
    wav,
  };
}

/** Generates the full built-in stock folder tree into memory. Yields between samples so the UI stays responsive. */
export async function generateStockLibrary(onProgress?: (done: number, total: number) => void): Promise<StockSampleRecord[]> {
  const records: StockSampleRecord[] = [];
  for (let index = 0; index < STOCK_DEFINITIONS.length; index++) {
    records.push(buildStockRecord(STOCK_DEFINITIONS[index]));
    onProgress?.(index + 1, STOCK_DEFINITIONS.length);
    if (index % 3 === 2) await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
  }
  return records;
}

export const STOCK_SAMPLE_COUNT = STOCK_DEFINITIONS.length;

export function stockCacheBytes(records: StockSampleRecord[]): number {
  let bytes = 0;
  for (const record of records) {
    bytes += Math.round(record.pcm16.length * 0.75);
    bytes += record.wav?.size ?? 0;
  }
  return bytes;
}

/* ------------------------------------------------------------------ */
/* My Library (virtual/imported samples stored in IndexedDB)           */
/* ------------------------------------------------------------------ */

export interface VirtualSampleRecord {
  id: string;
  folder: string;
  name: string;
  ext: string;
  sampleRate: number;
  duration: number;
  pcm16: string;
  bytes: number;
}

export interface VirtualLibraryData {
  rootName: string;
  /** Subfolder names. Always includes the six core folders, even when they are empty. */
  folders: string[];
  samples: VirtualSampleRecord[];
  updatedAt: string;
}

export interface LibraryFileEntry {
  id: string;
  folder: string;
  name: string;
  ext: string;
  handle?: File;
}

export function isStockRecord(value: unknown): value is StockSampleRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<StockSampleRecord>;
  return (
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.folder === 'string' &&
    typeof record.sampleRate === 'number' &&
    typeof record.duration === 'number' &&
    typeof record.pcm16 === 'string'
  );
}
