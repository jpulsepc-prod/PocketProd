/**
 * PocketProd Portal Grain - local WAM 2.0 real-time granular delay engine.
 * Spawns pitch-shifted (-12 to +12 st), reversed and stereo-scattered grains
 * from a stereo ring buffer with feedback and dry/wet mix. Purple studio GUI
 * with a live grain-cloud visualizer. Source for /plugins/portal-grain/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#c084fc';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.portal-grain',
  name: 'PocketProd Portal Grain',
  vendor: 'PocketProd.',
  description: 'Real-time granular delay with pitch-shifted (-12 to +12 st), reversed and stereo-scattered micro-grains, grain size, density, feedback and mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'granular', 'grain', 'delay', 'pitch', 'reverse', 'stereo', 'portal'],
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
const getPortalGrainProcessor = (moduleId) => {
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

  class PocketProdPortalGrainProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        size: new WamParameterInfo('size', { type: 'float', label: 'Grain Size', defaultValue: 90, minValue: 10, maxValue: 350, exponent: 0.5, units: 'ms' }),
        density: new WamParameterInfo('density', { type: 'float', label: 'Density', defaultValue: 22, minValue: 4, maxValue: 64, exponent: 0.5, units: '/s' }),
        pitch: new WamParameterInfo('pitch', { type: 'float', label: 'Pitch Shift', defaultValue: 0, minValue: -12, maxValue: 12, discreteStep: 1, units: 'st' }),
        reverse: new WamParameterInfo('reverse', { type: 'float', label: 'Reverse Mix', defaultValue: 0.5, minValue: 0, maxValue: 1, units: '' }),
        scatter: new WamParameterInfo('scatter', { type: 'float', label: 'Stereo Scatter', defaultValue: 0.8, minValue: 0, maxValue: 1, units: '' }),
        feedback: new WamParameterInfo('feedback', { type: 'float', label: 'Feedback', defaultValue: 0.35, minValue: 0, maxValue: 0.85, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Dry / Wet Mix', defaultValue: 0.65, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      const size = Math.ceil(sr * 3.2) + 64;
      this._size = size;
      this._ringL = new Float32Array(size);
      this._ringR = new Float32Array(size);
      this._write = 0;
      this._spawnAcc = 0;
      this._rng = 0x9e3779b9;
      this._grains = [];
      for (let i = 0; i < 64; i++) {
        this._grains.push({ active: false, age: 0, len: 1, pos: 0, step: 0, panL: 1, panR: 1, level: 1 });
      }
      this._blocks = 0;
      this._meter = { active: 0, phase: 0, size: 90, density: 22, pitch: 0, reverse: 0.5, scatter: 0.8, mix: 0.65 };
    }

    _nextRandom() {
      let s = this._rng | 0;
      s = (Math.imul(s, 1664525) + 1013904223) | 0;
      this._rng = s;
      return (s >>> 0) / 4294967296;
    }

    _readRing(buf, pos) {
      const size = this._size;
      let q = pos % size;
      if (q < 0) q += size;
      const i0 = q | 0;
      const fr = q - i0;
      const i1 = i0 + 1 >= size ? 0 : i0 + 1;
      const s0 = buf[i0];
      const s1 = buf[i1];
      return s0 + (s1 - s0) * fr;
    }

    _spawnGrain(base, sr, sizeSec, ratio, reverseProb, scatter, level) {
      let slot = null;
      const grains = this._grains;
      for (let i = 0; i < grains.length; i++) {
        if (!grains[i].active) {
          slot = grains[i];
          break;
        }
      }
      if (!slot) return;
      const rnd = () => this._nextRandom();
      const outLen = Math.max(32, Math.floor(sizeSec * sr * (0.72 + 0.56 * rnd())));
      const absRatio = Math.abs(ratio);
      const span = Math.min(this._size - 96, outLen * absRatio);
      const jitter = Math.floor(rnd() * sr * 0.04);
      const reverse = rnd() < reverseProb;
      const pan = (rnd() * 2 - 1) * scatter;
      const ang = (pan + 1) * PI * 0.25;
      slot.active = true;
      slot.age = 0;
      slot.len = outLen;
      slot.pos = reverse ? base - jitter : base - span - jitter;
      slot.step = reverse ? -ratio : ratio;
      slot.panL = Math.cos(ang) * 1.15;
      slot.panR = Math.sin(ang) * 1.15;
      slot.level = level;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const sizeMs = clampNum(at('size'), 10, 350);
      const sizeSec = sizeMs / 1000;
      const density = clampNum(at('density'), 4, 64);
      const pitch = clampNum(at('pitch'), -12, 12);
      const reverseProb = clampNum(at('reverse'), 0, 1);
      const scatter = clampNum(at('scatter'), 0, 1);
      const feedback = clampNum(at('feedback'), 0, 0.85);
      const mix = clampNum(at('mix'), 0, 1);
      const ratio = Math.pow(2, pitch / 12);
      const overlap = density * sizeSec;
      const grainLevel = 0.72 + 0.24 * Math.min(1, overlap / 1.6);

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const ringL = this._ringL;
      const ringR = this._ringR;
      const ringSize = this._size;
      const grains = this._grains;
      let write = this._write;
      let spawnAcc = this._spawnAcc;

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        spawnAcc += density / sr;
        if (spawnAcc >= 1) {
          spawnAcc -= 1;
          const base = write - 1;
          this._spawnGrain(base, sr, sizeSec, ratio, reverseProb, scatter, grainLevel);
        }

        let wetL = 0;
        let wetR = 0;
        for (let i = 0; i < grains.length; i++) {
          const g = grains[i];
          if (!g.active) continue;
          const env = 0.5 - 0.5 * Math.cos((2 * PI * g.age) / g.len);
          const sL = this._readRing(ringL, g.pos);
          const sR = this._readRing(ringR, g.pos);
          wetL += sL * g.panL * env * g.level;
          wetR += sR * g.panR * env * g.level;
          g.age++;
          g.pos += g.step;
          if (g.age >= g.len) g.active = false;
        }
        wetL = Math.tanh(wetL * 1.05) / 1.05;
        wetR = Math.tanh(wetR * 1.05) / 1.05;

        const fbL = dryL + feedback * wetL;
        const fbR = dryR + feedback * wetR;
        ringL[write] = Number.isFinite(fbL) ? fbL : 0;
        ringR[write] = Number.isFinite(fbR) ? fbR : 0;
        write++;
        if (write >= ringSize) write = 0;

        let finalL = dryL * (1 - mix) + wetL * mix;
        let finalR = dryR * (1 - mix) + wetR * mix;
        if (!Number.isFinite(finalL)) finalL = 0;
        if (!Number.isFinite(finalR)) finalR = 0;
        outL[n] = softLimit(finalL);
        if (outR) outR[n] = softLimit(finalR);
      }

      this._write = write;
      this._spawnAcc = spawnAcc;
      let activeCount = 0;
      for (let i = 0; i < grains.length; i++) {
        if (grains[i].active) activeCount++;
      }
      this._meter = { active: activeCount, phase: write / ringSize, size: sizeMs, density, pitch, reverse: reverseProb, scatter, mix };
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { active: activeCount, phase: write / ringSize, size: sizeMs, density, pitch, reverse: reverseProb, scatter, mix } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdPortalGrainProcessor) {
    ModuleScope.PocketProdPortalGrainProcessor = PocketProdPortalGrainProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdPortalGrainProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdPortalGrainProcessor;
};

class PocketProdPortalGrainNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getPortalGrainProcessor, moduleId);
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
    this._meterState = { active: 0, phase: 0, size: 90, density: 22, pitch: 0, reverse: 0.5, scatter: 0.8, mix: 0.65 };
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

export default class PocketProdPortalGrainPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdPortalGrainNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdPortalGrainNode(this);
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
      console.warn('Portal Grain GUI could not read parameters', err);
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
    const ACCENT = '#c084fc';

    const plate = createFaceplate({
      title: 'Portal Grain',
      subtitle: 'GRANULAR DELAY',
      tagline: 'Real-time granular delay with pitched, reversed and stereo-scattered micro-grains.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Soft Cloud', values: { size: 160, density: 14, pitch: 0, reverse: 0.6, scatter: 0.9, feedback: 0.25, mix: 0.55 } },
        { name: 'Shimmer Up', values: { size: 55, density: 38, pitch: 7, reverse: 0.2, scatter: 0.85, feedback: 0.4, mix: 0.7 } },
        { name: 'Reverse Swell', values: { size: 220, density: 18, pitch: 0, reverse: 1, scatter: 0.75, feedback: 0.5, mix: 0.75 } },
        { name: 'Glitch Stutter', values: { size: 24, density: 60, pitch: -5, reverse: 0.35, scatter: 0.45, feedback: 0.62, mix: 0.8 } },
        { name: 'Deep Drift', values: { size: 300, density: 8, pitch: -12, reverse: 0.5, scatter: 1, feedback: 0.6, mix: 0.6 } },
        { name: 'Granular Cloud', values: { size: 120, density: 26, pitch: 0, reverse: 0.45, scatter: 0.95, feedback: 0.42, mix: 0.65 } },
        { name: 'Octave Up Wash', values: { size: 85, density: 32, pitch: 12, reverse: 0.3, scatter: 0.9, feedback: 0.5, mix: 0.6 } },
        { name: 'Dark Grain', values: { size: 280, density: 10, pitch: -12, reverse: 0.75, scatter: 0.8, feedback: 0.7, mix: 0.7 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-po');
    root.style.background =
      'radial-gradient(120% 95% at 18% 0%, rgba(126,34,206,0.34), transparent 58%), radial-gradient(95% 80% at 88% 8%, rgba(192,132,252,0.24), transparent 58%), linear-gradient(165deg, #200f38 0%, #0a0616 52%, #180d2b 100%)';
    root.style.borderColor = 'rgba(192,132,252,0.28)';
    root.style.boxShadow = '0 12px 26px rgba(3,0,14,0.48)';
    root.style.setProperty('--wgk-ink', '#f5ecff');
    root.style.setProperty('--wgk-ink-soft', '#b7a4d6');
    root.style.setProperty('--wgk-line', 'rgba(192,132,252,0.24)');
    root.style.setProperty('--wgk-inset', 'rgba(9,4,22,0.5)');
    root.style.setProperty('--wgk-value-bg', 'rgba(12,5,28,0.9)');

    ensureGuiStyles(
      'pp-po-style',
      `.pp-po .pp-wgk-tagline{color:#c4b5e8;}
.pp-po-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(192,132,252,0.28);background:#080414;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(3,0,14,0.5);}
.pp-po-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:7px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.26);background:linear-gradient(180deg, rgba(54,26,88,0.5), rgba(15,7,30,0.64));font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-po-readout span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#f3e8ff;letter-spacing:0.02em;}
.pp-po-readout span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#e9d5ff;letter-spacing:0.04em;}
.pp-po-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:9px;border-radius:12px;border:1px solid rgba(192,132,252,0.20);background:linear-gradient(180deg, rgba(40,20,66,0.42), rgba(10,5,22,0.48));}
.pp-po-hint{font-size:9px;line-height:1.4;color:#a493c2;}
.pp-po-hint b{color:#e9d5ff;font-weight:700;}
@media (max-width:350px){.pp-po .pp-wgk-title-wrap{flex-basis:100%;}.pp-po .pp-wgk-subtitle{text-align:left;}.pp-po .pp-wgk-tagline{font-size:8.5px;}}`,
    );

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 238;
    canvas.className = 'pp-po-canvas';
    canvas.setAttribute('aria-label', 'Portal Grain live grain cloud visualizer');
    body.appendChild(canvas);

    const readout = document.createElement('div');
    readout.className = 'pp-po-readout';
    const readoutMain = document.createElement('span');
    readoutMain.textContent = 'GRANULAR DELAY · 90 ms · 22 /s';
    const readoutRight = document.createElement('span');
    readoutRight.textContent = 'PITCH +0 st · ACTIVE 0';
    readout.append(readoutMain, readoutRight);
    body.appendChild(readout);

    body.appendChild(createSectionTitle('Grain Engine'));

    const card = document.createElement('div');
    card.className = 'pp-po-card';
    const grid = createGrid(4, { gap: '9px 6px', narrowCols: 2 });
    const controls = new Map();
    const fmtPct = (v) => `${Math.round(v * 100)}%`;
    const fmtMs = (v) => `${Math.round(v)} ms`;
    const fmtDensity = (v) => `${Math.round(v)} /s`;
    const fmtPitch = (v) => `${v > 0 ? '+' : ''}${v.toFixed(0)} st`;

    const addKnob = (id, accent, format, size, label) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), { accent, format, size, cap: 'obsidian', label });
      controls.set(id, knob);
      grid.appendChild(knob.el);
      return knob;
    };
    addKnob('size', '#c084fc', fmtMs, 56);
    addKnob('density', '#a78bfa', fmtDensity, 56);
    addKnob('pitch', '#f472b6', fmtPitch, 56);
    addKnob('feedback', '#c084fc', fmtPct, 56);
    addKnob('reverse', '#f0abfc', fmtPct, 56);
    addKnob('scatter', '#22d3ee', fmtPct, 56, 'Scatter');
    addKnob('mix', '#f2ede2', fmtPct, 56, 'Mix');
    card.appendChild(grid);
    const hint = document.createElement('div');
    hint.className = 'pp-po-hint';
    hint.innerHTML = '<b>DRAG</b> the knobs to set grain size, density, pitch, reverse mix, stereo scatter and feedback. Grains drift through the ring buffer above in real time.';
    card.appendChild(hint);
    body.appendChild(card);

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const knob = controls.get(data.id);
      if (knob) knob.setFromCode(value);
    };
    node.addEventListener('wam-automation', onAutomation);

    const valueOf = (id, fallback) => {
      const knob = controls.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownPhase = 0;
    let paintCount = 0;
    let activeCount = -1;
    let lastMain = '';
    let lastRight = '';
    const frac = (x) => x - Math.floor(x);
    const floaters = [];
    const floaterColors = ['#f0abfc', '#c084fc', '#67e8f9', '#f9a8d4'];
    for (let i = 0; i < 48; i++) {
      floaters.push({
        u: frac(Math.sin(i * 91.17 + 3.3) * 43758.5453),
        v: frac(Math.sin(i * 53.71 + 7.9) * 28461.337),
        phase: frac(Math.sin(i * 17.42 + 1.7) * 9173.21) * Math.PI * 2,
        size: 1.1 + frac(Math.sin(i * 33.9) * 1234.5) * 3.4,
        vy: 0.55 + frac(Math.sin(i * 71.3) * 932.1) * 1.1,
        vx: (frac(Math.sin(i * 19.7) * 557.3) - 0.5) * 0.022,
        tw: 1.1 + frac(Math.sin(i * 44.1) * 771.1) * 2.2,
        color: floaterColors[i % floaterColors.length],
      });
    }

    const paintReadout = (size, density, pitch, active) => {
      const nextMain = `GRANULAR DELAY · ${Math.round(size)} ms · ${Math.round(density)} /s`;
      const nextRight = `PITCH ${pitch > 0 ? '+' : ''}${pitch.toFixed(0)} st · ACTIVE ${active}`;
      if (nextMain !== lastMain) {
        lastMain = nextMain;
        readoutMain.textContent = nextMain;
      }
      if (nextRight !== lastRight) {
        lastRight = nextRight;
        readoutRight.textContent = nextRight;
      }
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() || {} : {};
      const rawPhase = Number.isFinite(meter.phase) ? meter.phase : (t * 0.08) % 1;
      let diff = rawPhase - shownPhase;
      if (diff < -0.5) diff += 1;
      else if (diff > 0.5) diff -= 1;
      shownPhase = (shownPhase + diff * 0.2 + 1) % 1;
      const active = Number.isFinite(meter.active) ? Math.max(0, Math.round(meter.active)) : 0;
      const audio = getReactiveAudio(node);

      const size = valueOf('size', 90);
      const density = valueOf('density', 22);
      const pitch = valueOf('pitch', 0);
      const reverse = clamp01(valueOf('reverse', 0.5));
      const scatter = clamp01(valueOf('scatter', 0.8));
      const feedback = clamp01(valueOf('feedback', 0.35));
      const mix = clamp01(valueOf('mix', 0.65));

      if (paintCount++ % 12 === 0 || active !== activeCount) {
        paintReadout(size, density, pitch, active);
        activeCount = active;
      }

      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const padL = 22;
        const padR = 22;
        const padT = 28;
        const padB = 28;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const midY = padT + plotH * 0.5;
        ctx.clearRect(0, 0, w, h);

        const bg = ctx.createRadialGradient(w * 0.5, midY, 10, w * 0.5, midY, w * 0.72);
        bg.addColorStop(0, '#24103f');
        bg.addColorStop(0.55, '#0d061c');
        bg.addColorStop(1, '#05020e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Ring-buffer field.
        ctx.fillStyle = 'rgba(255,255,255,0.022)';
        ctx.fillRect(padL, padT, plotW, plotH);
        ctx.strokeStyle = 'rgba(192,132,252,0.12)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const x = padL + (plotW * i) / 4;
          ctx.beginPath();
          ctx.moveTo(x, padT);
          ctx.lineTo(x, padT + plotH);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath();
        ctx.moveTo(padL, midY);
        ctx.lineTo(padL + plotW, midY);
        ctx.stroke();

        // Soft portal rings behind the grain cloud.
        const portalX = padL + shownPhase * plotW;
        const portalR = Math.min(plotH * 0.5, 38 + size * 0.075);
        for (let r = 0; r < 4; r++) {
          const rr = portalR * (0.55 + r * 0.24) + Math.sin(t * 2.1 + r * 0.9) * 3.0;
          ctx.strokeStyle = r % 2 === 0 ? `rgba(192,132,252,${0.24 - r * 0.035})` : `rgba(244,114,182,${0.18 - r * 0.025})`;
          ctx.lineWidth = r === 0 ? 1.6 : 1;
          ctx.setLineDash(r === 2 ? [4, 5] : []);
          ctx.beginPath();
          ctx.ellipse(portalX, midY, rr, rr * 0.66, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        const portalGlow = ctx.createRadialGradient(portalX, midY, 2, portalX, midY, portalR * 0.85);
        portalGlow.addColorStop(0, `rgba(244,114,182,${0.16 + mix * 0.14})`);
        portalGlow.addColorStop(0.6, 'rgba(126,34,206,0.08)');
        portalGlow.addColorStop(1, 'rgba(20,6,40,0)');
        ctx.fillStyle = portalGlow;
        ctx.beginPath();
        ctx.arc(portalX, midY, portalR * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // Soft sine backdrop (expands with live audio energy).
        ctx.beginPath();
        const sineAmp = plotH * (0.13 + audio.level * 0.08 + audio.spring * 0.07);
        for (let i = 0; i <= 140; i++) {
          const u = i / 140;
          const x = padL + u * plotW;
          const y = midY + Math.sin(u * Math.PI * 7 + t * 2.0) * sineAmp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.save();
        ctx.strokeStyle = `rgba(167,139,250,${0.2 + audio.level * 0.3})`;
        ctx.lineWidth = 1.4;
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 4 + audio.spring * 12;
        ctx.stroke();
        ctx.restore();

        // Floating glowing particles drifting through the portal.
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const boost = 0.55 + audio.level * 0.65 + audio.spring * 0.65 + audio.peak * 0.35;
        for (const p of floaters) {
          const u = frac(p.u + t * p.vx * (0.5 + density / 64) + Math.sin(t * 0.8 + p.phase) * 0.018);
          const v = frac(p.v - t * 0.014 * p.vy);
          const x = padL + u * plotW;
          const y = padT + v * plotH + Math.sin(t * 1.6 + p.phase) * 3;
          const twinkle = 0.55 + 0.45 * Math.sin(t * p.tw + p.phase);
          const radius = p.size * (0.72 + audio.spring * 0.55) * (0.75 + twinkle * 0.45);
          const alpha = Math.min(1, (0.2 + 0.5 * twinkle) * boost * (0.45 + mix * 0.55));
          const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 4.6);
          halo.addColorStop(0, `rgba(255,244,255,${alpha})`);
          halo.addColorStop(0.28, p.color);
          halo.addColorStop(1, 'rgba(20,6,40,0)');
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(x, y, radius * 4.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = Math.min(1, alpha + 0.15);
          ctx.fillStyle = '#fdf4ff';
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6 + audio.spring * 10;
          ctx.beginPath();
          ctx.arc(x, y, radius * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          // Tiny four-point glint.
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha * 0.6;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x - radius * 2.1, y);
          ctx.lineTo(x + radius * 2.1, y);
          ctx.moveTo(x, y - radius * 2.1);
          ctx.lineTo(x, y + radius * 2.1);
          ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;

        // Deterministic drifting grain cloud.
        const grainLen = Math.min(46, 9 + size * 0.085);
        const energy = 0.35 + 0.65 * Math.min(1, (active + density * 0.3) / 18);
        const drift = 0.022 + density * 0.0011;
        const grainCount = Math.min(56, Math.max(24, Math.round(20 + density * 1.1)));
        const pitchShift = (pitch / 12) * plotH * 0.06;
        for (let i = 0; i < grainCount; i++) {
          const seedX = frac(Math.sin(i * 12.9898 + 4.1414) * 43758.5453);
          const seedY = frac(Math.sin(i * 78.233 + 1.2345) * 24634.6345);
          const seedZ = frac(Math.sin(i * 39.425 + 2.718) * 12345.678);
          const dir = i % 3 === 0 ? -1 : 1;
          let u = (seedX + t * drift * dir * (0.7 + (i % 5) * 0.12)) % 1;
          if (u < 0) u += 1;
          const spreadY = (seedZ * 2 - 1) * scatter;
          const y = midY + spreadY * plotH * 0.42 + Math.sin(t * 1.7 + i) * 1.6 + pitchShift * (0.5 + seedZ);
          const x = padL + u * plotW;
          const len = grainLen * (0.65 + (i % 4) * 0.14);
          const isRev = seedY < reverse;
          const alpha = energy * (0.28 + 0.5 * Math.abs(Math.sin(i * 2.3 + t * 0.6)));
          const color = isRev ? '#f0abfc' : i % 2 === 0 ? '#c084fc' : '#67e8f9';

          // Feedback echo trail.
          if (feedback > 0.05) {
            ctx.globalAlpha = alpha * feedback * 0.38;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(x - dir * len * 0.85, y, len * 0.46, 2, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          if (i % 4 === 0) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 7;
          }
          ctx.beginPath();
          ctx.ellipse(x, y, len * 0.5, 2.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = Math.min(1, energy * 0.8);
          ctx.strokeStyle = isRev ? '#f5d0fe' : '#ddd6fe';
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (isRev) {
            ctx.moveTo(x - len * 0.5, y);
            ctx.lineTo(x - len * 0.5 - 4, y - 2.4);
            ctx.moveTo(x - len * 0.5, y);
            ctx.lineTo(x - len * 0.5 - 4, y + 2.4);
          } else {
            ctx.moveTo(x + len * 0.5, y);
            ctx.lineTo(x + len * 0.5 + 4, y - 2.4);
            ctx.moveTo(x + len * 0.5, y);
            ctx.lineTo(x + len * 0.5 + 4, y + 2.4);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Ring write head.
        const hx = padL + shownPhase * plotW;
        ctx.save();
        ctx.shadowColor = '#f0abfc';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = 'rgba(255,255,255,0.62)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hx, padT);
        ctx.lineTo(hx, padT + plotH);
        ctx.stroke();
        ctx.fillStyle = '#fdf4ff';
        ctx.beginPath();
        ctx.arc(hx, padT, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Labels.
        ctx.font = '700 13px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#e9d5ff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`GRAIN CLOUD · ACTIVE ${active}`, 12, 8);
        ctx.fillStyle = '#f3e8ff';
        ctx.textAlign = 'right';
        ctx.fillText(`GRAIN ${Math.round(size)} ms`, w - 12, 8);
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = 'rgba(216,180,254,0.82)';
        ctx.textBaseline = 'bottom';
        ctx.textAlign = 'left';
        ctx.fillText(`PITCH ${pitch > 0 ? '+' : ''}${pitch.toFixed(0)} st · REV ${Math.round(reverse * 100)}%`, 12, h - 6);
        ctx.textAlign = 'right';
        ctx.fillText(`DENSITY ${Math.round(density)}/s · SCATTER ${Math.round(scatter * 100)}%`, w - 12, h - 6);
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
