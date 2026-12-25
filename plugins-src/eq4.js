/**
 * PocketProd EQ-4 - local WAM 2.0 four-band parametric EQ with high-pass filter.
 * Includes a real-time FFT spectrum analyzer in its compact dark GUI.
 * Source for /plugins/eq4/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fbbf24';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.eq4',
  name: 'PocketProd EQ-4',
  vendor: 'PocketProd.',
  description: 'Four-band parametric EQ with high-pass filter and live spectrum analyzer.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'eq', 'equalizer', 'parametric'],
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

// Serialized into the AudioWorklet scope.
const getEq4Processor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;

  const bandIds = ['low', 'lm', 'hm', 'high'];

  class PocketProdEq4Processor extends WamProcessor {
    constructor(options) {
      super(options);
      this._z = [];
    }

    _generateWamParameterInfo() {
      return {
        hpFreq: new WamParameterInfo('hpFreq', { type: 'float', label: 'HP Freq', defaultValue: 30, minValue: 20, maxValue: 1000, exponent: 0.4, units: 'Hz' }),
        lowFreq: new WamParameterInfo('lowFreq', { type: 'float', label: 'Low Freq', defaultValue: 90, minValue: 30, maxValue: 500, exponent: 0.4, units: 'Hz' }),
        lowGain: new WamParameterInfo('lowGain', { type: 'float', label: 'Low Gain', defaultValue: 0, minValue: -18, maxValue: 18, units: 'dB' }),
        lowQ: new WamParameterInfo('lowQ', { type: 'float', label: 'Low Q', defaultValue: 0.9, minValue: 0.2, maxValue: 8, units: '' }),
        lmFreq: new WamParameterInfo('lmFreq', { type: 'float', label: 'Low-Mid Freq', defaultValue: 400, minValue: 150, maxValue: 2500, exponent: 0.4, units: 'Hz' }),
        lmGain: new WamParameterInfo('lmGain', { type: 'float', label: 'Low-Mid Gain', defaultValue: 0, minValue: -18, maxValue: 18, units: 'dB' }),
        lmQ: new WamParameterInfo('lmQ', { type: 'float', label: 'Low-Mid Q', defaultValue: 1.2, minValue: 0.2, maxValue: 8, units: '' }),
        hmFreq: new WamParameterInfo('hmFreq', { type: 'float', label: 'High-Mid Freq', defaultValue: 2200, minValue: 800, maxValue: 8000, exponent: 0.4, units: 'Hz' }),
        hmGain: new WamParameterInfo('hmGain', { type: 'float', label: 'High-Mid Gain', defaultValue: 0, minValue: -18, maxValue: 18, units: 'dB' }),
        hmQ: new WamParameterInfo('hmQ', { type: 'float', label: 'High-Mid Q', defaultValue: 1.2, minValue: 0.2, maxValue: 8, units: '' }),
        highFreq: new WamParameterInfo('highFreq', { type: 'float', label: 'High Freq', defaultValue: 6500, minValue: 2000, maxValue: 18000, exponent: 0.4, units: 'Hz' }),
        highGain: new WamParameterInfo('highGain', { type: 'float', label: 'High Gain', defaultValue: 0, minValue: -18, maxValue: 18, units: 'dB' }),
        highQ: new WamParameterInfo('highQ', { type: 'float', label: 'High Q', defaultValue: 0.9, minValue: 0.2, maxValue: 8, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      // Five biquads (HP + 4 peaking bands) x 2 channels, direct form II transposed.
      this._z = [];
      for (let b = 0; b < 5; b++) this._z.push([0, 0, 0, 0]);
    }

    _coeffs(type, freq, gainDb, q, sr) {
      const f = Math.min(sr * 0.45, Math.max(10, freq));
      const w0 = (2 * Math.PI * f) / sr;
      const cos = Math.cos(w0);
      const sin = Math.sin(w0);
      const safeQ = Math.max(0.1, q);
      const alpha = sin / (2 * safeQ);
      let b0;
      let b1;
      let b2;
      let a0 = 1 + alpha;
      let a1 = -2 * cos;
      let a2 = 1 - alpha;
      if (type === 'hp') {
        b0 = (1 + cos) / 2;
        b1 = -(1 + cos);
        b2 = b0;
      } else {
        const A = Math.pow(10, gainDb / 40);
        b0 = 1 + alpha * A;
        b1 = -2 * cos;
        b2 = 1 - alpha * A;
        a0 = 1 + alpha / A;
      }
      return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = worklet.sampleRate;
      const p = this._parameterInterpolators;
      const at = (arr) => arr.values[startSample];
      const coefs = [
        this._coeffs('hp', at(p.hpFreq), 0, 0.707, sr),
        this._coeffs('peak', at(p.lowFreq), at(p.lowGain), at(p.lowQ), sr),
        this._coeffs('peak', at(p.lmFreq), at(p.lmGain), at(p.lmQ), sr),
        this._coeffs('peak', at(p.hmFreq), at(p.hmGain), at(p.hmQ), sr),
        this._coeffs('peak', at(p.highFreq), at(p.highGain), at(p.highQ), sr),
      ];
      const hasInput = Boolean(input && input.length > 0);
      const channels = Math.min(2, output.length);
      for (let c = 0; c < channels; c++) {
        const out = output[c];
        const src = hasInput ? input[Math.min(c, input.length - 1)] : null;
        const zBase = c * 2;
        for (let n = startSample; n < endSample; n++) {
          let x = src ? src[n] : 0;
          for (let b = 0; b < 5; b++) {
            const coef = coefs[b];
            const z = this._z[b];
            const y = coef[0] * x + z[zBase];
            z[zBase] = coef[1] * x - coef[3] * y + z[zBase + 1];
            z[zBase + 1] = coef[2] * x - coef[4] * y;
            x = y;
          }
          out[n] = x;
        }
      }
    }
  }

  if (!ModuleScope.PocketProdEq4Processor) {
    ModuleScope.PocketProdEq4Processor = PocketProdEq4Processor;
    try {
      worklet.registerProcessor(moduleId, PocketProdEq4Processor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdEq4Processor;
};

class PocketProdEq4Node extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getEq4Processor, moduleId);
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
    this._analyser = null;
  }

  /** Analyser tapped from the EQ output for the GUI spectrum canvas. */
  getAnalyser() {
    if (!this._analyser) {
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.78;
      analyser.minDecibels = -90;
      analyser.maxDecibels = -10;
      this.connect(analyser);
      this._analyser = analyser;
    }
    return this._analyser;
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

const BANDS = [
  { key: 'low', label: 'Low', color: '#f87171' },
  { key: 'lm', label: 'Low-Mid', color: '#fbbf24' },
  { key: 'hm', label: 'High-Mid', color: '#5ce1b9' },
  { key: 'high', label: 'High', color: '#8ab4ff' },
];

export default class PocketProdEq4Plugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdEq4Node.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdEq4Node(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    const ACCENT = '#fbbf24';
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('EQ-4 GUI could not read parameters', err);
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
    const fmtHz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)} kHz` : `${Math.round(v)} Hz`);
    const fmtDb = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;
    const fmtQ = (v) => `Q ${v.toFixed(2)}`;

    const plate = createFaceplate({
      title: 'EQ-4',
      subtitle: 'PARAMETRIC EQ',
      tagline: 'High-pass plus four parametric bands with a live spectrum analyzer and smooth response curve.',
      accent: ACCENT,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Vocal Clarity', values: { hpFreq: 85, lowFreq: 120, lowGain: -1.5, lowQ: 0.9, lmFreq: 320, lmGain: -2, lmQ: 1.4, hmFreq: 3200, hmGain: 2.5, hmQ: 1.6, highFreq: 10000, highGain: 3.5, highQ: 0.8 } },
        { name: 'Warm Low End', values: { hpFreq: 25, lowFreq: 110, lowGain: 3, lowQ: 0.7, lmFreq: 450, lmGain: 1.5, lmQ: 1.1, hmFreq: 2000, hmGain: -2, hmQ: 1.2, highFreq: 6000, highGain: -1.5, highQ: 0.9 } },
        { name: 'Drum Punch', values: { hpFreq: 30, lowFreq: 70, lowGain: 4.5, lowQ: 1.2, lmFreq: 300, lmGain: -3.5, lmQ: 1.6, hmFreq: 3500, hmGain: 2.5, hmQ: 1.4, highFreq: 8000, highGain: 1.5, highQ: 0.9 } },
        { name: 'Broadcast Voice', values: { hpFreq: 100, lowFreq: 180, lowGain: -2.5, lowQ: 1.1, lmFreq: 1300, lmGain: 1.5, lmQ: 1, hmFreq: 3900, hmGain: -3, hmQ: 2, highFreq: 7500, highGain: 2.5, highQ: 0.8 } },
        { name: 'Air & Sheen', values: { hpFreq: 70, lowFreq: 160, lowGain: -1, lowQ: 1, lmFreq: 250, lmGain: -1, lmQ: 1, hmFreq: 5000, hmGain: 2, hmQ: 0.9, highFreq: 12500, highGain: 5, highQ: 0.7 } },
        { name: 'Mud Cut 300Hz', values: { hpFreq: 35, lowFreq: 300, lowGain: -5.5, lowQ: 1.4, lmFreq: 900, lmGain: 0.5, lmQ: 1, hmFreq: 8000, hmGain: 1.5, hmQ: 0.8, highFreq: 12000, highGain: 1, highQ: 0.7 } },
        { name: '808 Sub Sculpt', values: { hpFreq: 24, lowFreq: 52, lowGain: 5, lowQ: 1.2, lmFreq: 180, lmGain: -2.5, lmQ: 1.2, hmFreq: 2500, hmGain: 2, hmQ: 1, highFreq: 9000, highGain: 1, highQ: 0.7 } },
        { name: 'De-Harsh', values: { hpFreq: 85, lowFreq: 150, lowGain: -1, lowQ: 1, lmFreq: 320, lmGain: -1.5, lmQ: 1.2, hmFreq: 3600, hmGain: -4.5, hmQ: 1.8, highFreq: 7400, highGain: -2.5, highQ: 2.2 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-eq');
    root.style.background = 'radial-gradient(120% 90% at 20% 0%, rgba(251,191,36,0.18), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(34,211,238,0.12), transparent 58%), linear-gradient(160deg, #15120b 0%, #08090d 52%, #120f0a 100%)';
    root.style.borderColor = 'rgba(251,191,36,0.24)';
    ensureGuiStyles(
      'pp-eq-style',
      `.pp-eq-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,191,36,0.24);background:#07090d;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 20px rgba(0,0,0,0.44);}
.pp-eq-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.2);background:rgba(0,0,0,0.3);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-eq-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fff3d6;}
.pp-eq-strip span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fbbf24;letter-spacing:0.04em;}
.pp-eq-band{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 9px 9px;border-left:3px solid var(--pp-eq-band,#fbbf24);background:linear-gradient(180deg, rgba(255,255,255,0.035), rgba(0,0,0,0.2));}
.pp-eq-band-head{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;}
.pp-eq-band-title{display:inline-flex;align-items:center;gap:6px;min-width:0;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--pp-eq-band,#fbbf24);}
.pp-eq-band-dot{width:7px;height:7px;border-radius:50%;background:var(--pp-eq-band,#fbbf24);box-shadow:0 0 8px var(--pp-eq-band,#fbbf24);flex:none;}
.pp-eq-band-hint{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;color:#8993a3;white-space:nowrap;flex:none;}
.pp-eq-hp{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;padding:8px 12px 9px;}
.pp-eq-hp-copy{display:flex;flex-direction:column;gap:2px;min-width:0;}
.pp-eq-hp-title{font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#cbd5e1;}
.pp-eq-hp-sub{font-size:9px;line-height:1.3;color:#8993a3;}
.pp-eq-hp .pp-wgk-knob{width:82px;flex:none;}
@media (max-width:350px){.pp-eq .pp-wgk-title-wrap{flex-basis:100%;}.pp-eq .pp-wgk-subtitle{text-align:left;}}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-eq-strip';
    const readoutMain = document.createElement('span');
    const readoutRight = document.createElement('span');
    readout.append(readoutMain, readoutRight);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 540;
    canvas.height = 224;
    canvas.className = 'pp-eq-canvas';
    canvas.setAttribute('aria-label', 'EQ-4 live spectrum analyzer and EQ response curve');
    body.appendChild(canvas);

    const knobs = new Map();
    const addKnob = (parent, id, opts = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), {
        accent: opts.accent || ACCENT,
        size: opts.size || 58,
        cap: opts.cap || 'obsidian',
        label: opts.label,
        format: opts.format,
      });
      knobs.set(id, knob);
      parent.appendChild(knob.el);
      return knob;
    };
    const valueOf = (id, fallback) => {
      const knob = knobs.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };

    const bandDefs = [
      { key: 'low', label: 'Low', color: '#22d3ee' },
      { key: 'lm', label: 'Low-Mid', color: '#fbbf24' },
      { key: 'hm', label: 'High-Mid', color: '#f472b6' },
      { key: 'high', label: 'High', color: '#4ade80' },
    ];

    body.appendChild(createSectionTitle('Bands'));
    const bandsWrap = createGrid(1, { gap: '6px' });
    bandDefs.forEach((band) => {
      const panel = createPanel('pp-eq-band');
      panel.style.setProperty('--pp-eq-band', band.color);
      const head = document.createElement('div');
      head.className = 'pp-eq-band-head';
      const title = document.createElement('span');
      title.className = 'pp-eq-band-title';
      const dot = document.createElement('span');
      dot.className = 'pp-eq-band-dot';
      title.append(dot, document.createTextNode(band.label));
      const hint = document.createElement('span');
      hint.className = 'pp-eq-band-hint';
      hint.textContent = 'FREQ · GAIN · Q';
      head.append(title, hint);
      panel.appendChild(head);
      const grid = createGrid(3, { gap: '7px 6px' });
      addKnob(grid, `${band.key}Freq`, { label: 'Freq', format: fmtHz, accent: band.color, size: 58 });
      addKnob(grid, `${band.key}Gain`, { label: 'Gain', format: fmtDb, accent: band.color, size: 58 });
      addKnob(grid, `${band.key}Q`, { label: 'Q', format: fmtQ, accent: band.color, size: 58 });
      panel.appendChild(grid);
      bandsWrap.appendChild(panel);
    });
    body.appendChild(bandsWrap);

    body.appendChild(createSectionTitle('High-Pass Filter'));
    const hpPanel = createPanel('pp-eq-hp');
    const hpCopy = document.createElement('div');
    hpCopy.className = 'pp-eq-hp-copy';
    const hpTitle = document.createElement('span');
    hpTitle.className = 'pp-eq-hp-title';
    hpTitle.textContent = 'Rumble Filter';
    const hpSub = document.createElement('span');
    hpSub.className = 'pp-eq-hp-sub';
    hpSub.textContent = 'Steep low-end roll-off below the cutoff.';
    hpCopy.append(hpTitle, hpSub);
    hpPanel.append(hpCopy);
    addKnob(hpPanel, 'hpFreq', { label: 'HP Freq', format: fmtHz, accent: '#94a3b8', size: 60 });
    body.appendChild(hpPanel);

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const knob = knobs.get(data.id);
      if (knob) knob.setFromCode(value);
    };
    node.addEventListener('wam-automation', onAutomation);

    const analyser = typeof node.getAnalyser === 'function' ? node.getAnalyser() : null;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let data = null;
    const BIN_COUNT = 40;
    const smoothSpec = new Float32Array(BIN_COUNT);
    let lastMain = '';
    let lastRight = '';

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const hp = Math.max(20, valueOf('hpFreq', 30));
      const bandVals = bandDefs.map((band) => ({
        ...band,
        freq: Math.max(20, valueOf(`${band.key}Freq`, 100)),
        gain: valueOf(`${band.key}Gain`, 0),
        q: Math.max(0.2, valueOf(`${band.key}Q`, 1)),
      }));
      const totalGain = bandVals.reduce((acc, band) => acc + band.gain, 0);
      const mainText = `HP ${fmtHz(hp)} · LOW ${fmtHz(bandVals[0].freq)} · LOW-MID ${fmtHz(bandVals[1].freq)}`;
      const rightText = `HIGH-MID ${fmtHz(bandVals[2].freq)} · HIGH ${fmtHz(bandVals[3].freq)} · SUM ${fmtDb(totalGain)}`;
      if (mainText !== lastMain) { lastMain = mainText; readoutMain.textContent = mainText; }
      if (rightText !== lastRight) { lastRight = rightText; readoutRight.textContent = rightText; }

      // Spectrum data: real analyser if present, otherwise a moving synthetic signal.
      let realData = null;
      if (analyser) {
        try {
          if (!data || data.length !== analyser.frequencyBinCount) data = new Uint8Array(analyser.frequencyBinCount);
          analyser.getByteFrequencyData(data);
          realData = data;
        } catch {
          realData = null;
        }
      }
      let hasReal = false;
      if (realData && realData.length > 4) {
        for (let i = 0; i < BIN_COUNT; i++) {
          const bin = Math.min(realData.length - 1, Math.floor(Math.pow((i + 1) / BIN_COUNT, 1.7) * Math.min(realData.length - 1, Math.floor(realData.length * 0.72))));
          const val = (realData[bin] || 0) / 255;
          if (val > 0.02) hasReal = true;
          smoothSpec[i] += (val - smoothSpec[i]) * 0.22;
        }
      }
      if (!hasReal) {
        for (let i = 0; i < BIN_COUNT; i++) {
          const u = (i + 0.5) / BIN_COUNT;
          const roll = Math.exp(-u * 2.2) * 0.56;
          let bumps = 0;
          for (let b = 0; b < bandVals.length; b++) {
            const f = bandVals[b].freq;
            const fu = Math.log(f / 20) / Math.log(20000 / 20);
            const d = (u - fu) / 0.07;
            bumps += Math.exp(-d * d) * (0.11 + 0.05 * Math.sin(t * 1.3 + b * 1.7));
          }
          const target = Math.max(0.03, Math.min(1, roll + bumps + 0.05 * Math.sin(t * 2.1 + u * 19)));
          smoothSpec[i] += (target - smoothSpec[i]) * 0.16;
        }
      }

      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0c1018');
      bg.addColorStop(0.55, '#07090d');
      bg.addColorStop(1, '#0b0d11');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 34;
      const padR = 14;
      const padT = 26;
      const padB = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const fMin = 20;
      const fMax = 20000;
      const logSpan = Math.log(fMax / fMin);
      const xOf = (f) => padL + (Math.log(Math.max(fMin, Math.min(fMax, f))) / Math.log(fMax / fMin) - Math.log(fMin) / Math.log(fMax / fMin)) / (1) * plotW;
      const xLog = (f) => padL + (Math.log(Math.max(fMin, Math.min(fMax, f)) / fMin) / logSpan) * plotW;
      const zeroY = padT + plotH * 0.52;
      const dbScale = plotH * 0.44 / 18;
      const yOfDb = (db) => zeroY - Math.max(-22, Math.min(22, db)) * dbScale;

      // Grid.
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      [100, 1000, 10000].forEach((f) => {
        const x = xLog(f);
        ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
      });
      [12, 6, 0, -6, -12].forEach((db) => {
        const y = yOfDb(db);
        ctx.strokeStyle = db === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.055)';
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      });

      // Live spectrum bars behind curve.
      const barW = plotW / BIN_COUNT;
      for (let i = 0; i < BIN_COUNT; i++) {
        const val = smoothSpec[i];
        if (val <= 0.004) continue;
        const bh = val * plotH * 0.82;
        const x = padL + i * barW;
        const grad = ctx.createLinearGradient(0, padT + plotH - bh, 0, padT + plotH);
        grad.addColorStop(0, 'rgba(251,191,36,0.5)');
        grad.addColorStop(1, 'rgba(251,191,36,0.03)');
        ctx.fillStyle = grad;
        ctx.fillRect(x + 1, padT + plotH - bh, Math.max(1, barW - 2), bh);
      }

      // EQ magnitude response.
      const dbAt = (f) => {
        let db = 0;
        if (f < hp) {
          const octs = Math.log2(hp / f);
          db -= Math.min(48, octs * 18);
        }
        for (const band of bandVals) {
          const dx = Math.log2(f / band.freq);
          const width = 1 / Math.max(0.25, band.q * 0.75);
          db += band.gain / (1 + Math.pow(dx * width * 1.8, 2));
        }
        return db;
      };
      const curve = [];
      const dots = bandVals.map((band) => ({ x: xLog(band.freq), y: yOfDb(dbAt(band.freq)), color: band.color, gain: band.gain }));
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const f = fMin * Math.pow(fMax / fMin, i / 180);
        const x = padL + (i / 180) * plotW;
        const y = yOfDb(dbAt(f));
        curve.push([x, y]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      // Fill between curve and 0 dB line.
      ctx.save();
      ctx.beginPath();
      curve.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.lineTo(padL + plotW, zeroY);
      ctx.lineTo(padL, zeroY);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      fillGrad.addColorStop(0, 'rgba(251,191,36,0.17)');
      fillGrad.addColorStop(0.55, 'rgba(251,191,36,0.03)');
      fillGrad.addColorStop(1, 'rgba(34,211,238,0.08)');
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      curve.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.save();
      ctx.shadowColor = 'rgba(251,191,36,0.75)';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // Band markers.
      dots.forEach((dot, i) => {
        ctx.save();
        ctx.shadowColor = dot.color;
        ctx.shadowBlur = 9;
        ctx.fillStyle = dot.color;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#0b0d11';
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = i === 3 ? 'right' : i === 0 ? 'left' : 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = dot.color;
        const labelY = dot.y > padT + 18 ? dot.y - 8 : dot.y + 15;
        ctx.fillText(`${bandVals[i].label.toUpperCase()} ${fmtDb(dot.gain)}`, Math.max(padL + 4, Math.min(padL + plotW - 4, dot.x)), labelY);
      });

      // Labels.
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('LIVE SPECTRUM + 4-BAND RESPONSE', padL, 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9aa7b8';
      ctx.fillText('±18 dB', w - padR, 8);
      ctx.textAlign = 'center';
      ctx.font = '600 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = '#7d8797';
      ['100', '1k', '10k'].forEach((lbl, i) => ctx.fillText(lbl, xLog([100, 1000, 10000][i]), h - padB + 5));
      ctx.textAlign = 'right';
      [12, 0, -12].forEach((db) => ctx.fillText(`${db > 0 ? '+' : ''}${db}`, padL - 5, yOfDb(db) - 4));
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`HP ${fmtHz(hp)}`, padL, h - padB + 5);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    root.disconnectGui = () => {
      alive = false;
      cancelAnimationFrame(raf);
      node.removeEventListener('wam-automation', onAutomation);
      if (analyser) {
        try {
          if (typeof node.disconnect === 'function') node.disconnect(analyser);
        } catch {
          // Already disconnected.
        }
      }
    };
    return root;
  }
  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
