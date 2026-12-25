/**
 * PocketProd FET-76 Limiter - local WAM 2.0 ultra-fast FET compressor.
 * Input, Output, Attack (20-800 us), Release (50-1100 ms), ratio buttons
 * 4:1 / 8:1 / 12:1 / 20:1 / ALL and an analog needle GR meter.
 * Source for /plugins/fet-76/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createKnob, createGrid, createButtonRow, createLedMeter, createSectionTitle, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#38bdf8';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.fet-76',
  name: 'PocketProd FET-76 Limiter',
  vendor: 'PocketProd.',
  description: 'Ultra-fast FET compressor with Input, Output, 20-800 us Attack, 50-1100 ms Release, 4:1 to 20:1 plus ALL ratio buttons and needle GR meter.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'compressor', 'fet', 'limiter', '1176', 'dynamics', 'attack', 'release'],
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
const getFet76Processor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const dbToAmp = (db) => Math.pow(10, db / 20);

  class PocketProdFet76Processor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        input: new WamParameterInfo('input', { type: 'float', label: 'Input', defaultValue: 12, minValue: -12, maxValue: 30, units: 'dB' }),
        output: new WamParameterInfo('output', { type: 'float', label: 'Output', defaultValue: 0, minValue: -24, maxValue: 12, units: 'dB' }),
        attack: new WamParameterInfo('attack', { type: 'float', label: 'Attack', defaultValue: 200, minValue: 20, maxValue: 800, units: 'µs' }),
        release: new WamParameterInfo('release', { type: 'float', label: 'Release', defaultValue: 300, minValue: 50, maxValue: 1100, units: 'ms' }),
        ratio: new WamParameterInfo('ratio', { type: 'choice', label: 'Ratio', defaultValue: 0, minValue: 0, maxValue: 4, choices: ['4:1', '8:1', '12:1', '20:1', 'ALL'] }),
      };
    }

    _initialize() {
      super._initialize();
      this._env = 0;
      this._meterGr = 0;
      this._meterLevel = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const inputDb = clampNum(at('input'), -12, 30);
      const outputDb = clampNum(at('output'), -24, 12);
      const ratioIdx = Math.max(0, Math.min(4, Math.round(at('ratio'))));
      const ratio = [4, 8, 12, 20, 28][ratioIdx];
      const all = ratioIdx === 4;
      const attSec = clampNum(at('attack'), 20, 800) * 1e-6 * (all ? 0.55 : 1);
      const relSec = clampNum(at('release'), 50, 1100) * 1e-3 * (all ? 1.35 : 1);
      const pre = dbToAmp(inputDb);
      const post = dbToAmp(outputDb);
      const thresholdDb = all ? -24 : -20;
      const sr = worklet.sampleRate || 48000;
      const attC = Math.exp(-1 / (Math.max(0.000005, attSec) * sr));
      const relC = Math.exp(-1 / (Math.max(0.01, relSec) * sr));
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let env = this._env;
      let maxGr = 0;
      let maxLevel = 0;

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const l = Number.isFinite(rawL) ? rawL : 0;
        const r = Number.isFinite(rawR) ? rawR : 0;
        const d = Math.max(Math.abs(l), Math.abs(r)) * pre;
        env = d > env ? d + (env - d) * attC : d + (env - d) * relC;
        const envDb = 20 * Math.log10(env + 1e-9);
        const over = envDb - thresholdDb;
        const gr = over > 0 ? over * (1 - 1 / ratio) : 0;
        if (gr > maxGr) maxGr = gr;
        const g = dbToAmp(-gr) * pre * post;
        let yl = l * g;
        let yr = r * g;
        if (yl > 1.4) yl = 1.4 + Math.tanh(yl - 1.4) * 0.1;
        else if (yl < -1.4) yl = -1.4 - Math.tanh(-yl - 1.4) * 0.1;
        if (yr > 1.4) yr = 1.4 + Math.tanh(yr - 1.4) * 0.1;
        else if (yr < -1.4) yr = -1.4 - Math.tanh(-yr - 1.4) * 0.1;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        const lv = Math.max(Math.abs(yl), Math.abs(yr));
        if (lv > maxLevel) maxLevel = lv;
      }

      this._env = env;
      this._meterGr = this._meterGr * 0.72 + maxGr * 0.28;
      this._meterLevel = this._meterLevel * 0.7 + Math.min(1, maxLevel) * 0.3;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { gr: this._meterGr, level: this._meterLevel } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdFet76Processor) {
    ModuleScope.PocketProdFet76Processor = PocketProdFet76Processor;
    worklet.registerProcessor(moduleId, PocketProdFet76Processor);
  }
  return PocketProdFet76Processor;
};

class PocketProdFet76Node extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getFet76Processor, moduleId);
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
    this._meterState = { gr: 0, level: 0 };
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

export default class PocketProdFet76Plugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdFet76Node.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdFet76Node(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    const RATIO_LABELS = ['4:1', '8:1', '12:1', '20:1', 'ALL'];
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('FET-76 GUI could not read parameters', err);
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

    ensureGuiStyles('pp-fet-gui-css', `
      .pp-fet-readout { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:2px 8px; min-width:0; padding:6px 9px; border-radius:8px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, rgba(16,19,23,0.95), rgba(4,6,8,0.98)); box-shadow:inset 0 2px 6px rgba(0,0,0,0.65); font-family:"JetBrains Mono",ui-monospace,monospace; }
      .pp-fet-readout-main { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:8.5px; font-weight:700; color:#dbeafe; letter-spacing:0.02em; }
      .pp-fet-readout-right { flex:none; white-space:nowrap; font-size:8.5px; font-weight:700; color:#38bdf8; }
      .pp-fet-meter-card { display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:7px; min-width:0; padding:7px; border-radius:12px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, #1b1e23, #08090b 62%, #101216); box-shadow:inset 0 1px 0 rgba(255,255,255,0.09), inset 0 -2px 6px rgba(0,0,0,0.65), 0 5px 12px rgba(0,0,0,0.4); }
      .pp-fet-meter-bezel { min-width:0; padding:2px; border-radius:8px; background:linear-gradient(180deg, #34363b, #090a0c); box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 5px rgba(0,0,0,0.55); }
      .pp-fet-meter-canvas { display:block; width:100%; height:auto; border-radius:6px; border:1px solid rgba(0,0,0,0.85); }
      .pp-fet-leds { display:flex; align-items:stretch; gap:5px; }
      .pp-fet-ratio-head { display:flex; align-items:baseline; justify-content:space-between; gap:8px; min-width:0; font-size:8px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:var(--wgk-ink-soft); }
      .pp-fet-ratio-head span:last-child { flex:none; color:#7dd3fc; letter-spacing:0.08em; }
      .pp-fet-ratio-bank { padding:6px; border-radius:10px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, #1a1d22, #0b0c0f); box-shadow:inset 0 2px 5px rgba(0,0,0,0.55); }
      @media (max-width: 330px) { .pp-fet-meter-card { grid-template-columns:minmax(0,1fr) auto auto; gap:4px; padding:5px; } }
    `);

    const face = createFaceplate({
      title: 'FET-76 Limiter',
      subtitle: 'FET COMPRESSOR',
      tagline: 'Black anodized studio limiter with classic ratio push-buttons, needle VU meter and segmented LED meters.',
      variant: 'black',
      accent: ACCENT,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Smooth Lead Vocal', values: { input: 10, output: -1, attack: 220, release: 320, ratio: 0 } },
        { name: 'Aggressive Rap Smash', values: { input: 26, output: -6, attack: 20, release: 80, ratio: 3 } },
        { name: 'All-Buttons Room Crush', values: { input: 24, output: -6, attack: 40, release: 100, ratio: 4 } },
        { name: '808 Glue', values: { input: 8, output: 0, attack: 300, release: 400, ratio: 0 } },
        { name: 'Drum Smash', values: { input: 22, output: -4, attack: 20, release: 80, ratio: 4 } },
        { name: 'Bass Control', values: { input: 12, output: -1, attack: 400, release: 350, ratio: 0 } },
        { name: 'Peak Limit', values: { input: 28, output: -7, attack: 20, release: 50, ratio: 3 } },
        { name: 'Vocal Level', values: { input: 14, output: -2, attack: 120, release: 250, ratio: 1 } },
      ],
    });
    const root = face.root;
    root.style.minWidth = '0';

    const readout = document.createElement('div');
    readout.className = 'pp-fet-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-fet-readout-main';
    const readoutRight = document.createElement('span');
    readoutRight.className = 'pp-fet-readout-right';
    readout.append(readoutMain, readoutRight);
    face.body.appendChild(readout);

    const meterCard = document.createElement('div');
    meterCard.className = 'pp-fet-meter-card';
    const bezel = document.createElement('div');
    bezel.className = 'pp-fet-meter-bezel';
    const canvas = document.createElement('canvas');
    canvas.width = 1040;
    canvas.height = 328;
    canvas.className = 'pp-fet-meter-canvas';
    canvas.setAttribute('aria-label', 'FET-76 analog needle VU meter');
    bezel.appendChild(canvas);
    const ledWrap = document.createElement('div');
    ledWrap.className = 'pp-fet-leds';
    const grMeter = createLedMeter({ segments: 14, orientation: 'vertical', width: 14, accent: '#38bdf8', warn: '#fbbf24', hot: '#fb7185', label: 'GR' });
    const outMeter = createLedMeter({ segments: 14, orientation: 'vertical', width: 14, accent: '#4ade80', warn: '#fde047', hot: '#fb7185', label: 'OUT' });
    ledWrap.append(grMeter.el, outMeter.el);
    meterCard.append(bezel, ledWrap);
    face.body.appendChild(meterCard);

    let curRatio = Math.max(0, Math.min(4, Math.round(initial('ratio'))));
    const ratioBank = document.createElement('div');
    ratioBank.className = 'pp-fet-ratio-bank';
    const ratioHead = document.createElement('div');
    ratioHead.className = 'pp-fet-ratio-head';
    const ratioHeadLeft = document.createElement('span');
    ratioHeadLeft.textContent = 'RATIO · PUSH BUTTONS';
    const ratioHeadRight = document.createElement('span');
    ratioHeadRight.textContent = 'ALL = 28:1';
    ratioHead.append(ratioHeadLeft, ratioHeadRight);
    const ratioButtons = createButtonRow(RATIO_LABELS, curRatio, {
      variant: 'push',
      accent: ACCENT,
      ariaLabel: 'Compression ratio',
      node,
      paramId: 'ratio',
      defaultIndex: 0,
      onChange: (index) => {
        curRatio = index;
        send('ratio', index);
        updateReadout();
      },
    });
    ratioBank.append(ratioHead, ratioButtons.el);
    face.body.appendChild(ratioBank);

    face.body.appendChild(createSectionTitle('FET Amplifier'));
    const grid = createGrid(2, { narrowCols: 1, gap: '10px 8px' });
    const controls = new Map();
    const rows = new Map();
    const addKnob = (id, options) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { size: 82, cap: 'black', ...options });
      controls.set(id, knob);
      rows.set(id, knob);
      grid.appendChild(knob.el);
    };
    addKnob('input', { accent: '#38bdf8', format: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB` });
    addKnob('output', { accent: '#7dd3fc', format: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB` });
    addKnob('attack', { accent: '#fbbf24', format: (v) => `${v < 100 ? v.toFixed(1) : Math.round(v)} µs` });
    addKnob('release', { accent: '#fb923c', format: (v) => `${Math.round(v)} ms` });
    face.body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    let shownGr = 0;
    const updateReadout = () => {
      const input = valueOf('input', 12);
      const attack = valueOf('attack', 200);
      readoutMain.textContent = `INPUT ${input >= 0 ? '+' : ''}${input.toFixed(1)} dB · ATTACK ${Math.round(attack)} µs`;
      readoutMain.title = `Input ${input.toFixed(1)} dB, Attack ${Math.round(attack)} microseconds`;
      readoutRight.textContent = `RATIO ${RATIO_LABELS[curRatio]} · GR -${Math.min(20, shownGr).toFixed(1)} dB`;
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
      if (data.id === 'ratio') {
        curRatio = Math.max(0, Math.min(4, Math.round(value)));
        ratioButtons.setIndex(curRatio);
        updateReadout();
        return;
      }
      const control = controls.get(data.id);
      if (control) control.setFromCode(value);
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { gr: 0, level: 0 };
      const gr = Math.max(0, Math.min(24, Number.isFinite(meter.gr) ? meter.gr : 0));
      const level = Math.max(0, Math.min(1, Number.isFinite(meter.level) ? meter.level : 0));
      shownGr += (gr - shownGr) * 0.18;
      readoutRight.textContent = `RATIO ${RATIO_LABELS[curRatio]} · GR -${Math.min(20, shownGr).toFixed(1)} dB`;
      grMeter.set(shownGr / 20, 0);
      outMeter.set(level, 0);

      if (ctx) {
        const VU_W = 520;
        const VU_H = 164;
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.clearRect(0, 0, VU_W, VU_H);
        // Warm ivory VU face.
        let grad = ctx.createRadialGradient(260, 162, 12, 260, 88, 310);
        grad.addColorStop(0, '#fff8e6');
        grad.addColorStop(0.56, '#f0e2bf');
        grad.addColorStop(0.86, '#c9af7a');
        grad.addColorStop(1, '#8f7546');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VU_W, VU_H);

        // Soft vignette and shadow from the bezel.
        grad = ctx.createLinearGradient(0, 0, 0, VU_H);
        grad.addColorStop(0, 'rgba(50,32,8,0.38)');
        grad.addColorStop(0.18, 'rgba(50,32,8,0)');
        grad.addColorStop(0.82, 'rgba(50,32,8,0)');
        grad.addColorStop(1, 'rgba(42,26,5,0.42)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VU_W, VU_H);

        const pivotX = VU_W / 2;
        const pivotY = VU_H - 4;
        const radius = 117;
        const startDeg = -52;
        const endDeg = 52;
        const toRad = (deg) => ((deg - 90) * Math.PI) / 180;
        const tickPoint = (norm, r) => {
          const deg = startDeg + norm * (endDeg - startDeg);
          const rad = toRad(deg);
          return [pivotX + Math.cos(rad) * r, pivotY + Math.sin(rad) * r];
        };

        // Scale arc.
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, radius, toRad(startDeg), toRad(endDeg));
        ctx.strokeStyle = '#3b2b17';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // Red zone above 14 dB GR.
        const redNorm = 14 / 20;
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, radius, toRad(startDeg + redNorm * (endDeg - startDeg)), toRad(endDeg));
        ctx.strokeStyle = '#b2331b';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Ticks and numbers.
        const labels = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
        const majorSet = new Set(labels.map((v) => Math.round((v / 20) * 1000)));
        for (let i = 0; i <= 40; i++) {
          const n = i / 40;
          const major = majorSet.has(Math.round(n * 1000));
          const [x0, y0] = tickPoint(n, radius);
          const [x1, y1] = tickPoint(n, radius - (major ? 11 : 5));
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.strokeStyle = n >= redNorm ? '#8e2714' : '#3b2b17';
          ctx.lineWidth = major ? 1.7 : 1;
          ctx.stroke();
        }
        ctx.fillStyle = '#33230f';
        ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const v of labels) {
          const n = v / 20;
          const [lx, ly] = tickPoint(n, radius - 22);
          ctx.fillStyle = n >= redNorm ? '#7d2110' : '#33230f';
          ctx.fillText(String(v), lx, ly);
        }
        ctx.fillStyle = 'rgba(52,35,13,0.86)';
        ctx.font = '700 8px "Space Grotesk", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAIN REDUCTION · dB', pivotX, 15);
        ctx.fillStyle = 'rgba(52,35,13,0.58)';
        ctx.font = '700 7px "Space Grotesk", system-ui, sans-serif';
        ctx.fillText('FET-76 · CLASSIC LIMITER', pivotX, 29);

        // Peak LED.
        const ledX = 490;
        const ledY = 17;
        ctx.beginPath();
        ctx.arc(ledX, ledY, 4.5, 0, Math.PI * 2);
        if (shownGr > 15 || level > 0.9) {
          ctx.save();
          ctx.shadowColor = '#ff4b1f';
          ctx.shadowBlur = 10;
          ctx.fillStyle = '#ff3b1f';
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = '#7a2a15';
          ctx.fill();
        }
        ctx.strokeStyle = '#3b2b17';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(52,35,13,0.7)';
        ctx.font = '700 6.5px "Space Grotesk", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('PEAK', ledX - 8, ledY + 0.5);

        // Needle mapped 0..20 dB left to right.
        const norm = Math.min(1, shownGr / 20);
        const deg = startDeg + norm * (endDeg - startDeg);
        const rad = toRad(deg);
        const sinR = Math.sin(rad);
        const cosR = Math.cos(rad);
        const tipLen = radius - 4;
        const tailLen = 22;
        const tipX = pivotX + sinR * tipLen;
        const tipY = pivotY - cosR * tipLen;
        const tailX = pivotX - sinR * tailLen;
        const tailY = pivotY + cosR * tailLen;
        ctx.save();
        ctx.strokeStyle = 'rgba(60,38,10,0.28)';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX + 2, tailY + 2);
        ctx.lineTo(tipX + 2, tipY + 2);
        ctx.stroke();
        ctx.restore();
        const needleGrad = ctx.createLinearGradient(tailX, tailY, tipX, tipY);
        needleGrad.addColorStop(0, '#3a2a18');
        needleGrad.addColorStop(0.55, '#1c1208');
        needleGrad.addColorStop(1, '#7d1d10');
        ctx.strokeStyle = needleGrad;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Pivot cap.
        const capR = 11;
        const cap = ctx.createRadialGradient(pivotX - 3, pivotY - 5, 1, pivotX, pivotY, capR);
        cap.addColorStop(0, '#8b7c63');
        cap.addColorStop(0.55, '#3e3426');
        cap.addColorStop(1, '#141009');
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, capR, 0, Math.PI * 2);
        ctx.fillStyle = cap;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.65)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#d6ccb8';
        ctx.fill();

        // Glass reflection.
        const glass = ctx.createLinearGradient(0, 0, VU_W * 0.62, VU_H);
        glass.addColorStop(0, 'rgba(255,255,255,0.34)');
        glass.addColorStop(0.26, 'rgba(255,255,255,0.06)');
        glass.addColorStop(0.48, 'rgba(255,255,255,0)');
        ctx.fillStyle = glass;
        ctx.fillRect(0, 0, VU_W, VU_H);

        // Tiny live value at the bottom edge.
        ctx.fillStyle = 'rgba(52,35,13,0.82)';
        ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`-${Math.min(20, shownGr).toFixed(1)} dB GR`, 14, VU_H - 10);
        ctx.textAlign = 'right';
        ctx.fillText(`RATIO ${RATIO_LABELS[curRatio]}`, VU_W - 14, VU_H - 10);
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
