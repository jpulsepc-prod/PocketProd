import { initializeWamHost } from '@webaudiomodules/sdk';
import { getDownloadedModuleUrl } from './wam-registry';
export { CLASSIC_WAM_PORTS, type ClassicWamPort } from './wam-classic';
import {
  createParamSpecs,
  sanitizeParamValue,
  type WamParamSpec,
  type WamParamValueMap,
  type WamRawParamInfo,
} from './wam-params';

export const WAM_HOST_GROUP_ID = 'riffbox-wam-host';
const IMPORT_TIMEOUT_MS = 15000;
const MESSAGE_TIMEOUT_MS = 6000;
const LOCAL_PLUGIN_ID = /^[a-z0-9][a-z0-9-]{0,40}$/i;

export interface LocalPluginInfo {
  id: string;
  name: string;
  vendor: string;
  description: string;
  keywords: string[];
}

type WamParamData = { id: string; value: number; normalized: boolean };

interface WamNodeLike extends AudioNode {
  getParameterInfo(...parameterIds: string[]): Promise<Record<string, WamRawParamInfo>>;
  getParameterValues(normalized?: boolean, ...parameterIds: string[]): Promise<Record<string, WamParamData>>;
  setParameterValues(parameterValues: Record<string, WamParamData>): Promise<void>;
  scheduleEvents?(...events: { type: string; time: number; data: unknown }[]): void;
  clearEvents?(): void | Promise<void>;
  destroy?(): void;
}

interface WamModuleLike {
  audioNode?: WamNodeLike;
  name?: string;
  vendor?: string;
  descriptor?: {
    identifier?: string;
    name?: string;
    vendor?: string;
    isInstrument?: boolean;
    hasAudioInput?: boolean;
    hasAudioOutput?: boolean;
  };
  createGui?: () => Promise<Element | null | undefined>;
  destroyGui?: (gui: Element) => void;
}

interface WamConstructor {
  new (groupId: string, audioContext: BaseAudioContext): WamModuleLike;
  isWebAudioModuleConstructor?: boolean;
  createInstance(groupId: string, audioContext: BaseAudioContext, initialState?: unknown): Promise<WamModuleLike>;
}

export interface WamRuntime {
  source: string;
  url: string;
  module: WamModuleLike;
  node: WamNodeLike;
  name: string;
  vendor: string;
  specs: WamParamSpec[];
  specById: Map<string, WamParamSpec>;
  /** True when the node accepts sample-accurate wam-automation events. */
  canAutomate: boolean;
  setParam(id: string, value: number): Promise<void>;
  setParams(values: WamParamValueMap): Promise<void>;
  scheduleAutomation(id: string, value: number, time: number): void;
  /** Applies lane automation: schedules a sample-accurate event, or sets the value now when events are unavailable. */
  automate(id: string, value: number, time: number): void;
  sendMidi(bytes: [number, number, number], time: number): void;
  noteOn(pitch: number, velocity: number, time: number): void;
  noteOff(pitch: number, time: number): void;
  allNotesOff(time: number): void;
  clearEvents(): void;
  readParams(): Promise<WamParamValueMap>;
  destroy(): void;
}

export class WamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WamError';
  }
}

export function describeWamError(err: unknown): string {
  if (err instanceof WamError) return err.message;
  return 'The plugin could not be loaded.';
}

export function isLocalSource(source: string): boolean {
  return source.startsWith('local:');
}

export function parsePluginUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.href;
  } catch {
    return null;
  }
}

/** Turns a project insert source into the ES module URL that is imported. */
export function resolvePluginModuleUrl(source: string): string {
  if (isLocalSource(source)) {
    const id = source.slice('local:'.length);
    if (!LOCAL_PLUGIN_ID.test(id)) throw new WamError('That local plugin name is not valid.');
    const base = import.meta.env.BASE_URL || '/';
    return `${base.endsWith('/') ? base : `${base}/`}plugins/${id}/index.js`;
  }
  const url = parsePluginUrl(source);
  if (!url) throw new WamError('Enter a full http(s) URL to a WAM 2.0 plugin index.js file.');
  return url;
}

/** A readable plugin name taken from the URL, used until the plugin reports its own name. */
export function pluginNameFromUrl(url: string): string {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean);
    let name = parts.length >= 2 ? parts[parts.length - 2] : parts[0] || 'Plugin';
    if (name.toLowerCase() === 'dist' && parts.length >= 3) name = parts[parts.length - 3];
    let decoded = name;
    try {
      decoded = decodeURIComponent(name);
    } catch {
      decoded = name;
    }
    return decoded.replace(/[-_]+/g, ' ').trim().slice(0, 40) || 'Plugin';
  } catch {
    return 'Plugin';
  }
}

/* ------------------------------------------------------------------ */
/* Local /plugins/ catalog                                             */
/* ------------------------------------------------------------------ */

let catalogPromise: Promise<LocalPluginInfo[]> | null = null;

/** Built-in local plugins; used as a fallback when /plugins/manifest.json cannot be fetched. */
export const BUILTIN_LOCAL_PLUGINS: LocalPluginInfo[] = [
  {
    id: 'drive',
    name: 'PocketProd Drive',
    vendor: 'PocketProd.',
    description: 'Soft-clipping saturator with tone control and dry/wet mix.',
    keywords: ['effect', 'distortion', 'saturation', 'drive'],
  },
  {
    id: 'echo',
    name: 'PocketProd Echo',
    vendor: 'PocketProd.',
    description: 'Warm feedback echo with filtered repeats and dry/wet mix.',
    keywords: ['effect', 'delay', 'echo'],
  },
  {
    id: 'filter',
    name: 'PocketProd Filter',
    vendor: 'PocketProd.',
    description: 'Resonant low-pass filter with cutoff and resonance.',
    keywords: ['effect', 'filter', 'low-pass'],
  },
  {
    id: 'unison',
    name: 'PocketProd Unison Synth',
    vendor: 'PocketProd.',
    description: 'Dual-oscillator 7-voice unison synth layer with sub, resonant filter, ADSR and LFO.',
    keywords: ['effect', 'instrument', 'synth', 'unison', 'oscillator'],
  },
  {
    id: 'eq4',
    name: 'PocketProd EQ-4',
    vendor: 'PocketProd.',
    description: 'Four-band parametric EQ with high-pass filter and live spectrum analyzer.',
    keywords: ['effect', 'eq', 'equalizer', 'parametric'],
  },
  {
    id: 'crush-comp',
    name: 'PocketProd Crush Comp',
    vendor: 'PocketProd.',
    description: 'Three-band OTT-style compressor with upward/downward depth and gain-reduction meters.',
    keywords: ['effect', 'compressor', 'multiband', 'ott', 'dynamics'],
  },
  {
    id: 'moon-tune',
    name: 'PocketProd Moon Tune',
    vendor: 'PocketProd.',
    description: 'Real-time YIN pitch correction with scale lock, formant shift and stereo doubler.',
    keywords: ['effect', 'vocal', 'pitch', 'tune', 'autotune', 'correction'],
  },
  {
    id: 'planterra-tune',
    name: 'PocketProd Planterra Tune',
    vendor: 'PocketProd.',
    description: 'Hard-tune-inspired fast pitch quantizer with brushed-metal pitch graph and Classic/Modern tracking.',
    keywords: ['effect', 'vocal', 'pitch', 'hard tune', 'autotune'],
  },
  {
    id: 'clearshift-vocal',
    name: 'PocketProd ClearShift Vocal Pitch',
    vendor: 'PocketProd.',
    description: 'Clarity-preserving granular pitch and formant shifter with formant lock.',
    keywords: ['effect', 'vocal', 'pitch', 'formant', 'shift'],
  },
  {
    id: 'ghost-layer',
    name: 'PocketProd Ghost Layer',
    vendor: 'PocketProd.',
    description: 'Underground vocal doubler and widener with detuned voices, Haas offset and mono-safe spread.',
    keywords: ['effect', 'vocal', 'doubler', 'widener', 'stereo'],
  },
  {
    id: 'gritbox-vox',
    name: 'PocketProd gritBox Vox',
    vendor: 'PocketProd.',
    description: 'Lo-fi vocal colour with preamp saturation, radio bandpass, crush toggle and slapback delay.',
    keywords: ['effect', 'vocal', 'lofi', 'distortion', 'bitcrush', 'slapback'],
  },
  {
    id: 'mad-eq4',
    name: 'PocketProd MAD EQ4',
    vendor: 'PocketProd.',
    description: 'Eight-band parametric and dynamic EQ with draggable nodes on a high-resolution live spectrum analyzer.',
    keywords: ['effect', 'eq', 'equalizer', 'parametric', 'dynamic'],
  },
  {
    id: 'water-2a',
    name: 'PocketProd Water 2A',
    vendor: 'PocketProd.',
    description: 'Optical T4 photocell leveling amplifier with soft-knee compression, tube warmth, HF emphasis and an analog VU meter.',
    keywords: ['effect', 'compressor', 'optical', 'tube', 'leveling'],
  },
  {
    id: 'tape-break',
    name: 'PocketProd Tape Break',
    vendor: 'PocketProd.',
    description: 'Turntable and tape-stop effect with pitch ramp, curve slope and lo-fi slowdown filter sweep.',
    keywords: ['effect', 'tape stop', 'turntable', 'pitch', 'brake', 'lofi'],
  },
  {
    id: 'time-melt',
    name: 'PocketProd TimeMelt',
    vendor: 'PocketProd.',
    description: 'Half-time effect with a 0.5x circular ring-buffer loop, 1/16 to 2-bar sync windows, Smooth/Fade crossfade, Low/High band split and Mix.',
    keywords: ['effect', 'half time', 'halftime', 'time', 'loop', 'pitch', 'cableguys', 'creative'],
  },
  {
    id: 'beatgate-matrix',
    name: 'PocketProd BeatGate Matrix',
    vendor: 'PocketProd.',
    description: 'Tempo-synced 16-step volume gating, reverse buffer playback and pitch-envelope scratch curves with Gross Beat style pattern presets.',
    keywords: ['effect', 'gate', 'trance gate', 'stutter', 'gross beat', 'reverse', 'scratch', 'creative'],
  },
  {
    id: 'retro-colorist',
    name: 'PocketProd Retro Colorist',
    vendor: 'PocketProd.',
    description: 'Six-module serial lo-fi chain: vinyl/tape noise, wobble, tube distortion, digital crush, spring/plate space reverb and magnetic volume drop, with per-module toggles and master Magnitude.',
    keywords: ['effect', 'lofi', 'lo-fi', 'rc-20', 'retro color', 'noise', 'wobble', 'distortion', 'bitcrush', 'reverb', 'color'],
  },
  {
    id: 'dusty-platter',
    name: 'PocketProd Dusty Platter',
    vendor: 'PocketProd.',
    description: 'Vinyl emulation with an 8-decade EQ curve, mechanical noise, wear, dust/crackle impulse generator and warp depth.',
    keywords: ['effect', 'vinyl', 'lofi', 'lo-fi', 'izotope vinyl', 'crackle', 'dust', 'warp', 'turntable', 'retro'],
  },
  {
    id: 'vhs-dream',
    name: 'PocketProd VHS Dream',
    vendor: 'PocketProd.',
    description: 'VHS and tape dream machine: 1980s drift LFO, static noise, wash hall reverb, magic dark stereo chorus and heat saturation.',
    keywords: ['effect', 'vhs', 'tape', 'lofi', 'lo-fi', 'chorus', 'reverb', 'saturation', 'super vhs', 'baby audio', 'dream'],
  },
  {
    id: 'waveshaper-pro',
    name: 'PocketProd WaveShaper Pro',
    vendor: 'PocketProd.',
    description: 'Tempo-synced multi-band LFO shaper with Volume sidechain pump, Filter Cutoff, Pan and Time Stutter curves over an editable curve canvas.',
    keywords: ['effect', 'shaper', 'lfo', 'sidechain', 'pump', 'stutter', 'filter', 'pan'],
  },
  {
    id: 'portal-grain',
    name: 'PocketProd Portal Grain',
    vendor: 'PocketProd.',
    description: 'Real-time granular delay with pitch-shifted (-12 to +12 st), reversed and stereo-scattered micro-grains, grain size, density, feedback and mix.',
    keywords: ['effect', 'granular', 'grain', 'delay', 'pitch', 'reverse', 'stereo', 'portal'],
  },
  {
    id: 'sliceloop-16',
    name: 'PocketProd SliceLoop 16',
    vendor: 'PocketProd.',
    description: 'Tempo-synced 16-step buffer slicer with Normal, Reverse, 1/32 Stutter, Tape Stop and Bandpass Filter effects per step.',
    keywords: ['effect', 'slicer', 'glitch', 'stutter', 'reverse', 'tape stop', 'looperator', '16 step'],
  },
  {
    id: 'knock-clipper',
    name: 'PocketProd Knock Clipper',
    vendor: 'PocketProd.',
    description: 'Oversampled soft-knee clipper with Threshold, Softness/Knee, Input Drive and Ceiling plus a live transfer curve visualizer.',
    keywords: ['effect', 'clipper', 'soft clipper', 'saturation', 'soft knee', 'ceiling', 'drive', 'initial clipper'],
  },
  {
    id: '808-diablo',
    name: 'PocketProd 808 Diablo',
    vendor: 'PocketProd.',
    description: 'Dual-envelope transient designer with Punch attack boost, Sustain body, selectable Soft/Hard 808 clipper and Sub Boost.',
    keywords: ['effect', '808', 'transient', 'punch', 'sustain', 'clipper', 'sub', 'diablo'],
  },
  {
    id: 'decap-drive',
    name: 'PocketProd Decap Drive',
    vendor: 'PocketProd.',
    description: 'Oversampled analog saturation with five A/E/N/T/P console and tube styles, Drive, Punish +20 dB, Thump, Tone tilt and Mix.',
    keywords: ['effect', 'saturation', 'analog', 'drive', 'distortion', 'tube', 'console', 'decapitator'],
  },
  {
    id: 'multisat-4',
    name: 'PocketProd MultiSat 4',
    vendor: 'PocketProd.',
    description: 'Four-band crossover distortion and saturation with per-band Drive, Dynamics, Level and Warm Tape, Clean Tube, Crunch or Destroy style.',
    keywords: ['effect', 'multiband', 'saturation', 'distortion', 'crossover', 'saturn', 'dynamics', 'creative'],
  },
  {
    id: 'warmth-iv',
    name: 'PocketProd Warmth IV',
    vendor: 'PocketProd.',
    description: 'Dynamic asymmetric saturation with Drive, Asym Mix, frequency-dependent Response harmonic bias and Output Trim.',
    keywords: ['effect', 'saturation', 'warmth', 'asymmetric', 'dynamic', 'ivgi', 'harmonics', 'analog'],
  },
  {
    id: 'air-sheen',
    name: 'PocketProd Air Sheen',
    vendor: 'PocketProd.',
    description: 'Dual-band high-frequency harmonic exciter with large Mid Air and High Air presence knobs plus Trim.',
    keywords: ['effect', 'exciter', 'air', 'presence', 'high frequency', 'vocal', 'fresh air', 'sheen'],
  },
  {
    id: 'fet-76',
    name: 'PocketProd FET-76 Limiter',
    vendor: 'PocketProd.',
    description: 'Ultra-fast FET compressor with Input, Output, 20-800 us Attack, 50-1100 ms Release, 4:1 to 20:1 plus ALL ratio buttons and needle GR meter.',
    keywords: ['effect', 'compressor', 'fet', 'limiter', '1176', 'dynamics', 'attack', 'release'],
  },
  {
    id: 'voxfront',
    name: 'PocketProd VoxFront',
    vendor: 'PocketProd.',
    description: 'Clean 3-slider vocal dynamics processor with Gate, Comp, automatic makeup gain, Gain ceiling and center attenuation metering.',
    keywords: ['effect', 'vocal', 'compressor', 'gate', 'dynamics', 'r-vox', 'voice', 'mix'],
  },
  {
    id: 'console-estrip',
    name: 'PocketProd Console E-Strip',
    vendor: 'PocketProd.',
    description: 'Complete mixing strip with HPF/LPF filters, 4-band parametric console EQ (LF, LMF, HMF, HF) and a smooth VCA Compressor/Gate.',
    keywords: ['effect', 'channel strip', 'console', 'eq', 'compressor', 'gate', 'vca', 'ssl'],
  },
  {
    id: 'resotame',
    name: 'PocketProd ResoTame',
    vendor: 'PocketProd.',
    description: 'Multi-band FFT dynamic resonance suppressor that attenuates harsh 2-10 kHz peaks with Depth, Sharpness, Selectivity and a live suppression curve graph.',
    keywords: ['effect', 'resonance', 'suppressor', 'soothe', 'dynamic eq', 'fft', 'harsh', 'de-ess'],
  },
  {
    id: 'altervox',
    name: 'PocketProd AlterVox',
    vendor: 'PocketProd.',
    description: 'PSOLA/granular Pitch (-12 to +12 st) and Formant (-12 to +12 st) shifter with Quantize / Robot pitch-lock mode, tube Drive and Mix.',
    keywords: ['effect', 'vocal', 'pitch', 'formant', 'alterboy', 'robot', 'quantize', 'shifter'],
  },
  {
    id: 'pitchbend-vox',
    name: 'PocketProd PitchBend Vox',
    vendor: 'PocketProd.',
    description: 'Zero-latency real-time Pitch and Formant shifter with 2 assignable LFO/envelope modulators for live pitch sweeps and Mix.',
    keywords: ['effect', 'vocal', 'pitch', 'formant', 'bender', 'lfo', 'envelope', 'shifter'],
  },
  {
    id: 'vintage-space',
    name: 'PocketProd VintageSpace',
    vendor: 'PocketProd.',
    description: 'Modulated 8-line FDN algorithmic reverb with Concert Hall, Plate, Chamber and Massive Warp modes, 1970s/1980s/Now color, Decay, Pre-Delay, Mod, EQ and Mix.',
    keywords: ['effect', 'reverb', 'hall', 'plate', 'chamber', 'fdn', 'valhalla', 'vintage'],
  },
  {
    id: 'echotape-boy',
    name: 'PocketProd EchoTape Boy',
    vendor: 'PocketProd.',
    description: 'Tempo-synced stereo / ping-pong tape echo with note divisions, Tape Saturation, Wow/Flutter, Lo-Fi filter switch, Feedback and Mix.',
    keywords: ['effect', 'delay', 'echo', 'tape', 'ping-pong', 'saturation', 'wow', 'flutter'],
  },
  {
    id: 'stereoscope-imager',
    name: 'PocketProd StereoScope Imager',
    vendor: 'PocketProd.',
    description: 'Mid/Side stereo width controller with live Lissajous vectorscope, correlation meter and phase-safe Stereoize micro-diffuser.',
    keywords: ['effect', 'stereo', 'imaging', 'mid-side', 'vectorscope', 'width', 'correlation', 'mastering'],
  },
  {
    id: 'master-maximizer',
    name: 'PocketProd Master Maximizer',
    vendor: 'PocketProd.',
    description: 'IRC-style transparent brickwall lookahead limiter with Threshold, Ceiling, Fast/Smooth character and true-peak clip protection.',
    keywords: ['effect', 'mastering', 'limiter', 'maximizer', 'loudness', 'brickwall', 'true-peak', 'ozone'],
  },
  {
    id: 'serum-wave',
    name: 'PocketProd SerumWave',
    vendor: 'PocketProd.',
    description: 'Dual morphing wavetable polyphonic synth with 8-voice unison, sub oscillator, multi-mode filter, 3 envelopes, 3 tempo-synced LFOs and FX rack.',
    keywords: ['instrument', 'synth', 'wavetable', 'unison', 'serum', 'polyphonic'],
  },
  {
    id: 'vital-spectral',
    name: 'PocketProd VitalSpectral',
    vendor: 'PocketProd.',
    description: 'Dual wavetable polyphonic synth with spectral warp modes, unison spread, dual filters and modulation routing.',
    keywords: ['instrument', 'synth', 'wavetable', 'spectral', 'vital', 'polyphonic'],
  },
  {
    id: 'sylenth-analog-4',
    name: 'PocketProd Sylenth Analog 4',
    vendor: 'PocketProd.',
    description: 'Four-oscillator virtual analog polyphonic synth with Part A / Part B layers, resonant LP/BP/HP filters, Amp/Mod envelopes and step arpeggiator.',
    keywords: ['instrument', 'synth', 'analog', 'virtual analog', 'arpeggiator', 'sylenth'],
  },
  {
    id: 'surge-hybrid',
    name: 'PocketProd SurgeHybrid',
    vendor: 'PocketProd.',
    description: 'Dual-scene hybrid polyphonic synth with Classic, FM2, FM3 and Wavetable oscillators, dual state-variable filters and Waveshaper drive.',
    keywords: ['instrument', 'synth', 'hybrid', 'fm', 'wavetable', 'surge'],
  },
  {
    id: 'pigment-grain',
    name: 'PocketProd PigmentGrain',
    vendor: 'PocketProd.',
    description: 'Hybrid wavetable and granular polyphonic synth with stock/custom sample loading, grain cloud, analog sub-oscillator and dual filters.',
    keywords: ['instrument', 'synth', 'granular', 'wavetable', 'sample', 'pigments'],
  },
];

function parseCatalog(input: unknown): LocalPluginInfo[] {
  const rawList = Array.isArray(input)
    ? input
    : input && typeof input === 'object' && Array.isArray((input as { plugins?: unknown }).plugins)
      ? ((input as { plugins: unknown[] }).plugins)
      : [];
  const plugins: LocalPluginInfo[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    if (!LOCAL_PLUGIN_ID.test(id) || plugins.some((entry) => entry.id === id)) continue;
    const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 48) : id;
    const vendor = typeof raw.vendor === 'string' ? raw.vendor.trim().slice(0, 32) : '';
    const description = typeof raw.description === 'string' ? raw.description.trim().slice(0, 140) : '';
    const keywords = Array.isArray(raw.keywords)
      ? raw.keywords.filter((word): word is string => typeof word === 'string').slice(0, 8)
      : [];
    plugins.push({ id, name, vendor, description, keywords });
    if (plugins.length >= 64) break;
  }
  return plugins;
}

export function loadLocalPluginCatalog(force = false): Promise<LocalPluginInfo[]> {
  if (!catalogPromise || force) {
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}plugins/manifest.json`;
    catalogPromise = fetch(url, { cache: 'no-cache' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Local plugin list is not available.');
        const data: unknown = await response.json();
        const plugins = parseCatalog(data);
        if (plugins.length === 0) throw new Error('No local plugins were found.');
        return plugins;
      })
      .catch(() => {
        // The manifest could not be loaded; keep the built-in catalog usable.
        catalogPromise = null;
        return BUILTIN_LOCAL_PLUGINS.map((plugin) => ({ ...plugin, keywords: [...plugin.keywords] }));
      });
  }
  return catalogPromise;
}

/* ------------------------------------------------------------------ */
/* Host setup and plugin loading                                       */
/* ------------------------------------------------------------------ */

const hostPromises = new WeakMap<BaseAudioContext, Promise<string>>();

// Vite rewrites direct dynamic imports with an ?import query, which does not work for static files
// in /plugins/ (served from public/). An indirect import keeps the URL exactly as given, for local
// files and external plugin servers alike.
const importPluginModule = new Function('specifier', 'return import(specifier);') as (
  specifier: string,
) => Promise<{ default?: unknown }>;

/** Installs the WAM 2.0 environment and host group once per AudioContext. Returns the group id. */
export function ensureWamHost(ctx: BaseAudioContext): Promise<string> {
  let pending = hostPromises.get(ctx);
  if (!pending) {
    if (!ctx.audioWorklet) {
      return Promise.reject(new WamError('Plugins need an HTTPS page or localhost. AudioWorklet is not available here.'));
    }
    pending = initializeWamHost(ctx, WAM_HOST_GROUP_ID).then(([groupId]) => groupId);
    pending.catch(() => {
      hostPromises.delete(ctx);
    });
    hostPromises.set(ctx, pending);
  }
  return pending;
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new WamError(message)), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function safelyDestroy(node: WamNodeLike | null | undefined): void {
  if (!node) return;
  try {
    if (typeof node.destroy === 'function') {
      node.destroy();
      return;
    }
  } catch {
    // Fall through to disconnect.
  }
  try {
    node.disconnect();
  } catch {
    // Already torn down.
  }
}

/* ------------------------------------------------------------------ */
/* Resilient WAM 1 / WAM 2 external loader adapter                     */
/* ------------------------------------------------------------------ */

const WAM1_HINT = /\bclass\s+\w+\s+extends\s+WAMController\b|\bWAMController\b|AudioWorkletGlobalScope\.WAMProcessor|\bWAM\.origin\s*=|\bregisterProcessor\s*\([^)]*AWP\b/;

/** Fetches the start of an entry file to tell legacy WAM 1 script modules apart from WAM 2 ES modules. */
async function entryLooksLikeLegacyWam1(url: string): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 4000);
    try {
      const res = await fetch(url, { mode: 'cors', credentials: 'omit', cache: 'no-store', signal: ctrl.signal });
      if (!res.ok) return false;
      const reader = res.body?.getReader();
      let text = '';
      if (reader) {
        const decoder = new TextDecoder();
        while (text.length < 6000) {
          const chunk = await reader.read();
          if (chunk.done) break;
          if (chunk.value) text += decoder.decode(chunk.value, { stream: true });
        }
        try {
          await reader.cancel();
        } catch {
          // Body already closed.
        }
      } else {
        text = (await res.text()).slice(0, 6000);
      }
      return WAM1_HINT.test(text) && !/\bisWebAudioModuleConstructor\b/.test(text);
    } finally {
      window.clearTimeout(timer);
    }
  } catch {
    return false;
  }
}

/** Validates that an imported ES module exposes a WebAudioModule constructor. */
function resolveWamConstructor(imported: unknown): WamConstructor | null {
  if (!imported || typeof imported !== 'object') return null;
  const record = imported as Record<string, unknown>;
  const check = (value: unknown): WamConstructor | null => {
    if (typeof value !== 'function') return null;
    const ctor = value as Partial<WamConstructor>;
    if (ctor.isWebAudioModuleConstructor === false) return null;
    if (typeof ctor.createInstance !== 'function') return null;
    const proto = (value as { prototype?: Record<string, unknown> }).prototype;
    if (ctor.isWebAudioModuleConstructor === true) return value as WamConstructor;
    // Tolerate WAM 2 modules that omit the static flag but still follow the API shape.
    if (proto && (typeof proto.createAudioNode === 'function' || typeof proto.initialize === 'function')) {
      return value as WamConstructor;
    }
    return null;
  };
  const direct = check(record.default);
  if (direct) return direct;
  for (const key of Object.keys(record)) {
    if (key === 'default') continue;
    const candidate = check(record[key]);
    if (candidate) return candidate;
  }
  return null;
}

/**
 * Loads a WAM 2.0 plugin module (local or external URL), creates one instance in the shared host
 * group, restores saved parameter values, and returns a small runtime wrapper for the mixer.
 * Third-party import, init and parameter errors are caught and converted into WamError messages
 * so a broken plugin never interrupts the rest of the audio graph.
 */
export async function instantiateWam(
  ctx: BaseAudioContext,
  source: string,
  initialParams: WamParamValueMap = {},
  options: { instrument?: boolean } = {},
): Promise<WamRuntime> {
  const wantsInstrument = options.instrument === true;
  let url: string;
  if (source.startsWith('downloaded:')) {
    const id = source.slice('downloaded:'.length);
    try {
      url = await getDownloadedModuleUrl(id);
    } catch {
      throw new WamError('This plugin is not downloaded on this device. Open the Plugins tab and tap Download first.');
    }
  } else {
    url = resolvePluginModuleUrl(source);
  }
  let groupId: string;
  try {
    groupId = await ensureWamHost(ctx);
  } catch (err) {
    console.warn('WAM host setup failed', err);
    throw new WamError('The plugin host could not start in this browser. Plugins need AudioWorklet on HTTPS or localhost.');
  }

  let imported: { default?: unknown };
  try {
    imported = await withTimeout(
      importPluginModule(url),
      IMPORT_TIMEOUT_MS,
      'The plugin file took too long to load. Check the URL and your connection.',
    );
  } catch (err) {
    if (err instanceof WamError) throw err;
    console.warn('WAM module import failed', url, err);
    if (await entryLooksLikeLegacyWam1(url)) {
      throw new WamError('This is a legacy WAM 1.0 plugin. PocketProd needs a WAM 2.0 module with a WebAudioModule export.');
    }
    throw new WamError('Could not load the plugin file. Check the URL, your connection, and that the server allows cross-origin requests.');
  }

  const Ctor = resolveWamConstructor(imported);
  if (!Ctor) {
    if (await entryLooksLikeLegacyWam1(url)) {
      throw new WamError('This is a legacy WAM 1.0 plugin. PocketProd needs a WAM 2.0 module with a WebAudioModule export.');
    }
    throw new WamError('That file is not a WAM 2.0 plugin module. Use the URL of the plugin index.js file.');
  }

  let instance: WamModuleLike;
  try {
    instance = await withTimeout(
      Ctor.createInstance(groupId, ctx, undefined),
      IMPORT_TIMEOUT_MS,
      'The plugin took too long to start.',
    );
  } catch (err) {
    console.warn('WAM createInstance failed', url, err);
    if (err instanceof WamError) throw err;
    throw new WamError('The plugin did not start. Check that it is a WAM 2.0 effect for this browser.');
  }

  let descriptor: WamModuleLike['descriptor'] = {};
  let node: WamNodeLike | null | undefined = null;
  try {
    descriptor = (instance && typeof instance === 'object' ? instance.descriptor : {}) ?? {};
    node = (instance?.audioNode ?? (instance as unknown as WamNodeLike | undefined)) ?? null;
  } catch (err) {
    console.warn('WAM instance validation failed', url, err);
    throw new WamError('The plugin returned an invalid WAM 2.0 instance. It was not loaded.');
  }

  const reject = (message: string): never => {
    safelyDestroy(node);
    throw new WamError(message);
  };

  if (wantsInstrument) {
    if (descriptor.isInstrument !== true) reject('This plugin is not a WAM instrument.');
    if (descriptor.hasAudioOutput === false) reject('This instrument has no audio output.');
  } else {
    if (descriptor.isInstrument === true) {
      reject('This plugin is an instrument, not an effect. Insert slots take effects with an audio input and output.');
    }
    if (descriptor.hasAudioInput === false || descriptor.hasAudioOutput === false) {
      reject('This plugin has no audio input or output, so it cannot be used as an insert effect.');
    }
  }
  if (
    !node ||
    typeof node.connect !== 'function' ||
    typeof node.getParameterInfo !== 'function' ||
    typeof node.setParameterValues !== 'function'
  ) {
    reject('The plugin did not provide a WAM 2.0 audio node.');
  }
  const wamNode = node as WamNodeLike;
  // Worklet processor errors are isolated: log them, but keep the host audio graph running.
  try {
    if (typeof (wamNode as unknown as EventTarget).addEventListener === 'function') {
      (wamNode as unknown as EventTarget).addEventListener('processorerror', (event) => {
        console.warn('WAM processor error isolated (playback continues)', url, event);
      });
    }
  } catch {
    // Older worklet implementations do not expose addEventListener.
  }
  if (!wantsInstrument && typeof wamNode.numberOfInputs === 'number' && wamNode.numberOfInputs < 1) {
    reject('This plugin has no audio input, so it cannot be used as an insert effect.');
  }
  if (typeof wamNode.numberOfOutputs === 'number' && wamNode.numberOfOutputs < 1) {
    reject(wantsInstrument ? 'This instrument has no audio output.' : 'This plugin has no audio output, so it cannot be used as an insert effect.');
  }

  let rawInfo: Record<string, WamRawParamInfo> = {};
  try {
    rawInfo = (await withTimeout(
      wamNode.getParameterInfo(),
      MESSAGE_TIMEOUT_MS,
      'The plugin did not answer a parameter request. It may not be a WAM 2.0 plugin.',
    )) ?? {};
  } catch (err) {
    if (err instanceof WamError) reject(err.message);
    reject('The plugin did not report its parameters. It may not be a WAM 2.0 plugin.');
  }

  const specs = createParamSpecs(rawInfo);
  const specById = new Map(specs.map((spec) => [spec.id, spec]));
  const name = (typeof instance.name === 'string' && instance.name) || descriptor.name || 'Plugin';
  const vendor = (typeof instance.vendor === 'string' && instance.vendor) || descriptor.vendor || '';

  const scheduleMidi = (bytes: [number, number, number], time: number): void => {
    try {
      if (typeof wamNode.scheduleEvents !== 'function') return;
      const at = Number.isFinite(time) ? Math.max(0, time) : 0;
      wamNode.scheduleEvents({ type: 'wam-midi', time: at, data: { bytes } });
    } catch (err) {
      console.warn('WAM scheduleMidi failed (isolated)', url, err);
    }
  };

  const toPayload = (values: WamParamValueMap): Record<string, WamParamData> => {
    const payload: Record<string, WamParamData> = {};
    for (const [id, value] of Object.entries(values)) {
      const spec = specById.get(id);
      if (!spec || !Number.isFinite(value)) continue;
      payload[id] = { id, value: sanitizeParamValue(spec, value), normalized: false };
    }
    return payload;
  };

  const runtime: WamRuntime = {
    source,
    url,
    module: instance,
    node: wamNode,
    name: name.slice(0, 48),
    vendor: vendor.slice(0, 32),
    specs,
    specById,
    canAutomate: (() => {
      try {
        return typeof wamNode.scheduleEvents === 'function';
      } catch {
        return false;
      }
    })(),
    async setParam(id, value) {
      try {
        const payload = toPayload({ [id]: value });
        if (!payload[id]) return;
        await wamNode.setParameterValues(payload);
      } catch (err) {
        console.warn('WAM setParam failed (isolated)', url, err);
      }
    },
    async setParams(values) {
      try {
        const payload = toPayload(values);
        if (Object.keys(payload).length === 0) return;
        await wamNode.setParameterValues(payload);
      } catch (err) {
        console.warn('WAM setParams failed (isolated)', url, err);
      }
    },
    scheduleAutomation(id, value, time) {
      try {
        if (typeof wamNode.scheduleEvents !== 'function') return;
        wamNode.scheduleEvents({ type: 'wam-automation', time, data: { id, value, normalized: false } });
      } catch (err) {
        console.warn('WAM scheduleAutomation failed (isolated)', url, err);
      }
    },
    automate(id, value, time) {
      if (runtime.canAutomate) {
        runtime.scheduleAutomation(id, value, time);
        return;
      }
      // Plugins without an automation event input still follow the lane through setParameterValues.
      void runtime.setParam(id, value).catch(() => undefined);
    },
    sendMidi(bytes, time) {
      scheduleMidi(bytes, time);
    },
    noteOn(pitch, velocity, time) {
      const p = Math.max(0, Math.min(127, Math.round(pitch)));
      const v = Math.max(1, Math.min(127, Math.round(velocity)));
      scheduleMidi([0x90, p, v], time);
    },
    noteOff(pitch, time) {
      const p = Math.max(0, Math.min(127, Math.round(pitch)));
      scheduleMidi([0x80, p, 0], time);
    },
    allNotesOff(time) {
      scheduleMidi([0xb0, 123, 0], time);
    },
    clearEvents() {
      try {
        const pending = wamNode.clearEvents?.();
        if (pending && typeof (pending as Promise<unknown>).then === 'function') {
          (pending as Promise<unknown>).catch(() => undefined);
        }
      } catch {
        // The plugin does not support clearing events.
      }
    },
    async readParams() {
      try {
        const result = await withTimeout(wamNode.getParameterValues(false), MESSAGE_TIMEOUT_MS, 'Parameter read timed out.');
        const values: WamParamValueMap = {};
        for (const spec of specs) {
          const entry = result?.[spec.id];
          if (entry && Number.isFinite(entry.value)) values[spec.id] = entry.value;
        }
        return values;
      } catch {
        return {};
      }
    },
    destroy() {
      safelyDestroy(wamNode);
    },
  };

  if (Object.keys(initialParams).length > 0) {
    try {
      await withTimeout(runtime.setParams(initialParams), MESSAGE_TIMEOUT_MS, 'Parameter restore timed out.');
    } catch (err) {
      console.warn('WAM initial parameters were not applied', url, err);
    }
  }

  return runtime;
}
