/**
 * PocketProd WaveShaper Pro - local WAM 2.0 tempo-synced multi-band LFO shaper.
 * Shapes Volume (sidechain pump), Filter Cutoff, Pan or Time Stutter with an
 * editable 16-point curve over a 1/4 to 2-bar tempo cycle. Dark studio GUI
 * with an interactive curve canvas. Source for /plugins/waveshaper-pro/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f472b6';
const RATE_LABELS = ['1/4', '1/2', '1 Bar', '2 Bars'];
const RATE_BEATS = [1, 2, 4, 8];
const MODE_LABELS = ['Volume', 'Filter Cutoff', 'Pan', 'Time Stutter'];
const MODE_READOUT = ['VOLUME · SIDECHAIN PUMP', 'FILTER CUTOFF', 'PAN', 'TIME STUTTER'];
const BAND_LABELS = ['All Bands', 'Low', 'Mid', 'High'];
const DEFAULT_CURVE = [0.04, 0.04, 0.12, 0.34, 0.62, 0.84, 0.95, 1, 1, 1, 0.98, 0.86, 0.66, 0.42, 0.2, 0.07];
const CURVE_PRESETS = [
  { name: 'Pump', values: DEFAULT_CURVE },
  { name: 'Swell', values: [0.1, 0.25, 0.48, 0.72, 0.9, 0.98, 1, 1, 1, 0.98, 0.9, 0.72, 0.48, 0.25, 0.1, 0.06] },
  { name: 'Pan', values: [0.6, 0.78, 0.92, 0.99, 0.99, 0.92, 0.78, 0.6, 0.4, 0.22, 0.08, 0.01, 0.01, 0.08, 0.22, 0.4] },
  { name: 'Stutter', values: [0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1] },
];

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.waveshaper-pro',
  name: 'PocketProd WaveShaper Pro',
  vendor: 'PocketProd.',
  description: 'Tempo-synced multi-band LFO shaper with Volume sidechain pump, Filter Cutoff, Pan and Time Stutter curves over an editable curve canvas.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'shaper', 'lfo', 'sidechain', 'pump', 'stutter', 'filter', 'pan'],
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
const getWaveShaperProProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const RATE_BEATS = [1, 2, 4, 8];
  const DEFAULT_CURVE = [0.04, 0.04, 0.12, 0.34, 0.62, 0.84, 0.95, 1, 1, 1, 0.98, 0.86, 0.66, 0.42, 0.2, 0.07];
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const softLimit = (x) => {
    if (x > 1) return 1 + Math.tanh(x - 1) * 0.12;
    if (x < -1) return -1 - Math.tanh(-x - 1) * 0.12;
    return x;
  };

  class PocketProdWaveShaperProProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      const params = {
        mode: new WamParameterInfo('mode', { type: 'choice', label: 'Shaper Mode', defaultValue: 0, minValue: 0, maxValue: 3, choices: ['Volume', 'Filter Cutoff', 'Pan', 'Time Stutter'] }),
        rate: new WamParameterInfo('rate', { type: 'choice', label: 'Sync Rate', defaultValue: 2, minValue: 0, maxValue: 3, choices: ['1/4', '1/2', '1 Bar', '2 Bars'] }),
        band: new WamParameterInfo('band', { type: 'choice', label: 'Band Focus', defaultValue: 0, minValue: 0, maxValue: 3, choices: ['All Bands', 'Low', 'Mid', 'High'] }),
        tempo: new WamParameterInfo('tempo', { type: 'float', label: 'Tempo (Sync)', defaultValue: 120, minValue: 70, maxValue: 180, exponent: 0.4, units: 'BPM' }),
        depth: new WamParameterInfo('depth', { type: 'float', label: 'Depth', defaultValue: 0.78, minValue: 0, maxValue: 1, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
      for (let i = 0; i < 16; i++) {
        params['p' + i] = new WamParameterInfo('p' + i, { type: 'float', label: 'Curve ' + (i + 1), defaultValue: DEFAULT_CURVE[i], minValue: 0, maxValue: 1 });
      }
      return params;
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      const ringSize = Math.ceil(sr * 3.2) + 32;
      this._ringSize = ringSize;
      this._ringL = new Float32Array(ringSize);
      this._ringR = new Float32Array(ringSize);
      this._write = 0;
      this._phase = 0;
      this._stutActive = false;
      this._stutEnd = 0;
      this._stutPos = 0;
      this._stutLen = Math.max(64, Math.floor(sr * 0.06));
      this._curve = new Float32Array(16);
      this._bandL = new Float32Array(3);
      this._bandR = new Float32Array(3);
      this._sel = new Uint8Array(3);
      this._f1L = new Float64Array(3);
      this._f2L = new Float64Array(3);
      this._f1R = new Float64Array(3);
      this._f2R = new Float64Array(3);
      this._split = { lo1L: 0, lo2L: 0, mid1L: 0, mid2L: 0, lo1R: 0, lo2R: 0, mid1R: 0, mid2R: 0 };
      this._blocks = 0;
      this._meter = { phase: 0, mode: 0, band: 0, gain: 1, cutoff: 14000, pan: 0 };
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const mode = clampNum(Math.round(at('mode')), 0, 3);
      const rateIdx = clampNum(Math.round(at('rate')), 0, 3);
      const bandFocus = clampNum(Math.round(at('band')), 0, 3);
      const tempo = clampNum(at('tempo'), 70, 180);
      const depth = clampNum(at('depth'), 0, 1);
      const mix = clampNum(at('mix'), 0, 1);

      const curve = this._curve;
      for (let i = 0; i < 16; i++) {
        const id = 'p' + i;
        const v = p[id] ? p[id].values[startSample] : DEFAULT_CURVE[i];
        curve[i] = clampNum(Number.isFinite(v) ? v : DEFAULT_CURVE[i], 0, 1);
      }

      const cycleSec = Math.max(0.04, (60 / tempo) * RATE_BEATS[rateIdx]);
      const phaseInc = 1 / (cycleSec * sr);
      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;

      const wLow = bandFocus === 0 || bandFocus === 1 ? 1 : 0;
      const wMid = bandFocus === 0 || bandFocus === 2 ? 1 : 0;
      const wHigh = bandFocus === 0 || bandFocus === 3 ? 1 : 0;
      const selBand = this._sel;
      selBand[0] = wLow; selBand[1] = wMid; selBand[2] = wHigh;
      const bandL = this._bandL;
      const bandR = this._bandR;

      // Two TPT low-pass split points: 220 Hz (low/rest) and 2.8 kHz (mid/high).
      const mkSplit = (hz) => {
        const g = Math.tan((PI * hz) / sr);
        const k = 1.4142;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        return { a1, a2, a3: g * a2 };
      };
      const loC = mkSplit(220);
      const midC = mkSplit(2800);
      const sp = this._split;
      let lo1L = sp.lo1L, lo2L = sp.lo2L, mid1L = sp.mid1L, mid2L = sp.mid2L;
      let lo1R = sp.lo1R, lo2R = sp.lo2R, mid1R = sp.mid1R, mid2R = sp.mid2R;
      const f1L = this._f1L, f2L = this._f2L, f1R = this._f1R, f2R = this._f2R;
      const ringL = this._ringL;
      const ringR = this._ringR;
      const ringSize = this._ringSize;
      let write = this._write;
      let phase = this._phase;
      let stutActive = this._stutActive;
      let stutEnd = this._stutEnd;
      let stutPos = this._stutPos;
      let stutLen = this._stutLen;

      // Filter mode coefficients (updated every 8 samples).
      let a1F = 1, a2F = 0, a3F = 0;
      let lastCut = 14000;
      let lastCv = 0;
      let lastPan = 0;
      let lastGain = 1;
      const updateFilter = (cv) => {
        const cut = 14000 * Math.pow(180 / 14000, depth * (1 - cv));
        lastCut = clampNum(cut, 60, Math.min(16000, sr * 0.45));
        const g = Math.tan((PI * lastCut) / sr);
        const k = 1.15;
        a1F = 1 / (1 + g * (g + k));
        a2F = g * a1F;
        a3F = g * a2F;
      };
      updateFilter(0);

      const readRing = (buf, pos) => {
        let q = pos % ringSize;
        if (q < 0) q += ringSize;
        const i0 = q | 0;
        const fr = q - i0;
        const i1 = i0 + 1 >= ringSize ? 0 : i0 + 1;
        const s0 = buf[i0];
        const s1 = buf[i1];
        return s0 + (s1 - s0) * fr;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        // 3-band split.
        let v3 = dryL - lo2L;
        let v1 = loC.a1 * lo1L + loC.a2 * v3;
        let v2 = lo2L + loC.a2 * lo1L + loC.a3 * v3;
        lo1L = 2 * v1 - lo1L;
        lo2L = 2 * v2 - lo2L;
        const lowL = v2;
        const restL = dryL - lowL;
        v3 = restL - mid2L;
        v1 = midC.a1 * mid1L + midC.a2 * v3;
        v2 = mid2L + midC.a2 * mid1L + midC.a3 * v3;
        mid1L = 2 * v1 - mid1L;
        mid2L = 2 * v2 - mid2L;
        const midL = v2;
        const highL = restL - midL;

        v3 = dryR - lo2R;
        v1 = loC.a1 * lo1R + loC.a2 * v3;
        v2 = lo2R + loC.a2 * lo1R + loC.a3 * v3;
        lo1R = 2 * v1 - lo1R;
        lo2R = 2 * v2 - lo2R;
        const lowR = v2;
        const restR = dryR - lowR;
        v3 = restR - mid2R;
        v1 = midC.a1 * mid1R + midC.a2 * v3;
        v2 = mid2R + midC.a2 * mid1R + midC.a3 * v3;
        mid1R = 2 * v1 - mid1R;
        mid2R = 2 * v2 - mid2R;
        const midR = v2;
        const highR = restR - midR;

        // Curve lookup (16 points centered in each 1/16 segment, periodic).
        const cx = phase * 16 - 0.5;
        let ci = Math.floor(cx);
        const cf = cx - ci;
        ci = ((ci % 16) + 16) % 16;
        const cj = (ci + 1) & 15;
        const cv = curve[ci] + (curve[cj] - curve[ci]) * cf;
        lastCv = cv;
        lastPan = (cv * 2 - 1) * depth;

        let fxL = 0;
        let fxR = 0;
        if (mode === 0) {
          const g = 1 - depth * (1 - cv);
          lastGain = g;
          fxL = lowL * (wLow ? g : 1) + midL * (wMid ? g : 1) + highL * (wHigh ? g : 1);
          fxR = lowR * (wLow ? g : 1) + midR * (wMid ? g : 1) + highR * (wHigh ? g : 1);
        } else if (mode === 1) {
          if ((n & 7) === 0) updateFilter(cv);
          bandL[0] = lowL; bandL[1] = midL; bandL[2] = highL;
          bandR[0] = lowR; bandR[1] = midR; bandR[2] = highR;
          for (let b = 0; b < 3; b++) {
            if (selBand[b]) {
              let q3 = bandL[b] - f2L[b];
              let q1 = a1F * f1L[b] + a2F * q3;
              let q2 = f2L[b] + a2F * f1L[b] + a3F * q3;
              f1L[b] = 2 * q1 - f1L[b];
              f2L[b] = 2 * q2 - f2L[b];
              fxL += q2;
              q3 = bandR[b] - f2R[b];
              q1 = a1F * f1R[b] + a2F * q3;
              q2 = f2R[b] + a2F * f1R[b] + a3F * q3;
              f1R[b] = 2 * q1 - f1R[b];
              f2R[b] = 2 * q2 - f2R[b];
              fxR += q2;
            } else {
              fxL += bandL[b];
              fxR += bandR[b];
            }
          }
          lastGain = 1;
        } else if (mode === 2) {
          const ang = (lastPan + 1) * PI * 0.25;
          const pL = Math.SQRT2 * Math.cos(ang);
          const pR = Math.SQRT2 * Math.sin(ang);
          const selL = lowL * wLow + midL * wMid + highL * wHigh;
          const unselL = lowL * (1 - wLow) + midL * (1 - wMid) + highL * (1 - wHigh);
          const selR = lowR * wLow + midR * wMid + highR * wHigh;
          const unselR = lowR * (1 - wLow) + midR * (1 - wMid) + highR * (1 - wHigh);
          fxL = selL * pL + unselL;
          fxR = selR * pR + unselR;
          lastGain = 1;
        } else {
          const selL = lowL * wLow + midL * wMid + highL * wHigh;
          const unselL = lowL * (1 - wLow) + midL * (1 - wMid) + highL * (1 - wHigh);
          const selR = lowR * wLow + midR * wMid + highR * wHigh;
          const unselR = lowR * (1 - wLow) + midR * (1 - wMid) + highR * (1 - wHigh);
          ringL[write] = selL;
          ringR[write] = selR;
          const stutterAmt = clampNum((0.5 - cv) * 2, 0, 1);
          let procL = selL;
          let procR = selR;
          if (stutterAmt > 0.001 && depth > 0.001) {
            if (!stutActive) {
              stutActive = true;
              stutEnd = write;
              stutPos = 0;
              stutLen = Math.max(64, Math.floor((sr * (60 / tempo)) / 8));
            }
            const start = stutEnd - stutLen;
            const sl = readRing(ringL, start + stutPos);
            const sr2 = readRing(ringR, start + stutPos);
            const blend = clampNum(stutterAmt * depth, 0, 1);
            procL = selL + (sl - selL) * blend;
            procR = selR + (sr2 - selR) * blend;
            stutPos++;
            if (stutPos >= stutLen) stutPos = 0;
          } else {
            stutActive = false;
          }
          fxL = unselL + procL;
          fxR = unselR + procR;
          lastGain = 1;
        }

        let finalL = dryL * (1 - mix) + fxL * mix;
        let finalR = dryR * (1 - mix) + fxR * mix;
        if (!Number.isFinite(finalL)) finalL = 0;
        if (!Number.isFinite(finalR)) finalR = 0;
        outL[n] = softLimit(finalL);
        if (outR) outR[n] = softLimit(finalR);

        write++;
        if (write >= ringSize) write = 0;
        phase += phaseInc;
        if (phase >= 1) phase -= 1;
      }

      this._split.lo1L = lo1L; this._split.lo2L = lo2L; this._split.mid1L = mid1L; this._split.mid2L = mid2L;
      this._split.lo1R = lo1R; this._split.lo2R = lo2R; this._split.mid1R = mid1R; this._split.mid2R = mid2R;
      this._write = write;
      this._phase = phase;
      this._stutActive = stutActive;
      this._stutEnd = stutEnd;
      this._stutPos = stutPos;
      this._stutLen = stutLen;
      this._meter.phase = phase;
      this._meter.mode = mode;
      this._meter.band = bandFocus;
      this._meter.gain = lastGain;
      this._meter.cutoff = lastCut;
      this._meter.pan = lastPan;

      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { phase, mode, band: bandFocus, gain: lastGain, cutoff: lastCut, pan: lastPan, cv: lastCv } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdWaveShaperProProcessor) {
    ModuleScope.PocketProdWaveShaperProProcessor = PocketProdWaveShaperProProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdWaveShaperProProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdWaveShaperProProcessor;
};

class PocketProdWaveShaperProNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getWaveShaperProProcessor, moduleId);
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
    this._meterState = { phase: 0, mode: 0, band: 0, gain: 1, cutoff: 14000, pan: 0, cv: 0 };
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

export default class PocketProdWaveShaperProPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdWaveShaperProNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdWaveShaperProNode(this);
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
      console.warn('WaveShaper Pro GUI could not read parameters', err);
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
    const sendMany = (patch) => {
      const payload = {};
      for (const [id, value] of Object.entries(patch)) {
        if (!infos.get(id) || !Number.isFinite(value)) continue;
        payload[id] = { id, value, normalized: false };
      }
      if (Object.keys(payload).length === 0) return;
      Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
    };
    const send = (id, value) => sendMany({ [id]: value });
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    let curMode = Math.max(0, Math.min(3, Math.round(initial('mode'))));
    let curRate = Math.max(0, Math.min(3, Math.round(initial('rate'))));
    let curBand = Math.max(0, Math.min(3, Math.round(initial('band'))));
    const curve = [];
    for (let i = 0; i < 16; i++) curve.push(clamp01(initial('p' + i)));
    let activePreset = 0;
    const curveValues = (arr) => Object.fromEntries(arr.map((v, i) => ['p' + i, clamp01(v)]));

    const plate = createFaceplate({
      title: 'WaveShaper Pro',
      subtitle: 'EDITABLE LFO',
      tagline: 'Crisp touch-editable 16-point envelope with glowing neon bars, live playhead sync and one-tap shape presets.',
      accent: ACCENT,
      variant: 'purple',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Sidechain Pump', values: { mode: 0, rate: 2, band: 0, tempo: 128, depth: 0.86, mix: 1, ...curveValues(DEFAULT_CURVE) } },
        { name: '1/2 Bar Sidechain Pump', values: { mode: 0, rate: 1, band: 0, tempo: 140, depth: 0.9, mix: 1, ...curveValues([0.02, 0.02, 0.08, 0.22, 0.48, 0.74, 0.92, 1, 0.98, 0.9, 0.72, 0.5, 0.3, 0.16, 0.08, 0.03]) } },
        { name: 'Half-Time Swell', values: { mode: 0, rate: 3, band: 0, tempo: 120, depth: 0.75, mix: 0.9, ...curveValues([0.08, 0.18, 0.36, 0.58, 0.78, 0.92, 0.98, 1, 1, 0.96, 0.86, 0.7, 0.5, 0.32, 0.18, 0.1]) } },
        { name: 'Filter Sweep', values: { mode: 1, rate: 2, band: 0, tempo: 124, depth: 0.8, mix: 0.9, ...curveValues([0.15, 0.25, 0.4, 0.58, 0.74, 0.88, 0.96, 1, 0.92, 0.78, 0.62, 0.46, 0.32, 0.22, 0.15, 0.1]) } },
        { name: 'Stereo Pan Chop', values: { mode: 2, rate: 0, band: 0, tempo: 124, depth: 0.9, mix: 1, ...curveValues([0.62, 0.8, 0.94, 1, 1, 0.94, 0.8, 0.62, 0.38, 0.2, 0.06, 0, 0, 0.06, 0.2, 0.38]) } },
        { name: 'Glitch Stutter', values: { mode: 3, rate: 0, band: 0, tempo: 120, depth: 0.95, mix: 1, ...curveValues([0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1]) } },
        { name: 'Trance Gate Volume', values: { mode: 0, rate: 0, band: 0, tempo: 138, depth: 0.95, mix: 1, ...curveValues([1, 0.85, 0.15, 0.05, 1, 0.9, 0.2, 0.04, 1, 0.8, 0.12, 0.04, 1, 0.88, 0.18, 0.05]) } },
        { name: 'Dubstep Wobble', values: { mode: 1, rate: 1, band: 1, tempo: 140, depth: 0.9, mix: 1, ...curveValues([0.2, 0.95, 0.35, 0.9, 0.25, 1, 0.3, 0.88, 0.15, 0.92, 0.28, 0.85, 0.22, 0.96, 0.3, 0.8]) } },
      ],
    });
    const root = plate.root;
    // Detached helper knobs register the 16 curve points with the preset bar; they never show in the GUI.
    const curveKnobs = [];
    for (let i = 0; i < 16; i++) {
      const id = 'p' + i;
      const curveInfo = infos.get(id);
      if (!curveInfo) {
        curveKnobs.push(null);
        continue;
      }
      curveKnobs.push(createKnob(node, curveInfo, initial(id), { accent: ACCENT, label: 'Curve ' + (i + 1), showLabel: false, showValue: false }));
    }
    const body = plate.body;
    root.classList.add('pp-wsp');
    root.style.background = 'radial-gradient(120% 90% at 80% 0%, rgba(192,132,252,0.22), transparent 56%), radial-gradient(100% 80% at 12% 0%, rgba(244,114,182,0.2), transparent 58%), linear-gradient(160deg, #1d0f20 0%, #0b0710 52%, #170d19 100%)';

    ensureGuiStyles(
      'pp-wsp-style',
      `.pp-wsp-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(244,114,182,0.25);background:#0d0711;touch-action:none;cursor:crosshair;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.4);}
.pp-wsp-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-width:0;}
.pp-wsp-preset{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;min-height:52px;padding:4px 3px 3px;border:1px solid rgba(255,255,255,0.1);border-radius:9px;background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18));color:#c9b6c8;font-family:inherit;font-size:8px;font-weight:700;cursor:pointer;touch-action:manipulation;overflow:hidden;}
.pp-wsp-preset canvas{display:block;width:100%;height:22px;border-radius:4px;background:rgba(0,0,0,0.35);}
.pp-wsp-preset span{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;}
.pp-wsp-preset[aria-pressed="true"]{border-color:#f472b6;color:#fdf2f8;background:linear-gradient(180deg, rgba(244,114,182,0.24), rgba(126,34,206,0.2));box-shadow:0 0 12px rgba(244,114,182,0.28), inset 0 1px 0 rgba(255,255,255,0.2);}
.pp-wsp-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-wsp-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fce7f3;}
.pp-wsp-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#f9a8d4;letter-spacing:0.06em;}
@media (max-width:350px){.pp-wsp .pp-wgk-title-wrap{flex-basis:100%;}.pp-wsp .pp-wgk-subtitle{text-align:left;}}`,
    );

    const strip = document.createElement('div');
    strip.className = 'pp-wsp-strip';
    const stripMain = document.createElement('span');
    const stripTag = document.createElement('span');
    strip.append(stripMain, stripTag);
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 205;
    canvas.className = 'pp-wsp-canvas';
    canvas.setAttribute('aria-label', 'WaveShaper Pro touch-editable 16-point curve canvas');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Curve Shapes'));
    const presetRow = document.createElement('div');
    presetRow.className = 'pp-wsp-presets';
    const presetButtons = [];
    const paintPresets = () => {
      presetButtons.forEach((entry, idx) => entry.btn.setAttribute('aria-pressed', String(idx === activePreset)));
    };
    CURVE_PRESETS.forEach((preset, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-wsp-preset';
      btn.title = preset.name;
      btn.setAttribute('aria-label', `${preset.name} curve preset`);
      const thumb = document.createElement('canvas');
      thumb.width = 96;
      thumb.height = 28;
      const label = document.createElement('span');
      label.textContent = preset.name;
      btn.append(thumb, label);
      const tctx = thumb.getContext('2d');
      if (tctx) {
        const tw = thumb.width;
        const th = thumb.height;
        tctx.clearRect(0, 0, tw, th);
        tctx.fillStyle = 'rgba(244,114,182,0.08)';
        tctx.fillRect(0, 0, tw, th);
        tctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const u = i / 48;
          const x = u * 16 - 0.5;
          let i0 = Math.floor(x);
          const fr = x - i0;
          i0 = ((i0 % 16) + 16) % 16;
          const i1 = (i0 + 1) & 15;
          const v = preset.values[i0] + (preset.values[i1] - preset.values[i0]) * fr;
          const px = 4 + u * (tw - 8);
          const py = th - 4 - v * (th - 8);
          if (i === 0) tctx.moveTo(px, py);
          else tctx.lineTo(px, py);
        }
        const grad = tctx.createLinearGradient(0, 0, tw, 0);
        grad.addColorStop(0, '#fb7185');
        grad.addColorStop(0.5, '#f472b6');
        grad.addColorStop(1, '#c084fc');
        tctx.strokeStyle = grad;
        tctx.lineWidth = 2;
        tctx.lineJoin = 'round';
        tctx.stroke();
      }
      btn.addEventListener('click', () => {
        activePreset = index;
        for (let i = 0; i < 16; i++) {
          curve[i] = clamp01(preset.values[i]);
          if (curveKnobs[i]) curveKnobs[i].setFromCode(curve[i]);
        }
        curveDirty = true;
        paintPresets();
        updateStrip();
      });
      presetButtons.push({ btn });
      presetRow.appendChild(btn);
    });
    body.appendChild(presetRow);

    body.appendChild(createSectionTitle('Target & Sync'));
    const modeRow = createButtonRow(MODE_LABELS, curMode, {
      node,
      paramId: 'mode',
      defaultIndex: 0,
      accent: ACCENT,
      variant: 'key',
      columns: 2,
      ariaLabel: 'Target curve mode',
      onChange: (index) => {
        curMode = index;
        send('mode', index);
        updateStrip();
      },
    });
    body.appendChild(modeRow.el);
    const rateRow = createButtonRow(RATE_LABELS, curRate, {
      node,
      paramId: 'rate',
      defaultIndex: 2,
      accent: '#c084fc',
      variant: 'pill',
      columns: 4,
      ariaLabel: 'Sync rate',
      onChange: (index) => {
        curRate = index;
        send('rate', index);
        updateStrip();
      },
    });
    body.appendChild(rateRow.el);
    const bandRow = createButtonRow(BAND_LABELS, curBand, {
      node,
      paramId: 'band',
      defaultIndex: 0,
      accent: '#f472b6',
      variant: 'pill',
      columns: 4,
      ariaLabel: 'Band focus',
      onChange: (index) => {
        curBand = index;
        send('band', index);
        updateStrip();
      },
    });
    body.appendChild(bandRow.el);

    if (infos.get('tempo')) infos.get('tempo').format = (v) => `${Math.round(v)} BPM`;
    if (infos.get('depth')) infos.get('depth').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('mix')) infos.get('mix').format = (v) => `${Math.round(v * 100)}%`;

    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 3 });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { accent, size: 58, cap: 'obsidian' });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('tempo', ACCENT);
    addKnob('depth', '#c084fc');
    addKnob('mix', '#f2ede2');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const knob = rows.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };
    const updateStrip = () => {
      const tempo = Math.max(70, Math.min(180, valueOf('tempo', 120)));
      stripMain.textContent = `${MODE_READOUT[curMode]} · ${RATE_LABELS[curRate]} · ${Math.round(tempo)} BPM`;
      stripTag.textContent = `${BAND_LABELS[curBand].toUpperCase()} · ${Math.round(clamp01(valueOf('depth', 0.78)) * 100)}%`;
    };
    updateStrip();
    paintPresets();

    const PAD_L = 22;
    const PAD_R = 20;
    const PAD_T = 24;
    const PAD_B = 26;
    let dragging = false;
    let activePoint = -1;
    let curveDirty = false;
    let raf = 0;
    let alive = true;
    let shownPhase = 0;

    const curveAt = (phase) => {
      const x = phase * 16 - 0.5;
      let i0 = Math.floor(x);
      const fr = x - i0;
      i0 = ((i0 % 16) + 16) % 16;
      const i1 = (i0 + 1) & 15;
      return clamp01(curve[i0] + (curve[i1] - curve[i0]) * fr);
    };
    const pointFromEvent = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { idx: 0, value: curve[0] };
      const w = canvas.width;
      const h = canvas.height;
      const plotW = w - PAD_L - PAD_R;
      const plotH = h - PAD_T - PAD_B;
      const x = ((event.clientX - rect.left) / rect.width) * w;
      const y = ((event.clientY - rect.top) / rect.height) * h;
      const u = clamp01((x - PAD_L) / plotW);
      const v = clamp01(1 - (y - PAD_T) / plotH);
      return { idx: Math.max(0, Math.min(15, Math.round(u * 16 - 0.5))), value: v };
    };
    const paintCurveFromEvent = (event) => {
      const point = pointFromEvent(event);
      activePoint = point.idx;
      if (Math.abs(curve[point.idx] - point.value) > 0.0005) {
        curve[point.idx] = point.value;
        if (curveKnobs[point.idx]) curveKnobs[point.idx].setFromCode(point.value);
        curveDirty = true;
        activePreset = -1;
        paintPresets();
        updateStrip();
      }
    };
    const onPointerDown = (event) => {
      dragging = true;
      try { canvas.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
      paintCurveFromEvent(event);
      event.preventDefault();
    };
    const onPointerMove = (event) => {
      if (!dragging) return;
      paintCurveFromEvent(event);
      event.preventDefault();
    };
    const onPointerUp = (event) => {
      if (!dragging) return;
      dragging = false;
      activePoint = -1;
      try { canvas.releasePointerCapture(event.pointerId); } catch { /* Optional. */ }
      curveDirty = true;
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      if (/^p\d+$/.test(data.id)) {
        const idx = parseInt(data.id.slice(1), 10);
        if (idx >= 0 && idx < 16 && !dragging) {
          curve[idx] = clamp01(value);
          if (curveKnobs[idx]) curveKnobs[idx].setFromCode(curve[idx]);
          activePreset = -1;
          paintPresets();
        }
        return;
      }
      for (const item of controls) {
        if (item.id === data.id) item.knob.setFromCode(value);
      }
      if (data.id === 'mode') {
        curMode = Math.max(0, Math.min(3, Math.round(value)));
        modeRow.setIndex(curMode);
      } else if (data.id === 'rate') {
        curRate = Math.max(0, Math.min(3, Math.round(value)));
        rateRow.setIndex(curRate);
      } else if (data.id === 'band') {
        curBand = Math.max(0, Math.min(3, Math.round(value)));
        bandRow.setIndex(curBand);
      }
      updateStrip();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    const draw = () => {
      if (!alive) return;
      if (curveDirty) {
        curveDirty = false;
        const payload = {};
        for (let i = 0; i < 16; i++) {
          const id = 'p' + i;
          if (infos.get(id)) payload[id] = { id, value: clamp01(curve[i]), normalized: false };
        }
        if (Object.keys(payload).length > 0) {
          Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
        }
      }
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { phase: 0, mode: curMode, band: curBand, gain: 1, cutoff: 14000, pan: 0 };
      const phase = Number.isFinite(meter.phase) ? ((meter.phase % 1) + 1) % 1 : 0;
      let diff = phase - shownPhase;
      if (diff < -0.5) diff += 1;
      else if (diff > 0.5) diff -= 1;
      shownPhase = (shownPhase + diff * 0.28 + 1) % 1;

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1c0d22');
      bg.addColorStop(0.55, '#0b0611');
      bg.addColorStop(1, '#140a19');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const plotW = w - PAD_L - PAD_R;
      const plotH = h - PAD_T - PAD_B;
      const colW = plotW / 16;

      ctx.fillStyle = 'rgba(255,255,255,0.025)';
      ctx.fillRect(PAD_L, PAD_T, plotW, plotH);
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const x = PAD_L + (plotW * i) / 4;
        ctx.strokeStyle = i === 0 || i === 4 ? 'rgba(244,114,182,0.28)' : 'rgba(244,114,182,0.1)';
        ctx.beginPath();
        ctx.moveTo(x, PAD_T);
        ctx.lineTo(x, PAD_T + plotH);
        ctx.stroke();
      }
      for (let i = 0; i <= 2; i++) {
        const y = PAD_T + (plotH * i) / 2;
        ctx.strokeStyle = i === 1 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(PAD_L, y);
        ctx.lineTo(PAD_L + plotW, y);
        ctx.stroke();
      }

      // Glowing neon step bars behind the curve.
      for (let i = 0; i < 16; i++) {
        const v = clamp01(curve[i]);
        const bh = Math.max(2, v * (plotH - 6));
        const x = PAD_L + i * colW + 2;
        const bw = Math.max(2, colW - 4);
        ctx.save();
        ctx.shadowColor = 'rgba(244,114,182,0.68)';
        ctx.shadowBlur = 7;
        const barGrad = ctx.createLinearGradient(0, PAD_T + plotH - bh, 0, PAD_T + plotH);
        barGrad.addColorStop(0, 'rgba(192,132,252,0.55)');
        barGrad.addColorStop(1, 'rgba(244,114,182,0.16)');
        ctx.fillStyle = barGrad;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(x, PAD_T + plotH - bh, bw, bh, Math.min(3, bw / 2));
          ctx.fill();
        } else {
          ctx.fillRect(x, PAD_T + plotH - bh, bw, bh);
        }
        ctx.restore();
        ctx.fillStyle = 'rgba(255,228,245,0.8)';
        ctx.fillRect(x + 1, PAD_T + plotH - bh, Math.max(1, bw - 2), 1.3);
      }

      // Filled curve.
      ctx.beginPath();
      ctx.moveTo(PAD_L, PAD_T + plotH);
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        ctx.lineTo(PAD_L + u * plotW, PAD_T + (1 - curveAt(u)) * plotH);
      }
      ctx.lineTo(PAD_L + plotW, PAD_T + plotH);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, PAD_T, 0, PAD_T + plotH);
      fill.addColorStop(0, 'rgba(244,114,182,0.32)');
      fill.addColorStop(1, 'rgba(192,132,252,0.03)');
      ctx.fillStyle = fill;
      ctx.fill();

      // Curve line with neon glow.
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const x = PAD_L + u * plotW;
        const y = PAD_T + (1 - curveAt(u)) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.save();
      ctx.shadowColor = 'rgba(244,114,182,0.85)';
      ctx.shadowBlur = 8;
      const stroke = ctx.createLinearGradient(PAD_L, 0, PAD_L + plotW, 0);
      stroke.addColorStop(0, '#fb7185');
      stroke.addColorStop(0.5, '#f472b6');
      stroke.addColorStop(1, '#c084fc');
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Draggable point handles.
      for (let i = 0; i < 16; i++) {
        const x = PAD_L + ((i + 0.5) / 16) * plotW;
        const y = PAD_T + (1 - clamp01(curve[i])) * plotH;
        const active = dragging && i === activePoint;
        ctx.beginPath();
        ctx.arc(x, y, active ? 5.4 : 3.8, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#fdf2f8' : 'rgba(25,12,24,0.94)';
        ctx.fill();
        ctx.strokeStyle = active ? '#ffffff' : '#f472b6';
        ctx.lineWidth = active ? 2.2 : 1.5;
        ctx.stroke();
      }

      // Playhead synced to LFO phase.
      const px = PAD_L + shownPhase * plotW;
      const py = PAD_T + (1 - curveAt(shownPhase)) * plotH;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.4;
      ctx.shadowColor = 'rgba(255,255,255,0.6)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(px, PAD_T);
      ctx.lineTo(px, PAD_T + plotH);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7fb';
      ctx.fill();
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#f9a8d4';
      ctx.textAlign = 'left';
      ctx.fillText(`EDITABLE LFO · ${RATE_LABELS[curRate]} · ${BAND_LABELS[curBand].toUpperCase()}`, PAD_L, 7);
      ctx.fillStyle = '#fce7f3';
      ctx.textAlign = 'right';
      ctx.fillText(MODE_LABELS[curMode].toUpperCase(), w - PAD_R, 7);
      ctx.fillStyle = 'rgba(226,190,218,0.8)';
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillText('TOUCH OR DRAG POINTS TO SHAPE', PAD_L, h - 6);
      ctx.textAlign = 'right';
      ctx.fillText(`PHASE ${Math.round(shownPhase * 100)}%`, w - PAD_R, h - 6);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    root.disconnectGui = () => {
      alive = false;
      cancelAnimationFrame(raf);
      node.removeEventListener('wam-automation', onAutomation);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
    return root;
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
