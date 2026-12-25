/**
 * PocketProd MAD EQ4 - local WAM 2.0 eight-band parametric and dynamic EQ.
 * Eight stereo RBJ biquad bands with per-band dynamic compression/expansion and a
 * high-DPI 60 fps live FFT spectrum analyzer. Double-click the graph to add a node,
 * drag nodes for frequency and gain, scroll or pinch for Q.
 * Source for /plugins/mad-eq4/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createKnob, createButtonRow, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#a78bfa';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.mad-eq4',
  name: 'PocketProd MAD EQ4',
  vendor: 'PocketProd.',
  description: 'Eight-band parametric and dynamic EQ with draggable nodes on a high-resolution live spectrum analyzer.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'eq', 'equalizer', 'parametric', 'dynamic'],
  isInstrument: false,
  website: '',
  hasAudioInput: true,
  hasAudioOutput: true,
  hasAutomationInput: true,
  hasAutomationOutput: false,
  hasMidiInput: false,
  hasMidiOutput: false,
  hasOscInput: false,
  hasOscOutput: false,
  hasSysexInput: false,
  hasSysexOutput: false,
  hasMpeInput: false,
  hasMpeOutput: false,
};

// Serialized into the AudioWorklet scope. Must be fully self-contained.
const getMadEq4Processor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;
  const FREQ_DEFAULTS = [60, 180, 500, 1400, 3600, 7500, 12000, 17000];
  const TYPE_DEFAULTS = [1, 0, 0, 2, 0, 0, 0, 0];

  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

  const biquadCoefs = (type, freq, gainDb, q, sr) => {
    const f = clampNum(freq, 20, sr * 0.45);
    const w0 = (TAU * f) / sr;
    const cos = Math.cos(w0);
    const sin = Math.sin(w0);
    const safeQ = Math.max(0.1, q);
    let b0 = 1;
    let b1 = 0;
    let b2 = 0;
    let a0 = 1;
    let a1 = 0;
    let a2 = 0;
    const A = Math.pow(10, gainDb / 40);
    if (type === 1 || type === 2) {
      // Shelves with S = 1.
      const alpha = (sin / 2) * Math.SQRT2;
      const sqrtA = Math.sqrt(A);
      if (type === 1) {
        b0 = A * (A + 1 - (A - 1) * cos + 2 * sqrtA * alpha);
        b1 = 2 * A * (A - 1 - (A + 1) * cos);
        b2 = A * (A + 1 - (A - 1) * cos - 2 * sqrtA * alpha);
        a0 = A + 1 + (A - 1) * cos + 2 * sqrtA * alpha;
        a1 = -2 * (A - 1 + (A + 1) * cos);
        a2 = A + 1 + (A - 1) * cos - 2 * sqrtA * alpha;
      } else {
        b0 = A * (A + 1 + (A - 1) * cos + 2 * sqrtA * alpha);
        b1 = -2 * A * (A - 1 + (A + 1) * cos);
        b2 = A * (A + 1 + (A - 1) * cos - 2 * sqrtA * alpha);
        a0 = A + 1 - (A - 1) * cos + 2 * sqrtA * alpha;
        a1 = 2 * (A - 1 - (A + 1) * cos);
        a2 = A + 1 - (A - 1) * cos - 2 * sqrtA * alpha;
      }
    } else if (type === 3 || type === 4) {
      const qq = clampNum(safeQ * 0.707, 0.3, 6);
      const alpha = sin / (2 * qq);
      if (type === 3) {
        b0 = (1 + cos) / 2;
        b1 = -(1 + cos);
        b2 = b0;
      } else {
        b0 = (1 - cos) / 2;
        b1 = 1 - cos;
        b2 = b0;
      }
      a0 = 1 + alpha;
      a1 = -2 * cos;
      a2 = 1 - alpha;
    } else if (type === 5) {
      const alpha = sin / (2 * safeQ);
      b0 = 1;
      b1 = -2 * cos;
      b2 = 1;
      a0 = 1 + alpha;
      a1 = -2 * cos;
      a2 = 1 - alpha;
    } else {
      // Bell / peaking.
      const alpha = sin / (2 * safeQ);
      b0 = 1 + alpha * A;
      b1 = -2 * cos;
      b2 = 1 - alpha * A;
      a0 = 1 + alpha / A;
      a1 = -2 * cos;
      a2 = 1 - alpha / A;
    }
    const inv = 1 / a0;
    return [b0 * inv, b1 * inv, b2 * inv, a1 * inv, a2 * inv];
  };

  class PocketProdMadEq4Processor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
      this._sr = 48000;
      this._coef = new Float32Array(40);
      this._active = new Uint8Array(8);
      this._type = new Uint8Array(8);
      this._dynMode = new Uint8Array(8);
      this._thresh = new Float32Array(8);
      this._z = new Float32Array(32);
      this._env = new Float32Array(8);
      this._envDb = new Float32Array(8);
      this._grDb = new Float32Array(8);
      this._grTarget = new Float32Array(8);
      this._dynGain = new Float32Array(8);
      this._outGain = 1;
      this._blockCount = 0;
    }

    _generateWamParameterInfo() {
      const params = {
        out: new WamParameterInfo('out', {
          type: 'float',
          label: 'Output',
          defaultValue: 0,
          minValue: 0,
          maxValue: 12,
          units: 'dB',
        }),
      };
      for (let i = 0; i < 8; i++) {
        const p = `b${i}`;
        const n = i + 1;
        params[`${p}Freq`] = new WamParameterInfo(`${p}Freq`, {
          type: 'float',
          label: `Band ${n} Freq`,
          defaultValue: FREQ_DEFAULTS[i],
          minValue: 20,
          maxValue: 20000,
          exponent: 0.4,
          units: 'Hz',
        });
        params[`${p}Gain`] = new WamParameterInfo(`${p}Gain`, {
          type: 'float',
          label: `Band ${n} Gain`,
          defaultValue: 0,
          minValue: -18,
          maxValue: 18,
          units: 'dB',
        });
        params[`${p}Q`] = new WamParameterInfo(`${p}Q`, {
          type: 'float',
          label: `Band ${n} Q`,
          defaultValue: 1,
          minValue: 0.2,
          maxValue: 12,
          units: '',
        });
        params[`${p}Type`] = new WamParameterInfo(`${p}Type`, {
          type: 'choice',
          label: `Band ${n} Type`,
          defaultValue: TYPE_DEFAULTS[i],
          minValue: 0,
          maxValue: 5,
          choices: ['Bell', 'Low Shelf', 'High Shelf', 'Low Cut', 'High Cut', 'Notch'],
        });
        params[`${p}Dyn`] = new WamParameterInfo(`${p}Dyn`, {
          type: 'choice',
          label: `Band ${n} Dynamic`,
          defaultValue: 0,
          minValue: 0,
          maxValue: 2,
          choices: ['Off', 'Comp', 'Expand'],
        });
        params[`${p}Thresh`] = new WamParameterInfo(`${p}Thresh`, {
          type: 'float',
          label: `Band ${n} Threshold`,
          defaultValue: -24,
          minValue: -60,
          maxValue: 0,
          units: 'dB',
        });
        params[`${p}On`] = new WamParameterInfo(`${p}On`, {
          type: 'boolean',
          label: `Band ${n} On`,
          defaultValue: i < 4 ? 1 : 0,
          minValue: 0,
          maxValue: 1,
          discreteStep: 1,
        });
      }
      return params;
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._coef = new Float32Array(40);
      this._active = new Uint8Array(8);
      this._type = new Uint8Array(8);
      this._dynMode = new Uint8Array(8);
      this._thresh = new Float32Array(8);
      this._z = new Float32Array(32);
      for (let b = 0; b < 8; b++) {
        this._env[b] = 0;
        this._envDb[b] = -120;
        this._grDb[b] = 0;
        this._grTarget[b] = 0;
        this._dynGain[b] = 1;
      }
      this._outGain = 1;
      this._blockCount = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const v = (id) => p[id].values[startSample];

      const coef = this._coef;
      const active = this._active;
      const types = this._type;
      const dynMode = this._dynMode;
      const thresh = this._thresh;
      const z = this._z;

      for (let b = 0; b < 8; b++) {
        const pre = `b${b}`;
        const on = v(`${pre}On`) >= 0.5;
        active[b] = on ? 1 : 0;
        if (!on) {
          z[b * 4] = 0;
          z[b * 4 + 1] = 0;
          z[b * 4 + 2] = 0;
          z[b * 4 + 3] = 0;
          this._env[b] = 0;
          this._envDb[b] = -120;
          this._grDb[b] = 0;
          this._grTarget[b] = 0;
          this._dynGain[b] = 1;
          dynMode[b] = 0;
          continue;
        }
        const type = clampNum(Math.round(v(`${pre}Type`)), 0, 5);
        types[b] = type;
        const c = biquadCoefs(type, v(`${pre}Freq`), v(`${pre}Gain`), v(`${pre}Q`), sr);
        coef[b * 5] = c[0];
        coef[b * 5 + 1] = c[1];
        coef[b * 5 + 2] = c[2];
        coef[b * 5 + 3] = c[3];
        coef[b * 5 + 4] = c[4];
        dynMode[b] = clampNum(Math.round(v(`${pre}Dyn`)), 0, 2);
        thresh[b] = clampNum(v(`${pre}Thresh`), -60, 0);
        if (dynMode[b] === 0) {
          this._grTarget[b] = 0;
          this._grDb[b] = 0;
          this._dynGain[b] = 1;
          this._envDb[b] = -120;
          this._env[b] = 0;
        }
      }
      this._outGain = Math.pow(10, clampNum(v('out'), 0, 12) / 20);

      const hasInput = Boolean(input && input.length > 0);
      const inChannels = hasInput ? input.length : 0;
      const channels = Math.min(2, output.length);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && inChannels > 1 ? input[1] : inL;

      const att = 1 - Math.exp(-1 / (0.008 * sr));
      const rel = 1 - Math.exp(-1 / (0.12 * sr));
      const grCoef = 1 - Math.exp(-1 / (0.004 * sr));
      const outGain = this._outGain;
      const env = this._env;
      const envDb = this._envDb;
      const grDb = this._grDb;
      const grTarget = this._grTarget;
      const dynGain = this._dynGain;
      let counter = 0;

      for (let n = startSample; n < endSample; n++) {
        let xL = inL ? inL[n] : 0;
        let xR = inR ? inR[n] : xL;
        if (!Number.isFinite(xL)) xL = 0;
        if (!Number.isFinite(xR)) xR = 0;
        const checkDyn = (counter & 15) === 0;
        counter++;

        for (let b = 0; b < 8; b++) {
          if (!active[b]) continue;
          const co = b * 5;
          const c0 = coef[co];
          const c1 = coef[co + 1];
          const c2 = coef[co + 2];
          const a1 = coef[co + 3];
          const a2 = coef[co + 4];

          const ziL = b * 4;
          let z1 = z[ziL];
          let z2 = z[ziL + 1];
          let yL = c0 * xL + z1;
          z1 = c1 * xL - a1 * yL + z2;
          z2 = c2 * xL - a2 * yL;
          z[ziL] = z1;
          z[ziL + 1] = z2;

          const ziR = ziL + 2;
          z1 = z[ziR];
          z2 = z[ziR + 1];
          let yR = c0 * xR + z1;
          z1 = c1 * xR - a1 * yR + z2;
          z2 = c2 * xR - a2 * yR;
          z[ziR] = z1;
          z[ziR + 1] = z2;

          const mode = dynMode[b];
          if (mode === 0) {
            xL = yL;
            xR = yR;
            continue;
          }
          const absL = yL < 0 ? -yL : yL;
          const absR = yR < 0 ? -yR : yR;
          const peak = absL > absR ? absL : absR;
          const prev = env[b];
          const nextEnv = peak > prev ? prev + (peak - prev) * att : prev + (peak - prev) * rel;
          env[b] = Number.isFinite(nextEnv) ? nextEnv : 0;
          if (checkDyn) {
            const e = env[b];
            const eDb = 20 * Math.log10(e + 1e-9);
            envDb[b] = eDb < -120 ? -120 : eDb;
            const th = thresh[b];
            let target = 0;
            if (mode === 1) {
              if (eDb > th) target = -(eDb - th) * (1 - 1 / 3.5);
            } else if (eDb < th) {
              target = -(th - eDb) * 0.6;
            }
            target = clampNum(target, -18, 0);
            grTarget[b] = target;
          }
          let g = dynGain[b];
          const targetGain = Math.pow(10, grTarget[b] / 20);
          g += (targetGain - g) * grCoef;
          if (!Number.isFinite(g)) g = 1;
          dynGain[b] = g;
          grDb[b] = 20 * Math.log10(g + 1e-9);
          xL = yL * g;
          xR = yR * g;
        }

        let outL = xL * outGain;
        let outR = xR * outGain;
        if (!Number.isFinite(outL)) outL = 0;
        if (!Number.isFinite(outR)) outR = 0;
        outL = outL > 2 ? 2 : outL < -2 ? -2 : outL;
        outR = outR > 2 ? 2 : outR < -2 ? -2 : outR;
        if (channels > 0) output[0][n] = outL;
        if (channels > 1) output[1][n] = outR;
      }

      this._blocks++;
      if (this._blocks >= 6) {
        this._blocks = 0;
        const bands = [];
        for (let b = 0; b < 8; b++) {
          bands.push({
            levelDb: active[b] && dynMode[b] !== 0 ? this._envDb[b] : -120,
            grDb: active[b] && dynMode[b] !== 0 ? clampNum(this._grDb[b], -24, 0) : 0,
          });
        }
        try {
          this.port.postMessage({ __ppMeter: { bands } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdMadEq4Processor) {
    ModuleScope.PocketProdMadEq4Processor = PocketProdMadEq4Processor;
    try {
      worklet.registerProcessor(moduleId, PocketProdMadEq4Processor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdMadEq4Processor;
};

class PocketProdMadEq4Node extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getMadEq4Processor, moduleId);
  }

  constructor(module) {
    super(module, {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      channelCount: 2,
      channelCountMode: 'explicit',
      channelInterpretation: 'speakers',
      processorOptions: {},
    });
    this._meterState = {
      bands: Array.from({ length: 8 }, () => ({ levelDb: -120, grDb: 0 })),
    };
    this._analyser = null;
    this.port.addEventListener('message', (event) => {
      const data = event.data;
      if (data && data.__ppMeter) this._meterState = data.__ppMeter;
    });
  }

  getMeterState() {
    return this._meterState;
  }

  /** Analyser tapped from the EQ output for the GUI spectrum canvas. */
  getAnalyser() {
    if (!this._analyser) {
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.8;
      analyser.minDecibels = -100;
      analyser.maxDecibels = -10;
      this.connect(analyser);
      this._analyser = analyser;
    }
    return this._analyser;
  }

  async setParameterValues(parameterValues) {
    await super.setParameterValues(parameterValues);
    for (const id of Object.keys(parameterValues)) {
      this._onEvent({ type: 'wam-automation', data: parameterValues[id] });
    }
  }

  async setState(state) {
    await super.setState(state);
    if (state && state.parameterValues) {
      for (const id of Object.keys(state.parameterValues)) {
        this._onEvent({ type: 'wam-automation', data: state.parameterValues[id] });
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* GUI-only helpers                                                    */
/* ------------------------------------------------------------------ */

const TAU = 6.283185307179586;
const BAND_COLORS = ['#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399', '#22d3ee', '#60a5fa', '#c084fc'];
const TYPE_NAMES = ['Bell', 'Lo Shelf', 'Hi Shelf', 'Lo Cut', 'Hi Cut', 'Notch'];
const TYPE_SHORT = ['Bell', 'Low Shelf', 'High Shelf', 'Low Cut', 'High Cut', 'Notch'];
const FREQ_MIN = 20;
const FREQ_MAX = 20000;
const LOG_RANGE = Math.log(FREQ_MAX / FREQ_MIN);
const DB_RANGE = 18;
const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const freqToNorm = (f) => clamp(Math.log(clamp(f, FREQ_MIN, FREQ_MAX) / FREQ_MIN) / LOG_RANGE, 0, 1);
const normToFreq = (t) => FREQ_MIN * Math.exp(clamp(t, 0, 1) * LOG_RANGE);
const formatFreq = (f) => (f >= 1000 ? `${(f / 1000).toFixed(f >= 10000 ? 1 : 2)} kHz` : `${Math.round(f)} Hz`);

function rbjCoeffs(type, freq, gainDb, q, sr) {
  const f = clamp(freq, 20, sr * 0.45);
  const w0 = (TAU * f) / sr;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  const safeQ = Math.max(0.1, q);
  let b0 = 1;
  let b1 = 0;
  let b2 = 0;
  let a0 = 1;
  let a1 = 0;
  let a2 = 0;
  const A = Math.pow(10, gainDb / 40);
  if (type === 1 || type === 2) {
    const alpha = (sin / 2) * Math.SQRT2;
    const sqrtA = Math.sqrt(A);
    if (type === 1) {
      b0 = A * (A + 1 - (A - 1) * cos + 2 * sqrtA * alpha);
      b1 = 2 * A * (A - 1 - (A + 1) * cos);
      b2 = A * (A + 1 - (A - 1) * cos - 2 * sqrtA * alpha);
      a0 = A + 1 + (A - 1) * cos + 2 * sqrtA * alpha;
      a1 = -2 * (A - 1 + (A + 1) * cos);
      a2 = A + 1 + (A - 1) * cos - 2 * sqrtA * alpha;
    } else {
      b0 = A * (A + 1 + (A - 1) * cos + 2 * sqrtA * alpha);
      b1 = -2 * A * (A - 1 + (A + 1) * cos);
      b2 = A * (A + 1 + (A - 1) * cos - 2 * sqrtA * alpha);
      a0 = A + 1 - (A - 1) * cos + 2 * sqrtA * alpha;
      a1 = 2 * (A - 1 - (A + 1) * cos);
      a2 = A + 1 - (A - 1) * cos - 2 * sqrtA * alpha;
    }
  } else if (type === 3 || type === 4) {
    const qq = clamp(safeQ * 0.707, 0.3, 6);
    const alpha = sin / (2 * qq);
    if (type === 3) {
      b0 = (1 + cos) / 2;
      b1 = -(1 + cos);
      b2 = b0;
    } else {
      b0 = (1 - cos) / 2;
      b1 = 1 - cos;
      b2 = b0;
    }
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  } else if (type === 5) {
    const alpha = sin / (2 * safeQ);
    b0 = 1;
    b1 = -2 * cos;
    b2 = 1;
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  } else {
    const alpha = sin / (2 * safeQ);
    b0 = 1 + alpha * A;
    b1 = -2 * cos;
    b2 = 1 - alpha * A;
    a0 = 1 + alpha / A;
    a1 = -2 * cos;
    a2 = 1 - alpha / A;
  }
  const inv = 1 / a0;
  return [b0 * inv, b1 * inv, b2 * inv, a1 * inv, a2 * inv];
}

function magnitudeDb(co, freq, sr) {
  const w = (TAU * clamp(freq, 1, sr * 0.49)) / sr;
  const cos1 = Math.cos(w);
  const cos2 = Math.cos(2 * w);
  const b0 = co[0];
  const b1 = co[1];
  const b2 = co[2];
  const a1 = co[3];
  const a2 = co[4];
  const num = b0 * b0 + b1 * b1 + b2 * b2 + 2 * (b0 * b1 + b1 * b2) * cos1 + 2 * b0 * b2 * cos2;
  const den = 1 + a1 * a1 + a2 * a2 + 2 * (a1 + a1 * a2) * cos1 + 2 * a2 * cos2;
  if (num <= 1e-12 || den <= 1e-12) return -60;
  return 10 * Math.log10(num / den);
}

export default class PocketProdMadEq4Plugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdMadEq4Node.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdMadEq4Node(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('MAD EQ4 GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id, fallback = 0) => {
      const val = values[id]?.value;
      if (Number.isFinite(val)) return val;
      const def = infos.get(id)?.defaultValue;
      return Number.isFinite(def) ? def : fallback;
    };
    const send = (id, value) => {
      const payload = { [id]: { id, value, normalized: false } };
      Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
    };

    const defaultFreqs = [60, 180, 500, 1400, 3600, 7500, 12000, 17000];
    const defaultTypes = [1, 0, 0, 2, 0, 0, 0, 0];
    const bandState = Array.from({ length: 8 }, (_, i) => ({
      freq: initial(`b${i}Freq`, defaultFreqs[i]),
      gain: initial(`b${i}Gain`, 0),
      q: initial(`b${i}Q`, 1),
      type: clamp(Math.round(initial(`b${i}Type`, defaultTypes[i])), 0, 5),
      dyn: clamp(Math.round(initial(`b${i}Dyn`, 0)), 0, 2),
      thresh: initial(`b${i}Thresh`, -24),
      on: initial(`b${i}On`, i < 4 ? 1 : 0) >= 0.5,
    }));
    let selected = 0;

    ensureGuiStyles('pp-mad-gui-css', `
      .pp-mad-root { --wgk-ink:#eef1fb; --wgk-ink-soft:#8b92ad; --wgk-line:rgba(196,181,253,0.2); gap:7px; }
      .pp-mad-root .pp-wgk-head { padding:2px 4px 0; }
      .pp-mad-root .pp-wgk-title { font-size:19px; letter-spacing:0.05em; }
      .pp-mad-root .pp-wgk-kicker { color:#8b92ad; }
      .pp-mad-topline { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:2px 8px; min-width:0; padding:0 5px; font-family:"JetBrains Mono",ui-monospace,monospace; font-size:8px; line-height:1.35; }
      .pp-mad-count { flex:none; color:#c4b5fd; font-weight:700; white-space:nowrap; }
      .pp-mad-hint { min-width:0; color:#8087a3; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .pp-mad-graph-wrap { position:relative; width:100%; min-width:0; border-radius:16px; overflow:hidden; background:radial-gradient(110% 95% at 50% 0%, rgba(76,29,149,0.26), rgba(4,6,12,0.97) 72%); box-shadow:inset 0 0 0 1px rgba(167,139,250,0.13), inset 0 12px 30px rgba(0,0,0,0.42), 0 8px 20px rgba(0,0,0,0.35); }
      .pp-mad-graph-wrap::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(118deg, rgba(255,255,255,0.075), transparent 26%, transparent 72%, rgba(167,139,250,0.05)); }
      .pp-mad-canvas { display:block; width:100%; height:clamp(300px, 78vw, 372px); border:0; border-radius:0; background:transparent; touch-action:none; cursor:crosshair; }
      .pp-mad-pill { position:relative; z-index:4; width:calc(100% - 14px); margin:-20px auto 0; display:flex; flex-direction:column; gap:6px; min-width:0; padding:8px 9px; border-radius:16px; border:1px solid rgba(196,181,253,0.26); background:linear-gradient(180deg, rgba(23,21,40,0.9), rgba(8,9,18,0.95)); box-shadow:0 12px 28px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
      .pp-mad-pill-head { display:flex; flex-wrap:wrap; align-items:center; gap:4px 7px; min-width:0; }
      .pp-mad-band-dot { flex:none; width:8px; height:8px; border-radius:50%; }
      .pp-mad-band-title { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:"JetBrains Mono",ui-monospace,monospace; font-size:8.5px; font-weight:700; color:#f1eefe; }
      .pp-mad-on-btn { flex:none; min-width:46px; min-height:30px; padding:0 10px; border-radius:999px; border:1px solid rgba(255,255,255,0.14); background:rgba(255,255,255,0.05); color:#d7dce5; font-family:inherit; font-size:8px; font-weight:700; letter-spacing:0.1em; cursor:pointer; touch-action:manipulation; }
      .pp-mad-type-row .pp-wgk-btn { min-height:30px; padding:0 2px; font-size:7.5px; border-radius:7px; }
      .pp-mad-pill-grid { display:grid; grid-template-columns:minmax(0,0.88fr) minmax(0,1.12fr); gap:7px; align-items:start; min-width:0; }
      .pp-mad-dyn { display:flex; flex-direction:column; gap:3px; min-width:0; }
      .pp-mad-mini-label { font-size:7px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#8b92ad; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-mad-dyn .pp-wgk-btn { min-height:29px; padding:0 2px; font-size:7.5px; border-radius:7px; }
      .pp-mad-sliders { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:4px 7px; min-width:0; }
      .pp-mad-slider { display:flex; flex-direction:column; gap:1px; min-width:0; }
      .pp-mad-slider-top { display:flex; align-items:baseline; justify-content:space-between; gap:4px; min-width:0; font-size:7.5px; line-height:1.25; }
      .pp-mad-slider-top span:first-child { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:700; color:#a5acc7; }
      .pp-mad-slider-top span:last-child { flex:none; white-space:nowrap; font-family:"JetBrains Mono",ui-monospace,monospace; color:#c4b5fd; }
      .pp-mad-slider input[type=range] { width:100%; min-width:0; height:24px; margin:0; cursor:pointer; touch-action:pan-y; }
      .pp-mad-meter-line { font-family:"JetBrains Mono",ui-monospace,monospace; font-size:7.5px; color:#8b92ad; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-mad-footer { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:9px; min-width:0; padding:0 4px 2px; }
      .pp-mad-chips { display:grid; grid-template-columns:repeat(8,minmax(0,1fr)); gap:3px; min-width:0; }
      .pp-mad-chip { min-width:0; min-height:34px; padding:0; border-radius:9px; border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.035); font-family:"JetBrains Mono",ui-monospace,monospace; font-size:9.5px; font-weight:700; color:#6f7890; cursor:pointer; touch-action:manipulation; }
      .pp-mad-out { width:62px; min-width:0; }
      .pp-mad-out .pp-wgk-knob-value { font-size:7.5px; padding:1px 3px; }
      @media (max-width: 330px) {
        .pp-mad-pill-grid { grid-template-columns:minmax(0,1fr); }
        .pp-mad-hint { white-space:normal; }
      }
    `);

    const face = createFaceplate({
      title: 'MAD EQ4',
      subtitle: '8-BAND DYNAMIC EQ',
      variant: 'glass',
      accent: ACCENT,
      borderless: true,
      screws: false,
      brand: 'PocketProd · Spectral EQ',
      presetId: DESCRIPTOR.identifier,
      presets: [
        {
          name: 'Vocal Air & Presence',
          values: {
            out: 0.5,
            b0Freq: 85, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 300, b1Gain: -2, b1Q: 1.2, b1Type: 0, b1On: 1,
            b2Freq: 2800, b2Gain: 2.5, b2Q: 0.9, b2Type: 0, b2On: 1,
            b3Freq: 11000, b3Gain: 4.5, b3Q: 0.7, b3Type: 2, b3On: 1,
            b4Freq: 6500, b4Gain: -2.5, b4Q: 2, b4Type: 0, b4Dyn: 1, b4Thresh: -32, b4On: 1,
          },
        },
        {
          name: 'Mud Cut 300Hz',
          values: {
            out: 0,
            b0Freq: 32, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 300, b1Gain: -5.5, b1Q: 1.4, b1Type: 0, b1On: 1,
            b2Freq: 900, b2Gain: 0.5, b2Q: 1, b2Type: 0, b2On: 1,
            b3Freq: 8000, b3Gain: 1.5, b3Q: 0.7, b3Type: 2, b3On: 1,
          },
        },
        {
          name: '808 Sub Sculpt',
          values: {
            out: 0.5,
            b0Freq: 26, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 52, b1Gain: 5, b1Q: 1.2, b1Type: 0, b1On: 1,
            b2Freq: 180, b2Gain: -2.5, b2Q: 1.2, b2Type: 0, b2On: 1,
            b3Freq: 2500, b3Gain: 2, b3Q: 1, b3Type: 0, b3On: 1,
          },
        },
        {
          name: 'De-Harsh',
          values: {
            out: 0,
            b0Freq: 85, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 320, b1Gain: -1, b1Q: 1.2, b1Type: 0, b1On: 1,
            b2Freq: 3800, b2Gain: -4.5, b2Q: 1.8, b2Type: 0, b2Dyn: 1, b2Thresh: -34, b2On: 1,
            b3Freq: 7200, b3Gain: -2.5, b3Q: 2.2, b3Type: 0, b3Dyn: 1, b3Thresh: -36, b3On: 1,
            b4Freq: 12500, b4Gain: 2, b4Q: 0.7, b4Type: 2, b4On: 1,
          },
        },
        {
          name: 'Drum Punch',
          values: {
            out: 1.5,
            b0Freq: 30, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 75, b1Gain: 3.5, b1Q: 0.8, b1Type: 1, b1On: 1,
            b2Freq: 380, b2Gain: -3.5, b2Q: 1.4, b2Type: 0, b2On: 1,
            b3Freq: 4500, b3Gain: 2.5, b3Q: 1.2, b3Type: 0, b3On: 1,
            b4Freq: 9000, b4Gain: 2.5, b4Q: 0.7, b4Type: 2, b4On: 1,
          },
        },
        {
          name: 'Warm Low End',
          values: {
            out: 0,
            b0Freq: 30, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 95, b1Gain: 2.5, b1Q: 0.7, b1Type: 1, b1On: 1,
            b2Freq: 240, b2Gain: -1.5, b2Q: 1, b2Type: 0, b2On: 1,
            b3Freq: 900, b3Gain: -1, b3Q: 1, b3Type: 0, b3On: 1,
            b4Freq: 9000, b4Gain: 1.5, b4Q: 0.7, b4Type: 2, b4On: 1,
          },
        },
        {
          name: 'Broadcast Voice',
          values: {
            out: 2,
            b0Freq: 95, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 200, b1Gain: -3, b1Q: 1.1, b1Type: 0, b1On: 1,
            b2Freq: 1300, b2Gain: 1.5, b2Q: 1, b2Type: 0, b2On: 1,
            b3Freq: 7000, b3Gain: 2.5, b3Q: 0.7, b3Type: 2, b3On: 1,
            b4Freq: 4200, b4Gain: -3, b4Q: 2, b4Type: 0, b4Dyn: 1, b4Thresh: -30, b4On: 1,
            b5Freq: 7800, b5Gain: -4, b5Q: 2.2, b5Type: 0, b5Dyn: 1, b5Thresh: -34, b5On: 1,
          },
        },
        {
          name: 'Clean Low Cut',
          values: {
            out: 0,
            b0Freq: 100, b0Gain: 0, b0Q: 0.7, b0Type: 3, b0On: 1,
            b1Freq: 250, b1Gain: -1, b1Q: 1.2, b1Type: 0, b1On: 1,
            b2Freq: 12000, b2Gain: 1.5, b2Q: 0.7, b2Type: 2, b2On: 1,
          },
        },
      ],
    });
    const root = face.root;
    root.classList.add('pp-mad-root');
    root.style.minWidth = '0';
    // Detached helper knobs register every band parameter with the preset bar; editing stays on the canvas.
    const bandKnobs = new Map();
    for (let i = 0; i < 8; i++) {
      for (const key of ['Freq', 'Gain', 'Q', 'Type', 'Dyn', 'Thresh', 'On']) {
        const id = `b${i}${key}`;
        const info = infos.get(id);
        if (!info) continue;
        bandKnobs.set(
          id,
          createKnob(node, info, initial(id), { accent: ACCENT, label: `Band ${i + 1} ${key}`, showLabel: false, showValue: false }),
        );
      }
    }

    const topline = document.createElement('div');
    topline.className = 'pp-mad-topline';
    const bandCountEl = document.createElement('span');
    bandCountEl.className = 'pp-mad-count';
    bandCountEl.textContent = '4 / 8 bands';
    const hintEl = document.createElement('span');
    hintEl.className = 'pp-mad-hint';
    hintEl.textContent = 'Double-click: add node · drag: freq/gain · scroll/pinch: Q';
    topline.append(bandCountEl, hintEl);
    face.body.appendChild(topline);

    const graphWrap = document.createElement('div');
    graphWrap.className = 'pp-mad-graph-wrap';
    const canvas = document.createElement('canvas');
    canvas.className = 'pp-mad-canvas';
    canvas.setAttribute('aria-label', 'MAD EQ4 dark glass spectrum analyzer and EQ graph');
    graphWrap.appendChild(canvas);
    face.body.appendChild(graphWrap);
    const ctx = canvas.getContext('2d');

    let statusTimer = 0;
    let alive = true;
    const hintDefault = 'Double-click: add node · drag: freq/gain · scroll/pinch: Q';
    const flashStatus = (text) => {
      hintEl.textContent = text;
      if (statusTimer) window.clearTimeout(statusTimer);
      statusTimer = window.setTimeout(() => {
        if (alive) hintEl.textContent = hintDefault;
      }, 1700);
    };

    /* ---------------- Floating contextual band control pill ---------------- */
    const editor = document.createElement('div');
    editor.className = 'pp-mad-pill';
    const editorHead = document.createElement('div');
    editorHead.className = 'pp-mad-pill-head';
    const editorDot = document.createElement('span');
    editorDot.className = 'pp-mad-band-dot';
    const editorTitle = document.createElement('span');
    editorTitle.className = 'pp-mad-band-title';
    const onBtn = document.createElement('button');
    onBtn.type = 'button';
    onBtn.className = 'pp-mad-on-btn';
    onBtn.addEventListener('click', () => {
      const band = bandState[selected];
      band.on = !band.on;
      send(`b${selected}On`, band.on ? 1 : 0);
      paintAll();
    });
    editorHead.append(editorDot, editorTitle, onBtn);
    editor.appendChild(editorHead);

    const typeRow = createButtonRow(TYPE_NAMES, bandState[selected].type, {
      variant: 'segment',
      columns: 6,
      accent: ACCENT,
      ariaLabel: 'Band filter type',
      onChange: (index) => {
        const band = bandState[selected];
        band.type = index;
        if (index === 3 || index === 4 || index === 5) band.gain = 0;
        send(`b${selected}Type`, index);
        if (index === 3 || index === 4 || index === 5) send(`b${selected}Gain`, 0);
        paintAll();
      },
    });
    typeRow.el.classList.add('pp-mad-type-row');
    typeRow.el.querySelectorAll('button').forEach((btn, index) => {
      btn.title = TYPE_SHORT[index];
    });
    editor.appendChild(typeRow.el);

    const pillGrid = document.createElement('div');
    pillGrid.className = 'pp-mad-pill-grid';

    const dynWrap = document.createElement('div');
    dynWrap.className = 'pp-mad-dyn';
    const dynLabel = document.createElement('span');
    dynLabel.className = 'pp-mad-mini-label';
    dynLabel.textContent = 'DYNAMIC';
    const dynButtons = createButtonRow(['Off', 'Comp', 'Expand'], bandState[selected].dyn, {
      variant: 'segment',
      columns: 3,
      accent: '#f472b6',
      ariaLabel: 'Band dynamic mode',
      onChange: (index) => {
        bandState[selected].dyn = index;
        send(`b${selected}Dyn`, index);
        paintAll();
      },
    });
    dynWrap.append(dynLabel, dynButtons.el);

    const slidersWrap = document.createElement('div');
    slidersWrap.className = 'pp-mad-sliders';
    const makeSlider = (label, min, max, step, accent, onInput) => {
      const wrap = document.createElement('div');
      wrap.className = 'pp-mad-slider';
      const top = document.createElement('div');
      top.className = 'pp-mad-slider-top';
      const name = document.createElement('span');
      name.textContent = label;
      const valEl = document.createElement('span');
      top.append(name, valEl);
      const input = document.createElement('input');
      input.type = 'range';
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.setAttribute('aria-label', label);
      input.style.accentColor = accent;
      input.addEventListener('input', () => {
        const value = parseFloat(input.value);
        if (!Number.isFinite(value)) return;
        onInput(value);
      });
      wrap.append(top, input);
      return {
        el: wrap,
        set(value, text) {
          if (document.activeElement !== input) input.value = String(value);
          valEl.textContent = text;
        },
        setDisabled(disabled) {
          input.disabled = disabled;
          wrap.style.opacity = disabled ? '0.45' : '1';
        },
      };
    };
    const qSlider = makeSlider('Q', 0, 1000, 1, ACCENT, (pos) => {
      const band = bandState[selected];
      band.q = 0.2 * Math.pow(12 / 0.2, pos / 1000);
      send(`b${selected}Q`, Math.round(band.q * 1000) / 1000);
      paintEditor();
    });
    const threshSlider = makeSlider('Threshold', -60, 0, 1, '#f472b6', (value) => {
      const band = bandState[selected];
      band.thresh = value;
      send(`b${selected}Thresh`, value);
      paintEditor();
    });
    slidersWrap.append(qSlider.el, threshSlider.el);
    pillGrid.append(dynWrap, slidersWrap);
    editor.appendChild(pillGrid);

    const meterLine = document.createElement('div');
    meterLine.className = 'pp-mad-meter-line';
    meterLine.textContent = 'LEVEL — · GR 0.0 dB';
    editor.appendChild(meterLine);
    face.body.appendChild(editor);

    const footer = document.createElement('div');
    footer.className = 'pp-mad-footer';
    const chipRow = document.createElement('div');
    chipRow.className = 'pp-mad-chips';
    const chips = BAND_COLORS.map((color, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-mad-chip';
      btn.textContent = String(i + 1);
      btn.setAttribute('aria-label', `Select band ${i + 1}`);
      btn.addEventListener('click', () => {
        selected = i;
        paintAll();
      });
      chipRow.appendChild(btn);
      return btn;
    });
    const outKnob = createKnob(node, infos.get('out'), initial('out', 0), {
      size: 58,
      cap: 'obsidian',
      accent: '#c084fc',
      format: (v) => `+${v.toFixed(1)} dB`,
      label: 'Output',
    });
    const outWrap = document.createElement('div');
    outWrap.className = 'pp-mad-out';
    outWrap.appendChild(outKnob.el);
    footer.append(chipRow, outWrap);
    face.body.appendChild(footer);

    const paintEditor = () => {
      const band = bandState[selected];
      const color = BAND_COLORS[selected];
      editorDot.style.background = color;
      editorDot.style.boxShadow = `0 0 8px ${color}`;
      editorTitle.textContent = `Band ${selected + 1} · ${formatFreq(band.freq)} · ${band.gain >= 0 ? '+' : ''}${band.gain.toFixed(1)} dB · Q ${band.q.toFixed(2)}`;
      onBtn.textContent = band.on ? 'ON' : 'OFF';
      onBtn.style.borderColor = band.on ? color : 'rgba(255,255,255,0.14)';
      onBtn.style.background = band.on ? `color-mix(in srgb, ${color} 26%, rgba(8,10,18,0.8))` : 'rgba(255,255,255,0.05)';
      onBtn.style.color = band.on ? '#ffffff' : '#8d98ab';
      onBtn.style.boxShadow = band.on ? `0 0 10px color-mix(in srgb, ${color} 38%, transparent)` : 'none';
      onBtn.setAttribute('aria-pressed', String(band.on));
      typeRow.setIndex(band.type);
      dynButtons.setIndex(band.dyn);
      const qPos = Math.round((Math.log(clamp(band.q, 0.2, 12) / 0.2) / Math.log(12 / 0.2)) * 1000);
      qSlider.set(qPos, band.q.toFixed(2));
      qSlider.setDisabled(!band.on);
      threshSlider.set(band.thresh, `${band.thresh.toFixed(0)} dB`);
      threshSlider.setDisabled(!band.on || band.dyn === 0);
    };

    const paintChips = () => {
      let activeCount = 0;
      chips.forEach((btn, i) => {
        const band = bandState[i];
        if (band.on) activeCount++;
        const color = BAND_COLORS[i];
        btn.style.background = band.on ? `color-mix(in srgb, ${color} 34%, rgba(10,12,20,0.7))` : 'rgba(255,255,255,0.035)';
        btn.style.borderColor = i === selected ? '#f2ede2' : band.on ? color : 'rgba(255,255,255,0.09)';
        btn.style.color = band.on ? '#fff' : '#5b6678';
        btn.style.boxShadow = i === selected ? `0 0 12px ${color}, inset 0 1px 0 rgba(255,255,255,0.25)` : 'none';
        btn.setAttribute('aria-pressed', String(i === selected));
        btn.title = `Band ${i + 1}: ${band.on ? TYPE_SHORT[band.type] : 'off'}`;
      });
      bandCountEl.textContent = `${activeCount} / 8 bands`;
    };

    const paintAll = () => {
      paintChips();
      paintEditor();
    };
    paintAll();

    /* ---------------- Canvas drawing ---------------- */
    const analyser = typeof node.getAnalyser === 'function' ? node.getAnalyser() : null;
    let spectrumData = null;
    let dpr = 1;
    let cssW = 0;
    let cssH = 0;
    const PAD = { left: 28, right: 10, top: 14, bottom: 21 };
    let raf = 0;
    let lastMeterText = '';
    let chipClock = 0;

    const plot = () => {
      const w = Math.max(10, cssW - PAD.left - PAD.right);
      const h = Math.max(10, cssH - PAD.top - PAD.bottom);
      return {
        x0: PAD.left,
        y0: PAD.top,
        w,
        h,
        fx: (f) => PAD.left + freqToNorm(f) * w,
        fy: (db) => PAD.top + ((DB_RANGE - clamp(db, -DB_RANGE, DB_RANGE)) / (DB_RANGE * 2)) * h,
        dbInv: (y) => DB_RANGE - ((y - PAD.top) / h) * DB_RANGE * 2,
      };
    };

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(180, Math.round(rect.width || canvas.clientWidth || 340));
      const h = Math.max(180, Math.round(rect.height || canvas.clientHeight || 300));
      const nextDpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      if (w !== cssW || h !== cssH || nextDpr !== dpr) {
        cssW = w;
        cssH = h;
        dpr = nextDpr;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
    };

    const nodeGain = (band) => (band.type === 3 || band.type === 4 || band.type === 5 ? 0 : clamp(band.gain, -18, 18));

    const draw = () => {
      if (!alive) return;
      resizeCanvas();
      if (!ctx) {
        raf = requestAnimationFrame(draw);
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      const p = plot();
      const sr = node.context?.sampleRate || this.audioContext?.sampleRate || 48000;

      // Borderless dark glass backdrop.
      const aura = ctx.createRadialGradient(cssW * 0.5, -10, 10, cssW * 0.5, -10, cssH * 0.92);
      aura.addColorStop(0, 'rgba(124,58,237,0.2)');
      aura.addColorStop(0.55, 'rgba(34,211,238,0.045)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, cssW, cssH);
      ctx.strokeStyle = 'rgba(167,139,250,0.035)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = 1.5; y < cssH; y += 4) {
        ctx.moveTo(0, y);
        ctx.lineTo(cssW, y);
      }
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.rect(p.x0, p.y0, p.w, p.h);
      ctx.clip();

      // dB grid lines.
      ctx.font = '600 7.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      for (let db = -18; db <= 18; db += 9) {
        const y = p.fy(db);
        ctx.strokeStyle = db === 0 ? 'rgba(255,255,255,0.17)' : 'rgba(255,255,255,0.055)';
        ctx.lineWidth = db === 0 ? 1.2 : 1;
        ctx.beginPath();
        ctx.moveTo(p.x0, y);
        ctx.lineTo(p.x0 + p.w, y);
        ctx.stroke();
        ctx.fillStyle = db === 0 ? '#c4b5fd' : '#5d6780';
        ctx.textAlign = 'right';
        ctx.fillText(`${db > 0 ? '+' : ''}${db}`, p.x0 - 5, y);
      }

      // Frequency grid lines.
      const ticks = [50, 100, 200, 500, 1000, 2000, 5000, 10000];
      for (const f of ticks) {
        const x = p.fx(f);
        ctx.strokeStyle = 'rgba(255,255,255,0.045)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, p.y0);
        ctx.lineTo(x, p.y0 + p.h);
        ctx.stroke();
        if (f === 100 || f === 1000 || f === 10000) {
          ctx.fillStyle = '#6e7890';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.font = '600 7.5px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillText(f >= 1000 ? `${f / 1000}k` : `${f}`, x, p.y0 + p.h + 5);
        }
      }

      // Live 60 fps FFT with glowing multi-color fill.
      if (analyser) {
        if (!spectrumData || spectrumData.length !== analyser.frequencyBinCount) {
          spectrumData = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(spectrumData);
        const bins = spectrumData.length;
        const nyquist = sr / 2;
        const points = [];
        for (let x = 0; x <= p.w; x += 2) {
          const f = normToFreq(x / p.w);
          const binF = (f / nyquist) * (bins - 1);
          const b0 = Math.floor(binF);
          const frac = binF - b0;
          const a = spectrumData[Math.min(bins - 1, Math.max(0, b0))] || 0;
          const b = spectrumData[Math.min(bins - 1, Math.max(0, b0 + 1))] || 0;
          const value = (a + (b - a) * frac) / 255;
          points.push({ x: p.x0 + x, y: p.y0 + p.h - Math.pow(value, 1.12) * p.h });
        }
        ctx.beginPath();
        ctx.moveTo(p.x0, p.y0 + p.h);
        for (const pt of points) ctx.lineTo(pt.x, pt.y);
        ctx.lineTo(p.x0 + p.w, p.y0 + p.h);
        ctx.closePath();
        const specFill = ctx.createLinearGradient(0, p.y0, 0, p.y0 + p.h);
        specFill.addColorStop(0, 'rgba(167,139,250,0.42)');
        specFill.addColorStop(0.45, 'rgba(56,189,248,0.2)');
        specFill.addColorStop(1, 'rgba(34,211,238,0.02)');
        ctx.fillStyle = specFill;
        ctx.fill();

        const specLine = ctx.createLinearGradient(p.x0, 0, p.x0 + p.w, 0);
        specLine.addColorStop(0, '#22d3ee');
        specLine.addColorStop(0.36, '#818cf8');
        specLine.addColorStop(0.68, '#e879f9');
        specLine.addColorStop(1, '#fbbf24');
        ctx.save();
        ctx.shadowColor = 'rgba(167,139,250,0.75)';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = specLine;
        ctx.lineWidth = 2.1;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
          if (i === 0) ctx.moveTo(points[i].x, points[i].y);
          else ctx.lineTo(points[i].x, points[i].y);
        }
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
          if (i === 0) ctx.moveTo(points[i].x, points[i].y);
          else ctx.lineTo(points[i].x, points[i].y);
        }
        ctx.stroke();
      }

      // Combined EQ response curve with glowing fill.
      const activeBands = [];
      for (let i = 0; i < 8; i++) if (bandState[i].on) activeBands.push(i);
      const coefs = activeBands.map((i) => {
        const band = bandState[i];
        return rbjCoeffs(band.type, band.freq, band.gain, band.q, sr);
      });
      const zeroY = p.fy(0);
      ctx.beginPath();
      ctx.moveTo(p.x0, zeroY);
      for (let x = 0; x <= p.w; x += 2) {
        const f = normToFreq(x / p.w);
        let db = 0;
        for (let k = 0; k < coefs.length; k++) db += magnitudeDb(coefs[k], f, sr);
        ctx.lineTo(p.x0 + x, p.fy(db));
      }
      ctx.lineTo(p.x0 + p.w, zeroY);
      ctx.closePath();
      const eqFill = ctx.createLinearGradient(0, p.y0, 0, p.y0 + p.h);
      eqFill.addColorStop(0, 'rgba(196,181,253,0.22)');
      eqFill.addColorStop(0.5, 'rgba(129,140,248,0.1)');
      eqFill.addColorStop(1, 'rgba(34,211,238,0.03)');
      ctx.fillStyle = eqFill;
      ctx.fill();

      ctx.save();
      ctx.shadowColor = 'rgba(196,181,253,0.75)';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#ede9fe';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let started = false;
      for (let x = 0; x <= p.w; x += 2) {
        const f = normToFreq(x / p.w);
        let db = 0;
        for (let k = 0; k < coefs.length; k++) db += magnitudeDb(coefs[k], f, sr);
        const y = p.fy(db);
        if (!started) {
          ctx.moveTo(p.x0 + x, y);
          started = true;
        } else ctx.lineTo(p.x0 + x, y);
      }
      ctx.stroke();
      ctx.restore();

      ctx.restore(); // end clip

      // Glowing draggable nodes.
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : null;
      const meterBands = meter && Array.isArray(meter.bands) ? meter.bands : null;
      for (let i = 0; i < 8; i++) {
        const band = bandState[i];
        if (!band.on) continue;
        const color = BAND_COLORS[i];
        const nx = p.fx(band.freq);
        const ny = p.fy(nodeGain(band));
        const isSel = i === selected;
        const mb = meterBands ? meterBands[i] : null;
        const gr = mb && Number.isFinite(mb.grDb) ? mb.grDb : 0;

        if (isSel) {
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.18;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nx, p.y0);
          ctx.lineTo(nx, p.y0 + p.h);
          ctx.stroke();
          ctx.globalAlpha = 1;
          const halo = ctx.createRadialGradient(nx, ny, 2, nx, ny, 30);
          halo.addColorStop(0, 'rgba(255,255,255,0.26)');
          halo.addColorStop(0.42, color);
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save();
          ctx.globalAlpha = 0.33;
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(nx, ny, 30, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        if (gr < -0.1) {
          const arc = Math.max(-18, gr);
          ctx.beginPath();
          ctx.arc(nx, ny, 15, Math.PI * 0.25, Math.PI * 0.25 + Math.PI * 1.5 * (-arc / 18));
          ctx.strokeStyle = band.dyn === 2 ? '#22d3ee' : '#f472b6';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = isSel ? 18 : 8;
        ctx.beginPath();
        ctx.arc(nx, ny, isSel ? 12 : 10.5, 0, TAU);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
        ctx.lineWidth = isSel ? 2.8 : 1.4;
        ctx.strokeStyle = isSel ? '#ffffff' : 'rgba(0,0,0,0.55)';
        ctx.beginPath();
        ctx.arc(nx, ny, isSel ? 12 : 10.5, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#080b12';
        ctx.font = '700 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), nx, ny + 0.5);
      }

      // Live selected band readout.
      const mbSel = meterBands ? meterBands[selected] : null;
      const bandSel = bandState[selected];
      const dynOn = bandSel.dyn !== 0 && bandSel.on;
      const levelTxt = dynOn && mbSel && Number.isFinite(mbSel.levelDb) && mbSel.levelDb > -119 ? `${mbSel.levelDb.toFixed(1)} dB` : '—';
      const grTxt = dynOn && mbSel && Number.isFinite(mbSel.grDb) ? `${mbSel.grDb <= -0.05 ? '' : '+'}${mbSel.grDb.toFixed(1)} dB` : '0.0 dB';
      const nextMeter = `LEVEL ${levelTxt} · GR ${grTxt} · ${bandSel.on ? TYPE_SHORT[bandSel.type].toUpperCase() : 'BAND OFF'}`;
      if (nextMeter !== lastMeterText) {
        lastMeterText = nextMeter;
        meterLine.textContent = nextMeter;
        meterLine.style.color = dynOn && (mbSel?.grDb ?? 0) < -0.1 ? (bandSel.dyn === 2 ? '#67e8f9' : '#f9a8d4') : '#8b92ad';
      }

      chipClock++;
      if (chipClock % 18 === 0) {
        const countNow = bandState.reduce((sum, band) => sum + (band.on ? 1 : 0), 0);
        const nextCount = `${countNow} / 8 bands`;
        if (bandCountEl.textContent !== nextCount) bandCountEl.textContent = nextCount;
      }

      raf = requestAnimationFrame(draw);
    };

    /* ---------------- Pointer interaction ---------------- */
    const pointers = new Map();
    let dragBand = -1;
    let pinchDist = 0;

    const localPoint = (event) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const hitNode = (x, y) => {
      const p = plot();
      let best = -1;
      let bestD = 18;
      for (let i = 0; i < 8; i++) {
        const band = bandState[i];
        if (!band.on) continue;
        const dx = p.fx(band.freq) - x;
        const dy = p.fy(nodeGain(band)) - y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    };
    const pointerDistance = () => {
      const list = Array.from(pointers.values());
      if (list.length < 2) return 0;
      const dx = list[0].x - list[1].x;
      const dy = list[0].y - list[1].y;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const onPointerDown = (event) => {
      if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
      const pt = localPoint(event);
      pointers.set(event.pointerId, pt);
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Capture not available.
      }
      if (pointers.size >= 2) {
        dragBand = -1;
        pinchDist = pointerDistance();
        return;
      }
      const hit = hitNode(pt.x, pt.y);
      if (hit >= 0) {
        selected = hit;
        dragBand = hit;
        paintAll();
      }
    };

    const onPointerMove = (event) => {
      if (!pointers.has(event.pointerId)) return;
      const pt = localPoint(event);
      pointers.set(event.pointerId, pt);
      if (pointers.size >= 2) {
        const dist = pointerDistance();
        if (pinchDist > 1 && dist > 1) {
          const band = bandState[selected];
          if (band.on) {
            const ratio = Math.pow(dist / pinchDist, 1.5);
            band.q = clamp(band.q * ratio, 0.2, 12);
            pinchDist = dist;
            send(`b${selected}Q`, Math.round(band.q * 1000) / 1000);
            paintEditor();
            paintChips();
          }
        }
        return;
      }
      if (dragBand < 0) return;
      const band = bandState[dragBand];
      if (!band.on) return;
      const p = plot();
      const f = normToFreq(clamp((pt.x - PAD.left) / p.w, 0, 1));
      band.freq = clamp(f, FREQ_MIN, FREQ_MAX);
      send(`b${dragBand}Freq`, Math.round(band.freq * 10) / 10);
      if (band.type === 0 || band.type === 1 || band.type === 2) {
        const db = p.dbInv(pt.y);
        band.gain = Math.round(clamp(db, -18, 18) * 10) / 10;
        send(`b${dragBand}Gain`, band.gain);
      } else {
        band.gain = 0;
      }
      if (dragBand === selected) paintEditor();
      paintChips();
    };

    const endPointer = (event) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (pointers.size === 0) dragBand = -1;
      try {
        if (canvas.hasPointerCapture?.(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Already released.
      }
    };

    const onWheel = (event) => {
      event.preventDefault();
      const band = bandState[selected];
      if (!band.on) return;
      const delta = event.deltaY || 0;
      if (delta === 0) return;
      const factor = Math.exp(-clamp(delta, -300, 300) * 0.0016);
      band.q = clamp(band.q * factor, 0.2, 12);
      send(`b${selected}Q`, Math.round(band.q * 1000) / 1000);
      paintEditor();
      paintChips();
    };

    const onDoubleClick = (event) => {
      event.preventDefault();
      const pt = localPoint(event);
      const hit = hitNode(pt.x, pt.y);
      const p = plot();
      if (hit >= 0) {
        selected = hit;
        paintAll();
        return;
      }
      const off = bandState.findIndex((band) => !band.on);
      if (off < 0) {
        let best = 0;
        let bestD = Infinity;
        for (let i = 0; i < 8; i++) {
          const band = bandState[i];
          if (!band.on) continue;
          const dx = p.fx(band.freq) - pt.x;
          const dy = p.fy(nodeGain(band)) - pt.y;
          const d = dx * dx + dy * dy;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        }
        selected = best;
        paintAll();
        flashStatus('ALL 8 BANDS ARE ON');
        return;
      }
      const band = bandState[off];
      band.on = true;
      band.type = 0;
      band.dyn = 0;
      band.q = 1;
      band.freq = Math.round(clamp(normToFreq(clamp((pt.x - PAD.left) / p.w, 0, 1)), FREQ_MIN, FREQ_MAX));
      band.gain = Math.round(clamp(p.dbInv(pt.y), -18, 18) * 10) / 10;
      selected = off;
      send(`b${off}On`, 1);
      send(`b${off}Type`, 0);
      send(`b${off}Dyn`, 0);
      send(`b${off}Q`, 1);
      send(`b${off}Freq`, band.freq);
      send(`b${off}Gain`, band.gain);
      paintAll();
      flashStatus(`BAND ${off + 1} ADDED`);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', onDoubleClick);
    const onContextMenu = (event) => event.preventDefault();
    canvas.addEventListener('contextmenu', onContextMenu);

    const PARAM_RE = /^b(\d)(Freq|Gain|Q|Type|Dyn|Thresh|On)$/;
    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (!info) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const bandKnob = bandKnobs.get(data.id);
      if (bandKnob) bandKnob.setFromCode(value);
      if (data.id === 'out') {
        outKnob.setFromCode(value);
        return;
      }
      const m = PARAM_RE.exec(data.id);
      if (!m) return;
      const idx = Number(m[1]);
      const key = m[2];
      if (!(idx >= 0 && idx < 8)) return;
      const band = bandState[idx];
      if (key === 'Freq') band.freq = clamp(value, 20, 20000);
      else if (key === 'Gain') band.gain = clamp(value, -18, 18);
      else if (key === 'Q') band.q = clamp(value, 0.2, 12);
      else if (key === 'Type') band.type = clamp(Math.round(value), 0, 5);
      else if (key === 'Dyn') band.dyn = clamp(Math.round(value), 0, 2);
      else if (key === 'Thresh') band.thresh = clamp(value, -60, 0);
      else if (key === 'On') band.on = value >= 0.5;
      paintChips();
      if (idx === selected) paintEditor();
    };
    node.addEventListener('wam-automation', onAutomation);

    const onResize = () => resizeCanvas();
    window.addEventListener('resize', onResize);
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => resizeCanvas());
      resizeObserver.observe(canvas);
    }

    raf = requestAnimationFrame(draw);

    root.disconnectGui = () => {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(raf);
      if (statusTimer) window.clearTimeout(statusTimer);
      window.removeEventListener('resize', onResize);
      if (resizeObserver) resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endPointer);
      canvas.removeEventListener('pointercancel', endPointer);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('dblclick', onDoubleClick);
      canvas.removeEventListener('contextmenu', onContextMenu);
      node.removeEventListener('wam-automation', onAutomation);
      if (analyser) {
        try {
          node.disconnect(analyser);
        } catch {
          // Already disconnected.
        }
      }
    };
    return root;
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
