/**
 * PocketProd Warmth IV - local WAM 2.0 dynamic asymmetric saturation.
 * 2x oversampled waveshaping with Drive, Asym Mix, frequency-dependent
 * Response harmonic bias and Output Trim. Warm studio GUI with a live
 * asymmetric transfer curve. Source for /plugins/warmth-iv/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fbbf24';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.warmth-iv',
  name: 'PocketProd Warmth IV',
  vendor: 'PocketProd.',
  description: 'Dynamic asymmetric saturation with Drive, Asym Mix, frequency-dependent Response harmonic bias and Output Trim.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'saturation', 'warmth', 'asymmetric', 'dynamic', 'ivgi', 'harmonics', 'analog'],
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
const getWarmthIvProcessor = (moduleId) => {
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

  class PocketProdWarmthIvProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        drive: new WamParameterInfo('drive', { type: 'float', label: 'Drive', defaultValue: 0.4, minValue: 0, maxValue: 1, units: '' }),
        asym: new WamParameterInfo('asym', { type: 'float', label: 'Asym Mix', defaultValue: 0.45, minValue: 0, maxValue: 1, units: '' }),
        response: new WamParameterInfo('response', { type: 'float', label: 'Response', defaultValue: 0.5, minValue: 0, maxValue: 1, units: '' }),
        trim: new WamParameterInfo('trim', { type: 'float', label: 'Output Trim', defaultValue: 0, minValue: -12, maxValue: 12, units: 'dB' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._prevL = 0;
      this._prevR = 0;
      this._biasLp = 0;
      this._dcL = 0;
      this._dcR = 0;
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
      const drive = clampNum(at('drive'), 0, 1);
      const asym = clampNum(at('asym'), 0, 1);
      const response = clampNum(at('response'), 0, 1);
      const trimDb = clampNum(at('trim'), -12, 12);
      const driveGain = 1 + drive * 14;
      const postGain = 0.95 / Math.pow(driveGain, 0.35);
      const trimGain = Math.pow(10, trimDb / 20);
      const biasCoef = 1 - Math.exp((-2 * PI * 260) / sr);
      const dcCoef = 1 - Math.exp((-2 * PI * 20) / sr);
      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let prevL = this._prevL;
      let prevR = this._prevR;
      let biasLp = this._biasLp;
      let dcL = this._dcL;
      let dcR = this._dcR;
      let levelPeak = 0;

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;
        const mid = 0.5 * (dryL + dryR);
        const pk = Math.max(Math.abs(dryL), Math.abs(dryR));
        if (pk > levelPeak) levelPeak = pk;

        // Frequency-dependent harmonic bias from the low-frequency envelope.
        biasLp += biasCoef * (mid - biasLp);
        const bias = clampNum(asym * 0.55 + response * 0.8 * Math.tanh(biasLp * 3), -0.95, 0.95);
        const tb = Math.tanh(bias);
        const shape = (x) => Math.tanh(x + bias) - tb;

        // 2x oversampled asymmetric saturation.
        const dL = dryL * driveGain;
        const dR = dryR * driveGain;
        const mL = shape(0.5 * (prevL + dL));
        const cL = shape(dL);
        const mR = shape(0.5 * (prevR + dR));
        const cR = shape(dR);
        prevL = dL;
        prevR = dR;
        let wetL = 0.5 * (mL + cL);
        let wetR = 0.5 * (mR + cR);

        // 20 Hz DC blocker removes asymmetric offset.
        dcL += dcCoef * (wetL - dcL);
        dcR += dcCoef * (wetR - dcR);
        wetL = (wetL - dcL) * postGain * trimGain;
        wetR = (wetR - dcR) * postGain * trimGain;
        const yL = softLimit(wetL);
        const yR = softLimit(wetR);
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }

      this._prevL = prevL;
      this._prevR = prevR;
      this._biasLp = biasLp;
      this._dcL = dcL;
      this._dcR = dcR;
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

  if (!ModuleScope.PocketProdWarmthIvProcessor) {
    ModuleScope.PocketProdWarmthIvProcessor = PocketProdWarmthIvProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdWarmthIvProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdWarmthIvProcessor;
};

class PocketProdWarmthIvNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getWarmthIvProcessor, moduleId);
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

export default class PocketProdWarmthIvPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdWarmthIvNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdWarmthIvNode(this);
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
      console.warn('Warmth IV GUI could not read parameters', err);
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
    const sendMany = (patch) => {
      const payload = {};
      for (const [id, value] of Object.entries(patch)) {
        if (!infos.get(id) || !Number.isFinite(value)) continue;
        payload[id] = { id, value, normalized: false };
      }
      if (Object.keys(payload).length === 0) return;
      Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
    };
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    const VOICING_LABELS = ['A', 'E', 'N', 'T', 'P'];
    const VOICING_NAMES = ['American Console', 'British Console', 'Discrete Preamp', 'Triode Tube', 'Pentode Tube'];
    const VOICINGS = [
      { drive: 0.4, asym: 0.45, response: 0.5, trim: 0 },
      { drive: 0.52, asym: 0.34, response: 0.4, trim: 0 },
      { drive: 0.34, asym: 0.52, response: 0.58, trim: 0 },
      { drive: 0.58, asym: 0.68, response: 0.64, trim: 0 },
      { drive: 0.7, asym: 0.56, response: 0.74, trim: 0 },
    ];
    let activeVoicing = 0;
    let applyingVoicing = false;

    const plate = createFaceplate({
      title: 'Warmth IV',
      subtitle: 'TUBE SATURATION',
      tagline: 'Heavy vintage console VU meters with A/E/N/T/P voicing selectors and warm asymmetric drive.',
      accent: ACCENT,
      variant: 'console',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'American Console', values: { drive: 0.4, asym: 0.45, response: 0.5, trim: 0 } },
        { name: 'British Console', values: { drive: 0.52, asym: 0.34, response: 0.4, trim: -1 } },
        { name: 'Discrete Preamp', values: { drive: 0.34, asym: 0.52, response: 0.58, trim: 0 } },
        { name: 'Triode Tube', values: { drive: 0.58, asym: 0.68, response: 0.64, trim: -1.5 } },
        { name: 'Pentode Tube', values: { drive: 0.7, asym: 0.56, response: 0.74, trim: -2.5 } },
        { name: 'Tube Warmth', values: { drive: 0.48, asym: 0.72, response: 0.6, trim: -0.8 } },
        { name: 'Master Glue', values: { drive: 0.3, asym: 0.4, response: 0.45, trim: 0.5 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, rgba(0,0,0,0.09) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(251,191,36,0.2), transparent 56%), linear-gradient(160deg, #30281a 0%, #15110b 48%, #261e13 100%)';
    root.style.borderColor = 'rgba(251,191,36,0.36)';
    root.style.setProperty('--wgk-ink', '#fef3c7');
    root.style.setProperty('--wgk-ink-soft', '#c4ad7a');
    root.style.setProperty('--wgk-line', 'rgba(251,191,36,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(10,7,3,0.42)');

    ensureGuiStyles(
      'pp-w4-style',
      `.pp-w4-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.26);background:rgba(10,7,3,0.5);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-w4-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fef3c7;}
.pp-w4-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.08em;}
.pp-w4-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,191,36,0.3);background:#0d0b07;box-shadow:inset 0 1px 0 rgba(255,255,255,0.09), 0 8px 22px rgba(0,0,0,0.48);}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-w4-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-w4-main';
    const readoutTag = document.createElement('span');
    readoutTag.className = 'pp-w4-tag';
    readout.append(readoutMain, readoutTag);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 224;
    canvas.className = 'pp-w4-canvas';
    canvas.setAttribute('aria-label', 'Warmth IV heavy vintage console VU meters');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('A / E / N / T / P Voicing'));
    const applyVoicing = (index) => {
      activeVoicing = index;
      const v = VOICINGS[index];
      applyingVoicing = true;
      for (const id of ['drive', 'asym', 'response', 'trim']) {
        if (rows.has(id)) rows.get(id).setFromCode(v[id]);
      }
      const patch = { drive: v.drive, asym: v.asym, response: v.response, trim: v.trim };
      sendMany(patch);
      updateReadout();
      applyingVoicing = false;
    };
    const voicingRow = createButtonRow(VOICING_LABELS, activeVoicing, {
      accent: ACCENT,
      variant: 'push',
      columns: 5,
      ariaLabel: 'Warmth IV voicing selector',
      onChange: (index) => applyVoicing(index),
    });
    voicingRow.el.style.gap = '5px';
    body.appendChild(voicingRow.el);
    Array.from(voicingRow.el.querySelectorAll('button')).forEach((btn, index) => {
      btn.addEventListener(
        'click',
        (event) => {
          if (activeVoicing >= 0) return;
          event.stopImmediatePropagation();
          voicingRow.setIndex(index);
          applyVoicing(index);
        },
        true,
      );
    });

    if (infos.get('drive')) infos.get('drive').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('asym')) infos.get('asym').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('response')) infos.get('response').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('trim')) infos.get('trim').format = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;

    body.appendChild(createSectionTitle('Tube Console'));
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
        onInput: (value) => {
          send(id, value);
          if (!applyingVoicing) {
            activeVoicing = -1;
            voicingRow.setIndex(0);
            paintCustom();
            updateReadout();
          }
        },
      });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    const paintCustom = () => {
      const buttons = voicingRow.el.querySelectorAll('button');
      buttons.forEach((btn) => {
        if (activeVoicing < 0) {
          btn.setAttribute('aria-pressed', 'false');
          btn.style.borderColor = '';
          btn.style.background = '';
          btn.style.color = '';
          btn.style.boxShadow = '';
        }
      });
    };
    addKnob('drive', 'Drive', '#fbbf24');
    addKnob('asym', 'Asym Mix', '#fb923c');
    addKnob('response', 'Response', '#fde68a');
    addKnob('trim', 'Output Trim', '#f2ede2');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateReadout = () => {
      if (activeVoicing >= 0) {
        readoutMain.textContent = `VOICING ${VOICING_LABELS[activeVoicing]} · ${VOICING_NAMES[activeVoicing].toUpperCase()}`;
        readoutTag.textContent = 'ASYMMETRIC TUBE';
      } else {
        readoutMain.textContent = 'CUSTOM VOICING · MANUAL TUBE SHAPE';
        readoutTag.textContent = 'ASYMMETRIC TUBE';
      }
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
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownL = 0.12;
    let shownR = 0.12;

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

    const drawVu = (mx, my, mw, mh, level, label) => {
      const bezel = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
      bezel.addColorStop(0, '#62553c');
      bezel.addColorStop(0.28, '#2b2418');
      bezel.addColorStop(0.62, '#151009');
      bezel.addColorStop(0.85, '#41351f');
      bezel.addColorStop(1, '#0c0905');
      ctx.fillStyle = bezel;
      roundRectPath(mx, my, mw, mh, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251,191,36,0.42)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const fx = mx + 8;
      const fy = my + 8;
      const fw = mw - 16;
      const fh = mh - 16;
      const face = ctx.createRadialGradient(fx + fw * 0.5, fy + fh * 0.3, 4, fx + fw * 0.5, fy + fh * 0.55, fw * 0.74);
      face.addColorStop(0, '#fff7dd');
      face.addColorStop(0.52, '#f5e2b7');
      face.addColorStop(1, '#c9a870');
      ctx.fillStyle = face;
      roundRectPath(fx, fy, fw, fh, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(50,32,12,0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Warm tube lamp glow.
      ctx.save();
      roundRectPath(fx, fy, fw, fh, 8);
      ctx.clip();
      const lamp = ctx.createRadialGradient(fx + fw * 0.5, fy + fh * 0.24, 2, fx + fw * 0.5, fy + fh * 0.28, fw * 0.62);
      lamp.addColorStop(0, 'rgba(255,190,80,0.52)');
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
      const stdAngle = ((angleDeg - 90) * Math.PI) / 180;

      ctx.lineWidth = 1.3;
      ctx.strokeStyle = 'rgba(46,30,12,0.75)';
      ctx.beginPath();
      ctx.arc(cx, cy, R, ((-90 - maxAngle) * Math.PI) / 180, ((-90 + maxAngle) * Math.PI) / 180);
      ctx.stroke();
      const zeroDeg = -maxAngle + (20 / 23) * (maxAngle * 2);
      ctx.strokeStyle = '#c81e1e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, R, ((zeroDeg - 90) * Math.PI) / 180, ((maxAngle - 90) * Math.PI) / 180);
      ctx.stroke();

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
        ctx.strokeStyle = mark >= 0 ? 'rgba(160,20,20,0.9)' : 'rgba(46,30,12,0.72)';
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(aRad) * r0, cy + Math.sin(aRad) * r0);
        ctx.lineTo(cx + Math.cos(aRad) * r1, cy + Math.sin(aRad) * r1);
        ctx.stroke();
        if (major) {
          const lr = R - 17;
          ctx.fillStyle = mark >= 0 ? '#8f1414' : '#3f2c14';
          ctx.fillText(String(mark > 0 ? `+${mark}` : mark), cx + Math.cos(aRad) * lr, cy + Math.sin(aRad) * lr);
        }
      }

      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(46,30,12,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('VU', cx, cy - R * 0.52);
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(label, cx, cy - R * 0.34);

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
      ctx.fillStyle = '#211911';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d6b25e';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
      ctx.fill();

      const hot = db > 0.4;
      ctx.fillStyle = hot ? '#f97316' : 'rgba(120,54,30,0.38)';
      if (hot) {
        ctx.shadowColor = 'rgba(249,115,22,0.9)';
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      ctx.arc(fx + fw - 12, fy + 11, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { level: 0 };
      const level = clamp01(meter.level);
      const drive = clamp01(valueOf('drive', 0.4));
      const targetL = clamp01(level * 0.95 + 0.05 + Math.sin(t * 1.8) * 0.025 + drive * 0.04);
      const targetR = clamp01(level * 0.99 + 0.04 + Math.cos(t * 2.1) * 0.025 + drive * 0.04);
      shownL += (targetL - shownL) * 0.12;
      shownR += (targetR - shownR) * 0.12;

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#211b11');
      bg.addColorStop(0.52, '#0d0b07');
      bg.addColorStop(1, '#19140d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      drawVu(18, 20, 214, 150, shownL, 'L');
      drawVu(248, 20, 214, 150, shownR, 'R');

      // Bottom console label plate.
      const plateY = 180;
      ctx.fillStyle = 'rgba(251,191,36,0.1)';
      roundRectPath(18, plateY, w - 36, 30, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251,191,36,0.36)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde68a';
      const voiceText = activeVoicing >= 0 ? `VOICING ${VOICING_LABELS[activeVoicing]} · ${VOICING_NAMES[activeVoicing].toUpperCase()}` : 'CUSTOM VOICING';
      ctx.fillText(voiceText, 30, plateY + 15.5);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(254,243,199,0.8)';
      ctx.fillText(`ASYMMETRIC TUBE · DRIVE ${Math.round(drive * 100)}%`, w - 30, plateY + 15.5);

      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('VINTAGE CONSOLE VU · WARMTH IV', 20, 7);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(254,243,199,0.8)';
      ctx.fillText(`TRIM ${valueOf('trim', 0) >= 0 ? '+' : ''}${valueOf('trim', 0).toFixed(1)} dB`, w - 20, 7);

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
