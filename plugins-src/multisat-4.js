/**
 * PocketProd MultiSat 4 - local WAM 2.0 4-band crossover distortion/saturation.
 * Bands split at 160 Hz / 900 Hz / 4.5 kHz with per-band Drive, Dynamics,
 * Level and style (Warm Tape, Clean Tube, Crunch, Destroy). 2x oversampled
 * waveshaping, orange studio GUI with four band cards. Source for
 * /plugins/multisat-4/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f59e0b';
const STYLES = ['Warm Tape', 'Clean Tube', 'Crunch', 'Destroy'];
const BAND_LABELS = ['LOW · <160 Hz', 'MID · 160–900 Hz', 'HIGH · 0.9–4.5 kHz', 'AIR · >4.5 kHz'];
const BAND_COLORS = ['#fb923c', '#f59e0b', '#a3e635', '#38bdf8'];

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.multisat-4',
  name: 'PocketProd MultiSat 4',
  vendor: 'PocketProd.',
  description: 'Four-band crossover distortion and saturation with per-band Drive, Dynamics, Level and Warm Tape, Clean Tube, Crunch or Destroy style.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'multiband', 'saturation', 'distortion', 'crossover', 'saturn', 'dynamics', 'creative'],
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
const getMultiSat4Processor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const softLimit = (x) => {
    if (x > 1) return 1 + Math.tanh(x - 1) * 0.15;
    if (x < -1) return -1 - Math.tanh(-x - 1) * 0.15;
    return x;
  };
  const DEFAULT_DRIVE = [0.42, 0.36, 0.32, 0.3];
  const DEFAULT_STYLE = [0, 0, 0, 0];

  const satShape = (style, x) => {
    if (style === 0) return (Math.tanh(x * 0.92 + 0.08) - Math.tanh(0.08)) * 0.98;
    if (style === 1) {
      const z = x * 1.15 + 0.1;
      return z / (1 + Math.abs(z)) - 0.1 / 1.1;
    }
    if (style === 2) return Math.tanh(x * 1.7 + 0.04);
    return Math.tanh(Math.sin(x * 2.2) * 1.5);
  };

  class PocketProdMultiSat4Processor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      const params = {};
      for (let i = 0; i < 4; i++) {
        params['d' + i] = new WamParameterInfo('d' + i, { type: 'float', label: 'Band ' + (i + 1) + ' Drive', defaultValue: DEFAULT_DRIVE[i], minValue: 0, maxValue: 1, units: '' });
        params['y' + i] = new WamParameterInfo('y' + i, { type: 'float', label: 'Band ' + (i + 1) + ' Dynamics', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' });
        params['l' + i] = new WamParameterInfo('l' + i, { type: 'float', label: 'Band ' + (i + 1) + ' Level', defaultValue: 0, minValue: -12, maxValue: 12, units: 'dB' });
        params['s' + i] = new WamParameterInfo('s' + i, { type: 'choice', label: 'Band ' + (i + 1) + ' Style', defaultValue: DEFAULT_STYLE[i], minValue: 0, maxValue: 3, choices: ['Warm Tape', 'Clean Tube', 'Crunch', 'Destroy'] });
      }
      return params;
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._prevL = new Float64Array(4);
      this._prevR = new Float64Array(4);
      this._env = new Float64Array(4);
      this._drive = new Float64Array(4);
      this._dyn = new Float64Array(4);
      this._lvl = new Float64Array(4);
      this._style = new Int8Array(4);
      const mk = (hz) => {
        const g = Math.tan((PI * hz) / sr);
        const k = 1.4142;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        return { a1, a2, a3: g * a2 };
      };
      this._c1 = mk(160);
      this._c2 = mk(900);
      this._c3 = mk(4500);
      this._z1L1 = 0; this._z2L1 = 0; this._z1L2 = 0; this._z2L2 = 0; this._z1L3 = 0; this._z2L3 = 0;
      this._z1R1 = 0; this._z2R1 = 0; this._z1R2 = 0; this._z2R2 = 0; this._z1R3 = 0; this._z2R3 = 0;
      this._meter = { e0: 0, e1: 0, e2: 0, e3: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const drive = this._drive;
      const dyn = this._dyn;
      const lvl = this._lvl;
      const style = this._style;
      for (let i = 0; i < 4; i++) {
        drive[i] = clampNum(at('d' + i), 0, 1);
        dyn[i] = clampNum(at('y' + i), 0, 1);
        lvl[i] = clampNum(at('l' + i), -12, 12);
        style[i] = clampNum(Math.round(at('s' + i)), 0, 3);
      }
      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const prevL = this._prevL, prevR = this._prevR, env = this._env;
      const c1 = this._c1, c2 = this._c2, c3 = this._c3;
      let z1L1 = this._z1L1, z2L1 = this._z2L1, z1L2 = this._z1L2, z2L2 = this._z2L2, z1L3 = this._z1L3, z2L3 = this._z2L3;
      let z1R1 = this._z1R1, z2R1 = this._z2R1, z1R2 = this._z1R2, z2R2 = this._z2R2, z1R3 = this._z1R3, z2R3 = this._z2R3;
      const envCoef = 1 - Math.exp(-1 / (0.055 * sr));

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        // Subtractive 4-band split from three TPT lowpass splits.
        let v3 = dryL - z2L1;
        let v1 = c1.a1 * z1L1 + c1.a2 * v3;
        let v2 = z2L1 + c1.a2 * z1L1 + c1.a3 * v3;
        z1L1 = 2 * v1 - z1L1; z2L1 = 2 * v2 - z2L1;
        const b0L = v2;
        let restL = dryL - b0L;
        v3 = restL - z2L2;
        v1 = c2.a1 * z1L2 + c2.a2 * v3;
        v2 = z2L2 + c2.a2 * z1L2 + c2.a3 * v3;
        z1L2 = 2 * v1 - z1L2; z2L2 = 2 * v2 - z2L2;
        const b1L = v2;
        restL -= b1L;
        v3 = restL - z2L3;
        v1 = c3.a1 * z1L3 + c3.a2 * v3;
        v2 = z2L3 + c3.a2 * z1L3 + c3.a3 * v3;
        z1L3 = 2 * v1 - z1L3; z2L3 = 2 * v2 - z2L3;
        const b2L = v2;
        const b3L = restL - b2L;

        v3 = dryR - z2R1;
        v1 = c1.a1 * z1R1 + c1.a2 * v3;
        v2 = z2R1 + c1.a2 * z1R1 + c1.a3 * v3;
        z1R1 = 2 * v1 - z1R1; z2R1 = 2 * v2 - z2R1;
        const b0R = v2;
        let restR = dryR - b0R;
        v3 = restR - z2R2;
        v1 = c2.a1 * z1R2 + c2.a2 * v3;
        v2 = z2R2 + c2.a2 * z1R2 + c2.a3 * v3;
        z1R2 = 2 * v1 - z1R2; z2R2 = 2 * v2 - z2R2;
        const b1R = v2;
        restR -= b1R;
        v3 = restR - z2R3;
        v1 = c3.a1 * z1R3 + c3.a2 * v3;
        v2 = z2R3 + c3.a2 * z1R3 + c3.a3 * v3;
        z1R3 = 2 * v1 - z1R3; z2R3 = 2 * v2 - z2R3;
        const b2R = v2;
        const b3R = restR - b2R;

        let sumL = 0;
        let sumR = 0;
        for (let b = 0; b < 4; b++) {
          const xL = b === 0 ? b0L : b === 1 ? b1L : b === 2 ? b2L : b3L;
          const xR = b === 0 ? b0R : b === 1 ? b1R : b === 2 ? b2R : b3R;
          const peak = Math.max(Math.abs(xL), Math.abs(xR));
          env[b] += (peak - env[b]) * envCoef;
          const d = drive[b];
          const dy = dyn[b];
          const basePre = 1 + d * 9;
          const pre = basePre + dy * 5 * env[b];
          const post = 1 / Math.pow(basePre, 0.45);
          const comp = 1 / (1 + dy * 1.4 * env[b]);
          const level = Math.pow(10, lvl[b] / 20);
          const overall = post * comp * level;
          const drivenL = xL * pre;
          const drivenR = xR * pre;
          const mL = satShape(style[b], 0.5 * (prevL[b] + drivenL));
          const cL = satShape(style[b], drivenL);
          const mR = satShape(style[b], 0.5 * (prevR[b] + drivenR));
          const cR = satShape(style[b], drivenR);
          prevL[b] = drivenL;
          prevR[b] = drivenR;
          sumL += 0.5 * (mL + cL) * overall;
          sumR += 0.5 * (mR + cR) * overall;
        }
        const yL = softLimit(sumL);
        const yR = softLimit(sumR);
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }

      this._z1L1 = z1L1; this._z2L1 = z2L1; this._z1L2 = z1L2; this._z2L2 = z2L2; this._z1L3 = z1L3; this._z2L3 = z2L3;
      this._z1R1 = z1R1; this._z2R1 = z2R1; this._z1R2 = z1R2; this._z2R2 = z2R2; this._z1R3 = z1R3; this._z2R3 = z2R3;
      this._meter = { e0: env[0], e1: env[1], e2: env[2], e3: env[3] };
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { e0: env[0], e1: env[1], e2: env[2], e3: env[3] } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdMultiSat4Processor) {
    ModuleScope.PocketProdMultiSat4Processor = PocketProdMultiSat4Processor;
    try {
      worklet.registerProcessor(moduleId, PocketProdMultiSat4Processor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdMultiSat4Processor;
};

class PocketProdMultiSat4Node extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getMultiSat4Processor, moduleId);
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
    this._meterState = { e0: 0, e1: 0, e2: 0, e3: 0 };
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

export default class PocketProdMultiSat4Plugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdMultiSat4Node.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdMultiSat4Node(this);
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
      console.warn('MultiSat 4 GUI could not read parameters', err);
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
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    const plate = createFaceplate({
      title: 'MultiSat 4',
      subtitle: '4-BAND CROSSOVER',
      tagline: 'Four-band crossover visualizer with per-band Drive, Dynamics, Level and saturation style.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Gentle Glue', values: { d0: 0.12, d1: 0.12, d2: 0.1, d3: 0.08, y0: 0.45, y1: 0.45, y2: 0.4, y3: 0.4, l0: 0, l1: 0, l2: 0, l3: 0, s0: 0, s1: 0, s2: 0, s3: 0 } },
        { name: 'Warm Console', values: { d0: 0.25, d1: 0.22, d2: 0.18, d3: 0.12, y0: 0.35, y1: 0.35, y2: 0.35, y3: 0.35, l0: 0.5, l1: 0, l2: 0, l3: 0, s0: 0, s1: 0, s2: 0, s3: 0 } },
        { name: 'Tape & Tube', values: { d0: 0.3, d1: 0.28, d2: 0.24, d3: 0.15, y0: 0.3, y1: 0.3, y2: 0.3, y3: 0.3, s0: 0, s1: 1, s2: 1, s3: 0, l0: 1.5, l1: 0, l2: 0, l3: 1 } },
        { name: 'Edgy Drums', values: { d0: 0.35, d1: 0.45, d2: 0.55, d3: 0.45, y0: 0.25, y1: 0.3, y2: 0.35, y3: 0.35, s0: 0, s1: 2, s2: 2, s3: 1, l0: 1, l1: 0, l2: 0.5, l3: 0.5 } },
        { name: 'Destroyed', values: { d0: 0.7, d1: 0.75, d2: 0.8, d3: 0.85, y0: 0.15, y1: 0.15, y2: 0.2, y3: 0.2, s0: 3, s1: 3, s2: 3, s3: 3, l0: 2, l1: 0, l2: 0, l3: -1 } },
        { name: '808 Distortion', values: { d0: 0.55, d1: 0.35, d2: 0.18, d3: 0.08, y0: 0.2, y1: 0.35, y2: 0.4, y3: 0.4, l0: 3, l1: 0, l2: -1, l3: 0, s0: 2, s1: 2, s2: 0, s3: 0 } },
        { name: 'Parallel Crush', values: { d0: 0.45, d1: 0.75, d2: 0.8, d3: 0.65, y0: 0.1, y1: 0.12, y2: 0.18, y3: 0.25, l0: 1, l1: 0, l2: -2, l3: -3, s0: 1, s1: 2, s2: 3, s3: 3 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.07) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(245,158,11,0.2), transparent 56%), linear-gradient(160deg, #20170c 0%, #0b0805 50%, #181108 100%)';
    root.style.borderColor = 'rgba(245,158,11,0.28)';

    ensureGuiStyles(
      'pp-ms4-style',
      `.pp-ms4-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(245,158,11,0.24);background:#0a0704;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.42);}
.pp-ms4-band{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px;border-radius:11px;border:1px solid rgba(255,255,255,0.09);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.2));overflow:hidden;}
.pp-ms4-band::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--ms-color);box-shadow:0 0 8px var(--ms-color);}
.pp-ms4-bhead{display:flex;align-items:center;gap:5px;min-width:0;}
.pp-ms4-led{width:6px;height:6px;border-radius:50%;background:var(--ms-color);box-shadow:0 0 8px var(--ms-color);flex:none;}
.pp-ms4-btitle{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;letter-spacing:0.04em;color:#f5e6cf;}
.pp-ms4-knobs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;align-items:start;min-width:0;}
.pp-ms4-meter{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(245,158,11,0.22);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#fde68a;letter-spacing:0.04em;}`,
    );

    const meterStrip = document.createElement('div');
    meterStrip.className = 'pp-ms4-meter';
    body.appendChild(meterStrip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 205;
    canvas.className = 'pp-ms4-canvas';
    canvas.setAttribute('aria-label', 'MultiSat 4 four-band crossover visualizer');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Saturation Bands'));
    const grid = createGrid(2, { gap: '6px', narrowCols: 1 });
    const bands = [];
    const controls = [];
    const rows = new Map();
    for (let i = 0; i < 4; i++) {
      const color = BAND_COLORS[i];
      const card = createPanel('pp-ms4-band');
      card.style.setProperty('--ms-color', color);
      card.setAttribute('aria-label', `${BAND_LABELS[i]} saturation band`);
      const head = document.createElement('div');
      head.className = 'pp-ms4-bhead';
      const led = document.createElement('span');
      led.className = 'pp-ms4-led';
      const title = document.createElement('span');
      title.className = 'pp-ms4-btitle';
      title.textContent = BAND_LABELS[i];
      head.append(led, title);
      card.appendChild(head);

      const curStyle = Math.max(0, Math.min(3, Math.round(initial('s' + i))));
      const styleRow = createButtonRow(['Tape', 'Tube', 'Crunch', 'Destroy'], curStyle, {
        accent: color,
        variant: 'key',
        columns: 2,
        ariaLabel: `Band ${i + 1} style`,
        node,
        paramId: 's' + i,
        defaultIndex: Math.round(infos.get('s' + i)?.defaultValue ?? 0),
        onChange: (index) => send('s' + i, index),
      });
      card.appendChild(styleRow.el);

      const knobWrap = document.createElement('div');
      knobWrap.className = 'pp-ms4-knobs';
      const makeBandKnob = (prefix, label, accent, format) => {
        const id = prefix + i;
        const info = infos.get(id);
        if (!info) return null;
        const knob = createKnob(node, info, initial(id), {
          accent,
          size: 44,
          cap: 'obsidian',
          label,
          format,
        });
        rows.set(id, knob);
        controls.push({ id, knob });
        knobWrap.appendChild(knob.el);
        return knob;
      };
      const dKnob = makeBandKnob('d', 'Drive', color, (v) => `${Math.round(v * 100)}%`);
      const yKnob = makeBandKnob('y', 'Dyn', color, (v) => `${Math.round(v * 100)}%`);
      const lKnob = makeBandKnob('l', 'Level', color, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}dB`);
      card.appendChild(knobWrap);
      body.appendChild(card);
      grid.appendChild(card);
      bands.push({ dKnob, yKnob, lKnob, styleRow, color, label: BAND_LABELS[i] });
    }
    body.appendChild(grid);

    const valueOf = (prefix, idx, fallback) => {
      const knob = rows.get(prefix + idx);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(prefix + idx) || fallback;
    };
    const updateMeterStrip = (energies) => {
      meterStrip.innerHTML = '';
      for (let i = 0; i < 4; i++) {
        const span = document.createElement('span');
        const e = clamp01(energies[i]);
        span.textContent = `${BAND_LABELS[i].split('·')[0].trim()} ${Math.round(e * 100)}%`;
        span.style.color = BAND_COLORS[i];
        meterStrip.appendChild(span);
      }
    };
    updateMeterStrip([0, 0, 0, 0]);

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      for (const item of controls) {
        if (item.id === data.id) item.knob.setFromCode(value);
      }
      const m = /^([dyls])(\d)$/.exec(data.id);
      if (m && m[1] === 's') {
        const idx = parseInt(m[2], 10);
        if (idx >= 0 && idx < 4) bands[idx].styleRow.setIndex(Math.max(0, Math.min(3, Math.round(value))));
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownE = [0.1, 0.1, 0.1, 0.1];

    const logPos = (hz) => (Math.log10(hz) - Math.log10(40)) / (Math.log10(16000) - Math.log10(40));
    const crossovers = [160, 900, 4500];

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { e0: 0, e1: 0, e2: 0, e3: 0 };
      const rawE = [meter.e0, meter.e1, meter.e2, meter.e3].map(clamp01);
      const idle = [0, 1, 2, 3].map((i) => 0.14 + 0.08 * Math.sin(t * 1.7 + i * 1.2));
      for (let i = 0; i < 4; i++) {
        const target = Math.max(rawE[i], idle[i]);
        shownE[i] += (target - shownE[i]) * 0.16;
      }
      if (Math.round(t * 30) % 15 === 0) updateMeterStrip(shownE);

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1b1209');
      bg.addColorStop(0.55, '#0a0704');
      bg.addColorStop(1, '#130d07');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 22;
      const padR = 18;
      const padT = 28;
      const padB = 28;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const baseY = padT + plotH;
      const xAt = (hz) => padL + logPos(hz) * plotW;

      // Band region shading.
      const bounds = [40, 160, 900, 4500, 16000];
      for (let i = 0; i < 4; i++) {
        const x0 = xAt(bounds[i]);
        const x1 = xAt(bounds[i + 1]);
        ctx.fillStyle = BAND_COLORS[i] + '14';
        ctx.fillRect(x0, padT, x1 - x0, plotH);
      }

      // Grid lines (log frequency).
      ctx.lineWidth = 1;
      ctx.font = '600 6.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const gridHz = [60, 250, 1500, 8000];
      for (const hz of gridHz) {
        const x = xAt(hz);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, baseY);
        ctx.stroke();
        ctx.fillStyle = 'rgba(253,230,138,0.45)';
        ctx.fillText(hz >= 1000 ? `${hz / 1000}k` : String(hz), x, baseY + 6);
      }
      for (let i = 0; i <= 2; i++) {
        const y = padT + (plotH * i) / 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
      }

      // Per-band bell/shelf curves with live energy fill.
      const centers = [Math.sqrt(40 * 160), Math.sqrt(160 * 900), Math.sqrt(900 * 4500), Math.sqrt(4500 * 16000)];
      const sigmas = [0.2, 0.22, 0.22, 0.2];
      const shapes = [];
      for (let i = 0; i < 4; i++) {
        const centerPos = logPos(centers[i]);
        const shape = [];
        for (let k = 0; k <= 100; k++) {
          const u = k / 100;
          const hz = Math.pow(10, Math.log10(40) + u * (Math.log10(16000) - Math.log10(40)));
          let g;
          if (i === 0) g = 1 / (1 + Math.pow(hz / 160, 2));
          else if (i === 3) g = Math.pow(hz / 4500, 2) / (1 + Math.pow(hz / 4500, 2));
          else {
            const lo = i === 1 ? 160 : 900;
            const hi = i === 1 ? 900 : 4500;
            const hp = Math.pow(hz / lo, 2) / (1 + Math.pow(hz / lo, 2));
            const lp = 1 / (1 + Math.pow(hz / hi, 2));
            g = hp * lp;
          }
          const energyLift = 1 + shownE[i] * 0.18 * Math.exp(-Math.pow((u - centerPos) / 0.16, 2));
          g = Math.min(1, g * energyLift);
          shape.push({ x: padL + u * plotW, y: baseY - g * (plotH - 8) });
        }
        shapes.push(shape);
      }

      for (let i = 0; i < 4; i++) {
        const color = BAND_COLORS[i];
        const shape = shapes[i];
        // Filled curve.
        ctx.beginPath();
        ctx.moveTo(shape[0].x, baseY);
        for (const p of shape) ctx.lineTo(p.x, p.y);
        ctx.lineTo(shape[shape.length - 1].x, baseY);
        ctx.closePath();
        const fill = ctx.createLinearGradient(0, padT, 0, baseY);
        fill.addColorStop(0, color + '42');
        fill.addColorStop(1, color + '08');
        ctx.fillStyle = fill;
        ctx.fill();
        // Glowing outline.
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 7 + shownE[i] * 8;
        ctx.beginPath();
        for (let k = 0; k < shape.length; k++) {
          if (k === 0) ctx.moveTo(shape[k].x, shape[k].y);
          else ctx.lineTo(shape[k].x, shape[k].y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.1;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();

        // Live energy column inside each band region.
        const bx = xAt(centers[i]);
        const barH = 6 + shownE[i] * (plotH * 0.34);
        ctx.fillStyle = color + '26';
        ctx.fillRect(bx - 6, baseY - barH, 12, barH);
        ctx.fillStyle = color;
        ctx.fillRect(bx - 6, baseY - barH, 12, 2);
        // Energy dot.
        ctx.fillStyle = '#fff7ed';
        ctx.beginPath();
        ctx.arc(bx, baseY - barH, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crossover lines + labels.
      for (let i = 0; i < crossovers.length; i++) {
        const hz = crossovers[i];
        const x = xAt(hz);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, baseY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.font = '700 6.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${hz}`, x, baseY - 3);
      }

      // Labels.
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = ACCENT;
      ctx.fillText('4-BAND CROSSOVER · 160 / 900 / 4.5k', padL, 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fde68a';
      ctx.fillText('WARM TAPE → DESTROY', w - padR, 8);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(253,230,138,0.65)';
      ctx.fillText('LOW', padL, h - 5);
      ctx.textAlign = 'right';
      ctx.fillText('AIR', w - padR, h - 5);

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
