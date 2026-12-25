/**
 * PocketProd ResoTame - local WAM 2.0 dynamic resonance suppressor.
 * Multi-band STFT/FFT resonance detector focused on 2-10 kHz harsh whistling
 * peaks, with Depth, Sharpness, Selectivity and a live suppression curve.
 * Source for /plugins/resotame/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createKnob, createGrid, createSectionTitle, createLedMeter, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#a78bfa';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.resotame',
  name: 'PocketProd ResoTame',
  vendor: 'PocketProd.',
  description: 'Multi-band FFT dynamic resonance suppressor that attenuates harsh 2-10 kHz peaks with Depth, Sharpness, Selectivity and a live suppression curve graph.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'resonance', 'suppressor', 'soothe', 'dynamic eq', 'fft', 'harsh', 'de-ess'],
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
const getResotameProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const TWO_PI = Math.PI * 2;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const FFT_SIZE = 1024;
  const HOP = 256;
  const HALF = FFT_SIZE / 2;

  const fft = (re, im, inverse) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        const tr = re[i]; re[i] = re[j]; re[j] = tr;
        const ti = im[i]; im[i] = im[j]; im[j] = ti;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (inverse ? TWO_PI : -TWO_PI) / len;
      const wr = Math.cos(ang);
      const wi = Math.sin(ang);
      const half = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1;
        let ci = 0;
        for (let j = 0; j < half; j++) {
          const a = i + j;
          const b = a + half;
          const ur = re[a], ui = im[a];
          const vr = re[b] * cr - im[b] * ci;
          const vi = re[b] * ci + im[b] * cr;
          re[a] = ur + vr; im[a] = ui + vi;
          re[b] = ur - vr; im[b] = ui - vi;
          const ncr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr;
          cr = ncr;
        }
      }
    }
    if (inverse) {
      for (let i = 0; i < n; i++) {
        re[i] /= n;
        im[i] /= n;
      }
    }
  };

  class PocketProdResotameProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        depth: new WamParameterInfo('depth', { type: 'float', label: 'Depth', defaultValue: 0.65, minValue: 0, maxValue: 1, units: '' }),
        sharpness: new WamParameterInfo('sharpness', { type: 'float', label: 'Sharpness', defaultValue: 0.55, minValue: 0, maxValue: 1, units: '' }),
        selectivity: new WamParameterInfo('selectivity', { type: 'float', label: 'Selectivity', defaultValue: 0.5, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._window = new Float32Array(FFT_SIZE);
      for (let i = 0; i < FFT_SIZE; i++) this._window[i] = 0.5 - 0.5 * Math.cos((TWO_PI * i) / FFT_SIZE);
      this._inRingL = new Float32Array(FFT_SIZE);
      this._inRingR = new Float32Array(FFT_SIZE);
      this._outRingL = new Float32Array(FFT_SIZE);
      this._outRingR = new Float32Array(FFT_SIZE);
      this._inW = 0;
      this._outR = 0;
      this._hopPhase = 0;
      this._reL = new Float32Array(FFT_SIZE);
      this._imL = new Float32Array(FFT_SIZE);
      this._reR = new Float32Array(FFT_SIZE);
      this._imR = new Float32Array(FFT_SIZE);
      this._mag = new Float32Array(HALF + 1);
      this._rawGain = new Float32Array(HALF + 1);
      this._smoothGain = new Float32Array(HALF + 1);
      this._gainState = new Float32Array(HALF + 1);
      this._gainState.fill(1);
      this._curve = new Float32Array(32);
      this._k0 = Math.max(2, Math.min(HALF - 2, Math.round((2000 * FFT_SIZE) / sr)));
      this._k1 = Math.max(this._k0 + 2, Math.min(HALF - 1, Math.round((10000 * FFT_SIZE) / sr)));
      this._frames = 0;
      this._blocks = 0;
    }

    _processFrame(depth, sharpness, selectivity) {
      const N = FFT_SIZE;
      const inW = this._inW;
      const outR = this._outR;
      const win = this._window;
      const inL = this._inRingL, inR = this._inRingR;
      const reL = this._reL, imL = this._imL, reR = this._reR, imR = this._imR;
      for (let i = 0; i < N; i++) {
        const idx = (inW + i) % N;
        const w = win[i];
        reL[i] = inL[idx] * w; imL[i] = 0;
        reR[i] = inR[idx] * w; imR[i] = 0;
      }
      fft(reL, imL, false);
      fft(reR, imR, false);
      const mag = this._mag;
      for (let k = 0; k <= HALF; k++) {
        const l2 = reL[k] * reL[k] + imL[k] * imL[k];
        const r2 = reR[k] * reR[k] + imR[k] * imR[k];
        mag[k] = Math.sqrt((l2 + r2) * 0.5);
      }
      const k0 = this._k0;
      const k1 = this._k1;
      const raw = this._rawGain;
      raw.fill(1);
      const depthDb = depth * 18;
      const thr = 1.35 + (1 - selectivity) * 0.9;
      const wd = 6;
      for (let k = k0; k <= k1; k++) {
        let sum = 0;
        let cnt = 0;
        const lo = Math.max(k0, k - wd);
        const hi = Math.min(k1, k + wd);
        for (let j = lo; j <= hi; j++) {
          if (Math.abs(j - k) > 1) {
            sum += mag[j];
            cnt++;
          }
        }
        const base = sum / Math.max(1, cnt);
        const ratio = mag[k] / (base + 1e-7);
        if (ratio > thr) {
          const strength = Math.min(1, ((ratio - thr) / thr) * 1.8);
          const attDb = depthDb * strength;
          raw[k] = Math.pow(10, -attDb / 20);
        }
      }
      // Frequency smoothing: Selectivity narrows the suppression around each peak.
      const sm = this._smoothGain;
      sm.fill(1);
      const rad = Math.round(1 + (1 - selectivity) * 5);
      for (let k = k0; k <= k1; k++) {
        let sum = 0;
        let wt = 0;
        const lo = Math.max(k0, k - rad);
        const hi = Math.min(k1, k + rad);
        for (let j = lo; j <= hi; j++) {
          const w = 1 - Math.abs(j - k) / (rad + 1);
          sum += raw[j] * w;
          wt += w;
        }
        sm[k] = sum / wt;
      }
      // Temporal smoothing: Sharpness sets how fast the suppressor reacts.
      const attC = 0.25 + sharpness * 0.65;
      const relC = 0.05 + sharpness * 0.25;
      const gs = this._gainState;
      let maxAtt = 0;
      for (let k = 0; k <= HALF; k++) {
        const target = k >= k0 && k <= k1 ? sm[k] : 1;
        const cur = gs[k];
        const next = cur + (target - cur) * (target < cur ? attC : relC);
        gs[k] = next;
        if (next < 0.999) {
          const att = -20 * Math.log10(Math.max(1e-4, next));
          if (att > maxAtt) maxAtt = att;
        }
      }
      // Apply symmetric gain to both channels.
      for (let k = 0; k <= HALF; k++) {
        const g = gs[k];
        reL[k] *= g; imL[k] *= g;
        reR[k] *= g; imR[k] *= g;
        if (k > 0 && k < HALF) {
          const rk = N - k;
          reL[rk] *= g; imL[rk] *= g;
          reR[rk] *= g; imR[rk] *= g;
        }
      }
      fft(reL, imL, true);
      fft(reR, imR, true);
      const outL = this._outRingL, outRr = this._outRingR;
      const norm = 2 / 3;
      for (let i = 0; i < N; i++) {
        const idx = (outR + i) % N;
        const w = win[i] * norm;
        outL[idx] += reL[i] * w;
        outRr[idx] += reR[i] * w;
      }
      // Build live suppression curve (32 bands across 2-10 kHz, positive dB).
      const curve = this._curve;
      for (let b = 0; b < 32; b++) {
        const k = Math.round(k0 + (b / 31) * (k1 - k0));
        curve[b] = -20 * Math.log10(Math.max(1e-4, gs[k]));
      }
      this._frames++;
      if (this._frames >= 3) {
        this._frames = 0;
        try {
          this.port.postMessage({ __ppMeter: { curve: Array.from(curve), reduction: maxAtt } });
        } catch {
          // Port is closed.
        }
      }
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const depth = clampNum(at('depth'), 0, 1);
      const sharpness = clampNum(at('sharpness'), 0, 1);
      const selectivity = clampNum(at('selectivity'), 0, 1);
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const N = FFT_SIZE;
      const inRingL = this._inRingL, inRingR = this._inRingR;
      const outRingL = this._outRingL, outRingR = this._outRingR;
      let inW = this._inW;
      let outRIdx = this._outR;
      let hop = this._hopPhase;

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        inRingL[inW] = Number.isFinite(rawL) ? rawL : 0;
        inRingR[inW] = Number.isFinite(rawR) ? rawR : 0;
        inW = (inW + 1) % N;
        let yl = outRingL[outRIdx];
        let yr = outRingR[outRIdx];
        outRingL[outRIdx] = 0;
        outRingR[outRIdx] = 0;
        outRIdx = (outRIdx + 1) % N;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        hop++;
        if (hop >= HOP) {
          hop = 0;
          this._inW = inW;
          this._outR = outRIdx;
          this._processFrame(depth, sharpness, selectivity);
        }
      }
      this._inW = inW;
      this._outR = outRIdx;
      this._hopPhase = hop;
    }
  }

  if (!ModuleScope.PocketProdResotameProcessor) {
    ModuleScope.PocketProdResotameProcessor = PocketProdResotameProcessor;
    worklet.registerProcessor(moduleId, PocketProdResotameProcessor);
  }
  return PocketProdResotameProcessor;
};

class PocketProdResotameNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getResotameProcessor, moduleId);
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
    this._meterState = { curve: [], reduction: 0 };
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

export default class PocketProdResotamePlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdResotameNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdResotameNode(this);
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
      console.warn('ResoTame GUI could not read parameters', err);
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

    ensureGuiStyles('pp-reso-gui-css', `
      .pp-reso-panel { position:relative; overflow:hidden; min-width:0; padding:9px; border-radius:14px; border:1px solid rgba(196,181,253,0.24); background:radial-gradient(120% 100% at 50% 0%, rgba(76,29,149,0.36), rgba(5,4,12,0.97) 72%); box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 8px rgba(0,0,0,0.6), 0 8px 18px rgba(0,0,0,0.35); }
      .pp-reso-head { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:2px 8px; margin-bottom:6px; min-width:0; font-family:"JetBrains Mono",ui-monospace,monospace; font-size:8px; font-weight:700; letter-spacing:0.08em; }
      .pp-reso-head-title { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:#c4b5fd; }
      .pp-reso-head-max { flex:none; white-space:nowrap; color:#67e8f9; }
      .pp-reso-canvas { display:block; width:100%; height:auto; border-radius:9px; border:1px solid rgba(34,211,238,0.19); background:#080617; box-shadow:inset 0 2px 8px rgba(0,0,0,0.72); }
      .pp-reso-meter-row { display:flex; align-items:center; gap:8px; min-width:0; padding:6px 3px 0; }
      .pp-reso-meter-row .pp-wgk-ledmeter { flex:1 1 auto; align-items:stretch; min-width:0; }
      .pp-reso-meter-row .pp-wgk-ledmeter-track { width:100%; }
      .pp-reso-root .pp-wgk-knob-label { color:#b9b0d6; }
      .pp-reso-root .pp-wgk-section { color:#b9b0d6; }
    `);

    const face = createFaceplate({
      title: 'ResoTame',
      subtitle: 'RESONANCE SUPPRESSOR',
      tagline: 'Live purple/cyan waterfall and suppression curve for harsh 2–10 kHz resonance peaks.',
      variant: 'purple',
      accent: ACCENT,
      brand: 'PocketProd · Dynamic Resonance',
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Gentle De-Harsh', values: { depth: 0.35, sharpness: 0.45, selectivity: 0.4 } },
        { name: 'Vocal Tame', values: { depth: 0.55, sharpness: 0.6, selectivity: 0.65 } },
        { name: 'Cymbal Control', values: { depth: 0.7, sharpness: 0.75, selectivity: 0.75 } },
        { name: 'Surgical Cut', values: { depth: 0.9, sharpness: 0.85, selectivity: 0.9 } },
        { name: 'Broad Smooth', values: { depth: 0.8, sharpness: 0.25, selectivity: 0.2 } },
        { name: 'De-Harsh', values: { depth: 0.5, sharpness: 0.55, selectivity: 0.55 } },
        { name: 'Drum Harsh Control', values: { depth: 0.62, sharpness: 0.68, selectivity: 0.6 } },
        { name: 'Harsh Guitar Tame', values: { depth: 0.6, sharpness: 0.5, selectivity: 0.45 } },
        { name: 'Podcast De-Ess', values: { depth: 0.58, sharpness: 0.7, selectivity: 0.72 } },
      ],
    });
    const root = face.root;
    root.classList.add('pp-reso-root');
    root.style.minWidth = '0';

    const panel = document.createElement('div');
    panel.className = 'pp-reso-panel';
    const head = document.createElement('div');
    head.className = 'pp-reso-head';
    const headTitle = document.createElement('span');
    headTitle.className = 'pp-reso-head-title';
    headTitle.textContent = 'LIVE WATERFALL · 2–10 kHz · FFT 1024';
    const headMax = document.createElement('span');
    headMax.className = 'pp-reso-head-max';
    headMax.textContent = 'NOW -0.0 dB · MAX -0.0 dB';
    head.append(headTitle, headMax);
    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 252;
    canvas.className = 'pp-reso-canvas';
    canvas.setAttribute('aria-label', 'ResoTame live resonance suppression waterfall and curve graph');
    const meterRow = document.createElement('div');
    meterRow.className = 'pp-reso-meter-row';
    const reductionMeter = createLedMeter({
      segments: 22,
      orientation: 'horizontal',
      height: 12,
      accent: '#22d3ee',
      warn: '#a78bfa',
      hot: '#f472b6',
      label: 'REDUCTION -0.0 dB',
    });
    meterRow.appendChild(reductionMeter.el);
    panel.append(head, canvas, meterRow);
    face.body.appendChild(panel);

    face.body.appendChild(createSectionTitle('Resonance Control'));
    const grid = createGrid(3, { narrowCols: 2, gap: '9px 6px' });
    const controls = new Map();
    const addKnob = (id, options) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { size: 80, cap: 'obsidian', ...options });
      controls.set(id, knob);
      grid.appendChild(knob.el);
    };
    addKnob('depth', { accent: '#a78bfa', format: (v) => `${Math.round(v * 100)}% · -${(v * 18).toFixed(1)} dB` });
    addKnob('sharpness', { accent: '#f472b6', format: (v) => `${Math.round(v * 100)}%` });
    addKnob('selectivity', { accent: '#22d3ee', format: (v) => `${Math.round(v * 100)}%` });
    face.body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const handle = controls.get(id);
      return handle && Number.isFinite(handle.getValue()) ? handle.getValue() : initial(id) || fallback;
    };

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
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    const shown = new Float32Array(32);
    const waterfall = [];
    let frame = 0;
    let shownMax = 0;
    let meterPeak = 0;
    let t = 0;
    const meterLabelEl = reductionMeter.el.querySelector('.pp-wgk-ledmeter-label');

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { curve: [], reduction: 0 };
      const curve = Array.isArray(meter.curve) ? meter.curve : [];
      let liveMax = 0;
      for (let i = 0; i < 32; i++) {
        const target = Math.max(0, Math.min(18, Number(curve[i]) || 0));
        shown[i] += (target - shown[i]) * 0.22;
        if (shown[i] > liveMax) liveMax = shown[i];
      }
      const reduction = Math.max(0, Math.min(18, Number.isFinite(meter.reduction) ? meter.reduction : 0));
      shownMax += (liveMax - shownMax) * 0.2;
      frame++;
      if (frame % 3 === 0) {
        waterfall.push(Array.from(shown));
        if (waterfall.length > 20) waterfall.shift();
      }
      const depth = valueOf('depth', 0.65);
      headMax.textContent = `NOW -${reduction.toFixed(1)} dB · MAX -${shownMax.toFixed(1)} dB`;
      if (meterLabelEl) meterLabelEl.textContent = `REDUCTION -${reduction.toFixed(1)} dB · DEPTH -${(depth * 18).toFixed(1)} dB`;
      const redNorm = Math.max(0, Math.min(1, reduction / 18));
      meterPeak = Math.max(redNorm, meterPeak * 0.985);
      reductionMeter.set(redNorm, meterPeak);

      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const padL = 32;
        const padR = 16;
        const padT = 16;
        const padB = 28;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const mapX = (i) => padL + (i / 31) * plotW;
        const yBase0 = padT + plotH - 12;
        const heightScale = Math.min(52, plotH * 0.38);
        const mapY = (att, baseY) => baseY - (Math.max(0, Math.min(18, att)) / 18) * heightScale;

        ctx.clearRect(0, 0, w, h);
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#150b2c');
        bg.addColorStop(0.5, '#0a0818');
        bg.addColorStop(1, '#04030a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Grid and dB axis.
        ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = 'rgba(196,181,253,0.62)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let i = 0; i <= 3; i++) {
          const db = -6 * i;
          const y = padT + (plotH * i) / 3;
          ctx.strokeStyle = i === 0 ? 'rgba(34,211,238,0.16)' : 'rgba(167,139,250,0.09)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(padL, y);
          ctx.lineTo(padL + plotW, y);
          ctx.stroke();
          if (i < 3) ctx.fillText(`${db} dB`, padL - 5, y);
        }
        for (let i = 0; i <= 4; i++) {
          const x = padL + (plotW * i) / 4;
          ctx.strokeStyle = 'rgba(167,139,250,0.075)';
          ctx.beginPath();
          ctx.moveTo(x, padT);
          ctx.lineTo(x, padT + plotH);
          ctx.stroke();
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(padL, padT, plotW, plotH);
        ctx.clip();

        // Waterfall history: older rows rise upward behind the live curve.
        const step = plotH / 24;
        for (let rowIdx = 0; rowIdx < waterfall.length; rowIdx++) {
          const row = waterfall[rowIdx];
          const age = waterfall.length - rowIdx;
          const baseY = yBase0 - age * step;
          if (baseY < padT - heightScale) continue;
          const alpha = 0.08 + (rowIdx / Math.max(1, waterfall.length - 1)) * 0.2;
          const color = age % 2 === 0 ? '167,139,250' : '34,211,238';
          ctx.beginPath();
          ctx.moveTo(mapX(0), baseY);
          for (let i = 0; i < 32; i++) ctx.lineTo(mapX(i), mapY(row[i], baseY));
          ctx.lineTo(mapX(31), baseY);
          ctx.closePath();
          const fill = ctx.createLinearGradient(0, baseY - heightScale, 0, baseY);
          fill.addColorStop(0, `rgba(${color},${alpha + 0.08})`);
          fill.addColorStop(1, `rgba(${color},${alpha * 0.35})`);
          ctx.fillStyle = fill;
          ctx.fill();
          ctx.strokeStyle = `rgba(${color},${alpha + 0.28})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 0; i < 32; i++) {
            const x = mapX(i);
            const y = mapY(row[i], baseY);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        // Live curve with purple/cyan gradient fill and glow.
        ctx.beginPath();
        ctx.moveTo(mapX(0), yBase0);
        for (let i = 0; i < 32; i++) ctx.lineTo(mapX(i), mapY(shown[i], yBase0));
        ctx.lineTo(mapX(31), yBase0);
        ctx.closePath();
        const fill = ctx.createLinearGradient(0, yBase0 - heightScale, 0, yBase0);
        fill.addColorStop(0, 'rgba(244,114,182,0.4)');
        fill.addColorStop(0.45, 'rgba(167,139,250,0.28)');
        fill.addColorStop(1, 'rgba(34,211,238,0.08)');
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(mapX(0), mapY(shown[0], yBase0));
        for (let i = 1; i < 32; i++) ctx.lineTo(mapX(i), mapY(shown[i], yBase0));
        const stroke = ctx.createLinearGradient(padL, 0, padL + plotW, 0);
        stroke.addColorStop(0, '#22d3ee');
        stroke.addColorStop(0.5, '#a78bfa');
        stroke.addColorStop(1, '#f472b6');
        ctx.shadowColor = 'rgba(167,139,250,0.85)';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();

        // Moving scan line.
        const scanX = mapX((t * 9) % 31);
        ctx.strokeStyle = 'rgba(103,232,249,0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(scanX, padT);
        ctx.lineTo(scanX, padT + plotH);
        ctx.stroke();

        // Peak dot.
        let peakI = 0;
        for (let i = 1; i < 32; i++) if (shown[i] > shown[peakI]) peakI = i;
        if (shown[peakI] > 0.2) {
          const px = mapX(peakI);
          const py = mapY(shown[peakI], yBase0);
          ctx.save();
          ctx.shadowColor = '#f472b6';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(px, py, 4.4, 0, Math.PI * 2);
          ctx.fillStyle = '#fdf2f8';
          ctx.fill();
          ctx.restore();
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(px, py, 4.4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Axis labels.
        ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(196,181,253,0.72)';
        ctx.textAlign = 'left';
        ctx.fillText('2 kHz', padL, h - 5);
        ctx.textAlign = 'center';
        ctx.fillText('4 kHz', padL + plotW * 0.25, h - 5);
        ctx.fillText('6 kHz', padL + plotW * 0.5, h - 5);
        ctx.fillText('8 kHz', padL + plotW * 0.75, h - 5);
        ctx.textAlign = 'right';
        ctx.fillText('10 kHz', padL + plotW, h - 5);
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
