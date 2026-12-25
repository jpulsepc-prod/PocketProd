/**
 * PocketProd Moon Tune - local WAM 2.0 modern real-time vocal pitch corrector.
 * YIN pitch detection, scale snapping, retune glide, stabilizer hold, humanize drift,
 * formant colour stage and a stereo doubler around a phase-locked dual-tap shifter.
 * Source for /plugins/moon-tune/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createKnob, createGrid, createSectionTitle, createButtonRow, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#22d3ee';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.moon-tune',
  name: 'PocketProd Moon Tune',
  vendor: 'PocketProd.',
  description: 'Modern real-time pitch correction with YIN tracking, scale lock, formant shift and stereo doubler.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vocal', 'pitch', 'tune', 'correction'],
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

// Serialized into the AudioWorklet scope. Everything must live inside this function.
const getMoonTuneProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;

  const SCALE_SETS = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], // Chromatic
    [0, 2, 4, 5, 7, 9, 11], // Major
    [0, 2, 3, 5, 7, 8, 10], // Minor
    [0, 2, 4, 7, 9], // Pentatonic
  ];
  const FORMANT_CENTERS = [550, 1450, 2650, 3600];
  const FORMANT_QS = [4.5, 5.5, 5.5, 6];
  const FORMANT_GAINS = [0.55, 0.5, 0.38, 0.26];

  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

  class PocketProdMoonTuneProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        root: new WamParameterInfo('root', {
          type: 'choice',
          label: 'Root',
          defaultValue: 0,
          minValue: 0,
          maxValue: 11,
          choices: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
        }),
        scale: new WamParameterInfo('scale', {
          type: 'choice',
          label: 'Scale',
          defaultValue: 2,
          minValue: 0,
          maxValue: 4,
          choices: ['Chromatic', 'Major', 'Minor', 'Pentatonic'],
        }),
        retune: new WamParameterInfo('retune', { type: 'float', label: 'Retune Speed', defaultValue: 18, minValue: 0, maxValue: 100, units: 'ms' }),
        stabilizer: new WamParameterInfo('stabilizer', { type: 'float', label: 'Note Stabilizer', defaultValue: 0.55, minValue: 0, maxValue: 1, units: '' }),
        humanize: new WamParameterInfo('humanize', { type: 'float', label: 'Humanize', defaultValue: 0.12, minValue: 0, maxValue: 1, units: '' }),
        formant: new WamParameterInfo('formant', { type: 'float', label: 'Formant Shift', defaultValue: 0, minValue: -6, maxValue: 6, units: 'st' }),
        doubler: new WamParameterInfo('doubler', { type: 'float', label: 'Doubler / Spread', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;

      // Decimated analysis ring buffer (sr / 2), 2048 samples (~93 ms at 24 kHz).
      this._abuf = new Float32Array(2048);
      this._aW = 0;
      this._decSum = 0;
      this._decCount = 0;
      this._sinceAnalyze = 0;
      this._yinW = 512;
      this._tauMin = Math.max(2, Math.floor((sr * 0.5) / 1100));
      this._tauMax = Math.min(this._abuf.length - this._yinW - 2, Math.floor((sr * 0.5) / 55));
      this._yin = new Float32Array(this._tauMax + 2);
      this._work = new Float32Array(this._yinW + this._tauMax + 4);

      // Main delay ring for the phase-locked pitch shifter.
      const ringSize = 1 << Math.ceil(Math.log2(Math.max(4096, sr * 0.5)));
      this._buf = new Float32Array(ringSize);
      this._mask = ringSize - 1;
      this._w = 0;
      this._phase = 0;
      this._ratio = 1;
      this._targetRatio = 1;
      this._lastTargetRatio = 1;
      this._hold = 0;
      this._win = Math.min(Math.round(sr * 0.024), Math.round(sr * 0.03));
      this._winTarget = this._win;

      this._detMidi = -1;
      this._meterMidi = -1;
      this._meterTarget = -1;
      this._conf = 0;

      // Doubler delay line + LFOs.
      const dSize = 1 << Math.ceil(Math.log2(Math.max(2048, sr * 0.06)));
      this._dbuf = new Float32Array(dSize);
      this._dmask = dSize - 1;
      this._dw = 0;
      this._lfo1 = 0;
      this._lfo2 = 0;

      // Humanize drift LFOs.
      this._hLfo1 = 0.13;
      this._hLfo2 = 0.57;

      // Formant resonator bank.
      this._fB0 = new Float32Array(4);
      this._fA1 = new Float32Array(4);
      this._fA2 = new Float32Array(4);
      this._fS0 = new Float32Array(4);
      this._fS1 = new Float32Array(4);

      this._blocks = 0;
    }

    _snap(midi, root, scaleIdx) {
      const ints = SCALE_SETS[scaleIdx] || SCALE_SETS[0];
      const shifted = midi - root;
      const oct = Math.floor(shifted / 12);
      const rel = shifted - oct * 12;
      let best = 0;
      let bestDist = 1e9;
      for (let o = -1; o <= 1; o++) {
        for (let k = 0; k < ints.length; k++) {
          const cand = ints[k] + o * 12;
          const d = Math.abs(cand - rel);
          if (d < bestDist) {
            bestDist = d;
            best = cand;
          }
        }
      }
      return root + oct * 12 + best;
    }

    _analyze(root, scaleIdx, stabilizer, sr) {
      const W = this._yinW;
      const tauMin = this._tauMin;
      const tauMax = this._tauMax;
      const total = W + tauMax + 1;
      const work = this._work;
      const abuf = this._abuf;
      const len = abuf.length;
      const startRaw = this._aW - total;
      let s = ((startRaw % len) + len) % len;
      for (let i = 0; i < total; i++) {
        work[i] = abuf[s];
        s++;
        if (s >= len) s = 0;
      }

      // RMS over the newest analysis window.
      let rms = 0;
      for (let i = tauMax; i < tauMax + W; i += 2) {
        const x = work[i];
        rms += x * x;
      }
      rms = Math.sqrt(rms / (W * 0.5));

      if (rms < 0.003) {
        if (this._hold > 0) {
          this._hold -= 192;
          this._targetRatio = this._lastTargetRatio;
          this._conf *= 0.85;
        } else {
          this._targetRatio = 1;
          this._detMidi = -1;
          this._meterMidi = -1;
          this._meterTarget = -1;
          this._conf = 0;
        }
        return;
      }

      // YIN difference function and cumulative mean normalized difference.
      const yin = this._yin;
      yin[0] = 1;
      let running = 0;
      for (let tau = 1; tau <= tauMax; tau++) {
        let sum = 0;
        for (let j = 0; j < W; j++) {
          const diff = work[j] - work[j + tau];
          sum += diff * diff;
        }
        running += sum;
        yin[tau] = running > 1e-12 ? (sum * tau) / running : 1;
      }

      let bestTau = -1;
      for (let tau = tauMin; tau < tauMax; tau++) {
        if (yin[tau] < 0.15 && yin[tau] <= yin[tau - 1] && yin[tau] <= yin[tau + 1]) {
          bestTau = tau;
          break;
        }
      }
      if (bestTau < 0) {
        let bestVal = 1e9;
        for (let tau = tauMin; tau < tauMax; tau++) {
          if (yin[tau] < bestVal) {
            bestVal = yin[tau];
            bestTau = tau;
          }
        }
      }
      if (bestTau < 0) return;

      let tauF = bestTau;
      if (bestTau > 1 && bestTau < tauMax) {
        const s0 = yin[bestTau - 1];
        const s1 = yin[bestTau];
        const s2 = yin[bestTau + 1];
        const denom = s0 - 2 * s1 + s2;
        if (Math.abs(denom) > 1e-9) {
          const shift = (0.5 * (s0 - s2)) / denom;
          if (shift > -1 && shift < 1) tauF = bestTau + shift;
        }
      }
      const conf = clampNum(1 - yin[bestTau], 0, 1);
      const freq = (sr * 0.5) / tauF;
      const valid = conf > 0.5 && freq > 45 && freq < 1300;

      if (valid) {
        const midi = 69 + 12 * Math.log2(freq / 440);
        const snapped = this._snap(midi, root, scaleIdx);
        const targetHz = 440 * Math.pow(2, (snapped - 69) / 12);
        let ratio = targetHz / freq;
        ratio = clampNum(ratio, 0.5, 2);
        const strength = clampNum((conf - 0.35) / 0.35, 0, 1);
        const eff = 1 + (ratio - 1) * strength;
        this._targetRatio = eff;
        this._lastTargetRatio = eff;
        this._hold = stabilizer * 0.22 * sr;
        this._detMidi = snapped;
        this._meterMidi = midi;
        this._meterTarget = snapped;
        this._conf = conf;
        const period = sr / Math.max(40, freq);
        this._winTarget = clampNum(Math.round(period * 2.1), Math.round(sr * 0.004), Math.round(sr * 0.045));
      } else if (this._hold > 0) {
        this._hold -= 192;
        this._targetRatio = this._lastTargetRatio;
        this._conf *= 0.85;
      } else {
        this._targetRatio = 1;
        this._detMidi = -1;
        this._meterMidi = -1;
        this._meterTarget = -1;
        this._conf = 0;
      }
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate;
      const p = this._parameterInterpolators;
      const v = (id) => p[id].values[startSample];
      const root = clampNum(Math.round(v('root')), 0, 11);
      const scaleIdx = clampNum(Math.round(v('scale')), 0, 3);
      const retuneMs = clampNum(v('retune'), 0, 100);
      const stabilizer = clampNum(v('stabilizer'), 0, 1);
      const humanize = clampNum(v('humanize'), 0, 1);
      const formant = clampNum(v('formant'), -6, 6);
      const doubler = clampNum(v('doubler'), 0, 1);
      const hasInput = Boolean(input && input.length > 0);
      const inChannels = hasInput ? input.length : 0;
      const outChannels = Math.min(2, output.length);
      const blockLen = endSample - startSample;

      const smoothCoef = retuneMs <= 0.25 ? 1 : 1 - Math.exp(-1 / (retuneMs * 0.001 * sr));
      const win = this._win;

      // Humanize: slow drift of a few cents, evaluated per block.
      this._hLfo1 += (0.37 * blockLen) / sr;
      if (this._hLfo1 >= 1) this._hLfo1 -= 1;
      this._hLfo2 += (0.61 * blockLen) / sr;
      if (this._hLfo2 >= 1) this._hLfo2 -= 1;
      const driftCents = humanize * 6 * (0.6 * Math.sin(TAU * this._hLfo1) + 0.4 * Math.sin(TAU * this._hLfo2));
      const driftFactor = Math.pow(2, driftCents / 1200);

      // Formant resonator coefficients.
      const fActive = Math.abs(formant) > 0.05;
      const fAmt = Math.min(1, Math.abs(formant) / 6);
      if (fActive) {
        const fScale = Math.pow(2, formant / 12);
        const maxF = sr * 0.42;
        for (let k = 0; k < 4; k++) {
          const f = clampNum(FORMANT_CENTERS[k] * fScale, 90, maxF);
          const theta = (TAU * f) / sr;
          const R = Math.exp((-Math.PI * (f / FORMANT_QS[k])) / sr);
          const norm = Math.sqrt(Math.max(1e-6, 1 - 2 * R * Math.cos(2 * theta) + R * R));
          this._fA1[k] = 2 * R * Math.cos(theta);
          this._fA2[k] = -R * R;
          this._fB0[k] = FORMANT_GAINS[k] * (1 - R) * norm;
        }
      }

      // Doubler delay modulation endpoints for this block (linear interpolation in the loop).
      let d1Start = (0.011 + 0.00045 * Math.sin(TAU * this._lfo1)) * sr;
      let d2Start = (0.019 + 0.0005 * Math.sin(TAU * this._lfo2)) * sr;
      this._lfo1 += (0.31 * blockLen) / sr;
      if (this._lfo1 >= 1) this._lfo1 -= 1;
      this._lfo2 += (0.47 * blockLen) / sr;
      if (this._lfo2 >= 1) this._lfo2 -= 1;
      const d1End = (0.011 + 0.00045 * Math.sin(TAU * this._lfo1)) * sr;
      const d2End = (0.019 + 0.0005 * Math.sin(TAU * this._lfo2)) * sr;
      const d1Step = (d1End - d1Start) / Math.max(1, blockLen);
      const d2Step = (d2End - d2Start) / Math.max(1, blockLen);

      const buf = this._buf;
      const mask = this._mask;
      const dbuf = this._dbuf;
      const dmask = this._dmask;
      const abuf = this._abuf;
      let winCur = win;

      for (let n = startSample; n < endSample; n++) {
        const xL = hasInput ? input[0][n] : 0;
        const xR = hasInput && inChannels > 1 ? input[1][n] : xL;
        const monoIn = (xL + xR) * 0.5;

        // Decimate x2 into the analysis ring buffer (averaged pairs).
        this._decSum += monoIn;
        this._decCount++;
        if (this._decCount >= 2) {
          abuf[this._aW] = this._decSum * 0.5;
          this._decSum = 0;
          this._decCount = 0;
          this._aW = (this._aW + 1) & 2047;
          this._sinceAnalyze++;
          if (this._sinceAnalyze >= 96) {
            this._sinceAnalyze = 0;
            this._analyze(root, scaleIdx, stabilizer, sr);
            this._win += (this._winTarget - this._win) * 0.02;
            winCur = this._win;
          }
        }

        // Glide correction ratio toward the target (retune speed).
        this._ratio += (this._targetRatio - this._ratio) * smoothCoef;
        const ratioUse = this._ratio * driftFactor;

        // Write input then read two phase-locked taps half a window apart.
        buf[this._w] = monoIn;
        this._phase += (1 - ratioUse) / winCur;
        if (this._phase >= 1) this._phase -= 1;
        else if (this._phase < 0) this._phase += 1;
        const dA = this._phase * winCur;
        let phB = this._phase + 0.5;
        if (phB >= 1) phB -= 1;
        const dB = phB * winCur;

        const idxA = this._w - dA;
        const iA = Math.floor(idxA);
        const fA = idxA - iA;
        const sA = buf[iA & mask] * (1 - fA) + buf[(iA + 1) & mask] * fA;

        const idxB = this._w - dB;
        const iB = Math.floor(idxB);
        const fB = idxB - iB;
        const sB = buf[iB & mask] * (1 - fB) + buf[(iB + 1) & mask] * fB;

        const gA = 0.5 - 0.5 * Math.cos(TAU * this._phase);
        let wet = sA * gA + sB * (1 - gA);
        this._w = (this._w + 1) & mask;

        // Approximate formant colour stage (parallel resonators scaled by formant semitones).
        if (fActive) {
          let sum = 0;
          for (let k = 0; k < 4; k++) {
            const y = this._fB0[k] * wet + this._fA1[k] * this._fS0[k] + this._fA2[k] * this._fS1[k];
            this._fS1[k] = this._fS0[k];
            this._fS0[k] = y;
            sum += y;
          }
          wet += sum * 0.8 * fAmt;
        }

        // Stereo doubler: two modulated short delays with opposite pan.
        dbuf[this._dw] = wet;
        const idx1 = this._dw - d1Start;
        const j1 = Math.floor(idx1);
        const k1 = idx1 - j1;
        const d1 = dbuf[j1 & dmask] * (1 - k1) + dbuf[(j1 + 1) & dmask] * k1;
        const idx2 = this._dw - d2Start;
        const j2 = Math.floor(idx2);
        const k2 = idx2 - j2;
        const d2 = dbuf[j2 & dmask] * (1 - k2) + dbuf[(j2 + 1) & dmask] * k2;
        this._dw = (this._dw + 1) & dmask;
        d1Start += d1Step;
        d2Start += d2Step;

        const db = doubler;
        let outL = wet * (1 - 0.22 * db) + (d1 * 0.9 + d2 * 0.35) * db * 0.75;
        let outR = wet * (1 - 0.22 * db) + (d1 * 0.35 + d2 * 0.9) * db * 0.75;
        if (!Number.isFinite(outL)) outL = 0;
        if (!Number.isFinite(outR)) outR = 0;
        outL = outL > 1.4 ? 1.4 : outL < -1.4 ? -1.4 : outL;
        outR = outR > 1.4 ? 1.4 : outR < -1.4 ? -1.4 : outR;
        if (outChannels > 0) output[0][n] = outL;
        if (outChannels > 1) output[1][n] = outR;
      }

      this._blocks++;
      if (this._blocks >= 6) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              midi: this._meterMidi,
              targetMidi: this._meterTarget,
              conf: this._conf,
              corr: this._ratio,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdMoonTuneProcessor) {
    ModuleScope.PocketProdMoonTuneProcessor = PocketProdMoonTuneProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdMoonTuneProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdMoonTuneProcessor;
};

class PocketProdMoonTuneNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getMoonTuneProcessor, moduleId);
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
    this._meterState = { midi: -1, targetMidi: -1, conf: 0, corr: 1 };
    this.port.addEventListener('message', (event) => {
      const data = event.data;
      if (data && data.__ppMeter) this._meterState = data.__ppMeter;
    });
  }

  getMeterState() {
    return this._meterState;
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

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALE_SETS = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [0, 2, 4, 5, 7, 9, 11],
  [0, 2, 3, 5, 7, 8, 10],
  [0, 2, 4, 7, 9],
];
const TAU = 6.283185307179586;
const noteName = (midi) => {
  const m = Math.round(midi);
  return `${NOTE_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
};

export default class PocketProdMoonTunePlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdMoonTuneNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdMoonTuneNode(this);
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
      console.warn('Moon Tune GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id) => {
      const val = values[id]?.value;
      return Number.isFinite(val) ? val : infos.get(id)?.defaultValue ?? 0;
    };
    const send = (id, value) => {
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };

    let curRoot = ((Math.round(initial('root')) % 12) + 12) % 12;
    let curScale = Math.max(0, Math.min(3, Math.round(initial('scale'))));
    const SCALE_NAMES = ['Chromatic', 'Major', 'Minor', 'Pentatonic'];

    ensureGuiStyles('pp-moon-gui-css', `
      .pp-moon-stage { display:flex; justify-content:center; min-width:0; }
      .pp-moon-canvas { display:block; width:100%; max-width:318px; height:auto; border-radius:50%; border:1px solid rgba(34,211,238,0.2); background:radial-gradient(120% 100% at 50% 0%, #16212d, #060b12 72%); box-shadow: 0 0 0 1px rgba(0,0,0,0.65), 0 10px 26px rgba(0,0,0,0.45), 0 0 34px rgba(34,211,238,0.09); touch-action:manipulation; }
      .pp-moon-matrix { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:5px; min-width:0; }
      .pp-moon-pill { display:flex; align-items:center; justify-content:center; gap:4px; min-width:0; min-height:31px; padding:0 4px; border-radius:999px; border:1px solid rgba(148,163,184,0.18); background:rgba(255,255,255,0.03); font-family:"JetBrains Mono",ui-monospace,monospace; font-size:9px; font-weight:700; transition: background 120ms ease, box-shadow 120ms ease, color 120ms ease; }
      .pp-moon-pill span:first-child { flex:none; width:4px; height:4px; border-radius:50%; }
      .pp-moon-pill span:last-child { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      @media (max-width: 330px) { .pp-moon-matrix { grid-template-columns:repeat(4,minmax(0,1fr)); } }
    `);

    const face = createFaceplate({
      title: 'Moon Tune',
      subtitle: 'REAL-TIME PITCH',
      tagline: 'Lock the voice to a scale with a live pitch ring, orbiting note indicators and central deviation needle.',
      variant: 'obsidian',
      accent: ACCENT,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Hard Melodic Trap (0ms)', values: { root: 0, scale: 2, retune: 0, stabilizer: 0.97, humanize: 0, formant: 0, doubler: 0.12 } },
        { name: 'Natural Emo Rap', values: { root: 0, scale: 2, retune: 38, stabilizer: 0.42, humanize: 0.28, formant: -0.5, doubler: 0.2 } },
        { name: 'Clean Pop Polish', values: { root: 0, scale: 1, retune: 14, stabilizer: 0.72, humanize: 0.08, formant: 0.5, doubler: 0.22 } },
        { name: 'Pop Radio Glide', values: { root: 0, scale: 1, retune: 9, stabilizer: 0.8, humanize: 0.05, formant: 0.8, doubler: 0.28 } },
        { name: 'Drill Hard Tune', values: { root: 0, scale: 2, retune: 0, stabilizer: 1, humanize: 0, formant: -1.5, doubler: 0.1 } },
        { name: 'RnB Smooth Tune', values: { root: 0, scale: 2, retune: 28, stabilizer: 0.55, humanize: 0.16, formant: 0.6, doubler: 0.35 } },
        { name: 'Rage Hard Tune', values: { root: 0, scale: 2, retune: 0, stabilizer: 0.95, humanize: 0, formant: 1.6, doubler: 0.08 } },
        { name: 'Wide Stacked Lead', values: { root: 0, scale: 2, retune: 6, stabilizer: 0.85, humanize: 0.04, formant: 0.2, doubler: 0.7 } },
      ],
    });
    const root = face.root;
    root.style.minWidth = '0';

    const stage = document.createElement('div');
    stage.className = 'pp-moon-stage';
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    canvas.className = 'pp-moon-canvas';
    canvas.setAttribute('aria-label', 'Circular pitch wheel with orbiting note indicators and pitch deviation needle');
    stage.appendChild(canvas);
    face.body.appendChild(stage);

    face.body.appendChild(createSectionTitle('Root / Key'));
    const rootButtons = createButtonRow(NOTE_NAMES, curRoot, {
      node,
      paramId: 'root',
      defaultIndex: 0,
      variant: 'key',
      columns: 6,
      accent: ACCENT,
      ariaLabel: 'Root key',
      onChange: (index) => {
        curRoot = index;
        send('root', curRoot);
        paintMatrix();
      },
    });
    face.body.appendChild(rootButtons.el);

    face.body.appendChild(createSectionTitle('Scale'));
    const scaleButtons = createButtonRow(SCALE_NAMES, curScale, {
      node,
      paramId: 'scale',
      defaultIndex: 2,
      variant: 'pill',
      columns: 4,
      accent: ACCENT,
      ariaLabel: 'Scale',
      onChange: (index) => {
        curScale = index;
        send('scale', curScale);
        paintMatrix();
      },
    });
    face.body.appendChild(scaleButtons.el);

    const matrix = document.createElement('div');
    matrix.className = 'pp-moon-matrix';
    matrix.setAttribute('aria-label', 'Scale matrix');
    const pills = NOTE_NAMES.map((label, pc) => {
      const pill = document.createElement('div');
      pill.className = 'pp-moon-pill';
      const dot = document.createElement('span');
      const name = document.createElement('span');
      name.textContent = label;
      pill.append(dot, name);
      matrix.appendChild(pill);
      return { pill, dot, name, pc };
    });
    face.body.appendChild(matrix);

    const paintMatrix = () => {
      const ints = SCALE_SETS[curScale] || SCALE_SETS[0];
      pills.forEach(({ pill, dot, pc }) => {
        const rel = ((pc - curRoot) % 12 + 12) % 12;
        const on = ints.includes(rel);
        const isRoot = pc === curRoot;
        pill.style.borderColor = isRoot ? 'rgba(224,250,255,0.95)' : on ? 'rgba(34,211,238,0.58)' : 'rgba(148,163,184,0.16)';
        pill.style.background = on
          ? isRoot
            ? 'linear-gradient(180deg, rgba(34,211,238,0.42), rgba(34,211,238,0.16))'
            : 'rgba(34,211,238,0.12)'
          : 'rgba(255,255,255,0.025)';
        pill.style.color = on ? (isRoot ? '#ffffff' : '#a5f3fc') : '#5f6c80';
        pill.style.boxShadow = isRoot ? '0 0 12px rgba(34,211,238,0.42)' : on ? '0 0 6px rgba(34,211,238,0.16)' : 'none';
        dot.style.background = on ? ACCENT : 'rgba(100,116,139,0.35)';
        dot.style.boxShadow = on ? `0 0 6px ${ACCENT}` : 'none';
        pill.title = `${NOTE_NAMES[pc]} ${on ? 'in scale' : 'out of scale'}`;
      });
    };

    face.body.appendChild(createSectionTitle('Vocal Shaping'));
    const grid = createGrid(3, { narrowCols: 2, gap: '9px 6px' });
    const controls = new Map();
    const addKnob = (id, options) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { size: 78, cap: 'obsidian', accent: ACCENT, ...options });
      controls.set(id, knob);
      grid.appendChild(knob.el);
    };
    addKnob('retune', { format: (v) => (v < 10 ? `${v.toFixed(1)} ms` : `${Math.round(v)} ms`) });
    addKnob('stabilizer', { accent: '#5ce1b9', format: (v) => `${Math.round(v * 100)}%` });
    addKnob('humanize', { accent: '#5ce1b9', format: (v) => `${Math.round(v * 100)}%` });
    addKnob('formant', { accent: '#94a3b8', format: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} st` });
    addKnob('doubler', { accent: '#a78bfa', format: (v) => `${Math.round(v * 100)}%` });
    face.body.appendChild(grid);

    paintMatrix();

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const control = controls.get(data.id);
      if (control) {
        control.setFromCode(value);
        return;
      }
      if (data.id === 'root') {
        curRoot = ((Math.round(value) % 12) + 12) % 12;
        rootButtons.setIndex(curRoot);
        paintMatrix();
      } else if (data.id === 'scale') {
        curScale = Math.max(0, Math.min(3, Math.round(value)));
        scaleButtons.setIndex(curScale);
        paintMatrix();
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let shownCents = 0;

    const draw = () => {
      if (!alive) return;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { midi: -1, targetMidi: -1, conf: 0 };
      const active = Number.isFinite(meter.midi) && meter.midi >= 0;
      const target = Number.isFinite(meter.targetMidi) && meter.targetMidi >= 0 ? meter.targetMidi : -1;
      const conf = Math.max(0, Math.min(1, Number(meter.conf) || 0));
      const targetCents = active && target >= 0 ? Math.max(-50, Math.min(50, (meter.midi - target) * 100)) : 0;
      shownCents += (targetCents - shownCents) * 0.18;
      const ints = SCALE_SETS[curScale] || SCALE_SETS[0];
      const t = performance.now() / 1000;

      if (ctx) {
        const w = 600;
        const h = 600;
        const cx = 300;
        const cy = 300;
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 298, 0, TAU);
        ctx.clip();
        const bg = ctx.createRadialGradient(cx, cy - 90, 24, cx, cy, 300);
        bg.addColorStop(0, '#17232f');
        bg.addColorStop(0.5, '#0a111a');
        bg.addColorStop(1, '#04070c');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Subtle orbit and ring guides.
        ctx.strokeStyle = 'rgba(34,211,238,0.11)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 9]);
        ctx.beginPath();
        ctx.arc(cx, cy, 264, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(148,163,184,0.12)';
        ctx.beginPath();
        ctx.arc(cx, cy, 196, 0, TAU);
        ctx.stroke();
        ctx.restore();

        // Main glowing pitch ring.
        const R = 158;
        ctx.save();
        ctx.shadowColor = 'rgba(34,211,238,0.55)';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = 'rgba(34,211,238,0.22)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = 'rgba(34,211,238,0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.stroke();

        // Confidence arc.
        if (active && conf > 0.02) {
          ctx.save();
          ctx.shadowColor = ACCENT;
          ctx.shadowBlur = 18;
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * conf);
          ctx.stroke();
          ctx.restore();
        }

        // Target note highlight arc on the ring.
        if (target >= 0) {
          const pcT = ((Math.round(target) % 12) + 12) % 12;
          const angT = -Math.PI / 2 + (pcT / 12) * TAU;
          ctx.save();
          ctx.shadowColor = ACCENT;
          ctx.shadowBlur = 20;
          ctx.strokeStyle = '#e0faff';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy, R, angT - 0.1, angT + 0.1);
          ctx.stroke();
          ctx.restore();
        }

        // Twelve orbiting note indicators.
        for (let pc = 0; pc < 12; pc++) {
          const ang = -Math.PI / 2 + (pc / 12) * TAU;
          const rel = ((pc - curRoot) % 12 + 12) % 12;
          const on = ints.includes(rel);
          const isRoot = pc === curRoot;
          const isTarget = target >= 0 && ((Math.round(target) % 12) + 12) % 12 === pc;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          const r0 = R + 10;
          const r1 = isTarget ? R + 32 : 184;
          ctx.strokeStyle = isTarget ? '#e0faff' : on ? 'rgba(34,211,238,0.72)' : 'rgba(100,116,139,0.35)';
          ctx.lineWidth = isTarget ? 2.6 : isRoot ? 2.2 : 1.3;
          ctx.beginPath();
          ctx.moveTo(cx + cos * r0, cy + sin * r0);
          ctx.lineTo(cx + cos * r1, cy + sin * r1);
          ctx.stroke();

          const bx = cx + cos * 217;
          const by = cy + sin * 217;
          ctx.save();
          if (isTarget) {
            ctx.shadowColor = ACCENT;
            ctx.shadowBlur = 22;
          }
          ctx.beginPath();
          ctx.arc(bx, by, 20, 0, TAU);
          ctx.fillStyle = isTarget ? '#22d3ee' : on ? (isRoot ? 'rgba(34,211,238,0.3)' : 'rgba(34,211,238,0.13)') : 'rgba(15,23,42,0.85)';
          ctx.fill();
          ctx.strokeStyle = isTarget ? '#f0fdff' : isRoot ? '#e0faff' : on ? 'rgba(34,211,238,0.78)' : 'rgba(100,116,139,0.32)';
          ctx.lineWidth = isTarget || isRoot ? 2.2 : 1.1;
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = isTarget ? '#04212a' : on ? (isRoot ? '#ffffff' : '#a5f3fc') : '#64748b';
          ctx.font = `${isTarget || isRoot ? '700' : '600'} 15px "JetBrains Mono", ui-monospace, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(NOTE_NAMES[pc], bx, by + 0.5);
        }

        // Orbiting live pitch indicator.
        if (active) {
          const pcFloat = ((meter.midi % 12) + 12) % 12;
          const orbAng = -Math.PI / 2 + (pcFloat / 12) * TAU;
          const ox = cx + Math.cos(orbAng) * 186;
          const oy = cy + Math.sin(orbAng) * 186;
          ctx.save();
          ctx.shadowColor = '#5ce1b9';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(ox, oy, 5.2 + Math.sin(t * 5) * 0.7, 0, TAU);
          ctx.fillStyle = '#d8fff7';
          ctx.fill();
          ctx.strokeStyle = '#5ce1b9';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }

        // Central dial.
        const dial = ctx.createRadialGradient(cx - 30, cy - 52, 8, cx, cy, 130);
        dial.addColorStop(0, '#1b2a39');
        dial.addColorStop(0.64, '#0b131c');
        dial.addColorStop(1, '#05080d');
        ctx.beginPath();
        ctx.arc(cx, cy, 126, 0, TAU);
        ctx.fillStyle = dial;
        ctx.fill();
        ctx.strokeStyle = active ? 'rgba(34,211,238,0.5)' : 'rgba(148,163,184,0.24)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 116, 0, TAU);
        ctx.strokeStyle = 'rgba(255,255,255,0.055)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Status and note readouts.
        const cents = active && target >= 0 ? (meter.midi - target) * 100 : 0;
        const statusText = active ? `${conf > 0.55 ? 'LOCKED' : 'TRACKING'} · ${cents >= 0 ? '+' : ''}${cents.toFixed(0)} ct` : 'LISTENING';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = active ? (Math.abs(cents) < 15 ? '#5ce1b9' : ACCENT) : 'rgba(148,163,184,0.72)';
        ctx.font = '700 12px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(statusText, cx, cy - 82);

        ctx.fillStyle = active ? '#f2ede2' : 'rgba(148,163,184,0.55)';
        ctx.font = '700 64px "Space Grotesk", system-ui, sans-serif';
        ctx.fillText(active ? noteName(meter.midi) : '—', cx, cy - 28);

        ctx.fillStyle = ACCENT;
        ctx.font = '700 19px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(`→ ${target >= 0 ? noteName(target) : '—'}`, cx, cy + 16);

        // Central live pitch-deviation needle gauge.
        const pivotY = cy + 78;
        const gaugeR = 42;
        const startDeg = -55;
        const endDeg = 55;
        const toRad = (deg) => ((deg - 90) * Math.PI) / 180;
        ctx.strokeStyle = 'rgba(148,163,184,0.22)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, pivotY, gaugeR, toRad(startDeg), toRad(endDeg));
        ctx.stroke();
        // Centre notch and end labels.
        const zeroOuter = { x: cx, y: pivotY - gaugeR - 4 };
        const zeroInner = { x: cx, y: pivotY - gaugeR + 5 };
        ctx.strokeStyle = 'rgba(224,250,255,0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(zeroInner.x, zeroInner.y);
        ctx.lineTo(zeroOuter.x, zeroOuter.y);
        ctx.stroke();
        ctx.fillStyle = 'rgba(148,163,184,0.65)';
        ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText('-50', cx - 39, pivotY - 24);
        ctx.fillText('+50', cx + 39, pivotY - 24);
        ctx.fillText('0', cx, pivotY - gaugeR - 10);

        const needleDeg = Math.max(-55, Math.min(55, (shownCents / 50) * 50));
        const needleRad = toRad(needleDeg);
        const tipX = cx + Math.sin(needleRad) * (gaugeR + 1);
        const tipY = pivotY - Math.cos(needleRad) * (gaugeR + 1);
        const needleColor = !active ? 'rgba(148,163,184,0.65)' : Math.abs(shownCents) < 10 ? '#5ce1b9' : '#fbbf24';
        ctx.save();
        ctx.shadowColor = needleColor;
        ctx.shadowBlur = active ? 12 : 0;
        ctx.strokeStyle = needleColor;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, pivotY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, pivotY, 4.2, 0, TAU);
        ctx.fillStyle = '#0b131c';
        ctx.fill();
        ctx.strokeStyle = needleColor;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    root.disconnectGui = () => {
      alive = false;
      cancelAnimationFrame(raf);
      node.removeEventListener('wam-automation', onAutomation);
    };
    return root;
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
