/**
 * PocketProd Ghost Layer - local WAM 2.0 underground vocal doubler and widener.
 * Two pitch-detuned, micro-delayed (Haas) voices with a low-cut wet path and a mono-safe
 * all-pass stereo spreader. Compact dark violet GUI with a live stereo field visualizer.
 * Source for /plugins/ghost-layer/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#c084fc';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.ghost-layer',
  name: 'PocketProd Ghost Layer',
  vendor: 'PocketProd.',
  description: 'Underground vocal doubler and widener with two detuned Haas voices and a mono-safe stereo spreader.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vocal', 'doubler', 'widener', 'haas', 'stereo'],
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
const getGhostLayerProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;

  class PocketProdGhostLayerProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        width: new WamParameterInfo('width', { type: 'float', label: 'Width', defaultValue: 0.7, minValue: 0, maxValue: 1, units: '' }),
        detune: new WamParameterInfo('detune', { type: 'float', label: 'Detune', defaultValue: 12, minValue: 5, maxValue: 25, units: 'ct' }),
        haas: new WamParameterInfo('haas', { type: 'float', label: 'Haas', defaultValue: 18, minValue: 10, maxValue: 35, units: 'ms' }),
        lowCut: new WamParameterInfo('lowCut', { type: 'float', label: 'Low-Cut', defaultValue: 120, minValue: 40, maxValue: 400, exponent: 0.4, units: 'Hz' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 0.4, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      let size = 1;
      const need = Math.ceil(sr * 0.16) + 2048;
      while (size < need) size <<= 1;
      this._size = size;
      this._mask = size - 1;
      this._buf = new Float32Array(size);
      this._w = 0;
      // Pitch-shifter read phases for voice A (+detune) and voice B (-detune).
      this._phA = 0;
      this._phB = 0.5;
      // 2-pole high-pass state-variable filter states: [ic1L, ic2L, ic1R, ic2R].
      this._hp = [0, 0, 0, 0];
      // First-order all-pass states on the side signal: [x1, y1, x2, y2].
      this._ap = [0, 0, 0, 0];
      // Stereo correlation accumulators and output peak followers.
      this._ll = 0;
      this._rr = 0;
      this._lr = 0;
      this._envL = 0;
      this._envR = 0;
      this._meter = { corr: 0, left: 0, right: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const width = Math.max(0, Math.min(1, at('width')));
      const detune = Math.max(0, Math.min(60, at('detune')));
      const haasMs = Math.max(1, Math.min(60, at('haas')));
      const lowCut = Math.max(20, Math.min(2000, at('lowCut')));
      const mix = Math.max(0, Math.min(1, at('mix')));
      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const channels = Math.min(2, output.length);
      const outL = output[0];
      const outR = channels > 1 ? output[1] : null;
      const buf = this._buf;
      const size = this._size;
      const mask = this._mask;

      // Dual-tap delay-line pitch shifter: 22 ms window, taps half a window apart.
      const W = Math.max(256, sr * 0.022);
      const invW = 1 / W;
      const ratioA = Math.pow(2, detune / 1200);
      const ratioB = 1 / ratioA;
      // Reading speed is r, so the delay ramp per sample is (1 - r) / W.
      const advA = (1 - ratioA) * invW;
      const advB = (1 - ratioB) * invW;
      const hA = (haasMs / 1000) * sr;
      const hB = (haasMs * 1.3 / 1000) * sr;
      let phA = this._phA;
      let phB = this._phB;

      // Low-cut: TPT state-variable high-pass (Q = 0.707) on each wet channel.
      const g = Math.tan((Math.PI * lowCut) / sr);
      const k = 1.4142;
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      let ic1L = this._hp[0];
      let ic2L = this._hp[1];
      let ic1R = this._hp[2];
      let ic2R = this._hp[3];

      // Mono-safe all-pass spreader on the side component: two unity-magnitude all-pass
      // filters with different coefficients widen the image while the mono sum stays 2*mid.
      const apCoefA = 0.55;
      const apCoefB = -0.35;
      let ax1 = this._ap[0];
      let ay1 = this._ap[1];
      let ax2 = this._ap[2];
      let ay2 = this._ap[3];

      let w = this._w;
      let ll = this._ll;
      let rr = this._rr;
      let lr = this._lr;
      let envL = this._envL;
      let envR = this._envR;
      const powCoef = 1 - Math.exp(-1 / (0.25 * sr));
      const peakDecay = Math.exp(-1 / (0.15 * sr));

      const readAt = (delay) => {
        let pos = w - delay;
        if (pos < 0) pos += size;
        const i0 = pos | 0;
        const fr = pos - i0;
        const s0 = buf[i0 & mask];
        const s1 = buf[(i0 + 1) & mask];
        return s0 + (s1 - s0) * fr;
      };
      const softLimit = (x) => {
        if (x > 0.95) return 0.95 + Math.tanh((x - 0.95) * 2) * 0.25;
        if (x < -0.95) return -0.95 - Math.tanh((-x - 0.95) * 2) * 0.25;
        return x;
      };
      const PI = Math.PI;

      for (let n = startSample; n < endSample; n++) {
        const rawL = hasInput ? input[0][n] : 0;
        const rawR = hasInput && inCh > 1 ? input[1][n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;
        const mono = (dryL + dryR) * 0.5;
        w = (w + 1) & mask;
        buf[w] = mono;

        // Voice A: shifted up by detune cents, delayed by haas ms.
        const sinA = Math.sin(PI * phA);
        const gainA1 = sinA * sinA;
        const gainA2 = 1 - gainA1;
        let phA2 = phA + 0.5;
        if (phA2 >= 1) phA2 -= 1;
        const voiceA = readAt(hA + phA * W) * gainA1 + readAt(hA + phA2 * W) * gainA2;
        phA += advA;
        if (phA >= 1) phA -= 1;
        else if (phA < 0) phA += 1;

        // Voice B: shifted down by detune cents, delayed by haas * 1.3 ms.
        const sinB = Math.sin(PI * phB);
        const gainB1 = sinB * sinB;
        const gainB2 = 1 - gainB1;
        let phB2 = phB + 0.5;
        if (phB2 >= 1) phB2 -= 1;
        const voiceB = readAt(hB + phB * W) * gainB1 + readAt(hB + phB2 * W) * gainB2;
        phB += advB;
        if (phB >= 1) phB -= 1;
        else if (phB < 0) phB += 1;

        // Voice A leans left, voice B leans right, with a small centred connection layer.
        const wetL0 = mono * 0.3 + voiceA * 0.92 + voiceB * 0.38;
        const wetR0 = mono * 0.3 + voiceA * 0.38 + voiceB * 0.92;

        // Low-cut high-pass, left.
        let v3 = wetL0 - ic2L;
        let v1 = a1 * ic1L + a2 * v3;
        let v2 = ic2L + a2 * ic1L + a3 * v3;
        ic1L = 2 * v1 - ic1L;
        ic2L = 2 * v2 - ic2L;
        const hpL = wetL0 - k * v1 - v2;

        // Low-cut high-pass, right.
        v3 = wetR0 - ic2R;
        v1 = a1 * ic1R + a2 * v3;
        v2 = ic2R + a2 * ic1R + a3 * v3;
        ic1R = 2 * v1 - ic1R;
        ic2R = 2 * v2 - ic2R;
        const hpR = wetR0 - k * v1 - v2;

        // Mid/side widening with all-pass phase spread on the side component.
        const mid = (hpL + hpR) * 0.5;
        const side = (hpL - hpR) * 0.5;
        const y1 = -apCoefA * side + ax1 + apCoefA * ay1;
        ax1 = side;
        ay1 = y1;
        const y2 = -apCoefB * side + ax2 + apCoefB * ay2;
        ax2 = side;
        ay2 = y2;
        const spread = (y1 + y2) * 0.5;
        const wetL = mid + width * spread;
        const wetR = mid - width * spread;

        let finalL = softLimit(dryL * (1 - mix) + wetL * mix);
        let finalR = softLimit(dryR * (1 - mix) + wetR * mix);
        if (!Number.isFinite(finalL)) finalL = 0;
        if (!Number.isFinite(finalR)) finalR = 0;
        outL[n] = finalL;
        if (outR) outR[n] = finalR;

        // Stereo correlation and peak followers for the GUI meters.
        ll += powCoef * (finalL * finalL - ll);
        rr += powCoef * (finalR * finalR - rr);
        lr += powCoef * (finalL * finalR - lr);
        const aL = finalL < 0 ? -finalL : finalL;
        const aR = finalR < 0 ? -finalR : finalR;
        envL = aL > envL * peakDecay ? aL : envL * peakDecay;
        envR = aR > envR * peakDecay ? aR : envR * peakDecay;
      }

      this._w = w;
      this._phA = phA;
      this._phB = phB;
      this._hp = [ic1L, ic2L, ic1R, ic2R];
      this._ap = [ax1, ay1, ax2, ay2];
      this._ll = ll;
      this._rr = rr;
      this._lr = lr;
      this._envL = envL;
      this._envR = envR;

      this._blocks++;
      if (this._blocks >= 8) {
        this._blocks = 0;
        const corrRaw = lr / (Math.sqrt(ll * rr) + 1e-9);
        const corr = Math.max(-1, Math.min(1, Number.isFinite(corrRaw) ? corrRaw : 0));
        this._meter.corr = corr;
        this._meter.left = Math.min(1.25, envL);
        this._meter.right = Math.min(1.25, envR);
        try {
          this.port.postMessage({
            __ppMeter: {
              corr: this._meter.corr,
              left: this._meter.left,
              right: this._meter.right,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdGhostLayerProcessor) {
    ModuleScope.PocketProdGhostLayerProcessor = PocketProdGhostLayerProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdGhostLayerProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdGhostLayerProcessor;
};

class PocketProdGhostLayerNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getGhostLayerProcessor, moduleId);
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
    this._meterState = { corr: 0, left: 0, right: 0 };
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

export default class PocketProdGhostLayerPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdGhostLayerNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdGhostLayerNode(this);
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
      console.warn('Ghost Layer GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id) => {
      const value = values[id]?.value;
      return Number.isFinite(value) ? value : infos.get(id)?.defaultValue ?? 0;
    };
    const fmtPct = (value) => `${Math.round(value * 100)}%`;

    const plate = createFaceplate({
      title: 'Ghost Layer',
      subtitle: 'VOCAL DOUBLER · WIDE',
      tagline: 'Two detuned ghosts, Haas micro-delay and a mono-safe all-pass widener.',
      accent: '#c084fc',
      variant: 'purple',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Wide Underground Double', values: { width: 0.82, detune: 16, haas: 22, lowCut: 130, mix: 0.55 } },
        { name: 'Natural Emo Rap', values: { width: 0.5, detune: 9, haas: 14, lowCut: 160, mix: 0.38 } },
        { name: 'Clean Pop Polish', values: { width: 0.62, detune: 10, haas: 16, lowCut: 150, mix: 0.45 } },
        { name: 'Emo Rap Double', values: { width: 0.7, detune: 13, haas: 20, lowCut: 120, mix: 0.5 } },
        { name: 'Wide Trap Ad-Lib', values: { width: 0.95, detune: 20, haas: 30, lowCut: 100, mix: 0.65 } },
        { name: 'Mono-Safe Pop Stack', values: { width: 0.35, detune: 7, haas: 11, lowCut: 190, mix: 0.45 } },
        { name: 'Subtle Country Double', values: { width: 0.52, detune: 8.5, haas: 15, lowCut: 170, mix: 0.34 } },
        { name: 'Hyperpop Stack', values: { width: 0.9, detune: 23, haas: 28, lowCut: 110, mix: 0.7 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-gl');
    root.style.background = 'radial-gradient(120% 90% at 18% 0%, rgba(192,132,252,0.28), transparent 55%), radial-gradient(90% 80% at 88% 0%, rgba(129,140,248,0.20), transparent 56%), linear-gradient(160deg, #1b142c 0%, #090611 52%, #150f25 100%)';
    root.style.borderColor = 'rgba(192,132,252,0.24)';
    root.style.setProperty('--wgk-ink', '#f5efff');
    root.style.setProperty('--wgk-ink-soft', '#a99bc4');
    root.style.setProperty('--wgk-line', 'rgba(192,132,252,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(8,5,16,0.42)');

    ensureGuiStyles(
      'pp-gl-style',
      `.pp-gl::before{display:none !important;}
.pp-gl .pp-wgk-tagline{color:#a99bc4;}
.pp-gl-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.22);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-gl-strip-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#f3e8ff;letter-spacing:0.02em;}
.pp-gl-mono{display:inline-flex;align-items:center;gap:5px;font-size:8px;font-weight:700;letter-spacing:0.09em;color:#5ce1b9;white-space:nowrap;flex:none;}
.pp-gl-monodot{width:6px;height:6px;border-radius:50%;background:#5ce1b9;box-shadow:0 0 7px #5ce1b9;flex:none;}
.pp-gl-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(192,132,252,0.22);background:#070510;box-shadow:inset 0 1px 0 rgba(255,255,255,0.06),0 8px 18px rgba(0,0,0,0.42);}
.pp-gl-mascot{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(192,132,252,0.26);background:#080512;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07),0 8px 20px rgba(0,0,0,0.44);}
.pp-gl-voices{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;justify-content:space-between;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.16);background:rgba(8,5,16,0.34);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#a99bc4;letter-spacing:0.04em;}
.pp-gl-voices span:last-child{color:#5ce1b9;white-space:nowrap;}
@media (max-width:350px){.pp-gl .pp-wgk-title-wrap{flex-basis:100%;}.pp-gl .pp-wgk-subtitle{text-align:left;}}`,
    );

    const strip = document.createElement('div');
    strip.className = 'pp-gl-strip';
    const stripMain = document.createElement('span');
    stripMain.className = 'pp-gl-strip-main';
    const monoTag = document.createElement('span');
    monoTag.className = 'pp-gl-mono';
    const monoDot = document.createElement('span');
    monoDot.className = 'pp-gl-monodot';
    const monoText = document.createElement('span');
    monoText.textContent = 'MONO SAFE';
    monoTag.append(monoDot, monoText);
    strip.append(stripMain, monoTag);
    body.appendChild(strip);

    const mascotCanvas = document.createElement('canvas');
    mascotCanvas.width = 480;
    mascotCanvas.height = 246;
    mascotCanvas.className = 'pp-gl-mascot';
    mascotCanvas.setAttribute('aria-label', 'Ghost Layer floating neon ghost mascot splitting into stereo twins with Width and Detune');
    body.appendChild(mascotCanvas);
    const mctx = mascotCanvas.getContext('2d');

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 204;
    canvas.className = 'pp-gl-canvas';
    canvas.setAttribute('aria-label', 'Ghost Layer live stereo field visualizer');
    body.appendChild(canvas);

    const voices = document.createElement('div');
    voices.className = 'pp-gl-voices';
    const voicesLeft = document.createElement('span');
    voicesLeft.textContent = 'DRY · +DETUNE · −DETUNE';
    const voicesRight = document.createElement('span');
    voicesRight.textContent = 'ALL-PASS WIDENER';
    voices.append(voicesLeft, voicesRight);
    body.appendChild(voices);

    body.appendChild(createSectionTitle('Ghost Voices'));
    const grid = createGrid(3, { gap: '10px 8px', narrowCols: 2 });
    const knobById = new Map();
    const addKnob = (id, accent, format, cap = 'obsidian', size = 58) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), { accent, size, cap, format });
      knobById.set(id, knob);
      grid.appendChild(knob.el);
      return knob;
    };
    addKnob('width', '#c084fc', fmtPct, 'obsidian');
    addKnob('detune', '#818cf8', (value) => `${Math.round(value)} ct`, 'navy');
    addKnob('haas', '#22d3ee', (value) => `${Math.round(value)} ms`, 'aluminum');
    addKnob('lowCut', '#5ce1b9', (value) => `${Math.round(value)} Hz`, 'green');
    addKnob('mix', '#f2ede2', fmtPct, 'bakelite');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const knob = knobById.get(id);
      const value = knob ? knob.getValue() : initial(id);
      return Number.isFinite(value) ? value : fallback;
    };
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const knob = knobById.get(data.id);
      if (knob) knob.setFromCode(value);
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownCorr = 0;
    let shownL = 0;
    let shownR = 0;
    let lastSummary = '';
    let lastMonoGood = null;

    const ghostPath = (phase) => {
      mctx.beginPath();
      mctx.moveTo(-42, 6);
      mctx.bezierCurveTo(-42, -44, 42, -44, 42, 6);
      mctx.lineTo(42, 30);
      // Wavy ghost hem that ripples in the air.
      for (let i = 4; i >= 0; i--) {
        const x0 = -42 + (i + 1) * 16.8;
        const x1 = -42 + i * 16.8;
        const wave = Math.sin(t * 3.4 + i * 1.3 + phase) * 5;
        mctx.quadraticCurveTo((x0 + x1) / 2, 44 + wave, x1, 32 + wave * 0.35);
      }
      mctx.closePath();
    };

    const drawGhost = (gx, gy, scale, alpha, tint, phase, audio) => {
      if (alpha <= 0.01) return;
      mctx.save();
      mctx.translate(gx, gy);
      mctx.scale(scale, scale);
      // Neon aura.
      const aura = mctx.createRadialGradient(0, -4, 4, 0, 0, 96);
      aura.addColorStop(0, `rgba(216,180,254,${Math.min(1, alpha * (0.35 + audio.level * 0.28 + audio.spring * 0.2))})`);
      aura.addColorStop(0.45, tint);
      aura.addColorStop(1, 'rgba(20,6,40,0)');
      mctx.globalCompositeOperation = 'lighter';
      mctx.globalAlpha = 0.34 + audio.level * 0.22 + audio.spring * 0.25;
      mctx.fillStyle = aura;
      mctx.beginPath();
      mctx.arc(0, 0, 96 + audio.spring * 10, 0, Math.PI * 2);
      mctx.fill();
      mctx.globalCompositeOperation = 'source-over';
      mctx.globalAlpha = alpha;
      // Translucent body.
      const body = mctx.createLinearGradient(0, -48, 0, 46);
      body.addColorStop(0, 'rgba(245,236,255,0.9)');
      body.addColorStop(0.42, tint);
      body.addColorStop(1, 'rgba(30,12,62,0.42)');
      ghostPath(phase);
      mctx.fillStyle = body;
      mctx.shadowColor = tint;
      mctx.shadowBlur = 12 + audio.level * 10 + audio.spring * 14;
      mctx.fill();
      mctx.shadowBlur = 0;
      mctx.strokeStyle = 'rgba(250,245,255,0.68)';
      mctx.lineWidth = 1.6;
      mctx.stroke();
      // Inner shine.
      mctx.fillStyle = 'rgba(255,255,255,0.16)';
      mctx.beginPath();
      mctx.ellipse(-14, -28, 16, 9, -0.4, 0, Math.PI * 2);
      mctx.fill();
      // Glowing eyes that blink and brighten with audio.
      const blink = Math.sin(t * 0.9 + phase) > 0.965 ? 0.16 : 1;
      const eyeGlow = 0.5 + audio.level * 0.4 + audio.spring * 0.28;
      for (const dir of [-1, 1]) {
        const ex = dir * 15;
        const ey = -6;
        mctx.save();
        mctx.shadowColor = '#f0abfc';
        mctx.shadowBlur = 4 + eyeGlow * 14;
        mctx.fillStyle = '#fdf4ff';
        mctx.beginPath();
        mctx.ellipse(ex, ey, 7.5, 10.5 * blink, 0, 0, Math.PI * 2);
        mctx.fill();
        mctx.restore();
        mctx.fillStyle = '#2e1065';
        mctx.beginPath();
        mctx.ellipse(ex + dir * 1.4 + Math.sin(t * 1.7 + phase) * 1.2, ey + 1, 3, 4.6 * blink, 0, 0, Math.PI * 2);
        mctx.fill();
        mctx.fillStyle = '#ffffff';
        mctx.beginPath();
        mctx.arc(ex + dir * 1.4 + 1, ey - 2, 1.4, 0, Math.PI * 2);
        mctx.fill();
      }
      // Small floating mouth.
      mctx.fillStyle = 'rgba(46,16,101,0.85)';
      mctx.beginPath();
      mctx.ellipse(0, 13, 5.5, 4 + Math.sin(t * 2.2 + phase) * 1.1, 0, 0, Math.PI * 2);
      mctx.fill();
      // Stubby ghost arms.
      for (const dir of [-1, 1]) {
        mctx.fillStyle = tint;
        mctx.beginPath();
        mctx.ellipse(dir * 46, 12 + Math.sin(t * 2.4 + phase + dir) * 3, 10, 6, dir * 0.5, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = 'rgba(250,245,255,0.45)';
        mctx.lineWidth = 1.2;
        mctx.stroke();
      }
      mctx.restore();
    };

    const drawMascot = (audio, width, det, haas) => {
      if (!mctx) return;
      const w = mascotCanvas.width;
      const h = mascotCanvas.height;
      const cx = w * 0.5;
      mctx.clearRect(0, 0, w, h);
      const bg = mctx.createRadialGradient(cx, h * 0.48, 10, cx, h * 0.48, w * 0.6);
      bg.addColorStop(0, `rgba(88,36,140,${0.45 + audio.level * 0.15})`);
      bg.addColorStop(0.55, '#0b0618');
      bg.addColorStop(1, '#05030d');
      mctx.fillStyle = bg;
      mctx.fillRect(0, 0, w, h);
      // Floating neon dust.
      mctx.save();
      mctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 24; i++) {
        const seed = Math.sin(i * 31.7 + 2.3) * 7713.9;
        const dustX = cx + (seed - Math.floor(seed) - 0.5) * w * 0.86;
        const dustY = h - ((t * (14 + (i % 5) * 4) + i * 29) % h);
        mctx.fillStyle = i % 2 ? 'rgba(192,132,252,0.65)' : 'rgba(103,232,249,0.6)';
        mctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 2.2 + i));
        mctx.beginPath();
        mctx.arc(dustX, dustY, 1 + (i % 3) * 0.6, 0, Math.PI * 2);
        mctx.fill();
      }
      mctx.restore();

      // Split grows with Width and Detune.
      const split = clamp01(width * 0.72 + ((det - 5) / 20) * 0.42 + audio.level * 0.08);
      const sep = 14 + split * 104;
      const bob = Math.sin(t * 1.6) * 5;
      const twinBobL = Math.sin(t * 1.6 + 0.5 + det * 0.04) * (6 + split * 4);
      const twinBobR = Math.sin(t * 1.6 + 2.1 + det * 0.05) * (6 + split * 4);
      const baseY = 128 + bob;
      const tilt = (haas - 18) * 0.012;

      // Stereo twin ghosts spread wide as Width/Detune rise.
      const twinScale = 0.74 + split * 0.12 + audio.spring * 0.05;
      const twinAlpha = 0.22 + split * 0.68;
      drawGhost(cx - sep, baseY + twinBobL, twinScale, twinAlpha, '#8b5cf6', 0.7, audio);
      drawGhost(cx + sep, baseY + twinBobR, twinScale, twinAlpha, '#ec4899', 2.4, audio);
      // Centre ghost fades as the twins split away.
      const coreAlpha = 0.92 - split * 0.58;
      drawGhost(cx, baseY - 4, 1 + audio.spring * 0.06, coreAlpha, '#c084fc', 0, audio);

      // Stereo width arc lines.
      mctx.save();
      mctx.strokeStyle = `rgba(192,132,252,${0.18 + split * 0.32})`;
      mctx.lineWidth = 1.2;
      mctx.setLineDash([4, 6]);
      mctx.beginPath();
      mctx.moveTo(cx - sep, 42);
      mctx.quadraticCurveTo(cx, 22 - tilt * 200, cx + sep, 42);
      mctx.stroke();
      mctx.setLineDash([]);
      for (const dir of [-1, 1]) {
        mctx.fillStyle = dir < 0 ? '#8b5cf6' : '#ec4899';
        mctx.beginPath();
        mctx.arc(cx + dir * sep, 42 + (dir < 0 ? (haas - 18) * 0.2 : -(haas - 18) * 0.2), 3, 0, Math.PI * 2);
        mctx.fill();
      }
      mctx.restore();

      // Corner labels.
      mctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      mctx.textBaseline = 'top';
      mctx.textAlign = 'left';
      mctx.fillStyle = '#d8b4fe';
      mctx.fillText('GHOST LAYER · STEREO HAUNT', 12, 9);
      mctx.textAlign = 'right';
      mctx.fillStyle = '#f0abfc';
      mctx.fillText(`SPLIT ${Math.round(split * 100)}% · ${sep > 52 ? 'WIDE' : 'TIGHT'}`, w - 12, 9);
      mctx.textBaseline = 'bottom';
      mctx.textAlign = 'left';
      mctx.fillStyle = 'rgba(216,180,254,0.8)';
      mctx.fillText(`WIDTH ${Math.round(width * 100)}% · DETUNE ±${det} ct`, 12, h - 7);
      mctx.textAlign = 'right';
      mctx.fillStyle = 'rgba(103,232,249,0.8)';
      mctx.fillText(`HAAS ${haas} ms · ${audio.active ? 'HAUNTING' : 'FLOATING'}`, w - 12, h - 7);
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const audio = getReactiveAudio(node);
      const state = typeof node.getMeterState === 'function' ? node.getMeterState() : {};
      const width = clamp01(valueOf('width', 0.7));
      const det = Math.round(valueOf('detune', 12));
      const haas = Math.round(valueOf('haas', 18));
      const lowCut = Math.round(valueOf('lowCut', 120));
      drawMascot(audio, width, det, haas);
      const rawCorr = Number.isFinite(state.corr) ? state.corr : 0;
      const rawL = Number.isFinite(state.left) ? state.left : 0;
      const rawR = Number.isFinite(state.right) ? state.right : 0;
      const silence = Math.abs(rawCorr) < 0.001 && rawL < 0.001 && rawR < 0.001;
      const corr = silence ? 0 : rawCorr;
      const levelL = silence ? 0.18 + 0.08 * Math.sin(t * 1.7) : rawL;
      const levelR = silence ? 0.18 + 0.08 * Math.sin(t * 1.5 + 1.1) : rawR;

      shownCorr += (corr - shownCorr) * 0.12;
      shownL += (Math.min(1, levelL) - shownL) * 0.2;
      shownR += (Math.min(1, levelR) - shownR) * 0.2;

      const summary = `2 voices · ±${det} ct · ${haas} ms Haas`;
      if (summary !== lastSummary) {
        lastSummary = summary;
        stripMain.textContent = summary;
        stripMain.title = `Low-cut ${lowCut} Hz · Width ${Math.round(width * 100)}%`;
      }
      const monoGood = shownCorr > 0.05;
      if (monoGood !== lastMonoGood) {
        lastMonoGood = monoGood;
        const color = monoGood ? '#5ce1b9' : '#fbbf24';
        monoTag.style.color = color;
        monoDot.style.background = color;
        monoDot.style.boxShadow = `0 0 7px ${color}`;
        monoText.textContent = monoGood ? 'MONO SAFE' : 'CHECK PHASE';
      }

      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.save();
        ctx.clearRect(0, 0, w, h);

        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#170f2b');
        bg.addColorStop(0.55, '#080512');
        bg.addColorStop(1, '#120a22');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const wash = ctx.createRadialGradient(w * 0.5, h * 0.18, 6, w * 0.5, h * 0.18, w * 0.7);
        wash.addColorStop(0, `rgba(192,132,252,${0.14 + width * 0.10})`);
        wash.addColorStop(0.6, 'rgba(129,140,248,0.04)');
        wash.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, w, h);

        const fieldBottom = h - 66;
        const horizon = fieldBottom * 0.52;

        ctx.strokeStyle = 'rgba(192,132,252,0.12)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          const x = (w / 4) * i;
          ctx.beginPath();
          ctx.moveTo(x, 22);
          ctx.lineTo(x, fieldBottom);
          ctx.stroke();
        }
        for (let i = 1; i < 3; i++) {
          const y = 22 + ((fieldBottom - 22) / 3) * i;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath();
        ctx.moveTo(0, horizon);
        ctx.lineTo(w, horizon);
        ctx.stroke();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(192,132,252,0.30)';
        ctx.beginPath();
        ctx.moveTo(w / 2, 22);
        ctx.lineTo(w / 2, fieldBottom);
        ctx.stroke();
        ctx.setLineDash([]);

        // Width stage arcs.
        const spread = 0.17 + width * 0.27;
        for (let i = 1; i <= 3; i++) {
          ctx.strokeStyle = `rgba(192,132,252,${0.10 + i * 0.04})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(w / 2, horizon, w * spread * (i / 3), 14 + i * 7, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        const wobble = 0.02 + width * 0.02;
        const ghostAX = w / 2 - w * spread * (0.95 + 0.06 * Math.sin(t * 1.7));
        const ghostBX = w / 2 + w * spread * (0.95 + 0.06 * Math.sin(t * 1.3 + 1.1));
        const ghostAY = 22 + (horizon - 22) * (0.72 + wobble * 8 * Math.sin(t * 2.0));
        const ghostBY = 22 + (horizon - 22) * (0.72 + wobble * 8 * Math.sin(t * 1.7 + 2.1));

        // Voice connection triangle and glow.
        ctx.beginPath();
        ctx.moveTo(w / 2, horizon);
        ctx.lineTo(ghostAX, ghostAY);
        ctx.lineTo(ghostBX, ghostBY);
        ctx.closePath();
        const fan = ctx.createLinearGradient(w / 2, horizon, w / 2, 22);
        fan.addColorStop(0, 'rgba(192,132,252,0.10)');
        fan.addColorStop(1, 'rgba(129,140,248,0.03)');
        ctx.fillStyle = fan;
        ctx.fill();

        const dot = (x, y, r, inner, outer, alpha) => {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 3.6);
          grad.addColorStop(0, inner);
          grad.addColorStop(0.45, outer);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = alpha;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r * 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = inner;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        };

        ctx.strokeStyle = 'rgba(192,132,252,0.24)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(ghostAX, ghostAY, 10 + 4.5 * Math.sin(t * 2.3), 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(129,140,248,0.24)';
        ctx.beginPath();
        ctx.arc(ghostBX, ghostBY, 10 + 4.5 * Math.sin(t * 2.3 + 1.5), 0, Math.PI * 2);
        ctx.stroke();

        dot(w / 2, horizon, 3.8, '#f2ede2', 'rgba(242,237,226,0.38)', 0.6);
        dot(ghostAX, ghostAY, 5.2 + shownL * 3.2, '#c084fc', 'rgba(192,132,252,0.48)', 0.95);
        dot(ghostBX, ghostBY, 5.2 + shownR * 3.2, '#818cf8', 'rgba(129,140,248,0.48)', 0.95);

        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(216,180,254,0.82)';
        ctx.textAlign = 'center';
        ctx.fillText('+', ghostAX + 14, ghostAY - 12);
        ctx.fillText('−', ghostBX - 14, ghostBY - 12);
        ctx.fillStyle = '#f2ede2';
        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText('DRY', w / 2, horizon + 14);

        // Top labels.
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#d8b4fe';
        ctx.fillText('STEREO FIELD · 2 VOICES', 12, 17);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(216,180,254,0.78)';
        ctx.fillText(`WIDTH ${Math.round(width * 100)}% · ±${det} ct`, w - 12, 17);

        // Correlation bar.
        const corrY = h - 39;
        const barX = 86;
        const barW = w - 172;
        const barH = 6;
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(barX, corrY, barW, barH);
        const centerX = barX + barW / 2;
        ctx.fillStyle = 'rgba(255,255,255,0.30)';
        ctx.fillRect(centerX - 0.5, corrY - 2, 1, barH + 4);
        const corrPos = centerX + (barW / 2) * Math.max(-1, Math.min(1, shownCorr));
        const corrColor = shownCorr >= 0 ? '#5ce1b9' : '#fb7185';
        ctx.fillStyle = corrColor;
        ctx.fillRect(Math.min(centerX, corrPos), corrY + 1, Math.max(1, Math.abs(corrPos - centerX)), barH - 2);
        ctx.beginPath();
        ctx.arc(corrPos, corrY + barH / 2, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#9d8fbb';
        ctx.textAlign = 'left';
        ctx.fillText('CORR', 12, corrY + 7);
        ctx.textAlign = 'right';
        ctx.fillStyle = corrColor;
        ctx.fillText(`${shownCorr >= 0 ? '+' : ''}${shownCorr.toFixed(2)}`, w - 12, corrY + 7);

        // L / R level bars.
        const lvlY = h - 18;
        const halfW = (w - 172) / 2;
        const fillLevel = (x0, level, color) => {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(x0, lvlY, halfW, 5);
          ctx.fillStyle = color;
          ctx.fillRect(x0, lvlY, halfW * Math.max(0, Math.min(1, level * 1.8)), 5);
        };
        fillLevel(barX, shownL, '#c084fc');
        fillLevel(barX + halfW + 8, shownR, '#818cf8');
        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#9d8fbb';
        ctx.textAlign = 'left';
        ctx.fillText('L', 12, lvlY + 5);
        ctx.textAlign = 'right';
        ctx.fillText('R', w - 12, lvlY + 5);
        ctx.restore();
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
