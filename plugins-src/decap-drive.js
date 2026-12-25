/**
 * PocketProd Decap Drive - local WAM 2.0 2x oversampled analog saturation.
 * Five selectable console & tube styles (A/E/N/T/P) with Drive, Punish +20 dB,
 * resonant Thump low-shelf, dark/bright Tone tilt and Mix. Source for
 * /plugins/decap-drive/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#eab308';
const STYLE_NAMES = ['A · American Console', 'E · British Console', 'N · Discrete Preamp', 'T · Triode Tube', 'P · Pentode Tube'];
const STYLE_SHORT = ['A', 'E', 'N', 'T', 'P'];

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.decap-drive',
  name: 'PocketProd Decap Drive',
  vendor: 'PocketProd.',
  description: 'Oversampled analog saturation with five A/E/N/T/P console and tube styles, Drive, Punish +20 dB, Thump, Tone tilt and Mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'saturation', 'analog', 'drive', 'distortion', 'tube', 'console', 'decapitator'],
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
const getDecapDriveProcessor = (moduleId) => {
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

  const styleShape = (style, x) => {
    if (style === 0) return Math.tanh(x * 1.05);
    if (style === 1) return Math.tanh(x * 1.3 + 0.04) - Math.tanh(0.04) + 0.03 * Math.tanh(x * 2.4);
    if (style === 2) return (Math.tanh(x * 1.1) + 0.1 * Math.tanh(x * 2.7)) * 0.92;
    if (style === 3) return (Math.tanh(x * 1.08 + 0.2) - Math.tanh(0.2)) * 0.98;
    return Math.tanh((Math.tanh(x * 1.55) + 0.1 * Math.tanh(x * 3.5)) * 1.08);
  };

  class PocketProdDecapDriveProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        style: new WamParameterInfo('style', { type: 'choice', label: 'Style', defaultValue: 0, minValue: 0, maxValue: 4, choices: ['A', 'E', 'N', 'T', 'P'] }),
        drive: new WamParameterInfo('drive', { type: 'float', label: 'Drive', defaultValue: 0.45, minValue: 0, maxValue: 1, units: '' }),
        punish: new WamParameterInfo('punish', { type: 'choice', label: 'Punish', defaultValue: 0, minValue: 0, maxValue: 1, choices: ['Off', '+20 dB'] }),
        thump: new WamParameterInfo('thump', { type: 'float', label: 'Thump', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
        tone: new WamParameterInfo('tone', { type: 'float', label: 'Tone', defaultValue: 0, minValue: -1, maxValue: 1, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._prevL = 0;
      this._prevR = 0;
      this._th1L = 0; this._th2L = 0; this._th1R = 0; this._th2R = 0;
      this._toneLpL = 0;
      this._toneLpR = 0;
      this._meter = { level: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const style = clampNum(Math.round(at('style')), 0, 4);
      const drive = clampNum(at('drive'), 0, 1);
      const punish = Math.round(at('punish')) >= 1;
      const thump = clampNum(at('thump'), 0, 1);
      const tone = clampNum(at('tone'), -1, 1);
      const mix = clampNum(at('mix'), 0, 1);
      let preGain = 1 + drive * 22;
      if (punish) preGain *= 10;
      const postGain = Math.min(1, 1 / Math.pow(preGain, 0.38));
      const toneCoef = 1 - Math.exp((-2 * PI * 1000) / sr);
      const gTh = Math.tan((PI * 110) / sr);
      const kTh = 0.667;
      const thA1 = 1 / (1 + gTh * (gTh + kTh));
      const thA2 = gTh * thA1;
      const thA3 = gTh * thA2;

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let prevL = this._prevL;
      let prevR = this._prevR;
      let th1L = this._th1L, th2L = this._th2L, th1R = this._th1R, th2R = this._th2R;
      let toneLpL = this._toneLpL;
      let toneLpR = this._toneLpR;
      let levelPeak = 0;

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;
        const pk = Math.max(Math.abs(dryL), Math.abs(dryR));
        if (pk > levelPeak) levelPeak = pk;

        // 2x oversampled style waveshaping.
        const dL = dryL * preGain;
        const dR = dryR * preGain;
        const mL = styleShape(style, 0.5 * (prevL + dL));
        const cL = styleShape(style, dL);
        const mR = styleShape(style, 0.5 * (prevR + dR));
        const cR = styleShape(style, dR);
        prevL = dL;
        prevR = dR;
        let wetL = 0.5 * (mL + cL) * postGain;
        let wetR = 0.5 * (mR + cR) * postGain;

        // Resonant Thump low-shelf.
        let v3 = wetL - th2L;
        let v1 = thA1 * th1L + thA2 * v3;
        let v2 = th2L + thA2 * th1L + thA3 * v3;
        th1L = 2 * v1 - th1L; th2L = 2 * v2 - th2L;
        wetL += thump * 1.15 * v2;
        v3 = wetR - th2R;
        v1 = thA1 * th1R + thA2 * v3;
        v2 = th2R + thA2 * th1R + thA3 * v3;
        th1R = 2 * v1 - th1R; th2R = 2 * v2 - th2R;
        wetR += thump * 1.15 * v2;

        // Dark / bright tilt around 1 kHz.
        toneLpL += toneCoef * (wetL - toneLpL);
        toneLpR += toneCoef * (wetR - toneLpR);
        const hiL = wetL - toneLpL;
        const hiR = wetR - toneLpR;
        wetL = toneLpL * (1 - tone * 0.35) + hiL * (1 + tone * 0.75);
        wetR = toneLpR * (1 - tone * 0.35) + hiR * (1 + tone * 0.75);

        const yL = softLimit(dryL * (1 - mix) + wetL * mix);
        const yR = softLimit(dryR * (1 - mix) + wetR * mix);
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }

      this._prevL = prevL;
      this._prevR = prevR;
      this._th1L = th1L; this._th2L = th2L; this._th1R = th1R; this._th2R = th2R;
      this._toneLpL = toneLpL;
      this._toneLpR = toneLpR;
      this._meter.level = this._meter.level * 0.72 + Math.min(1, levelPeak) * 0.28;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { level: this._meter.level } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdDecapDriveProcessor) {
    ModuleScope.PocketProdDecapDriveProcessor = PocketProdDecapDriveProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdDecapDriveProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdDecapDriveProcessor;
};

class PocketProdDecapDriveNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getDecapDriveProcessor, moduleId);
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
    this._meterState = { level: 0 };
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

export default class PocketProdDecapDrivePlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdDecapDriveNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdDecapDriveNode(this);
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
      console.warn('Decap Drive GUI could not read parameters', err);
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

    let curStyle = Math.max(0, Math.min(4, Math.round(initial('style'))));
    let curPunish = Math.max(0, Math.min(1, Math.round(initial('punish'))));

    const plate = createFaceplate({
      title: 'Decap Drive',
      subtitle: 'VINTAGE CONSOLE',
      tagline: 'Heavy console VU meters with A/E/N/T/P selector buttons and five saturation voices.',
      accent: ACCENT,
      variant: 'console',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Console A', values: { style: 0, drive: 0.35, punish: 0, thump: 0.25, tone: 0, mix: 1 } },
        { name: 'Tube E', values: { style: 1, drive: 0.5, punish: 0, thump: 0.35, tone: 0.15, mix: 1 } },
        { name: 'Neve N', values: { style: 2, drive: 0.4, punish: 0, thump: 0.2, tone: -0.1, mix: 0.9 } },
        { name: 'Tape T', values: { style: 3, drive: 0.55, punish: 0, thump: 0.3, tone: -0.25, mix: 1 } },
        { name: 'Punish P', values: { style: 4, drive: 0.8, punish: 1, thump: 0.6, tone: 0.2, mix: 1 } },
        { name: 'Tube Warmth', values: { style: 1, drive: 0.42, punish: 0, thump: 0.45, tone: -0.2, mix: 1 } },
        { name: 'Punish Distortion', values: { style: 4, drive: 0.9, punish: 1, thump: 0.5, tone: 0.35, mix: 1 } },
        { name: 'Snare Smash', values: { style: 0, drive: 0.62, punish: 0, thump: 0.5, tone: 0.25, mix: 0.85 } },
        { name: 'Master Glue', values: { style: 2, drive: 0.3, punish: 0, thump: 0.15, tone: 0.05, mix: 0.7 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, rgba(0,0,0,0.09) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(234,179,8,0.16), transparent 56%), linear-gradient(160deg, #2d2a21 0%, #14130f 48%, #242119 100%)';
    root.style.borderColor = 'rgba(234,179,8,0.34)';
    root.style.setProperty('--wgk-ink', '#fef9c3');
    root.style.setProperty('--wgk-ink-soft', '#b8aa7a');
    root.style.setProperty('--wgk-line', 'rgba(234,179,8,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(8,7,4,0.4)');

    ensureGuiStyles(
      'pp-dd-style',
      `.pp-dd-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(234,179,8,0.26);background:rgba(8,7,4,0.48);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-dd-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fef9c3;}
.pp-dd-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#eab308;letter-spacing:0.08em;}
.pp-dd-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(234,179,8,0.28);background:#0d0c08;box-shadow:inset 0 1px 0 rgba(255,255,255,0.09), 0 8px 22px rgba(0,0,0,0.46);}
.pp-dd-mascot{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(234,179,8,0.32);background:#100e09;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-dd-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;min-width:0;}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-dd-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-dd-main';
    const readoutTag = document.createElement('span');
    readoutTag.className = 'pp-dd-tag';
    readout.append(readoutMain, readoutTag);
    body.appendChild(readout);

    const mascotCanvas = document.createElement('canvas');
    mascotCanvas.width = 480;
    mascotCanvas.height = 250;
    mascotCanvas.className = 'pp-dd-mascot';
    mascotCanvas.setAttribute('aria-label', 'Decap Drive amp-head robot with VU meter eyes and vibrating speaker mouth');
    body.appendChild(mascotCanvas);
    const mctx = mascotCanvas.getContext('2d');

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 224;
    canvas.className = 'pp-dd-canvas';
    canvas.setAttribute('aria-label', 'Decap Drive vintage console VU meters');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('A / E / N / T / P Style'));
    const styleRow = createButtonRow(STYLE_SHORT, curStyle, {
      accent: ACCENT,
      variant: 'push',
      columns: 5,
      ariaLabel: 'Decap Drive console style',
      node,
      paramId: 'style',
      defaultIndex: Math.round(infos.get('style')?.defaultValue ?? 0),
      onChange: (index) => {
        curStyle = index;
        send('style', index);
        updateReadout();
      },
    });
    styleRow.el.style.gap = '5px';
    body.appendChild(styleRow.el);

    const punishRow = createButtonRow(['Off', '+20 dB'], curPunish, {
      accent: '#f97316',
      variant: 'key',
      columns: 2,
      ariaLabel: 'Punish mode',
      node,
      paramId: 'punish',
      defaultIndex: Math.round(infos.get('punish')?.defaultValue ?? 0),
      onChange: (index) => {
        curPunish = index;
        send('punish', index);
        updateReadout();
      },
    });
    body.appendChild(punishRow.el);

    body.appendChild(createSectionTitle('Console Drive'));
    if (infos.get('drive')) infos.get('drive').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('thump')) infos.get('thump').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('tone')) infos.get('tone').format = (v) => (v < -0.01 ? `DARK ${Math.round(-v * 100)}%` : v > 0.01 ? `BRIGHT ${Math.round(v * 100)}%` : '0');
    if (infos.get('mix')) infos.get('mix').format = (v) => `${Math.round(v * 100)}%`;

    const grid = createGrid(2, { gap: '6px 10px' });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, label, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size: 62,
        cap: 'bakelite',
        label,
        pointerColor: '#fef3c7',
      });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('drive', 'Drive', '#eab308');
    addKnob('thump', 'Thump', '#f97316');
    addKnob('tone', 'Tone', '#a3e635');
    addKnob('mix', 'Mix', '#f2ede2');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateReadout = () => {
      readoutMain.textContent = `${STYLE_NAMES[curStyle].toUpperCase()} · ${curPunish === 1 ? 'PUNISH +20 dB' : 'PUNISH OFF'}`;
      readoutTag.textContent = `DRIVE ${Math.round(clamp01(valueOf('drive', 0.45)) * 100)}% · THUMP ${Math.round(clamp01(valueOf('thump', 0.3)) * 100)}%`;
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
      for (const item of controls) {
        if (item.id === data.id) item.knob.setFromCode(value);
      }
      if (data.id === 'style') {
        curStyle = Math.max(0, Math.min(4, Math.round(value)));
        styleRow.setIndex(curStyle);
      } else if (data.id === 'punish') {
        curPunish = Math.max(0, Math.min(1, Math.round(value)));
        punishRow.setIndex(curPunish);
      }
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownL = 0.1;
    let shownR = 0.1;

    const roundRectPath = (x, y, w, h, r) => {
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        return;
      }
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const drawVu = (mx, my, mw, mh, level, label, warm) => {
      // Heavy black bezel and cream VU face.
      const bezel = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
      bezel.addColorStop(0, '#5a5345');
      bezel.addColorStop(0.28, '#26231c');
      bezel.addColorStop(0.62, '#15130f');
      bezel.addColorStop(0.85, '#3c372c');
      bezel.addColorStop(1, '#0c0b08');
      ctx.fillStyle = bezel;
      roundRectPath(mx, my, mw, mh, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(234,179,8,0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const fx = mx + 8;
      const fy = my + 8;
      const fw = mw - 16;
      const fh = mh - 16;
      const face = ctx.createRadialGradient(fx + fw * 0.5, fy + fh * 0.34, 4, fx + fw * 0.5, fy + fh * 0.55, fw * 0.72);
      face.addColorStop(0, warm ? '#fff4d6' : '#fbf1d4');
      face.addColorStop(0.55, warm ? '#f1deb4' : '#e9d8b4');
      face.addColorStop(1, warm ? '#c9ad7c' : '#bfa77c');
      ctx.fillStyle = face;
      roundRectPath(fx, fy, fw, fh, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,30,15,0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Warm backlight glow.
      ctx.save();
      roundRectPath(fx, fy, fw, fh, 8);
      ctx.clip();
      const lamp = ctx.createRadialGradient(fx + fw * 0.5, fy + fh * 0.28, 2, fx + fw * 0.5, fy + fh * 0.3, fw * 0.6);
      lamp.addColorStop(0, warm ? 'rgba(255,214,120,0.5)' : 'rgba(255,238,180,0.36)');
      lamp.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(fx, fy, fw, fh);
      ctx.restore();

      const cx = mx + mw * 0.5;
      const cy = my + mh - 22;
      const R = Math.min(mw * 0.39, mh * 0.67);
      const maxAngle = 52;
      const db = -20 + 22 * Math.pow(clamp01(level), 0.68);
      const angleDeg = -maxAngle + ((Math.max(-20, Math.min(3, db)) + 20) / 23) * (maxAngle * 2);
      const stdAngle = (angleDeg - 90) * Math.PI / 180;

      // Scale arc.
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = 'rgba(40,28,12,0.75)';
      ctx.beginPath();
      ctx.arc(cx, cy, R, ((-90 - maxAngle) * Math.PI) / 180, ((-90 + maxAngle) * Math.PI) / 180);
      ctx.stroke();
      // Red zone from 0 dB to +3 dB.
      const zeroDeg = -maxAngle + (20 / 23) * (maxAngle * 2);
      ctx.strokeStyle = '#c81e1e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, R, ((zeroDeg - 90) * Math.PI) / 180, ((maxAngle - 90) * Math.PI) / 180);
      ctx.stroke();

      // Ticks and labels.
      const marks = [-20, -10, -7, -5, -3, -1, 0, 1, 2, 3];
      ctx.font = '700 6px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const mark of marks) {
        const aDeg = -maxAngle + ((mark + 20) / 23) * (maxAngle * 2);
        const aRad = ((aDeg - 90) * Math.PI) / 180;
        const major = mark === -20 || mark === -10 || mark === -5 || mark === 0 || mark === 3;
        const r0 = R - (major ? 9 : 5);
        const r1 = R + 1;
        ctx.strokeStyle = mark >= 0 ? 'rgba(160,20,20,0.9)' : 'rgba(40,28,12,0.72)';
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(aRad) * r0, cy + Math.sin(aRad) * r0);
        ctx.lineTo(cx + Math.cos(aRad) * r1, cy + Math.sin(aRad) * r1);
        ctx.stroke();
        if (major) {
          const lr = R - 17;
          ctx.fillStyle = mark >= 0 ? '#8f1414' : '#3a2a16';
          ctx.fillText(String(mark > 0 ? `+${mark}` : mark), cx + Math.cos(aRad) * lr, cy + Math.sin(aRad) * lr);
        }
      }

      // VU legend.
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(40,28,12,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('VU', cx, cy - R * 0.52);
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(label, cx, cy - R * 0.34);

      // Needle with lamp shadow.
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 2;
      ctx.strokeStyle = '#1f1710';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(stdAngle) * (R - 4), cy + Math.sin(stdAngle) * (R - 4));
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(stdAngle) * (R * 0.55), cy + Math.sin(stdAngle) * (R * 0.55));
      ctx.stroke();
      // Pivot cap.
      ctx.fillStyle = '#211911';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d6b25e';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
      ctx.fill();

      // Peak lamp indicator.
      const hot = db > 0.4;
      ctx.fillStyle = hot ? '#ef4444' : 'rgba(120,40,30,0.38)';
      if (hot) {
        ctx.shadowColor = 'rgba(239,68,68,0.9)';
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(fx + fw - 12, fy + 11, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const mRound = (x, y, w, h, r) => {
      mctx.beginPath();
      if (mctx.roundRect) {
        mctx.roundRect(x, y, w, h, r);
        return;
      }
      mctx.moveTo(x + r, y);
      mctx.arcTo(x + w, y, x + w, y + h, r);
      mctx.arcTo(x + w, y + h, x, y + h, r);
      mctx.arcTo(x, y + h, x, y, r);
      mctx.arcTo(x, y, x + w, y, r);
      mctx.closePath();
    };

    const drawMascot = (audio, drive, hotPunish) => {
      if (!mctx) return;
      const w = mascotCanvas.width;
      const h = mascotCanvas.height;
      const cx = w * 0.5;
      mctx.clearRect(0, 0, w, h);
      const bg = mctx.createRadialGradient(cx, h * 0.46, 12, cx, h * 0.46, w * 0.62);
      bg.addColorStop(0, `rgba(120,92,20,${0.4 + drive * 0.25 + audio.level * 0.1})`);
      bg.addColorStop(0.52, '#100e09');
      bg.addColorStop(1, '#070604');
      mctx.fillStyle = bg;
      mctx.fillRect(0, 0, w, h);
      // Faint console grid.
      mctx.strokeStyle = 'rgba(234,179,8,0.08)';
      mctx.lineWidth = 1;
      for (let x = 40; x < w; x += 56) {
        mctx.beginPath();
        mctx.moveTo(x, 20);
        mctx.lineTo(x, h - 18);
        mctx.stroke();
      }
      const heat = clamp01(drive * 0.72 + (hotPunish ? 0.4 : 0) + audio.level * 0.35 + audio.spring * 0.35);
      const sparkAmt = clamp01(drive * 0.55 + (hotPunish ? 0.5 : 0) + audio.transient * 0.7 + audio.spring * 0.45);
      const shakeX = audio.kick > 0.1 ? Math.sin(t * 70) * audio.kick * 2.4 : 0;

      mctx.save();
      mctx.translate(shakeX, 0);

      // Antenna tubes with glowing tips.
      for (const [ax, dir] of [[cx - 56, -1], [cx + 56, 1]]) {
        mctx.strokeStyle = '#6b5b2a';
        mctx.lineWidth = 4;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(ax, 64);
        mctx.lineTo(ax + dir * 12, 34);
        mctx.stroke();
        const tipGlow = 0.45 + audio.peak * 0.5 + heat * 0.3;
        mctx.fillStyle = `rgba(251,191,36,${tipGlow})`;
        mctx.shadowColor = '#fbbf24';
        mctx.shadowBlur = 8 + audio.spring * 14;
        mctx.beginPath();
        mctx.arc(ax + dir * 12, 32, 5 + audio.spring * 2.4, 0, Math.PI * 2);
        mctx.fill();
        mctx.shadowBlur = 0;
      }

      // Robot amp-head chassis.
      const caseGrad = mctx.createLinearGradient(0, 58, 0, 198);
      caseGrad.addColorStop(0, '#4a4332');
      caseGrad.addColorStop(0.42, '#262217');
      caseGrad.addColorStop(1, '#131009');
      mctx.fillStyle = caseGrad;
      mRound(cx - 132, 58, 264, 138, 22);
      mctx.fill();
      mctx.strokeStyle = `rgba(234,179,8,${0.45 + heat * 0.4})`;
      mctx.lineWidth = 2.4;
      mctx.shadowColor = '#eab308';
      mctx.shadowBlur = 4 + heat * 10;
      mctx.stroke();
      mctx.shadowBlur = 0;
      // Top handle.
      mctx.strokeStyle = '#8b7a3a';
      mctx.lineWidth = 6;
      mctx.lineCap = 'round';
      mctx.beginPath();
      mctx.arc(cx, 58, 46, Math.PI * 1.14, Math.PI * 1.86);
      mctx.stroke();
      // Corner screws.
      for (const [bx, by] of [[cx - 114, 74], [cx + 114, 74], [cx - 114, 180], [cx + 114, 180]]) {
        mctx.fillStyle = '#c7b26a';
        mctx.beginPath();
        mctx.arc(bx, by, 3.4, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = 'rgba(20,16,8,0.7)';
        mctx.lineWidth = 1;
        mctx.beginPath();
        mctx.moveTo(bx - 2, by - 1);
        mctx.lineTo(bx + 2, by + 1);
        mctx.stroke();
      }

      // VU-meter eyes.
      for (const [ex, level, label] of [[cx - 58, shownL, 'L'], [cx + 58, shownR, 'R']]) {
        const ey = 112;
        const R = 27;
        mctx.fillStyle = '#0b0a07';
        mctx.beginPath();
        mctx.arc(ex, ey, R + 6, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = 'rgba(234,179,8,0.55)';
        mctx.lineWidth = 2;
        mctx.stroke();
        const face = mctx.createRadialGradient(ex, ey - 6, 2, ex, ey, R);
        face.addColorStop(0, '#fff7d6');
        face.addColorStop(1, '#d8bd84');
        mctx.fillStyle = face;
        mctx.beginPath();
        mctx.arc(ex, ey, R, 0, Math.PI * 2);
        mctx.fill();
        // Arc scale + red zone.
        mctx.strokeStyle = 'rgba(60,42,16,0.75)';
        mctx.lineWidth = 1.4;
        mctx.beginPath();
        mctx.arc(ex, ey + 4, R - 7, Math.PI * 1.16, Math.PI * 1.84);
        mctx.stroke();
        mctx.strokeStyle = '#c81e1e';
        mctx.lineWidth = 2.2;
        mctx.beginPath();
        mctx.arc(ex, ey + 4, R - 7, Math.PI * 1.68, Math.PI * 1.84);
        mctx.stroke();
        const ang = Math.PI * 1.78 - clamp01(level * 1.08) * Math.PI * 0.62;
        mctx.strokeStyle = '#1f1710';
        mctx.lineWidth = 2.2;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(ex, ey + 4);
        mctx.lineTo(ex + Math.cos(ang) * (R - 4), ey + 4 + Math.sin(ang) * (R - 4));
        mctx.stroke();
        mctx.fillStyle = '#211911';
        mctx.beginPath();
        mctx.arc(ex, ey + 4, 3.4, 0, Math.PI * 2);
        mctx.fill();
        // Eyelid brow.
        mctx.strokeStyle = '#eab308';
        mctx.lineWidth = 3.2;
        mctx.beginPath();
        mctx.moveTo(ex - 24, ey - 22 + heat * 2);
        mctx.lineTo(ex + 24, ey - 25);
        mctx.stroke();
        mctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
        mctx.fillStyle = '#3a2a12';
        mctx.textAlign = 'center';
        mctx.textBaseline = 'middle';
        mctx.fillText(label, ex, ey + 15);
      }

      // Vibrating speaker mouth.
      const my = 170;
      const mr = 29 + audio.level * 5 + audio.kick * 5;
      mctx.fillStyle = '#090807';
      mctx.beginPath();
      mctx.arc(cx, my, mr + 6, 0, Math.PI * 2);
      mctx.fill();
      mctx.strokeStyle = `rgba(234,179,8,${0.5 + heat * 0.4})`;
      mctx.lineWidth = 2.2;
      mctx.stroke();
      const cone = mctx.createRadialGradient(cx - 6, my - 6, 2, cx, my, mr);
      cone.addColorStop(0, heat > 0.6 ? '#7f1d1d' : '#2a2518');
      cone.addColorStop(0.55, '#15130d');
      cone.addColorStop(1, '#070604');
      mctx.fillStyle = cone;
      mctx.beginPath();
      mctx.arc(cx, my, mr, 0, Math.PI * 2);
      mctx.fill();
      for (let r = 1; r <= 3; r++) {
        const vib = Math.sin(t * (24 + r * 6)) * (0.7 + audio.level * 2.4 + audio.kick * 2.6);
        mctx.strokeStyle = `rgba(253,230,138,${0.34 - r * 0.07})`;
        mctx.lineWidth = 1.4;
        mctx.beginPath();
        mctx.arc(cx, my, mr * (0.24 + r * 0.2) + vib, 0, Math.PI * 2);
        mctx.stroke();
      }
      const dc = mr * (0.2 + audio.kick * 0.12);
      mctx.fillStyle = heat > 0.6 ? '#fbbf24' : '#eab308';
      mctx.shadowColor = '#f59e0b';
      mctx.shadowBlur = 5 + audio.kick * 12;
      mctx.beginPath();
      mctx.arc(cx, my, dc, 0, Math.PI * 2);
      mctx.fill();
      mctx.shadowBlur = 0;
      // Mouth grille bars vibrate with the speaker.
      for (let i = -2; i <= 2; i++) {
        const vib = Math.sin(t * 34 + i) * (audio.level * 2 + audio.kick * 3);
        mctx.strokeStyle = 'rgba(15,12,8,0.65)';
        mctx.lineWidth = 1.8;
        mctx.beginPath();
        mctx.moveTo(cx + i * 10, my - mr * 0.85 + vib);
        mctx.lineTo(cx + i * 10, my + mr * 0.85 + vib);
        mctx.stroke();
      }

      // Electric sparks around the amp head when Drive or Punish is pushed.
      if (sparkAmt > 0.12) {
        mctx.save();
        mctx.globalCompositeOperation = 'lighter';
        const bolts = 2 + Math.round(sparkAmt * 4);
        for (let b = 0; b < bolts; b++) {
          const seed = Math.sin(b * 13.7 + Math.floor(t * 18) * 3.1) * 43758.5;
          const side = b % 2 === 0 ? -1 : 1;
          const x0 = cx + side * (136 + (Math.abs(seed) % 1) * 10);
          const y0 = 74 + ((Math.abs(Math.sin(seed * 1.7)) % 1) * 108);
          mctx.strokeStyle = b % 2 === 0 ? '#fde68a' : '#7dd3fc';
          mctx.lineWidth = 1.4 + sparkAmt * 1.4;
          mctx.shadowColor = b % 2 === 0 ? '#f59e0b' : '#38bdf8';
          mctx.shadowBlur = 9;
          mctx.beginPath();
          mctx.moveTo(x0, y0);
          let px = x0;
          let py = y0;
          for (let s = 0; s < 3; s++) {
            px += side * (10 + ((Math.abs(Math.sin(seed * (s + 2.3))) % 1) * 14));
            py += (((Math.abs(Math.sin(seed * (s + 5.1) + t * 9)) % 1) - 0.5) * 22);
            mctx.lineTo(px, py);
          }
          mctx.stroke();
          mctx.fillStyle = '#fff7cc';
          mctx.beginPath();
          mctx.arc(x0, y0, 2 + sparkAmt * 2, 0, Math.PI * 2);
          mctx.fill();
        }
        // Rising smoke/heat glow at the top when Punish is on.
        if (hotPunish) {
          const plume = mctx.createRadialGradient(cx, 42, 2, cx, 42, 70);
          plume.addColorStop(0, `rgba(251,146,60,${0.28 + audio.spring * 0.25})`);
          plume.addColorStop(1, 'rgba(251,146,60,0)');
          mctx.fillStyle = plume;
          mctx.fillRect(cx - 80, 4, 160, 86);
        }
        mctx.restore();
      }
      mctx.restore();

      // Readouts.
      mctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      mctx.textBaseline = 'top';
      mctx.textAlign = 'left';
      mctx.fillStyle = '#fde68a';
      mctx.fillText('DECAP DRIVE · AMP-BOT', 12, 9);
      mctx.textAlign = 'right';
      mctx.fillStyle = sparkAmt > 0.45 ? '#7dd3fc' : 'rgba(253,230,138,0.8)';
      mctx.fillText(`${hotPunish ? 'PUNISH +20' : 'DRIVE'} · SPARK ${Math.round(sparkAmt * 100)}%`, w - 12, 9);
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { level: 0 };
      const audio = getReactiveAudio(node);
      const level = clamp01(meter.level);
      const jitterL = Math.sin(t * 1.9) * 0.025;
      const jitterR = Math.cos(t * 2.3) * 0.025;
      const targetL = clamp01(level * 0.94 + 0.06 + jitterL);
      const targetR = clamp01(level * 0.98 + 0.05 + jitterR);
      shownL += (targetL - shownL) * 0.12;
      shownR += (targetR - shownR) * 0.12;
      const driveAmt = clamp01(valueOf('drive', 0.45));
      drawMascot(audio, driveAmt, curPunish === 1);

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1f1c15');
      bg.addColorStop(0.52, '#0c0b08');
      bg.addColorStop(1, '#17140f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      drawVu(18, 20, 214, 150, shownL, 'L', false);
      drawVu(248, 20, 214, 150, shownR, 'R', true);

      // Bottom console label plate.
      const plateY = 180;
      ctx.fillStyle = 'rgba(234,179,8,0.1)';
      roundRectPath(18, plateY, w - 36, 30, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(234,179,8,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`STYLE ${STYLE_SHORT[curStyle]} · ${STYLE_NAMES[curStyle].split('·')[1]?.trim().toUpperCase() || ''}`, 30, plateY + 15.5);
      ctx.textAlign = 'right';
      ctx.fillStyle = curPunish === 1 ? '#fb923c' : 'rgba(253,230,138,0.78)';
      ctx.fillText(curPunish === 1 ? 'PUNISH +20 dB' : 'PUNISH OFF', w - 30, plateY + 15.5);

      // Top OSD labels.
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#eab308';
      ctx.fillText('VINTAGE CONSOLE VU', 20, 7);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(254,249,195,0.8)';
      ctx.fillText(`DRIVE ${Math.round(clamp01(valueOf('drive', 0.45)) * 100)}% · MIX ${Math.round(clamp01(valueOf('mix', 1)) * 100)}%`, w - 20, 7);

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
