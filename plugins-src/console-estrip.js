/**
 * PocketProd Console E-Strip - local WAM 2.0 complete mixing channel strip.
 * HPF/LPF filters, 4-band parametric console EQ (LF, LMF, HMF, HF) and a
 * smooth VCA Compressor/Gate. Amber console GUI. Source for /plugins/console-estrip/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createKnob, createGrid, createSectionTitle, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f59e0b';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.console-estrip',
  name: 'PocketProd Console E-Strip',
  vendor: 'PocketProd.',
  description: 'Complete mixing strip with HPF/LPF filters, 4-band parametric console EQ (LF, LMF, HMF, HF) and a smooth VCA Compressor/Gate.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'channel strip', 'console', 'eq', 'compressor', 'gate', 'vca', 'ssl'],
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
const getConsoleEstripProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const dbToAmp = (db) => Math.pow(10, db / 20);

  const makePeak = (freq, q, gainDb, sr) => {
    const A = Math.pow(10, gainDb / 40);
    const w0 = (2 * PI * freq) / sr;
    const cs = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * Math.max(0.1, q));
    const a0 = 1 + alpha / A;
    return [(1 + alpha * A) / a0, (-2 * cs) / a0, (1 - alpha * A) / a0, (-2 * cs) / a0, (1 - alpha / A) / a0];
  };
  const makeShelf = (high, freq, gainDb, sr) => {
    const A = Math.pow(10, gainDb / 40);
    const w0 = (2 * PI * freq) / sr;
    const cs = Math.cos(w0);
    const sn = Math.sin(w0);
    const alpha = sn / 2 * Math.SQRT2;
    const sq = 2 * Math.sqrt(A) * alpha;
    let b0, b1, b2, a0, a1, a2;
    if (!high) {
      b0 = A * (A + 1 - (A - 1) * cs + sq);
      b1 = 2 * A * (A - 1 - (A + 1) * cs);
      b2 = A * (A + 1 - (A - 1) * cs - sq);
      a0 = A + 1 + (A - 1) * cs + sq;
      a1 = -2 * (A - 1 + (A + 1) * cs);
      a2 = A + 1 + (A - 1) * cs - sq;
    } else {
      b0 = A * (A + 1 + (A - 1) * cs + sq);
      b1 = -2 * A * (A - 1 + (A + 1) * cs);
      b2 = A * (A + 1 + (A - 1) * cs - sq);
      a0 = A + 1 - (A - 1) * cs + sq;
      a1 = 2 * (A - 1 - (A + 1) * cs);
      a2 = A + 1 - (A - 1) * cs - sq;
    }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  };
  const makeHP = (freq, sr) => {
    const w0 = (2 * PI * freq) / sr;
    const cs = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * Math.SQRT1_2);
    const a0 = 1 + alpha;
    return [(1 + cs) / 2 / a0, -(1 + cs) / a0, (1 + cs) / 2 / a0, (-2 * cs) / a0, (1 - alpha) / a0];
  };
  const makeLP = (freq, sr) => {
    const w0 = (2 * PI * freq) / sr;
    const cs = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * Math.SQRT1_2);
    const a0 = 1 + alpha;
    return [(1 - cs) / 2 / a0, (1 - cs) / a0, (1 - cs) / 2 / a0, (-2 * cs) / a0, (1 - alpha) / a0];
  };

  class PocketProdConsoleEstripProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        hpf: new WamParameterInfo('hpf', { type: 'float', label: 'HPF', defaultValue: 80, minValue: 20, maxValue: 400, units: 'Hz' }),
        lpf: new WamParameterInfo('lpf', { type: 'float', label: 'LPF', defaultValue: 18000, minValue: 2000, maxValue: 20000, units: 'Hz' }),
        lfF: new WamParameterInfo('lfF', { type: 'float', label: 'LF Freq', defaultValue: 100, minValue: 40, maxValue: 300, units: 'Hz' }),
        lfG: new WamParameterInfo('lfG', { type: 'float', label: 'LF Gain', defaultValue: 0, minValue: -15, maxValue: 15, units: 'dB' }),
        lmF: new WamParameterInfo('lmF', { type: 'float', label: 'LMF Freq', defaultValue: 600, minValue: 150, maxValue: 1500, units: 'Hz' }),
        lmG: new WamParameterInfo('lmG', { type: 'float', label: 'LMF Gain', defaultValue: 0, minValue: -15, maxValue: 15, units: 'dB' }),
        lmQ: new WamParameterInfo('lmQ', { type: 'float', label: 'LMF Q', defaultValue: 1, minValue: 0.3, maxValue: 4, units: '' }),
        hmF: new WamParameterInfo('hmF', { type: 'float', label: 'HMF Freq', defaultValue: 3200, minValue: 1500, maxValue: 8000, units: 'Hz' }),
        hmG: new WamParameterInfo('hmG', { type: 'float', label: 'HMF Gain', defaultValue: 0, minValue: -15, maxValue: 15, units: 'dB' }),
        hmQ: new WamParameterInfo('hmQ', { type: 'float', label: 'HMF Q', defaultValue: 1, minValue: 0.3, maxValue: 4, units: '' }),
        hfF: new WamParameterInfo('hfF', { type: 'float', label: 'HF Freq', defaultValue: 8000, minValue: 3000, maxValue: 16000, units: 'Hz' }),
        hfG: new WamParameterInfo('hfG', { type: 'float', label: 'HF Gain', defaultValue: 0, minValue: -15, maxValue: 15, units: 'dB' }),
        gate: new WamParameterInfo('gate', { type: 'float', label: 'Gate Thr', defaultValue: -55, minValue: -80, maxValue: -20, units: 'dB' }),
        thr: new WamParameterInfo('thr', { type: 'float', label: 'Comp Thr', defaultValue: -18, minValue: -40, maxValue: 0, units: 'dB' }),
        ratio: new WamParameterInfo('ratio', { type: 'float', label: 'Ratio', defaultValue: 4, minValue: 1, maxValue: 10, units: ':1' }),
        makeup: new WamParameterInfo('makeup', { type: 'float', label: 'Makeup', defaultValue: 0, minValue: 0, maxValue: 18, units: 'dB' }),
      };
    }

    _initialize() {
      super._initialize();
      this._env = 0;
      this._gateEnv = 0;
      this._gateGain = 1;
      this._z1L = new Float32Array(6);
      this._z2L = new Float32Array(6);
      this._z1R = new Float32Array(6);
      this._z2R = new Float32Array(6);
      this._coefs = new Float32Array(30);
      this._meterGr = 0;
      this._meterGate = 0;
      this._meterLevel = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const sr = worklet.sampleRate || 48000;
      const hpf = clampNum(at('hpf'), 20, 400);
      const lpf = clampNum(at('lpf'), 2000, 20000);
      const lfF = clampNum(at('lfF'), 40, 300);
      const lfG = clampNum(at('lfG'), -15, 15);
      const lmF = clampNum(at('lmF'), 150, 1500);
      const lmG = clampNum(at('lmG'), -15, 15);
      const lmQ = clampNum(at('lmQ'), 0.3, 4);
      const hmF = clampNum(at('hmF'), 1500, 8000);
      const hmG = clampNum(at('hmG'), -15, 15);
      const hmQ = clampNum(at('hmQ'), 0.3, 4);
      const hfF = clampNum(at('hfF'), 3000, 16000);
      const hfG = clampNum(at('hfG'), -15, 15);
      const gateThr = clampNum(at('gate'), -80, -20);
      const thr = clampNum(at('thr'), -40, 0);
      const ratio = clampNum(at('ratio'), 1, 10);
      const makeup = dbToAmp(clampNum(at('makeup'), 0, 18));

      const co = this._coefs;
      const stages = [
        makeHP(hpf, sr),
        makeShelf(false, lfF, lfG, sr),
        makePeak(lmF, lmQ, lmG, sr),
        makePeak(hmF, hmQ, hmG, sr),
        makeShelf(true, hfF, hfG, sr),
        makeLP(lpf, sr),
      ];
      for (let s = 0; s < 6; s++) {
        const c = stages[s];
        co[s * 5] = c[0]; co[s * 5 + 1] = c[1]; co[s * 5 + 2] = c[2]; co[s * 5 + 3] = c[3]; co[s * 5 + 4] = c[4];
      }
      const z1L = this._z1L, z2L = this._z2L, z1R = this._z1R, z2R = this._z2R;

      const compAttC = Math.exp(-1 / (0.01 * sr));
      const compRelC = Math.exp(-1 / (0.12 * sr));
      const gateAttC = Math.exp(-1 / (0.002 * sr));
      const gateRelC = Math.exp(-1 / (0.12 * sr));
      const gateOpenC = 1 - Math.exp(-1 / (0.04 * sr));
      const gateCloseC = 1 - Math.exp(-1 / (0.003 * sr));
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let env = this._env;
      let gateEnv = this._gateEnv;
      let gateGain = this._gateGain;
      let maxGr = 0;
      let maxGate = 0;
      let maxLevel = 0;

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const l = Number.isFinite(rawL) ? rawL : 0;
        const r = Number.isFinite(rawR) ? rawR : 0;
        const d = Math.max(Math.abs(l), Math.abs(r));
        env = d > env ? d + (env - d) * compAttC : d + (env - d) * compRelC;
        gateEnv = d > gateEnv ? d + (gateEnv - d) * gateAttC : d + (gateEnv - d) * gateRelC;
        const gateEnvDb = 20 * Math.log10(gateEnv + 1e-9);
        const gateRed = gateEnvDb < gateThr ? (gateThr - gateEnvDb) * 2.2 : 0;
        if (gateRed > maxGate) maxGate = gateRed;
        const targetGate = dbToAmp(-gateRed);
        gateGain += (targetGate - gateGain) * (targetGate < gateGain ? gateCloseC : gateOpenC);

        const envDb = 20 * Math.log10(env * gateGain + 1e-9);
        const over = envDb - thr;
        let gr = 0;
        if (over > 3) gr = over * (1 - 1 / ratio);
        else if (over > -3) {
          const x = over + 3;
          gr = (1 - 1 / ratio) * (x * x / 12);
        }
        if (gr > maxGr) maxGr = gr;
        const dynGain = dbToAmp(-gr) * gateGain * makeup;

        // Six-stage filter/EQ chain for L.
        let vl = l;
        for (let s = 0; s < 6; s++) {
          const k = s * 5;
          const y = co[k] * vl + z1L[s];
          z1L[s] = co[k + 1] * vl - co[k + 3] * y + z2L[s];
          z2L[s] = co[k + 2] * vl - co[k + 4] * y;
          vl = y;
        }
        let vr = r;
        for (let s = 0; s < 6; s++) {
          const k = s * 5;
          const y = co[k] * vr + z1R[s];
          z1R[s] = co[k + 1] * vr - co[k + 3] * y + z2R[s];
          z2R[s] = co[k + 2] * vr - co[k + 4] * y;
          vr = y;
        }
        let yl = vl * dynGain;
        let yr = vr * dynGain;
        if (yl > 1.6) yl = 1.6 + Math.tanh(yl - 1.6) * 0.1;
        else if (yl < -1.6) yl = -1.6 - Math.tanh(-yl - 1.6) * 0.1;
        if (yr > 1.6) yr = 1.6 + Math.tanh(yr - 1.6) * 0.1;
        else if (yr < -1.6) yr = -1.6 - Math.tanh(-yr - 1.6) * 0.1;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        const lv = Math.max(Math.abs(yl), Math.abs(yr));
        if (lv > maxLevel) maxLevel = lv;
      }

      this._env = env;
      this._gateEnv = gateEnv;
      this._gateGain = gateGain;
      this._meterGr = this._meterGr * 0.72 + maxGr * 0.28;
      this._meterGate = this._meterGate * 0.72 + Math.min(30, maxGate) * 0.28;
      this._meterLevel = this._meterLevel * 0.7 + Math.min(1, maxLevel) * 0.3;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { gr: this._meterGr, gate: this._meterGate, level: this._meterLevel } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdConsoleEstripProcessor) {
    ModuleScope.PocketProdConsoleEstripProcessor = PocketProdConsoleEstripProcessor;
    worklet.registerProcessor(moduleId, PocketProdConsoleEstripProcessor);
  }
  return PocketProdConsoleEstripProcessor;
};

class PocketProdConsoleEstripNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getConsoleEstripProcessor, moduleId);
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
    this._meterState = { gr: 0, gate: 0, level: 0 };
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

export default class PocketProdConsoleEstripPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdConsoleEstripNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdConsoleEstripNode(this);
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
      console.warn('Console E-Strip GUI could not read parameters', err);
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

    ensureGuiStyles('pp-console-gui-css', `
      .pp-console-root .pp-wgk-kicker { color:#a9a296; }
      .pp-console-root .pp-wgk-title { font-size:21px; letter-spacing:0.06em; }
      .pp-console-readout { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:2px 8px; min-width:0; padding:6px 9px; border-radius:8px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, rgba(18,16,14,0.95), rgba(6,5,4,0.98)); box-shadow:inset 0 2px 6px rgba(0,0,0,0.65); font-family:"JetBrains Mono",ui-monospace,monospace; }
      .pp-console-readout-main { flex:1 1 150px; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:8px; font-weight:700; color:#fef3c7; }
      .pp-console-readout-right { flex:none; white-space:nowrap; font-size:8px; font-weight:700; color:#fbbf24; }
      .pp-console-scope { padding:6px; border-radius:12px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, #1d1b18, #0b0a08); box-shadow:inset 0 2px 6px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.07); }
      .pp-console-canvas { display:block; width:100%; height:auto; border-radius:8px; border:1px solid rgba(245,158,11,0.18); background:radial-gradient(120% 120% at 50% 0%, rgba(64,46,16,0.72), rgba(11,8,4,0.97)); }
      .pp-console-root .pp-wgk-knob-label { color:#c8c1b4; }
      .pp-console-root .pp-wgk-section { color:#b7ae9e; }
      .pp-console-root .pp-wgk-knob-value { color:#fde68a; }
      .pp-console-strip-group { display:flex; flex-direction:column; gap:5px; min-width:0; }
    `);

    const face = createFaceplate({
      title: 'Console E-Strip',
      subtitle: 'BRITISH CHANNEL STRIP',
      tagline: 'Classic console layout with colour-coded red, blue, green and black caps across filters, 4-band EQ and VCA dynamics.',
      variant: 'console',
      accent: ACCENT,
      brand: 'PocketProd · Mix Console',
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Vocal Clarity', values: { hpf: 110, lpf: 16000, lfF: 100, lfG: -3, lmF: 350, lmG: -2, lmQ: 1.2, hmF: 3000, hmG: 3, hmQ: 1, hfF: 9500, hfG: 4, gate: -50, thr: -22, ratio: 3.5, makeup: 4 } },
        { name: 'Punchy Drums', values: { hpf: 60, lpf: 19000, lfF: 80, lfG: 3, lmF: 400, lmG: -3, lmQ: 1.4, hmF: 3500, hmG: 2, hmQ: 1, hfF: 8500, hfG: 3, gate: -58, thr: -16, ratio: 5, makeup: 5 } },
        { name: 'Warm Bass', values: { hpf: 35, lpf: 6000, lfF: 70, lfG: 2, lmF: 250, lmG: 1, lmQ: 1, hmF: 1200, hmG: -2, hmQ: 1, hfF: 4000, hfG: -2, gate: -60, thr: -24, ratio: 4, makeup: 6 } },
        { name: 'Gentle Bus', values: { hpf: 30, lpf: 18000, lfF: 100, lfG: 0.5, lmF: 600, lmG: 0.5, lmQ: 0.8, hmF: 3200, hmG: 0.5, hmQ: 0.8, hfF: 8000, hfG: 0.5, gate: -70, thr: -12, ratio: 2, makeup: 2 } },
        { name: 'Broadcast', values: { hpf: 90, lpf: 15000, lfF: 120, lfG: -2, lmF: 500, lmG: -1.5, lmQ: 1.1, hmF: 2800, hmG: 2.5, hmQ: 1.2, hfF: 7500, hfG: 2, gate: -45, thr: -28, ratio: 6, makeup: 7 } },
        { name: 'Rock Snare', values: { hpf: 70, lpf: 18000, lfF: 100, lfG: 4, lmF: 240, lmG: -4, lmQ: 1.5, hmF: 3800, hmG: 4, hmQ: 1.3, hfF: 9500, hfG: 3, gate: -52, thr: -18, ratio: 5, makeup: 6 } },
        { name: 'Lead Vocal Pop', values: { hpf: 95, lpf: 17000, lfF: 150, lfG: -2, lmF: 380, lmG: -3, lmQ: 1.4, hmF: 2600, hmG: 2, hmQ: 1, hfF: 10500, hfG: 4.5, gate: -48, thr: -24, ratio: 4, makeup: 5 } },
        { name: 'Acoustic Glue', values: { hpf: 55, lpf: 16500, lfF: 90, lfG: 2, lmF: 300, lmG: -2.5, lmQ: 1.2, hmF: 4200, hmG: 2, hmQ: 1.1, hfF: 9000, hfG: 3, gate: -62, thr: -15, ratio: 3, makeup: 3 } },
        { name: 'Mix Bus Glue', values: { hpf: 30, lpf: 19000, lfF: 80, lfG: 1, lmF: 450, lmG: -0.5, lmQ: 0.9, hmF: 2500, hmG: 0.5, hmQ: 0.9, hfF: 8000, hfG: 1, gate: -75, thr: -10, ratio: 2, makeup: 2 } },
      ],
    });
    const root = face.root;
    root.classList.add('pp-console-root');
    root.style.minWidth = '0';

    const readout = document.createElement('div');
    readout.className = 'pp-console-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-console-readout-main';
    const readoutRight = document.createElement('span');
    readoutRight.className = 'pp-console-readout-right';
    readout.append(readoutMain, readoutRight);
    face.body.appendChild(readout);

    const scope = document.createElement('div');
    scope.className = 'pp-console-scope';
    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 160;
    canvas.className = 'pp-console-canvas';
    canvas.setAttribute('aria-label', 'Console E-Strip EQ response curve');
    scope.appendChild(canvas);
    face.body.appendChild(scope);

    const fmtHz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 1 : 2).replace(/\.?0+$/, '')} kHz` : `${Math.round(v)} Hz`);
    const fmtDb = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;
    const fmtDbAlways = (v) => `${v.toFixed(1)} dB`;
    const fmtQ = (v) => v.toFixed(2);
    const fmtRatio = (v) => `${v.toFixed(1)}:1`;

    const CAP_STYLE = {
      red: { cap: 'red', accent: '#ff7a7a' },
      blue: { cap: 'blue', accent: '#60a5fa' },
      green: { cap: 'green', accent: '#4ade80' },
      black: { cap: 'black', accent: '#cbd5e1' },
    };
    const controls = new Map();
    const addGroup = (title, entries, columns, size) => {
      const group = document.createElement('div');
      group.className = 'pp-console-strip-group';
      group.appendChild(createSectionTitle(title));
      const grid = createGrid(columns, { narrowCols: columns === 3 ? 2 : columns, gap: '8px 6px' });
      for (const [id, colorKey, format, label] of entries) {
        const info = infos.get(id);
        if (!info) continue;
        const style = CAP_STYLE[colorKey] || CAP_STYLE.black;
        const knob = createKnob(node, info, initial(id), {
          size,
          cap: style.cap,
          accent: style.accent,
          format,
          label,
        });
        controls.set(id, knob);
        grid.appendChild(knob.el);
      }
      group.appendChild(grid);
      face.body.appendChild(group);
    };

    addGroup('Filters', [
      ['hpf', 'blue', fmtHz, 'HPF'],
      ['lpf', 'blue', fmtHz, 'LPF'],
    ], 2, 76);
    addGroup('LF · Red', [
      ['lfF', 'red', fmtHz, 'LF Freq'],
      ['lfG', 'red', fmtDb, 'LF Gain'],
    ], 2, 76);
    addGroup('LMF · Green', [
      ['lmF', 'green', fmtHz, 'LMF Freq'],
      ['lmG', 'green', fmtDb, 'LMF Gain'],
      ['lmQ', 'green', fmtQ, 'LMF Q'],
    ], 3, 68);
    addGroup('HMF · Blue', [
      ['hmF', 'blue', fmtHz, 'HMF Freq'],
      ['hmG', 'blue', fmtDb, 'HMF Gain'],
      ['hmQ', 'blue', fmtQ, 'HMF Q'],
    ], 3, 68);
    addGroup('HF · Black', [
      ['hfF', 'black', fmtHz, 'HF Freq'],
      ['hfG', 'black', fmtDb, 'HF Gain'],
    ], 2, 76);
    addGroup('VCA Dynamics', [
      ['thr', 'red', fmtDbAlways, 'Comp Thr'],
      ['ratio', 'blue', fmtRatio, 'Ratio'],
      ['makeup', 'green', fmtDb, 'Makeup'],
      ['gate', 'black', fmtDbAlways, 'Gate Thr'],
    ], 2, 76);

    const valueOf = (id, fallback) => {
      const handle = controls.get(id);
      return handle && Number.isFinite(handle.getValue()) ? handle.getValue() : initial(id) || fallback;
    };
    let shownGr = 0;
    let shownGate = 0;
    const updateReadout = () => {
      readoutMain.textContent = `E-STRIP · HPF ${fmtHz(valueOf('hpf', 80))} · LPF ${fmtHz(valueOf('lpf', 18000))}`;
      readoutMain.title = 'Console channel strip with filters, 4-band EQ and VCA Compressor/Gate';
      readoutRight.textContent = `GR -${shownGr.toFixed(1)} dB · GATE -${shownGate.toFixed(1)} dB`;
    };
    updateReadout();

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const control = controls.get(data.id);
      if (control) control.setFromCode(value);
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;

    const draw = () => {
      if (!alive) return;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { gr: 0, gate: 0, level: 0 };
      const gr = Math.max(0, Math.min(24, Number.isFinite(meter.gr) ? meter.gr : 0));
      const gateDb = Math.max(0, Math.min(30, Number.isFinite(meter.gate) ? meter.gate : 0));
      shownGr += (gr - shownGr) * 0.2;
      shownGate += (gateDb - shownGate) * 0.2;
      readoutRight.textContent = `GR -${shownGr.toFixed(1)} dB · GATE -${shownGate.toFixed(1)} dB`;

      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const padL = 30;
        const padR = 20;
        const padT = 24;
        const padB = 25;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const hpf = valueOf('hpf', 80);
        const lpf = valueOf('lpf', 18000);
        const lfF = valueOf('lfF', 100), lfGv = valueOf('lfG', 0);
        const lmF = valueOf('lmF', 600), lmGv = valueOf('lmG', 0), lmQ = valueOf('lmQ', 1);
        const hmF = valueOf('hmF', 3200), hmGv = valueOf('hmG', 0), hmQ = valueOf('hmQ', 1);
        const hfF = valueOf('hfF', 8000), hfGv = valueOf('hfG', 0);
        const resp = (f) => {
          let db = 0;
          db -= 12 * Math.log10(1 + Math.pow(hpf / f, 2));
          db -= 12 * Math.log10(1 + Math.pow(f / lpf, 2));
          db += lfGv / (1 + Math.pow(f / lfF, 2));
          db += hfGv * (Math.pow(f / hfF, 2) / (1 + Math.pow(f / hfF, 2)));
          db += lmGv * Math.exp(-Math.pow(Math.log2(f / lmF) * lmQ, 2));
          db += hmGv * Math.exp(-Math.pow(Math.log2(f / hmF) * hmQ, 2));
          return Math.max(-18, Math.min(18, db));
        };
        const mapX = (f) => padL + (Math.log(f / 20) / Math.log(1000)) * plotW;
        const mapY = (db) => padT + plotH / 2 - (db / 18) * (plotH / 2);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.025)';
        ctx.fillRect(padL, padT, plotW, plotH);
        ctx.strokeStyle = 'rgba(245,158,11,0.1)';
        ctx.lineWidth = 1;
        for (const f of [50, 100, 1000, 10000]) {
          const x = mapX(f);
          ctx.beginPath();
          ctx.moveTo(x, padT);
          ctx.lineTo(x, padT + plotH);
          ctx.stroke();
        }
        for (const db of [-12, -6, 6, 12]) {
          const y = mapY(db);
          ctx.beginPath();
          ctx.moveTo(padL, y);
          ctx.lineTo(padL + plotW, y);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.24)';
        ctx.beginPath();
        ctx.moveTo(padL, mapY(0));
        ctx.lineTo(padL + plotW, mapY(0));
        ctx.stroke();
        const zeroY = mapY(0);
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 160; i++) {
          const f = 20 * Math.pow(1000, i / 160);
          const x = mapX(f);
          const y = mapY(resp(f));
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        const grad = ctx.createLinearGradient(padL, 0, padL + plotW, 0);
        grad.addColorStop(0, '#22d3ee');
        grad.addColorStop(0.42, '#4ade80');
        grad.addColorStop(0.62, '#fbbf24');
        grad.addColorStop(1, '#fb7185');
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(245,158,11,0.5)';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();
        ctx.lineTo(padL + plotW, zeroY);
        ctx.lineTo(padL, zeroY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(245,158,11,0.12)';
        ctx.fill();
        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'left';
        ctx.fillText('EQ RESPONSE · 20 Hz – 20 kHz', padL, 6);
        ctx.fillStyle = '#fef3c7';
        ctx.textAlign = 'right';
        ctx.fillText(`HPF ${fmtHz(hpf)} · LPF ${fmtHz(lpf)}`, w - padR, 6);
        ctx.fillStyle = 'rgba(253,230,138,0.75)';
        ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'bottom';
        ctx.textAlign = 'left';
        ctx.fillText('LF · LMF · HMF · HF', padL, h - 5);
        ctx.textAlign = 'right';
        ctx.fillText('VCA + GATE', w - padR, h - 5);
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
