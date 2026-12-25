/**
 * PocketProd Air Sheen - local WAM 2.0 dual-band high-frequency exciter.
 * Extracts Mid Air (1.8-6.5 kHz) and High Air (>6.5 kHz) bands, generates
 * 2x oversampled harmonics and adds sheen. Cyan studio GUI with two large
 * Mid Air and High Air presence knobs and Trim. Source for /plugins/air-sheen/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#22d3ee';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.air-sheen',
  name: 'PocketProd Air Sheen',
  vendor: 'PocketProd.',
  description: 'Dual-band high-frequency harmonic exciter with large Mid Air and High Air presence knobs plus Trim.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'exciter', 'air', 'presence', 'high frequency', 'vocal', 'fresh air', 'sheen'],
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
const getAirSheenProcessor = (moduleId) => {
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

  class PocketProdAirSheenProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        midAir: new WamParameterInfo('midAir', { type: 'float', label: 'Mid Air', defaultValue: 0.45, minValue: 0, maxValue: 1, units: '' }),
        highAir: new WamParameterInfo('highAir', { type: 'float', label: 'High Air', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        trim: new WamParameterInfo('trim', { type: 'float', label: 'Trim', defaultValue: 0, minValue: -12, maxValue: 12, units: 'dB' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      const mk = (hz, q) => {
        const g = Math.tan((PI * hz) / sr);
        const k = 1 / q;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        return { a1, a2, a3: g * a2, k };
      };
      const q = 0.7071;
      this._fHpMid = mk(1800, q);
      this._fLpMid = mk(6500, q);
      this._fHpHigh = mk(6500, q);
      this._hpL1 = 0; this._hpL2 = 0; this._lpL1 = 0; this._lpL2 = 0; this._hhL1 = 0; this._hhL2 = 0;
      this._hpR1 = 0; this._hpR2 = 0; this._lpR1 = 0; this._lpR2 = 0; this._hhR1 = 0; this._hhR2 = 0;
      this._prevMidL = 0; this._prevMidR = 0;
      this._prevHighL = 0; this._prevHighR = 0;
      this._meter = { mid: 0, high: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const midAir = clampNum(at('midAir'), 0, 1);
      const highAir = clampNum(at('highAir'), 0, 1);
      const trimDb = clampNum(at('trim'), -12, 12);
      const trimGain = Math.pow(10, trimDb / 20);
      const midDrive = 2 + midAir * 9;
      const highDrive = 2 + highAir * 9;
      const midGain = midAir * 0.58;
      const highGain = highAir * 0.58;
      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const cHp = this._fHpMid, cLp = this._fLpMid, cHh = this._fHpHigh;
      let hpL1 = this._hpL1, hpL2 = this._hpL2, lpL1 = this._lpL1, lpL2 = this._lpL2, hhL1 = this._hhL1, hhL2 = this._hhL2;
      let hpR1 = this._hpR1, hpR2 = this._hpR2, lpR1 = this._lpR1, lpR2 = this._lpR2, hhR1 = this._hhR1, hhR2 = this._hhR2;
      let prevMidL = this._prevMidL, prevMidR = this._prevMidR;
      let prevHighL = this._prevHighL, prevHighR = this._prevHighR;
      let midPeak = 0;
      let highPeak = 0;
      const sh = (x) => Math.tanh(x * 1.05);

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        // Mid band L: highpass 1.8 kHz -> lowpass 6.5 kHz.
        let v3 = dryL - hpL2;
        let v1 = cHp.a1 * hpL1 + cHp.a2 * v3;
        let v2 = hpL2 + cHp.a2 * hpL1 + cHp.a3 * v3;
        hpL1 = 2 * v1 - hpL1; hpL2 = 2 * v2 - hpL2;
        let hpL = dryL - cHp.k * v1 - v2;
        v3 = hpL - lpL2;
        v1 = cLp.a1 * lpL1 + cLp.a2 * v3;
        v2 = lpL2 + cLp.a2 * lpL1 + cLp.a3 * v3;
        lpL1 = 2 * v1 - lpL1; lpL2 = 2 * v2 - lpL2;
        const midL = v2;
        // High band L: highpass 6.5 kHz.
        v3 = dryL - hhL2;
        v1 = cHh.a1 * hhL1 + cHh.a2 * v3;
        v2 = hhL2 + cHh.a2 * hhL1 + cHh.a3 * v3;
        hhL1 = 2 * v1 - hhL1; hhL2 = 2 * v2 - hhL2;
        const highL = dryL - cHh.k * v1 - v2;

        v3 = dryR - hpR2;
        v1 = cHp.a1 * hpR1 + cHp.a2 * v3;
        v2 = hpR2 + cHp.a2 * hpR1 + cHp.a3 * v3;
        hpR1 = 2 * v1 - hpR1; hpR2 = 2 * v2 - hpR2;
        let hpR = dryR - cHp.k * v1 - v2;
        v3 = hpR - lpR2;
        v1 = cLp.a1 * lpR1 + cLp.a2 * v3;
        v2 = lpR2 + cLp.a2 * lpR1 + cLp.a3 * v3;
        lpR1 = 2 * v1 - lpR1; lpR2 = 2 * v2 - lpR2;
        const midR = v2;
        v3 = dryR - hhR2;
        v1 = cHh.a1 * hhR1 + cHh.a2 * v3;
        v2 = hhR2 + cHh.a2 * hhR1 + cHh.a3 * v3;
        hhR1 = 2 * v1 - hhR1; hhR2 = 2 * v2 - hhR2;
        const highR = dryR - cHh.k * v1 - v2;

        midPeak = Math.max(midPeak, Math.abs(midL), Math.abs(midR));
        highPeak = Math.max(highPeak, Math.abs(highL), Math.abs(highR));

        // 2x oversampled harmonic generation for each air band.
        const dMidL = midL * midDrive;
        const dMidR = midR * midDrive;
        const mMidL = sh(0.5 * (prevMidL + dMidL));
        const cMidL = sh(dMidL);
        const mMidR = sh(0.5 * (prevMidR + dMidR));
        const cMidR = sh(dMidR);
        prevMidL = dMidL; prevMidR = dMidR;
        const dHighL = highL * highDrive;
        const dHighR = highR * highDrive;
        const mHighL = sh(0.5 * (prevHighL + dHighL));
        const cHighL = sh(dHighL);
        const mHighR = sh(0.5 * (prevHighR + dHighR));
        const cHighR = sh(dHighR);
        prevHighL = dHighL; prevHighR = dHighR;

        const yL = softLimit((dryL + 0.5 * (mMidL + cMidL) * midGain + 0.5 * (mHighL + cHighL) * highGain) * trimGain);
        const yR = softLimit((dryR + 0.5 * (mMidR + cMidR) * midGain + 0.5 * (mHighR + cHighR) * highGain) * trimGain);
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }

      this._hpL1 = hpL1; this._hpL2 = hpL2; this._lpL1 = lpL1; this._lpL2 = lpL2; this._hhL1 = hhL1; this._hhL2 = hhL2;
      this._hpR1 = hpR1; this._hpR2 = hpR2; this._lpR1 = lpR1; this._lpR2 = lpR2; this._hhR1 = hhR1; this._hhR2 = hhR2;
      this._prevMidL = prevMidL; this._prevMidR = prevMidR; this._prevHighL = prevHighL; this._prevHighR = prevHighR;
      this._meter.mid = this._meter.mid * 0.74 + Math.min(1, midPeak * 2.5) * 0.26;
      this._meter.high = this._meter.high * 0.74 + Math.min(1, highPeak * 3.0) * 0.26;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { mid: this._meter.mid, high: this._meter.high } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdAirSheenProcessor) {
    ModuleScope.PocketProdAirSheenProcessor = PocketProdAirSheenProcessor;
    worklet.registerProcessor(moduleId, PocketProdAirSheenProcessor);
  }
  return PocketProdAirSheenProcessor;
};

class PocketProdAirSheenNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getAirSheenProcessor, moduleId);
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
    this._meterState = { mid: 0, high: 0 };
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

export default class PocketProdAirSheenPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdAirSheenNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdAirSheenNode(this);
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
      console.warn('Air Sheen GUI could not read parameters', err);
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
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    const plate = createFaceplate({
      title: 'Air Sheen',
      subtitle: 'PEARL AIR BAND',
      tagline: 'Pearl-white and ice-blue faceplate with oversized Mid Air and High Air dual-concentric dials.',
      accent: '#0ea5e9',
      variant: 'silver',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Silk Top', values: { midAir: 0.35, highAir: 0.25, trim: 0 } },
        { name: 'Crisp Vocal', values: { midAir: 0.6, highAir: 0.45, trim: -1 } },
        { name: 'Sparkle Master', values: { midAir: 0.5, highAir: 0.7, trim: -2 } },
        { name: 'Dark Dehaze', values: { midAir: 0.65, highAir: 0.15, trim: 0 } },
        { name: 'Air Lift', values: { midAir: 0.8, highAir: 0.85, trim: -3 } },
        { name: 'Vocal Air & Presence', values: { midAir: 0.75, highAir: 0.5, trim: -1.5 } },
        { name: 'Lo-Fi Revival', values: { midAir: 0.55, highAir: 0.6, trim: 0.5 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'radial-gradient(120% 100% at 18% 0%, rgba(255,255,255,0.98), transparent 56%), radial-gradient(100% 90% at 86% 8%, rgba(125,211,252,0.5), transparent 58%), linear-gradient(160deg, #fbffff 0%, #e2f1fb 40%, #c3ddee 76%, #a9c9de 100%)';
    root.style.borderColor = 'rgba(14,116,144,0.24)';
    root.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -2px 4px rgba(23,68,104,0.24), 0 10px 24px rgba(2,18,36,0.28)';
    root.style.setProperty('--wgk-ink', '#0f2f47');
    root.style.setProperty('--wgk-ink-soft', '#315a76');
    root.style.setProperty('--wgk-line', 'rgba(14,116,144,0.24)');
    root.style.setProperty('--wgk-inset', 'rgba(255,255,255,0.42)');
    root.style.setProperty('--wgk-value-bg', 'rgba(8,44,68,0.9)');

    ensureGuiStyles(
      'pp-as-style',
      `.pp-as-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(14,116,144,0.26);background:#0b3350;box-shadow:inset 0 2px 6px rgba(2,20,38,0.45), inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 18px rgba(12,54,86,0.18);}
.pp-as-dials{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;min-width:0;}
.pp-as-dial{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;padding:8px 4px 7px;border-radius:24px;background:radial-gradient(circle at 36% 26%, rgba(255,255,255,0.98), rgba(226,245,255,0.74) 42%, rgba(176,216,241,0.4) 74%, rgba(124,175,210,0.22));border:1px solid rgba(56,148,196,0.3);box-shadow:inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -3px 7px rgba(16,66,102,0.16), 0 8px 18px rgba(20,70,105,0.14);}
.pp-as-dial .pp-wgk-knob{width:100%;}
.pp-as-dial .pp-wgk-knob-stage{box-shadow:0 0 0 3px rgba(255,255,255,0.85), 0 0 0 5px rgba(14,116,144,0.3), 0 0 0 8px rgba(255,255,255,0.55), 0 0 0 9px rgba(14,116,144,0.16), 0 10px 18px rgba(14,70,105,0.3);}
.pp-as-dial .pp-wgk-knob-label{font-size:9.5px;letter-spacing:0.12em;color:#124461;margin-top:5px;}
.pp-as-dialcap{font-size:7px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#3d6a86;text-align:center;white-space:nowrap;}
.pp-as-trim{display:flex;flex-direction:column;align-items:center;gap:3px;width:100%;max-width:150px;margin:0 auto;padding:8px 10px;border-radius:16px;background:linear-gradient(180deg, rgba(255,255,255,0.75), rgba(186,220,242,0.36));border:1px solid rgba(56,148,196,0.26);box-shadow:inset 0 1px 0 rgba(255,255,255,0.95), 0 5px 12px rgba(20,70,105,0.12);}
.pp-as-trim .pp-wgk-knob-label{color:#124461;}
.pp-as-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(14,116,144,0.24);background:rgba(255,255,255,0.46);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#1b5677;letter-spacing:0.04em;}`,
    );

    const strip = document.createElement('div');
    strip.className = 'pp-as-strip';
    strip.textContent = 'PEARL AIR BAND · MID 1–8 kHz · HIGH 8 kHz+';
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 118;
    canvas.className = 'pp-as-canvas';
    canvas.setAttribute('aria-label', 'Air Sheen airy ice-blue shimmer visualizer');
    body.appendChild(canvas);

    if (infos.get('midAir')) infos.get('midAir').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('highAir')) infos.get('highAir').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('trim')) infos.get('trim').format = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;

    const dials = document.createElement('div');
    dials.className = 'pp-as-dials';
    const rows = new Map();
    const controls = [];
    const makeDial = (id, label, capText, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const wrap = document.createElement('div');
      wrap.className = 'pp-as-dial';
      const knob = createKnob(node, info, initial(id), {
        accent,
        size: 108,
        cap: 'aluminum',
        label,
        pointerColor: '#0f2f47',
      });
      rows.set(id, knob);
      controls.push({ id, knob });
      const cap = document.createElement('span');
      cap.className = 'pp-as-dialcap';
      cap.textContent = capText;
      wrap.append(knob.el, cap);
      dials.appendChild(wrap);
    };
    makeDial('midAir', 'Mid Air', 'Silk Body · 1–8 kHz', '#0284c7');
    makeDial('highAir', 'High Air', 'Sparkle · 8 kHz+', '#0ea5e9');
    body.appendChild(dials);

    const trimPanel = createPanel('pp-as-trim');
    const trimInfo = infos.get('trim');
    if (trimInfo) {
      const trimKnob = createKnob(node, trimInfo, initial('trim'), {
        accent: '#0284c7',
        size: 64,
        cap: 'aluminum',
        label: 'Output Trim',
        pointerColor: '#0f2f47',
      });
      rows.set('trim', trimKnob);
      controls.push({ id: 'trim', knob: trimKnob });
      trimPanel.appendChild(trimKnob.el);
    }
    body.appendChild(trimPanel);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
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
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownMid = 0.2;
    let shownHigh = 0.15;

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { mid: 0, high: 0 };
      const midAir = clamp01(valueOf('midAir', 0.45));
      const highAir = clamp01(valueOf('highAir', 0.35));
      const rawMid = Math.max(clamp01(meter.mid), 0.1 + midAir * 0.25 + Math.sin(t * 1.3) * 0.04);
      const rawHigh = Math.max(clamp01(meter.high), 0.08 + highAir * 0.25 + Math.cos(t * 1.9) * 0.04);
      shownMid += (rawMid - shownMid) * 0.14;
      shownHigh += (rawHigh - shownHigh) * 0.14;

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0c3554');
      bg.addColorStop(0.5, '#0a2b45');
      bg.addColorStop(1, '#0f4467');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft pearlescent air wash.
      const wash = ctx.createRadialGradient(w * 0.5, h * 0.45, 8, w * 0.5, h * 0.45, w * 0.55);
      wash.addColorStop(0, `rgba(186,230,253,${0.13 + midAir * 0.14})`);
      wash.addColorStop(0.55, `rgba(125,211,252,${0.04 + highAir * 0.1})`);
      wash.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      // Airy silk bands for Mid Air.
      for (let layer = 0; layer < 4; layer++) {
        const y0 = h * (0.35 + layer * 0.14);
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const u = i / 100;
          const x = u * w;
          const env = Math.sin(u * Math.PI) ** 1.4;
          const y = y0 + Math.sin(u * (4 + layer * 1.1) * Math.PI + t * (0.8 + layer * 0.2)) * (4 + midAir * 12) * env + Math.sin(u * 17 * Math.PI - t * 1.4) * highAir * 4 * env;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer % 2 === 0 ? `rgba(224,244,255,${0.18 + shownMid * 0.42})` : `rgba(125,211,252,${0.16 + shownMid * 0.34})`;
        ctx.lineWidth = layer === 0 ? 2.2 : 1.2;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // High Air sparkle particles.
      const sparks = Math.round(8 + highAir * 42);
      for (let i = 0; i < sparks; i++) {
        const u = ((i * 0.6180339 + t * (0.03 + highAir * 0.06)) % 1 + 1) % 1;
        const sx = u * w;
        const sy = h * (0.16 + ((i * 37) % 68) / 100) + Math.sin(t * 2.4 + i * 1.7) * (2 + highAir * 5);
        const alpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 2.2 + i));
        ctx.fillStyle = i % 3 === 0 ? `rgba(254,240,180,${alpha})` : `rgba(224,246,255,${alpha})`;
        if (i % 5 === 0) {
          ctx.save();
          ctx.shadowColor = 'rgba(186,230,253,0.9)';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8 + highAir * 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillRect(sx, sy, 1.6, 1.6);
        }
      }

      // Thin ice-blue level filaments.
      const barY = h - 20;
      const drawFilament = (x, width, value, color) => {
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(x, barY, width, 4);
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = color;
        ctx.fillRect(x, barY, width * clamp01(value), 4);
        ctx.restore();
      };
      drawFilament(20, w * 0.34, shownMid, '#7dd3fc');
      drawFilament(w * 0.5, w * 0.34, shownHigh, '#e0f2fe');

      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(`MID AIR ${Math.round(midAir * 100)}%`, 20, 9);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(`HIGH AIR ${Math.round(highAir * 100)}%`, w - 20, 9);
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(224,242,254,0.68)';
      ctx.fillText('AIRY SHEEN', 20, h - 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(186,230,253,0.76)';
      ctx.fillText(`TRIM ${valueOf('trim', 0) >= 0 ? '+' : ''}${valueOf('trim', 0).toFixed(1)} dB`, w - 20, h - 6);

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
