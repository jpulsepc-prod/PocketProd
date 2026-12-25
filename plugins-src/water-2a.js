/**
 * PocketProd Water 2A - local WAM 2.0 vintage optical tube leveling amplifier.
 * Program-dependent T4 photocell compressor with soft knee, frequency-dependent sidechain
 * sensitivity (HF emphasis), warm asymmetric tube saturation and an analog VU meter in a
 * brushed-silver faceplate GUI.
 * Source for /plugins/water-2a/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createKnob, createGrid, createSwitch, createSectionTitle, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#e08a1e';
const ENGRAVE = '#2b2b28';
const ENGRAVE_SOFT = '#4a463d';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.water-2a',
  name: 'PocketProd Water 2A',
  vendor: 'PocketProd.',
  description: 'Optical T4 photocell leveling amplifier with soft-knee compression, tube warmth, HF emphasis and an analog VU meter.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'compressor', 'optical', 'tube', 'leveling', 'vocal'],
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
const getWater2AProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;

  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

  class PocketProdWater2AProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        peakReduction: new WamParameterInfo('peakReduction', {
          type: 'float',
          label: 'Peak Reduction',
          defaultValue: 5,
          minValue: 0,
          maxValue: 10,
          units: '',
        }),
        gain: new WamParameterInfo('gain', {
          type: 'float',
          label: 'Gain',
          defaultValue: 6,
          minValue: 0,
          maxValue: 24,
          units: 'dB',
        }),
        mode: new WamParameterInfo('mode', {
          type: 'choice',
          label: 'Compress / Limit',
          defaultValue: 0,
          minValue: 0,
          maxValue: 1,
          choices: ['Compress', 'Limit'],
        }),
        hfEmphasis: new WamParameterInfo('hfEmphasis', {
          type: 'float',
          label: 'HF Emphasis',
          defaultValue: 3,
          minValue: 0,
          maxValue: 10,
          units: '',
        }),
        meterMode: new WamParameterInfo('meterMode', {
          type: 'choice',
          label: 'VU Meter',
          defaultValue: 0,
          minValue: 0,
          maxValue: 1,
          choices: ['GR', 'Output'],
        }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._lpCoef = 1 - Math.exp((-TAU * 1200) / sr);
      this._detCoef = 1 - Math.exp(-1 / (0.001 * sr));
      this._dcCoef = Math.exp((-TAU * 22) / sr);

      // Sidechain pre-emphasis low-pass states and rectified detector.
      this._lpL = 0;
      this._lpR = 0;
      this._det = 0;

      // T4 photocell gain reduction state and metering.
      this._grDb = 0;
      this._outPeak = 0;
      this._outRms = 0;
      this._meterMode = 0;

      // Tube stage DC blockers.
      this._dcXL = 0;
      this._dcYL = 0;
      this._dcXR = 0;
      this._dcYR = 0;

      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const peakReduction = clampNum(at('peakReduction'), 0, 10);
      const makeupDb = clampNum(at('gain'), 0, 24);
      const limitMode = at('mode') >= 0.5;
      const hf = clampNum(at('hfEmphasis'), 0, 10) / 10;
      const meterMode = at('meterMode') >= 0.5 ? 1 : 0;

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const outCh = Math.min(2, output.length);
      const blockLen = Math.max(1, endSample - startSample);

      // Compress / Limit threshold, ratio and soft knee.
      const ratio = limitMode ? 12 : 3;
      const knee = limitMode ? 3 : 8;
      const threshold = -10 - peakReduction * 2.4;
      const slopeK = 1 - 1 / ratio;

      // --- Sidechain pass: rectify, HF pre-emphasis, stereo link, 1 ms smoothing ---
      const lpCoef = this._lpCoef;
      const detCoef = this._detCoef;
      let lpL = this._lpL;
      let lpR = this._lpR;
      let det = this._det;
      let scPeak = 0;
      for (let n = startSample; n < endSample; n++) {
        const xL = hasInput ? input[0][n] : 0;
        const xR = hasInput && inCh > 1 ? input[1][n] : xL;
        const rL = Math.abs(xL);
        const rR = Math.abs(xR);
        lpL += lpCoef * (rL - lpL);
        lpR += lpCoef * (rR - lpR);
        let eL = rL + hf * (rL - lpL);
        let eR = rR + hf * (rR - lpR);
        if (eL < 0) eL = 0;
        if (eR < 0) eR = 0;
        const rect = eL > eR ? eL : eR;
        det += detCoef * (rect - det);
        if (det > scPeak) scPeak = det;
      }
      this._lpL = lpL;
      this._lpR = lpR;
      this._det = det;

      // Soft-knee static curve.
      const scDb = 20 * Math.log10(scPeak + 1e-9);
      const over = scDb - threshold;
      let targetGr = 0;
      if (over >= knee / 2) {
        targetGr = -over * slopeK;
      } else if (over > -knee / 2) {
        targetGr = (-slopeK * (over + knee / 2) * (over + knee / 2)) / (2 * knee);
      }
      targetGr = clampNum(targetGr, -30, 0);

      // Program-dependent T4 timing: faster attack and slower release at deeper reduction.
      const curGr = this._grDb;
      const attackDepth = clampNum(-curGr / 12, 0, 1);
      const attackSec = Math.max(0.0015, 0.010 - 0.007 * attackDepth);
      const releaseDepth = clampNum(-curGr / 16, 0, 1);
      const releaseSec = 0.08 + 0.9 * releaseDepth;
      const attackCoef = 1 - Math.exp(-1 / (attackSec * sr));
      const releaseCoef = 1 - Math.exp(-1 / (releaseSec * sr));
      const dcCoef = this._dcCoef;

      // Tube stage constants.
      const preDrive = 1.12;
      const bias = 0.055;
      const biasTanh = Math.tanh(bias);
      const lim = 1.05;

      let grDb = curGr;
      let dcXL = this._dcXL;
      let dcYL = this._dcYL;
      let dcXR = this._dcXR;
      let dcYR = this._dcYR;
      let peak = 0;
      let sumSq = 0;
      const reduce = targetGr < grDb;

      for (let n = startSample; n < endSample; n++) {
        const xL = hasInput ? input[0][n] : 0;
        const xR = hasInput && inCh > 1 ? input[1][n] : xL;

        grDb += (targetGr - grDb) * (reduce ? attackCoef : releaseCoef);
        const gainLin = Math.pow(10, (grDb + makeupDb) / 20);
        const yL = xL * gainLin;
        const yR = xR * gainLin;

        // Warm asymmetric tube saturation.
        const sL = (Math.tanh(yL * preDrive + bias) - biasTanh) / preDrive;
        const sR = (Math.tanh(yR * preDrive + bias) - biasTanh) / preDrive;

        // DC blocker after asymmetric saturation.
        const hL = sL - dcXL + dcCoef * dcYL;
        dcXL = sL;
        dcYL = hL;
        const hR = sR - dcXR + dcCoef * dcYR;
        dcXR = sR;
        dcYR = hR;

        let oL = Math.tanh(hL * lim) / lim;
        let oR = Math.tanh(hR * lim) / lim;
        if (!Number.isFinite(oL)) oL = 0;
        if (!Number.isFinite(oR)) oR = 0;

        if (outCh > 0) output[0][n] = oL;
        if (outCh > 1) output[1][n] = oR;

        const aL = oL < 0 ? -oL : oL;
        const aR = oR < 0 ? -oR : oR;
        const a = aL > aR ? aL : aR;
        if (a > peak) peak = a;
        sumSq += oL * oL + oR * oR;
      }

      this._grDb = clampNum(grDb, -40, 0);
      this._dcXL = dcXL;
      this._dcYL = dcYL;
      this._dcXR = dcXR;
      this._dcYR = dcYR;

      // Meter smoothing:
      const blockRms = Math.sqrt(sumSq / (2 * blockLen));
      const peakCoef = peak > this._outPeak ? 0.4 : 0.05;
      this._outPeak += (peak - this._outPeak) * peakCoef;
      const rmsCoef = 1 - Math.exp(-blockLen / (0.25 * sr));
      this._outRms += (blockRms - this._outRms) * rmsCoef;
      this._meterMode = meterMode;

      this._blocks++;
      if (this._blocks >= 6) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              grDb: this._grDb,
              outPeak: Math.min(4, this._outPeak),
              outRms: Math.min(4, this._outRms),
              mode: this._meterMode,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdWater2AProcessor) {
    ModuleScope.PocketProdWater2AProcessor = PocketProdWater2AProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdWater2AProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdWater2AProcessor;
};

class PocketProdWater2ANode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getWater2AProcessor, moduleId);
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
    this._meterState = { grDb: 0, outPeak: 0, outRms: 0, mode: 0 };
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

export default class PocketProdWater2APlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdWater2ANode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdWater2ANode(this);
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
      console.warn('Water 2A GUI could not read parameters', err);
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
    const clampN = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

    ensureGuiStyles('pp-water-gui-css', `
      .pp-water-root .pp-wgk-title { font-family:Georgia, "Times New Roman", serif; font-size:27px; letter-spacing:0.09em; text-shadow:0 1px 0 rgba(255,255,255,0.7), 0 -1px 0 rgba(0,0,0,0.22); }
      .pp-water-root .pp-wgk-head { align-items:flex-start; gap:2px 8px; }
      .pp-water-root .pp-wgk-title-wrap { flex:1 1 100%; }
      .pp-water-root .pp-wgk-kicker { color:#514a3d; }
      .pp-water-root .pp-wgk-subtitle { flex:1 1 100%; text-align:left; white-space:normal; letter-spacing:0.14em; color:#6a4a1f; }
      .pp-water-root .pp-wgk-section { color:#4b4234; }
      .pp-water-root .pp-wgk-knob-label { color:#3f392e; }
      .pp-water-bezel { padding:9px; border-radius:14px; background:linear-gradient(180deg, #3c3125, #211811 55%, #100c08); box-shadow:inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 2px rgba(0,0,0,0.7), 0 4px 10px rgba(0,0,0,0.42); }
      .pp-water-canvas { display:block; width:100%; height:auto; border-radius:8px; border:1px solid rgba(0,0,0,0.82); }
      .pp-water-switch-stack { display:flex; flex-direction:column; justify-content:center; gap:8px; min-width:0; padding-top:2px; }
      .pp-water-root .pp-wgk-switch-btn { background:linear-gradient(180deg, #4c473e, #27231d); border-color:rgba(40,36,30,0.65); box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 4px rgba(0,0,0,0.35); }
      .pp-water-root .pp-wgk-switch-label { color:#443c2f; }
      .pp-water-root .pp-wgk-switch-text { color:#f0eadc; }
      .pp-water-root .pp-wgk-switch-rail { background:linear-gradient(180deg, #16130f, #3b342a); }
    `);

    const face = createFaceplate({
      title: 'WATER 2A',
      subtitle: 'OPTICAL TUBE LEVELING AMPLIFIER',
      tagline: 'T4 photocell leveling with warm tube tone, oversized bakelite controls and glowing analog GR / +4 dB VU meter.',
      variant: 'aluminum',
      accent: ACCENT,
      brand: 'PocketProd · Professional Audio',
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Smooth Lead Vocal', values: { peakReduction: 4.5, gain: 9, mode: 0, hfEmphasis: 4.5, meterMode: 0 } },
        { name: '808 Glue', values: { peakReduction: 2.5, gain: 4, mode: 0, hfEmphasis: 1.5, meterMode: 0 } },
        { name: 'All-Buttons Room Crush', values: { peakReduction: 9.5, gain: 14, mode: 1, hfEmphasis: 3, meterMode: 0 } },
        { name: 'Program Glue', values: { peakReduction: 2.5, gain: 4.5, mode: 0, hfEmphasis: 2, meterMode: 0 } },
        { name: 'Drum Buss', values: { peakReduction: 6, gain: 7, mode: 0, hfEmphasis: 3.5, meterMode: 0 } },
        { name: 'Airy Vocal', values: { peakReduction: 3.5, gain: 9, mode: 0, hfEmphasis: 6.5, meterMode: 0 } },
        { name: 'Bass Leveling', values: { peakReduction: 5, gain: 6.5, mode: 0, hfEmphasis: 0.5, meterMode: 0 } },
        { name: 'Limit Peaks', values: { peakReduction: 7.5, gain: 10, mode: 1, hfEmphasis: 2, meterMode: 0 } },
      ],
    });
    const root = face.root;
    root.classList.add('pp-water-root');
    root.style.minWidth = '0';

    /* ---------------- Analog VU meter ---------------- */
    const meterBezel = document.createElement('div');
    meterBezel.className = 'pp-water-bezel';
    const canvas = document.createElement('canvas');
    const VU_W = 520;
    const VU_H = 210;
    canvas.width = VU_W * 2;
    canvas.height = VU_H * 2;
    canvas.className = 'pp-water-canvas';
    canvas.setAttribute('aria-label', 'Warm amber analog VU meter showing gain reduction or output level');
    meterBezel.appendChild(canvas);
    face.body.appendChild(meterBezel);

    /* ---------------- Oversized Bakelite knobs ---------------- */
    face.body.appendChild(createSectionTitle('Peak Reduction / Gain'));
    const bigGrid = createGrid(2, { gap: '12px 10px' });
    const peakKnob = createKnob(node, infos.get('peakReduction'), initial('peakReduction'), {
      size: 96,
      cap: 'bakelite',
      accent: '#ffb347',
      format: (v) => v.toFixed(1),
      label: 'Peak Reduction',
      pointerColor: '#ffe0ad',
    });
    const gainKnob = createKnob(node, infos.get('gain'), initial('gain'), {
      size: 96,
      cap: 'bakelite',
      accent: '#ffb347',
      format: (v) => `${v.toFixed(1)} dB`,
      label: 'Gain',
      pointerColor: '#ffe0ad',
    });
    bigGrid.append(peakKnob.el, gainKnob.el);
    face.body.appendChild(bigGrid);

    /* ---------------- HF + toggles ---------------- */
    const lowerGrid = createGrid(2, { narrowCols: 1, gap: '10px 12px' });
    const hfKnob = createKnob(node, infos.get('hfEmphasis'), initial('hfEmphasis'), {
      size: 72,
      cap: 'bakelite',
      accent: '#ffce7a',
      format: (v) => v.toFixed(1),
      label: 'HF Emphasis',
      pointerColor: '#ffe0ad',
    });
    let localMode = initial('mode') >= 0.5 ? 1 : 0;
    let localMeterMode = initial('meterMode') >= 0.5 ? 1 : 0;
    const switchStack = document.createElement('div');
    switchStack.className = 'pp-water-switch-stack';
    const modeSwitch = createSwitch('Mode', ['Compress', 'Limit'], localMode, {
      node,
      paramId: 'mode',
      defaultIndex: 0,
      accent: ACCENT,
      ariaLabel: 'Compress or Limit mode',
      onChange: (index) => {
        localMode = index;
        send('mode', index);
      },
    });
    const meterSwitch = createSwitch('VU Meter', ['GR', '+4 dB'], localMeterMode, {
      node,
      paramId: 'meterMode',
      defaultIndex: 0,
      accent: ACCENT,
      ariaLabel: 'Show GR or +4 dB output level on the VU meter',
      onChange: (index) => {
        localMeterMode = index;
        send('meterMode', index);
      },
    });
    switchStack.append(modeSwitch.el, meterSwitch.el);
    lowerGrid.append(hfKnob.el, switchStack);
    face.body.appendChild(lowerGrid);

    const controls = new Map([
      ['peakReduction', peakKnob],
      ['gain', gainKnob],
      ['hfEmphasis', hfKnob],
    ]);

    /* ---------------- Automation sync ---------------- */
    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const knob = controls.get(data.id);
      if (knob) {
        knob.setFromCode(value);
        return;
      }
      if (data.id === 'mode') {
        localMode = value >= 0.5 ? 1 : 0;
        modeSwitch.setIndex(localMode);
      } else if (data.id === 'meterMode') {
        localMeterMode = value >= 0.5 ? 1 : 0;
        meterSwitch.setIndex(localMeterMode);
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    /* ---------------- VU meter animation ---------------- */
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let shownNorm = 0;
    let shownPeak = 0;

    const OUT_MIN = -20;
    const OUT_MAX = 4;
    const GR_MAX = 20;
    const PIVOT_X = 260;
    const PIVOT_Y = 197;
    const ARC_R = 168;
    const RANGE_DEG = 46;
    const START_DEG = -RANGE_DEG;
    const grLabels = [0, -2, -4, -6, -10, -14, -20];
    const outLabels = [-20, -10, -7, -5, -3, 0, 4];
    const tickPoint = (norm, radius) => {
      const deg = START_DEG + norm * 2 * RANGE_DEG;
      const rad = (deg * Math.PI) / 180;
      return [PIVOT_X + Math.sin(rad) * radius, PIVOT_Y - Math.cos(rad) * radius];
    };

    const draw = () => {
      if (!alive) return;
      const state = typeof node.getMeterState === 'function' ? node.getMeterState() : { grDb: 0, outPeak: 0, outRms: 0, mode: 0 };
      const grDb = Number.isFinite(state.grDb) ? state.grDb : 0;
      const outRms = Number.isFinite(state.outRms) ? state.outRms : 0;
      const outPeak = Number.isFinite(state.outPeak) ? state.outPeak : 0;
      const mode = localMeterMode;

      let targetNorm = 0;
      if (mode === 0) {
        targetNorm = clampN(-grDb / GR_MAX, 0, 1);
      } else {
        const db = 20 * Math.log10(outRms + 1e-9);
        targetNorm = outRms < 1e-5 ? 0 : clampN((db - OUT_MIN) / (OUT_MAX - OUT_MIN), 0, 1);
      }
      shownNorm += (targetNorm - shownNorm) * 0.22;
      const peakTarget = clampN((outPeak - 0.55) / 0.45, 0, 1);
      shownPeak += (peakTarget > shownPeak ? 0.5 : 0.06) * (peakTarget - shownPeak);

      if (ctx) {
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.clearRect(0, 0, VU_W, VU_H);

        // Warm amber backlight.
        let grad = ctx.createRadialGradient(260, 185, 20, 260, 135, 340);
        grad.addColorStop(0, '#ffe2a4');
        grad.addColorStop(0.3, '#ffbc55');
        grad.addColorStop(0.68, '#e2821d');
        grad.addColorStop(1, '#763a05');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VU_W, VU_H);

        // Soft vignette.
        grad = ctx.createLinearGradient(0, 0, 0, VU_H);
        grad.addColorStop(0, 'rgba(58,24,0,0.34)');
        grad.addColorStop(0.18, 'rgba(58,24,0,0)');
        grad.addColorStop(0.84, 'rgba(58,24,0,0)');
        grad.addColorStop(1, 'rgba(45,18,0,0.44)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VU_W, VU_H);

        const a0 = ((START_DEG - 90) * Math.PI) / 180;
        const a1 = ((RANGE_DEG - 90) * Math.PI) / 180;
        ctx.beginPath();
        ctx.arc(PIVOT_X, PIVOT_Y, ARC_R, a0, a1);
        ctx.strokeStyle = '#3a1c05';
        ctx.lineWidth = 2;
        ctx.stroke();

        const normFor = (v) => {
          if (mode === 0) return clampN(-v / GR_MAX, 0, 1);
          return clampN((v - OUT_MIN) / (OUT_MAX - OUT_MIN), 0, 1);
        };

        // Red zone 0 to +4 dB on output mode.
        if (mode === 1) {
          const n0 = normFor(0);
          const b0 = ((START_DEG + n0 * 2 * RANGE_DEG - 90) * Math.PI) / 180;
          ctx.beginPath();
          ctx.arc(PIVOT_X, PIVOT_Y, ARC_R, b0, a1);
          ctx.strokeStyle = '#b3311a';
          ctx.lineWidth = 5;
          ctx.stroke();
        }

        const majorSet = new Set();
        const labels = mode === 0 ? grLabels : outLabels;
        for (const v of labels) majorSet.add(Math.round(normFor(v) * 1000));
        const tickCount = mode === 0 ? 20 : 24;
        for (let i = 0; i <= tickCount; i++) {
          const n = i / tickCount;
          const isMajor = majorSet.has(Math.round(n * 1000));
          const [x0, y0] = tickPoint(n, ARC_R);
          const [x1, y1] = tickPoint(n, ARC_R - (isMajor ? 14 : 7));
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.strokeStyle = '#3a1c05';
          ctx.lineWidth = isMajor ? 2 : 1.1;
          ctx.lineCap = 'butt';
          ctx.stroke();
        }

        ctx.fillStyle = '#331804';
        ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const v of labels) {
          const [lx, ly] = tickPoint(normFor(v), ARC_R - 31);
          const text = v > 0 ? `+${v}` : String(v);
          ctx.fillText(text, lx, ly);
        }

        // Engraved labels.
        ctx.fillStyle = 'rgba(58,28,5,0.9)';
        ctx.font = '700 10px "Space Grotesk", system-ui, sans-serif';
        ctx.fillText(mode === 0 ? 'GAIN REDUCTION  ·  dB' : 'OUTPUT LEVEL  ·  VU', 260, 112);
        ctx.fillStyle = 'rgba(58,28,5,0.62)';
        ctx.font = '700 7.5px "Space Grotesk", system-ui, sans-serif';
        ctx.fillText('WATER 2A  ·  T4 OPTICAL CELL  ·  GR / +4 dB', 260, 166);

        // Peak LED.
        const ledX = 486;
        const ledY = 20;
        ctx.beginPath();
        ctx.arc(ledX, ledY, 5, 0, Math.PI * 2);
        if (shownPeak > 0.2) {
          ctx.save();
          ctx.shadowColor = '#ff4b1f';
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#ff3b1f';
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = '#5c2410';
          ctx.fill();
        }
        ctx.strokeStyle = '#3a1c05';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(58,28,5,0.72)';
        ctx.font = '700 7px "Space Grotesk", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('PEAK', ledX - 10, ledY + 0.5);

        // Needle.
        const deg = START_DEG + shownNorm * 2 * RANGE_DEG;
        const rad = (deg * Math.PI) / 180;
        const sinR = Math.sin(rad);
        const cosR = Math.cos(rad);
        const tipLen = ARC_R - 8;
        const tailLen = 26;
        const tipX = PIVOT_X + sinR * tipLen;
        const tipY = PIVOT_Y - cosR * tipLen;
        const tailX = PIVOT_X - sinR * tailLen;
        const tailY = PIVOT_Y + cosR * tailLen;
        ctx.save();
        ctx.strokeStyle = 'rgba(60,25,0,0.3)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX + 2, tailY + 2);
        ctx.lineTo(tipX + 2, tipY + 2);
        ctx.stroke();
        ctx.restore();
        const needleGrad = ctx.createLinearGradient(tailX, tailY, tipX, tipY);
        needleGrad.addColorStop(0, '#2c2116');
        needleGrad.addColorStop(0.6, '#1a120b');
        needleGrad.addColorStop(1, '#0c0805');
        ctx.strokeStyle = needleGrad;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Pivot cap.
        const capR = 13;
        const cap = ctx.createRadialGradient(PIVOT_X - 4, PIVOT_Y - 4, 1, PIVOT_X, PIVOT_Y, capR);
        cap.addColorStop(0, '#7b756a');
        cap.addColorStop(0.55, '#3b352d');
        cap.addColorStop(1, '#15110d');
        ctx.beginPath();
        ctx.arc(PIVOT_X, PIVOT_Y, capR, 0, Math.PI * 2);
        ctx.fillStyle = cap;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.65)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(PIVOT_X, PIVOT_Y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#c9c2b4';
        ctx.fill();

        // Warm glass glow and reflection.
        const glow = ctx.createRadialGradient(260, 205, 10, 260, 180, 300);
        glow.addColorStop(0, 'rgba(255,220,150,0.2)');
        glow.addColorStop(1, 'rgba(255,220,150,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, VU_W, VU_H);
        const glass = ctx.createLinearGradient(0, 0, VU_W * 0.6, VU_H);
        glass.addColorStop(0, 'rgba(255,255,255,0.22)');
        glass.addColorStop(0.3, 'rgba(255,255,255,0.04)');
        glass.addColorStop(0.5, 'rgba(255,255,255,0)');
        ctx.fillStyle = glass;
        ctx.fillRect(0, 0, VU_W, VU_H);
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
