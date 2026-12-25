/**
 * PocketProd Planterra Tune - local WAM 2.0 classic hard-tune vocal pitch corrector.
 * Ultra-fast autocorrelation/YIN pitch tracking, instant scale quantization with retune glide,
 * Flex-Tune, natural vibrato retention, throat length formant colour and Classic/Modern tracking.
 * Brushed-metal GUI with a blue/orange LED pitch graph.
 * Source for /plugins/planterra-tune/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createKnob, createGrid, createSectionTitle, createButtonRow, createPanel, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb923c';
const BLUE = '#38bdf8';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.planterra-tune',
  name: 'PocketProd Planterra Tune',
  vendor: 'PocketProd.',
  description: 'Classic fast hard-tune vocal pitch corrector with LED pitch graph, Flex-Tune and throat length.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'pitch', 'tune', 'vocal', 'autotune', 'correction'],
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
const getPlanterraTuneProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;

  // Analysis ring (mono detector), pitch-shifter delay rings and formant centre frequencies.
  const AN_SIZE = 4096;
  const AN_MASK = AN_SIZE - 1;
  const DL_SIZE = 16384;
  const DL_MASK = DL_SIZE - 1;
  const FRAME_W = 480;
  const MAX_TAU = 1024;
  const FORMANT_BASE = [500, 1300, 2500, 3500];
  const FORMANT_GAIN = [1, 0.8, 0.6, 0.45];
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const MINOR = [0, 2, 3, 5, 7, 8, 10];
  const PENTA = [0, 2, 4, 7, 9];

  class PocketProdPlanterraTuneProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
      this._anW = 0;
      this._lastDetect = -128;
    }

    _generateWamParameterInfo() {
      return {
        key: new WamParameterInfo('key', { type: 'choice', label: 'Key', defaultValue: 0, minValue: 0, maxValue: 11, choices: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] }),
        scale: new WamParameterInfo('scale', { type: 'choice', label: 'Scale', defaultValue: 2, minValue: 0, maxValue: 3, choices: ['Chromatic', 'Major', 'Minor', 'Pentatonic'] }),
        retune: new WamParameterInfo('retune', { type: 'float', label: 'Retune Speed', defaultValue: 0, minValue: 0, maxValue: 100, units: 'ms' }),
        flexTune: new WamParameterInfo('flexTune', { type: 'float', label: 'Flex-Tune', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
        vibrato: new WamParameterInfo('vibrato', { type: 'float', label: 'Natural Vibrato', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        throat: new WamParameterInfo('throat', { type: 'float', label: 'Throat Length', defaultValue: 0, minValue: -6, maxValue: 6, units: 'st' }),
        tracking: new WamParameterInfo('tracking', { type: 'choice', label: 'Tracking', defaultValue: 0, minValue: 0, maxValue: 1, choices: ['Classic', 'Modern'] }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._an = new Float32Array(AN_SIZE);
      this._anW = 0;
      this._lastDetect = -128;
      this._frame = new Float32Array(FRAME_W + MAX_TAU);
      this._diff = new Float32Array(MAX_TAU + 2);
      this._cmnd = new Float32Array(MAX_TAU + 2);

      this._detMidi = 0;
      this._targetMidi = 0;
      this._conf = 0;
      this._active = false;
      this._smoothMidi = 60;
      this._hasPitch = false;
      this._hold = 0;

      this._ratio = 1;
      this._targetRatio = 1;
      this._winMin = Math.max(96, Math.round(sr * 0.004));
      this._winMax = Math.min(4096, Math.max(this._winMin + 64, Math.round(sr * 0.0427)));
      this._win = Math.min(this._winMax, Math.max(this._winMin, 1024));
      this._winTarget = this._win;
      this._dryBlend = 1;
      this._dryTarget = 1;
      this._phase = 0;
      this._dlL = new Float32Array(DL_SIZE);
      this._dlR = new Float32Array(DL_SIZE);
      this._dlW = 0;

      // Four formant resonator states per channel (TPT state-variable filters).
      this._fIc1L = new Float32Array(4);
      this._fIc2L = new Float32Array(4);
      this._fIc1R = new Float32Array(4);
      this._fIc2R = new Float32Array(4);

      this._blocks = 0;
    }

    _quantize(midi, key, scale) {
      const mode = ((Math.round(scale) % 4) + 4) % 4;
      const k = ((Math.round(key) % 12) + 12) % 12;
      if (mode === 0) return Math.round(midi);
      const steps = mode === 1 ? MAJOR : mode === 2 ? MINOR : PENTA;
      const oct = Math.floor((midi - k) / 12);
      let best = midi;
      let bestDist = Infinity;
      for (let o = oct - 1; o <= oct + 1; o++) {
        for (let s = 0; s < steps.length; s++) {
          const cand = k + steps[s] + o * 12;
          const d = Math.abs(cand - midi);
          if (d < bestDist - 1e-9) {
            bestDist = d;
            best = cand;
          }
        }
      }
      return Math.round(best);
    }

    _detect(sr) {
      const tauMin = Math.max(8, Math.floor(sr / 1100));
      const tauMax = Math.min(MAX_TAU - 2, Math.max(tauMin + 12, Math.floor(sr / 65)));
      const total = FRAME_W + tauMax;
      const base = this._anW - total;
      const frame = this._frame;
      const an = this._an;
      for (let j = 0; j < total; j++) frame[j] = an[(base + j) & AN_MASK];

      let sumSq = 0;
      for (let j = 0; j < FRAME_W; j++) {
        const x = frame[j];
        sumSq += x * x;
      }
      const rms = Math.sqrt(sumSq / FRAME_W);
      if (rms < 0.004) {
        this._conf = 0;
        this._active = false;
        return;
      }

      // YIN difference function.
      const diff = this._diff;
      diff[0] = 0;
      for (let tau = 1; tau <= tauMax; tau++) {
        let sum = 0;
        for (let j = 0; j < FRAME_W; j++) {
          const d = frame[j] - frame[j + tau];
          sum += d * d;
        }
        diff[tau] = sum;
      }

      // Cumulative mean normalized difference.
      const cmnd = this._cmnd;
      cmnd[0] = 1;
      let running = 0;
      for (let tau = 1; tau <= tauMax; tau++) {
        running += diff[tau];
        cmnd[tau] = running > 1e-12 ? (diff[tau] * tau) / running : 1;
      }

      // First local minimum below the absolute threshold.
      let bestTau = -1;
      for (let tau = tauMin; tau < tauMax; tau++) {
        if (cmnd[tau] < 0.2 && cmnd[tau] <= cmnd[tau - 1] && cmnd[tau] <= cmnd[tau + 1]) {
          bestTau = tau;
          break;
        }
      }
      if (bestTau < 0) {
        let minVal = 1;
        for (let tau = tauMin; tau < tauMax; tau++) {
          if (cmnd[tau] < minVal) {
            minVal = cmnd[tau];
            bestTau = tau;
          }
        }
      }
      if (bestTau < 1) {
        this._conf = 0;
        this._active = false;
        return;
      }

      // Parabolic interpolation around the minimum.
      const prev = cmnd[bestTau - 1];
      const cur = cmnd[bestTau];
      const next = cmnd[bestTau + 1];
      const denom = prev - 2 * cur + next;
      let shift = 0;
      if (Math.abs(denom) > 1e-9) shift = (0.5 * (prev - next)) / denom;
      shift = Math.max(-0.5, Math.min(0.5, shift));
      const tau = bestTau + shift;
      const conf = Math.max(0, Math.min(1, 1 - cur));
      const freq = sr / Math.max(1e-6, tau);
      if (!Number.isFinite(freq) || freq < 45 || freq > 1500) {
        this._conf = 0;
        this._active = false;
        return;
      }
      const midi = 69 + 12 * Math.log2(freq / 440);
      if (!Number.isFinite(midi) || midi < 28 || midi > 100) {
        this._conf = 0;
        this._active = false;
        return;
      }
      this._conf = conf;
      this._detMidi = midi;
      this._active = conf > 0.2;
      if (this._active) {
        if (!this._hasPitch) {
          this._smoothMidi = midi;
          this._hasPitch = true;
        } else {
          this._smoothMidi += (midi - this._smoothMidi) * 0.3;
        }
      }
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const key = Math.round(at('key'));
      const scale = Math.round(at('scale'));
      const retuneMs = at('retune');
      const flexTune = Math.max(0, Math.min(1, at('flexTune')));
      const vibrato = Math.max(0, Math.min(1, at('vibrato')));
      const throat = Math.max(-6, Math.min(6, at('throat')));
      const modern = at('tracking') >= 0.5;
      const hasInput = Boolean(input && input.length > 0);
      const inChannels = hasInput ? input.length : 0;
      const outChannels = Math.min(2, output.length);

      // Fast tracking: analyze about every 128 samples with the freshest samples.
      if (this._anW - this._lastDetect >= 128) {
        this._lastDetect = this._anW;
        this._detect(sr);
        if (this._active) {
          this._hold = 0;
          const targetMidi = this._quantize(this._smoothMidi, key, scale);
          const smoothHz = 440 * Math.pow(2, (this._smoothMidi - 69) / 12);
          const detHz = 440 * Math.pow(2, (this._detMidi - 69) / 12);
          const targetHz = 440 * Math.pow(2, (targetMidi - 69) / 12);
          const strength = 1 - flexTune * 0.8;
          let tr = Math.pow(targetHz / smoothHz, strength) * Math.pow(detHz / smoothHz, vibrato);
          if (!Number.isFinite(tr)) tr = 1;
          this._targetRatio = Math.max(0.25, Math.min(4, tr));
          this._targetMidi = targetMidi;
          const period = sr / Math.max(45, smoothHz);
          this._winTarget = Math.max(this._winMin, Math.min(this._winMax, Math.round(period * 2)));
          this._dryTarget = 0;
        } else {
          this._hold++;
          if (this._hold > 16) {
            this._targetRatio = 1;
            this._dryTarget = 1;
            if (this._hold > 80) this._hasPitch = false;
          }
        }
      }

      const retune = Math.max(0, retuneMs);
      let ratioCoef = retune < 0.5 ? 1 : 1 - Math.exp(-1 / ((retune / 1000) * 0.35 * sr));
      if (modern && this._active) ratioCoef *= 0.35 + 0.65 * this._conf;
      const dryCoef = 1 - Math.exp(-1 / (0.004 * sr));

      // Throat length: parallel formant resonators scaled around the base vowel centres.
      const formantOn = Math.abs(throat) > 0.05;
      const formantMix = formantOn ? 0.5 + Math.min(0.22, Math.abs(throat) / 50) : 0;
      let fc = null;
      if (formantOn) {
        const fShift = Math.pow(2, throat / 12);
        fc = new Array(12);
        for (let b = 0; b < 4; b++) {
          const f = Math.min(sr * 0.42, FORMANT_BASE[b] * fShift);
          const g = Math.tan((Math.PI * f) / sr);
          const k = 0.32;
          const a1 = 1 / (1 + g * (g + k));
          fc[b * 3] = a1;
          fc[b * 3 + 1] = g * a1;
          fc[b * 3 + 2] = g * g * a1;
        }
      }

      const an = this._an;
      const dlL = this._dlL;
      const dlR = this._dlR;
      const ic1L = this._fIc1L;
      const ic2L = this._fIc2L;
      const ic1R = this._fIc1R;
      const ic2R = this._fIc2R;

      let w = this._dlW;
      let anW = this._anW;
      let phase = this._phase;
      let ratio = this._ratio;
      let win = this._win;
      let dryBlend = this._dryBlend;
      const targetRatio = this._targetRatio;
      const winTarget = this._winTarget;
      const dryTarget = this._dryTarget;

      for (let n = startSample; n < endSample; n++) {
        const xL = hasInput ? input[0][n] : 0;
        const xR = hasInput && inChannels > 1 ? input[1][n] : xL;

        an[anW & AN_MASK] = (xL + xR) * 0.5;
        anW++;
        dlL[w & DL_MASK] = xL;
        dlR[w & DL_MASK] = xR;

        ratio += (targetRatio - ratio) * ratioCoef;
        win += (winTarget - win) * 0.0006;
        dryBlend += (dryTarget - dryBlend) * dryCoef;

        // Dual-tap overlap-add shifter. Window is ~2 pitch periods so the two taps stay phase-locked.
        phase += (1 - ratio) / win;
        if (phase >= 1) phase -= Math.floor(phase);
        else if (phase < 0) phase += 1 + Math.floor(-phase);
        const phiA = phase;
        let phiB = phase + 0.5;
        if (phiB >= 1) phiB -= 1;
        const dA = phiA * win;
        const dB = phiB * win;
        const gA = 0.5 - 0.5 * Math.cos(TAU * phiA);
        const gB = 1 - gA;

        let iA = Math.floor(w - dA);
        let fA = w - dA - iA;
        let iB = Math.floor(w - dB);
        let fB = w - dB - iB;

        const la0 = dlL[iA & DL_MASK];
        const la1 = dlL[(iA + 1) & DL_MASK];
        const ra0 = dlR[iA & DL_MASK];
        const ra1 = dlR[(iA + 1) & DL_MASK];
        const lb0 = dlL[iB & DL_MASK];
        const lb1 = dlL[(iB + 1) & DL_MASK];
        const rb0 = dlR[iB & DL_MASK];
        const rb1 = dlR[(iB + 1) & DL_MASK];

        let shiftL = gA * (la0 + (la1 - la0) * fA) + gB * (lb0 + (lb1 - lb0) * fB);
        let shiftR = gA * (ra0 + (ra1 - ra0) * fA) + gB * (rb0 + (rb1 - rb0) * fB);

        let wetL = shiftL;
        let wetR = shiftR;
        if (fc) {
          let sumL = 0;
          let sumR = 0;
          for (let b = 0; b < 4; b++) {
            const a1 = fc[b * 3];
            const a2 = fc[b * 3 + 1];
            const a3 = fc[b * 3 + 2];
            const gain = FORMANT_GAIN[b] * 0.32;

            let v3 = shiftL - ic2L[b];
            let v1 = a1 * ic1L[b] + a2 * v3;
            let v2 = ic2L[b] + a2 * ic1L[b] + a3 * v3;
            ic1L[b] = 2 * v1 - ic1L[b];
            ic2L[b] = 2 * v2 - ic2L[b];
            sumL += v1 * gain;

            v3 = shiftR - ic2R[b];
            v1 = a1 * ic1R[b] + a2 * v3;
            v2 = ic2R[b] + a2 * ic1R[b] + a3 * v3;
            ic1R[b] = 2 * v1 - ic1R[b];
            ic2R[b] = 2 * v2 - ic2R[b];
            sumR += v1 * gain;
          }
          wetL = shiftL * (1 - formantMix) + (shiftL * 0.4 + sumL * 1.15) * formantMix;
          wetR = shiftR * (1 - formantMix) + (shiftR * 0.4 + sumR * 1.15) * formantMix;
        }

        let outL = wetL * (1 - dryBlend) + xL * dryBlend;
        let outR = wetR * (1 - dryBlend) + xR * dryBlend;
        // Guard against stray non-finite values and soft-limit the output.
        if (!Number.isFinite(outL)) outL = 0;
        if (!Number.isFinite(outR)) outR = 0;
        outL = Math.max(-1.2, Math.min(1.2, outL));
        outR = Math.max(-1.2, Math.min(1.2, outR));
        if (outChannels > 0) output[0][n] = outL;
        if (outChannels > 1) output[1][n] = outR;

        w++;
      }

      this._anW = anW;
      this._dlW = w;
      this._phase = phase;
      this._ratio = ratio;
      this._win = win;
      this._dryBlend = dryBlend;

      this._blocks++;
      if (this._blocks >= 8) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              midi: this._detMidi,
              targetMidi: this._targetMidi,
              conf: this._conf,
              corr: this._ratio,
              active: this._active ? 1 : 0,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdPlanterraTuneProcessor) {
    ModuleScope.PocketProdPlanterraTuneProcessor = PocketProdPlanterraTuneProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdPlanterraTuneProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdPlanterraTuneProcessor;
};

class PocketProdPlanterraTuneNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getPlanterraTuneProcessor, moduleId);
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
    this._meterState = { midi: 0, targetMidi: 0, conf: 0, corr: 1, active: 0 };
    this.port.addEventListener('message', (event) => {
      const data = event.data;
      if (data && data.__ppMeter) {
        this._meterState = data.__ppMeter;
      }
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
const SCALE_CHOICES = ['Chromatic', 'Major', 'Minor', 'Pentatonic'];
const SCALE_STEPS = [null, [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 7, 9]];

function noteName(midi) {
  const m = Math.round(midi);
  const idx = ((m % 12) + 12) % 12;
  return `${NOTE_NAMES[idx]}${Math.floor(m / 12) - 1}`;
}

export default class PocketProdPlanterraTunePlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdPlanterraTuneNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdPlanterraTuneNode(this);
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
      console.warn('Planterra Tune GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id) => {
      const v = values[id]?.value;
      return Number.isFinite(v) ? v : infos.get(id)?.defaultValue ?? 0;
    };
    const send = (id, value) => {
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };

    let keyIndex = Math.round(initial('key'));
    let scaleIndex = Math.round(initial('scale'));
    let trackIndex = Math.round(initial('tracking'));
    const SCALE_CHOICES = ['Chromatic', 'Major', 'Minor', 'Pentatonic'];
    const TRACK_CHOICES = ['Classic', 'Modern'];

    ensureGuiStyles('pp-planterra-gui-css', `
      .pp-pl-navy { --wgk-ink:#e8f1ff; --wgk-ink-soft:#9fb4d4; --wgk-line:rgba(56,189,248,0.25); --wgk-inset:rgba(0,0,0,0.28); --wgk-value-bg:rgba(2,7,16,0.8); }
      .pp-pl-display { display:flex; flex-direction:column; gap:8px; min-width:0; padding:9px; border-radius:12px; }
      .pp-pl-digits { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:5px; min-width:0; }
      .pp-pl-digit { display:flex; flex-direction:column; gap:2px; min-width:0; padding:5px 6px 6px; border-radius:7px; border:1px solid rgba(56,189,248,0.22); background:linear-gradient(180deg, rgba(4,12,24,0.95), rgba(2,6,13,0.98)); box-shadow:inset 0 2px 6px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.07); overflow:hidden; }
      .pp-pl-digit-label { font-size:7px; font-weight:700; letter-spacing:0.18em; color:#6f8cae; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-pl-digit-value { font-family:"JetBrains Mono",ui-monospace,monospace; font-size:17px; font-weight:700; letter-spacing:0.04em; line-height:1.15; color:#fdba74; text-shadow:0 0 10px rgba(251,146,60,0.55); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-pl-digit--blue .pp-pl-digit-value { color:#7dd3fc; text-shadow:0 0 10px rgba(56,189,248,0.6); }
      .pp-pl-live { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:3px 8px; min-width:0; padding:4px 6px; border-radius:7px; border:1px solid rgba(56,189,248,0.14); background:rgba(2,8,18,0.55); font-family:"JetBrains Mono",ui-monospace,monospace; font-size:8.5px; font-weight:700; }
      .pp-pl-live-left { display:flex; flex-wrap:wrap; align-items:center; gap:3px 6px; min-width:0; }
      .pp-pl-live-label { font-size:7px; letter-spacing:0.14em; color:#6f8cae; }
      .pp-pl-det { color:#7dd3fc; text-shadow:0 0 8px rgba(56,189,248,0.55); }
      .pp-pl-tgt { color:#fdba74; text-shadow:0 0 8px rgba(251,146,60,0.55); }
      .pp-pl-live-arrow { color:#5f7796; }
      .pp-pl-leds { display:flex; flex-wrap:wrap; align-items:center; gap:4px 7px; }
      .pp-pl-led { display:inline-flex; align-items:center; gap:3px; font-size:7px; letter-spacing:0.1em; color:#86a0bf; }
      .pp-pl-led i { display:inline-block; width:7px; height:7px; border-radius:50%; background:#1e3a52; box-shadow:inset 0 1px 2px rgba(0,0,0,0.7); }
      .pp-pl-led.is-voice i { background:#38bdf8; box-shadow:0 0 8px #38bdf8; }
      .pp-pl-led.is-tune i { background:#fb923c; box-shadow:0 0 8px #fb923c; }
      .pp-pl-graph { display:block; width:100%; height:auto; border-radius:8px; border:1px solid rgba(56,189,248,0.22); background:#081326; box-shadow:inset 0 2px 8px rgba(0,0,0,0.7); }
      .pp-pl-choice-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; min-width:0; }
      .pp-pl-mini-label { margin-bottom:3px; font-size:8px; font-weight:700; letter-spacing:0.15em; text-transform:uppercase; color:#9fb4d4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      @media (max-width: 330px) { .pp-pl-choice-grid { grid-template-columns:minmax(0,1fr); } .pp-pl-digits { grid-template-columns:repeat(3,minmax(0,1fr)); } }
    `);

    const face = createFaceplate({
      title: 'Planterra Tune',
      subtitle: 'CLASSIC HARD TUNE',
      tagline: 'Instant scale snap with amber target tracking, blue voice tracking and tactile metallic controls.',
      variant: 'silver',
      accent: ACCENT,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Hard Melodic Trap (0ms)', values: { key: 0, scale: 2, retune: 0, flexTune: 0.04, vibrato: 0, throat: 0, tracking: 0 } },
        { name: 'Natural Emo Rap', values: { key: 0, scale: 2, retune: 32, flexTune: 0.55, vibrato: 0.42, throat: 0, tracking: 1 } },
        { name: 'Clean Pop Polish', values: { key: 0, scale: 1, retune: 12, flexTune: 0.32, vibrato: 0.25, throat: 0.5, tracking: 1 } },
        { name: 'Classic Hard Tune', values: { key: 0, scale: 2, retune: 0, flexTune: 0.1, vibrato: 0.05, throat: -1, tracking: 0 } },
        { name: 'Drill Snap Tune', values: { key: 0, scale: 2, retune: 0, flexTune: 0.02, vibrato: 0, throat: -3, tracking: 0 } },
        { name: 'Modern Pop Tune', values: { key: 0, scale: 1, retune: 8, flexTune: 0.25, vibrato: 0.2, throat: 0.8, tracking: 1 } },
        { name: 'Rage Hard Tune', values: { key: 0, scale: 2, retune: 0, flexTune: 0, vibrato: 0, throat: 2, tracking: 0 } },
        { name: 'RnB Flex Lead', values: { key: 0, scale: 2, retune: 22, flexTune: 0.48, vibrato: 0.5, throat: 1, tracking: 1 } },
      ],
    });
    const root = face.root;
    root.style.minWidth = '0';

    const display = createPanel('pp-wgk-panel--navy pp-pl-navy pp-pl-display');
    const digits = document.createElement('div');
    digits.className = 'pp-pl-digits';
    const digitKey = document.createElement('div');
    digitKey.className = 'pp-pl-digit';
    const digitKeyLabel = document.createElement('span');
    digitKeyLabel.className = 'pp-pl-digit-label';
    digitKeyLabel.textContent = 'KEY';
    const digitKeyValue = document.createElement('span');
    digitKeyValue.className = 'pp-pl-digit-value';
    digitKey.append(digitKeyLabel, digitKeyValue);
    const digitScale = document.createElement('div');
    digitScale.className = 'pp-pl-digit pp-pl-digit--blue';
    const digitScaleLabel = document.createElement('span');
    digitScaleLabel.className = 'pp-pl-digit-label';
    digitScaleLabel.textContent = 'SCALE';
    const digitScaleValue = document.createElement('span');
    digitScaleValue.className = 'pp-pl-digit-value';
    digitScale.append(digitScaleLabel, digitScaleValue);
    const digitTrack = document.createElement('div');
    digitTrack.className = 'pp-pl-digit';
    const digitTrackLabel = document.createElement('span');
    digitTrackLabel.className = 'pp-pl-digit-label';
    digitTrackLabel.textContent = 'TRACK';
    const digitTrackValue = document.createElement('span');
    digitTrackValue.className = 'pp-pl-digit-value';
    digitTrack.append(digitTrackLabel, digitTrackValue);
    digits.append(digitKey, digitScale, digitTrack);

    const live = document.createElement('div');
    live.className = 'pp-pl-live';
    const liveLeft = document.createElement('div');
    liveLeft.className = 'pp-pl-live-left';
    const detLabel = document.createElement('span');
    detLabel.className = 'pp-pl-live-label';
    detLabel.textContent = 'DETECTED';
    const detEl = document.createElement('span');
    detEl.className = 'pp-pl-det';
    detEl.textContent = '--';
    const arrowEl = document.createElement('span');
    arrowEl.className = 'pp-pl-live-arrow';
    arrowEl.textContent = '›';
    const tgtLabel = document.createElement('span');
    tgtLabel.className = 'pp-pl-live-label';
    tgtLabel.textContent = 'TARGET';
    const tgtEl = document.createElement('span');
    tgtEl.className = 'pp-pl-tgt';
    tgtEl.textContent = '--';
    liveLeft.append(detLabel, detEl, arrowEl, tgtLabel, tgtEl);
    const leds = document.createElement('div');
    leds.className = 'pp-pl-leds';
    const voiceLed = document.createElement('span');
    voiceLed.className = 'pp-pl-led';
    const voiceDot = document.createElement('i');
    const voiceText = document.createElement('span');
    voiceText.textContent = 'VOICE';
    voiceLed.append(voiceDot, voiceText);
    const tuneLed = document.createElement('span');
    tuneLed.className = 'pp-pl-led';
    const tuneDot = document.createElement('i');
    const tuneText = document.createElement('span');
    tuneText.textContent = 'IN TUNE';
    tuneLed.append(tuneDot, tuneText);
    leds.append(voiceLed, tuneLed);
    live.append(liveLeft, leds);

    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 190;
    canvas.className = 'pp-pl-graph';
    canvas.setAttribute('aria-label', 'LED pitch tracking graph with amber target and blue detected traces');
    display.append(digits, live, canvas);
    face.body.appendChild(display);

    const paintDigits = () => {
      digitKeyValue.textContent = NOTE_NAMES[((keyIndex % 12) + 12) % 12];
      digitScaleValue.textContent = (SCALE_CHOICES[scaleIndex] || SCALE_CHOICES[0]).toUpperCase();
      digitTrackValue.textContent = (TRACK_CHOICES[trackIndex] || TRACK_CHOICES[0]).toUpperCase();
    };

    const choiceGrid = document.createElement('div');
    choiceGrid.className = 'pp-pl-navy pp-pl-choice-grid';
    choiceGrid.style.padding = '8px';
    choiceGrid.style.borderRadius = '12px';
    choiceGrid.style.background = 'linear-gradient(180deg, #142238, #071120)';
    choiceGrid.style.border = '1px solid rgba(56,189,248,0.25)';
    const keyWrap = document.createElement('div');
    keyWrap.style.gridColumn = '1 / -1';
    keyWrap.style.minWidth = '0';
    const keyLabel = document.createElement('div');
    keyLabel.className = 'pp-pl-mini-label';
    keyLabel.textContent = 'KEY';
    const keyButtons = createButtonRow(NOTE_NAMES, keyIndex, {
      variant: 'key',
      columns: 6,
      accent: ACCENT,
      ariaLabel: 'Key',
      node,
      paramId: 'key',
      defaultIndex: 0,
      onChange: (index) => {
        keyIndex = index;
        send('key', keyIndex);
        paintDigits();
      },
    });
    keyWrap.append(keyLabel, keyButtons.el);
    const scaleWrap = document.createElement('div');
    scaleWrap.style.minWidth = '0';
    const scaleLabel = document.createElement('div');
    scaleLabel.className = 'pp-pl-mini-label';
    scaleLabel.textContent = 'SCALE';
    const scaleButtons = createButtonRow(SCALE_CHOICES, scaleIndex, {
      variant: 'pill',
      columns: 2,
      accent: ACCENT,
      ariaLabel: 'Scale',
      node,
      paramId: 'scale',
      defaultIndex: 2,
      onChange: (index) => {
        scaleIndex = index;
        send('scale', index);
        paintDigits();
      },
    });
    scaleWrap.append(scaleLabel, scaleButtons.el);
    const trackWrap = document.createElement('div');
    trackWrap.style.minWidth = '0';
    const trackLabel = document.createElement('div');
    trackLabel.className = 'pp-pl-mini-label';
    trackLabel.textContent = 'TRACKING';
    const trackButtons = createButtonRow(TRACK_CHOICES, trackIndex, {
      variant: 'pill',
      columns: 1,
      accent: BLUE,
      ariaLabel: 'Tracking',
      node,
      paramId: 'tracking',
      defaultIndex: 0,
      onChange: (index) => {
        trackIndex = index;
        send('tracking', index);
        paintDigits();
      },
    });
    trackWrap.append(trackLabel, trackButtons.el);
    choiceGrid.append(keyWrap, scaleWrap, trackWrap);
    face.body.appendChild(choiceGrid);

    face.body.appendChild(createSectionTitle('Tactile Controls'));
    const grid = createGrid(2, { narrowCols: 1, gap: '12px 8px' });
    const controls = new Map();
    const addKnob = (id, options) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { size: 82, cap: 'aluminum', pointerColor: '#1c2533', ...options });
      controls.set(id, knob);
      grid.appendChild(knob.el);
    };
    addKnob('retune', { accent: ACCENT, format: (v) => (v < 0.5 ? 'Hard · 0 ms' : `${Math.round(v)} ms`) });
    addKnob('flexTune', { accent: BLUE, format: (v) => `${Math.round(v * 100)}%` });
    addKnob('vibrato', { accent: BLUE, format: (v) => `${Math.round(v * 100)}%` });
    addKnob('throat', { accent: ACCENT, format: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} st` });
    face.body.appendChild(grid);

    paintDigits();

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
      if (data.id === 'key') {
        keyIndex = ((Math.round(value) % 12) + 12) % 12;
        keyButtons.setIndex(keyIndex);
        paintDigits();
      } else if (data.id === 'scale') {
        scaleIndex = Math.max(0, Math.min(3, Math.round(value)));
        scaleButtons.setIndex(scaleIndex);
        paintDigits();
      } else if (data.id === 'tracking') {
        trackIndex = Math.max(0, Math.min(1, Math.round(value)));
        trackButtons.setIndex(trackIndex);
        paintDigits();
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    const history = [];
    const MAX_HISTORY = 168;
    let raf = 0;
    let alive = true;
    let centerMidi = 60;
    const ctx = canvas.getContext('2d');

    const isScaleNote = (midi) => {
      const steps = SCALE_STEPS[((scaleIndex % 4) + 4) % 4];
      if (!steps) return true;
      const rel = (((Math.round(midi) - keyIndex) % 12) + 12) % 12;
      return steps.includes(rel);
    };

    const draw = () => {
      if (!alive) return;
      const state =
        typeof node.getMeterState === 'function'
          ? node.getMeterState()
          : { midi: 0, targetMidi: 0, conf: 0, corr: 1, active: 0 };
      const conf = Number(state.conf) || 0;
      const active = Boolean(state.active) && conf > 0.15;
      const midi = Number(state.midi) || 0;
      const target = Number(state.targetMidi) || 0;
      history.push({ midi, target, active });
      if (history.length > MAX_HISTORY) history.shift();
      if (active && target > 0) centerMidi += (target - centerMidi) * 0.25;

      detEl.textContent = active ? noteName(midi) : '--';
      tgtEl.textContent = active && target > 0 ? noteName(target) : '--';
      voiceLed.classList.toggle('is-voice', active);
      const inTune = active && target > 0 && Math.abs(midi - target) < 0.35;
      tuneLed.classList.toggle('is-tune', inTune);

      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        // Deep navy display with brushed scan lines.
        const plate = ctx.createLinearGradient(0, 0, 0, h);
        plate.addColorStop(0, '#0b1a31');
        plate.addColorStop(0.5, '#071224');
        plate.addColorStop(1, '#040b18');
        ctx.fillStyle = plate;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(125,211,252,0.035)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let y = 1.5; y < h; y += 3) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();

        const left = 34;
        const right = 12;
        const top = 8;
        const bottom = 9;
        const low = centerMidi - 6.5;
        const high = centerMidi + 6.5;
        const xOf = (i, total) => left + (i / Math.max(1, total - 1)) * (w - left - right);
        const yOf = (m) => top + (1 - (m - low) / (high - low)) * (h - top - bottom);

        // Pitch grid with in-scale rows tinted amber.
        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'middle';
        for (let m = Math.ceil(low); m <= Math.floor(high); m++) {
          const y = Math.round(yOf(m)) + 0.5;
          const inScale = isScaleNote(m);
          ctx.strokeStyle = inScale ? 'rgba(251,146,60,0.16)' : 'rgba(148,163,184,0.07)';
          ctx.beginPath();
          ctx.moveTo(left, y);
          ctx.lineTo(w - right, y);
          ctx.stroke();
          const isC = ((m % 12) + 12) % 12 === 0;
          if (inScale && (isC || m === Math.round(centerMidi))) {
            ctx.fillStyle = isC ? 'rgba(203,213,225,0.85)' : 'rgba(253,186,116,0.9)';
            ctx.fillText(noteName(m), 4, y);
          }
        }
        // Vertical LED-style guides.
        for (let i = 0; i <= 8; i++) {
          const x = left + ((w - left - right) * i) / 8;
          ctx.strokeStyle = 'rgba(56,189,248,0.055)';
          ctx.beginPath();
          ctx.moveTo(x, top);
          ctx.lineTo(x, h - bottom);
          ctx.stroke();
        }

        const total = history.length;
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, 0, w - left - right, h);
        ctx.clip();

        // Target: amber LED step trace.
        ctx.strokeStyle = '#fb923c';
        ctx.fillStyle = '#fb923c';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#fb923c';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        let started = false;
        let prevY = 0;
        for (let i = 0; i < total; i++) {
          const point = history[i];
          if (!point.active || point.target <= 0) {
            started = false;
            continue;
          }
          const x = xOf(i, total);
          const y = Math.max(top + 2, Math.min(h - bottom - 2, yOf(point.target)));
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, prevY);
            ctx.lineTo(x, y);
          }
          prevY = y;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        for (let i = 0; i < total; i += 2) {
          const point = history[i];
          if (!point.active || point.target <= 0) continue;
          const y = Math.max(top + 2, Math.min(h - bottom - 2, yOf(point.target)));
          ctx.fillStyle = '#fdba74';
          ctx.beginPath();
          ctx.arc(xOf(i, total), y, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Detected: blue LED trace.
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        started = false;
        for (let i = 0; i < total; i++) {
          const point = history[i];
          if (!point.active || point.midi <= 0) {
            started = false;
            continue;
          }
          const x = xOf(i, total);
          const y = Math.max(top + 2, Math.min(h - bottom - 2, yOf(point.midi)));
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();

        // Live edge markers.
        const livePoint = history[total - 1];
        if (livePoint && livePoint.active && livePoint.target > 0) {
          const ty = Math.max(top + 2, Math.min(h - bottom - 2, yOf(livePoint.target)));
          ctx.fillStyle = '#fdba74';
          ctx.shadowColor = '#fb923c';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(w - right - 2, ty, 3.5, 0, Math.PI * 2);
          ctx.fill();
          if (livePoint.midi > 0) {
            const my = Math.max(top + 2, Math.min(h - bottom - 2, yOf(livePoint.midi)));
            ctx.fillStyle = '#7dd3fc';
            ctx.shadowColor = '#38bdf8';
            ctx.beginPath();
            ctx.arc(w - right - 2, my, 2.7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.shadowBlur = 0;
        }
        // Glass sheen.
        const sheen = ctx.createLinearGradient(0, 0, w * 0.7, h);
        sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
        sheen.addColorStop(0.28, 'rgba(255,255,255,0.015)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, w, h);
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
