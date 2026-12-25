/**
 * PocketProd Crush Comp - local WAM 2.0 OTT-style three-band upward/downward compressor.
 * Low/Mid/High crossover, upward and downward compression depth, input/output gain, mix blend
 * and per-band gain-reduction meters in a compact dark GUI.
 * Source for /plugins/crush-comp/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb7185';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.crush-comp',
  name: 'PocketProd Crush Comp',
  vendor: 'PocketProd.',
  description: 'Three-band OTT-style compressor with upward/downward depth and gain-reduction meters.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'compressor', 'multiband', 'ott', 'dynamics'],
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
const getCrushCompProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;

  class PocketProdCrushCompProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        splitLow: new WamParameterInfo('splitLow', { type: 'float', label: 'Low Split', defaultValue: 180, minValue: 80, maxValue: 800, exponent: 0.4, units: 'Hz' }),
        splitHigh: new WamParameterInfo('splitHigh', { type: 'float', label: 'High Split', defaultValue: 2800, minValue: 1000, maxValue: 9000, exponent: 0.4, units: 'Hz' }),
        upward: new WamParameterInfo('upward', { type: 'float', label: 'Upward', defaultValue: 0.5, minValue: 0, maxValue: 1, units: '' }),
        downward: new WamParameterInfo('downward', { type: 'float', label: 'Downward', defaultValue: 0.6, minValue: 0, maxValue: 1, units: '' }),
        threshold: new WamParameterInfo('threshold', { type: 'float', label: 'Threshold', defaultValue: -24, minValue: -54, maxValue: 0, units: 'dB' }),
        inputGain: new WamParameterInfo('inputGain', { type: 'float', label: 'Input Gain', defaultValue: 1, minValue: 0.25, maxValue: 4, exponent: 0.5, units: 'x' }),
        outputGain: new WamParameterInfo('outputGain', { type: 'float', label: 'Output Gain', defaultValue: 1, minValue: 0, maxValue: 4, exponent: 0.5, units: 'x' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      // Crossover low-pass / high-pass states per channel (2-pole state variable, Q=0.707).
      this._lp = [0, 0, 0, 0, 0, 0, 0, 0];
      this._hp = [0, 0, 0, 0, 0, 0, 0, 0];
      this._env = [0, 0, 0, 0, 0, 0];
      this._gain = [1, 1, 1, 1, 1, 1];
      this._meter = { low: 0, mid: 0, high: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = worklet.sampleRate;
      const p = this._parameterInterpolators;
      const v = (id) => p[id].values[startSample];
      const splitLow = Math.min(sr * 0.4, Math.max(40, v('splitLow')));
      const splitHigh = Math.max(splitLow * 1.5, Math.min(sr * 0.42, v('splitHigh')));
      const upward = v('upward');
      const downward = v('downward');
      const threshold = v('threshold');
      const inputGain = v('inputGain');
      const outputGain = v('outputGain');
      const mix = v('mix');
      const hasInput = Boolean(input && input.length > 0);
      const channels = Math.min(2, output.length);

      // Crossover coefficients: simple 2nd-order Butterworth state-variable filters.
      const gLow = Math.tan((Math.PI * splitLow) / sr);
      const k = 1.4142;
      const a1L = 1 / (1 + gLow * (gLow + k));
      const a2L = gLow * a1L;
      const a3L = gLow * a2L;
      const gHigh = Math.tan((Math.PI * splitHigh) / sr);
      const a1H = 1 / (1 + gHigh * (gHigh + k));
      const a2H = gHigh * a1H;
      const a3H = gHigh * a2H;
      const atk = 1 - Math.exp(-1 / (0.004 * sr));
      const rel = 1 - Math.exp(-1 / (0.08 * sr));
      const gainAtk = 1 - Math.exp(-1 / (0.012 * sr));
      const gainRel = 1 - Math.exp(-1 / (0.12 * sr));
      const ratioDown = 1 + downward * 11;
      const slope = 1 - 1 / ratioDown;
      const upSlope = upward * 0.7;

      for (let c = 0; c < channels; c++) {
        const out = output[c];
        const src = hasInput ? input[Math.min(c, input.length - 1)] : null;
        let lp1 = this._lp[c * 2];
        let lp2 = this._lp[c * 2 + 1];
        let hp1 = this._hp[c * 2];
        let hp2 = this._hp[c * 2 + 1];
        let envL = this._env[c * 3];
        let envM = this._env[c * 3 + 1];
        let envH = this._env[c * 3 + 2];
        let gL = this._gain[c * 3];
        let gM = this._gain[c * 3 + 1];
        let gH = this._gain[c * 3 + 2];
        for (let n = startSample; n < endSample; n++) {
          const dry = (src ? src[n] : 0) * inputGain;

          // Low band: low-pass.
          let v3 = dry - lp2;
          let v1 = a1L * lp1 + a2L * v3;
          let v2 = lp2 + a2L * lp1 + a3L * v3;
          lp1 = 2 * v1 - lp1;
          lp2 = 2 * v2 - lp2;
          const low = v2;

          // High band: high-pass.
          v3 = dry - hp2;
          v1 = a1H * hp1 + a2H * v3;
          v2 = hp2 + a2H * hp1 + a3H * v3;
          hp1 = 2 * v1 - hp1;
          hp2 = 2 * v2 - hp2;
          const high = dry - k * v1 - v2;
          const mid = dry - low - high;

          // Envelope followers per band.
          envL += (Math.abs(low) > envL ? atk : rel) * (Math.abs(low) - envL);
          envM += (Math.abs(mid) > envM ? atk : rel) * (Math.abs(mid) - envM);
          envH += (Math.abs(high) > envH ? atk : rel) * (Math.abs(high) - envH);

          const targetDb = (env) => {
            if (env < 1e-7) return 0;
            const envDb = 20 * Math.log10(env);
            if (envDb > threshold) return -(envDb - threshold) * slope;
            if (downward > 0 || upward > 0) {
              // OTT-style upward compression lifts quiet detail below the threshold.
              const clamped = Math.max(threshold - 36, envDb);
              return (threshold - clamped) * upSlope;
            }
            return 0;
          };
          const tL = Math.max(-36, Math.min(18, targetDb(envL)));
          const tM = Math.max(-36, Math.min(18, targetDb(envM)));
          const tH = Math.max(-36, Math.min(18, targetDb(envH)));
          const cL = tL < gL ? gainAtk : gainRel;
          const cM = tM < gM ? gainAtk : gainRel;
          const cH = tH < gH ? gainAtk : gainRel;
          gL += (tL - gL) * cL;
          gM += (tM - gM) * cM;
          gH += (tH - gH) * cH;
          const linL = Math.pow(10, gL / 20);
          const linM = Math.pow(10, gM / 20);
          const linH = Math.pow(10, gH / 20);
          const wet = (low * linL + mid * linM + high * linH) * outputGain;
          out[n] = dry / inputGain * (1 - mix) + wet * mix;
        }
        this._lp[c * 2] = lp1;
        this._lp[c * 2 + 1] = lp2;
        this._hp[c * 2] = hp1;
        this._hp[c * 2 + 1] = hp2;
        this._env[c * 3] = envL;
        this._env[c * 3 + 1] = envM;
        this._env[c * 3 + 2] = envH;
        this._gain[c * 3] = gL;
        this._gain[c * 3 + 1] = gM;
        this._gain[c * 3 + 2] = gH;
        if (c === 0) {
          this._meter.low += (gL - this._meter.low) * 0.25;
          this._meter.mid += (gM - this._meter.mid) * 0.25;
          this._meter.high += (gH - this._meter.high) * 0.25;
        }
      }

      this._blocks++;
      if (this._blocks >= 8) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              low: this._meter.low,
              mid: this._meter.mid,
              high: this._meter.high,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdCrushCompProcessor) {
    ModuleScope.PocketProdCrushCompProcessor = PocketProdCrushCompProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdCrushCompProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdCrushCompProcessor;
};

class PocketProdCrushCompNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getCrushCompProcessor, moduleId);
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
    this._meterState = { low: 0, mid: 0, high: 0 };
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

export default class PocketProdCrushCompPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdCrushCompNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdCrushCompNode(this);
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
      console.warn('Crush Comp GUI could not read parameters', err);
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
    const fmtPct = (v) => `${Math.round(v * 100)}%`;

    const plate = createFaceplate({
      title: 'Crush Comp',
      subtitle: 'OTT MULTIBAND',
      tagline: 'Three-band upward and downward compression with split-frequency control and live gain reduction.',
      accent: ACCENT,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Gentle Glue', values: { splitLow: 180, splitHigh: 2800, upward: 0.32, downward: 0.42, threshold: -20, inputGain: 1, outputGain: 1.1, mix: 1 } },
        { name: 'OTT Pump', values: { splitLow: 160, splitHigh: 3200, upward: 0.78, downward: 0.85, threshold: -30, inputGain: 1.25, outputGain: 0.95, mix: 1 } },
        { name: 'Vocal Polish', values: { splitLow: 110, splitHigh: 5200, upward: 0.4, downward: 0.5, threshold: -22, inputGain: 1.15, outputGain: 1, mix: 0.85 } },
        { name: 'Master Smash', values: { splitLow: 140, splitHigh: 3600, upward: 0.9, downward: 0.95, threshold: -36, inputGain: 1.5, outputGain: 0.9, mix: 1 } },
        { name: 'EDM Multiband', values: { splitLow: 120, splitHigh: 4200, upward: 0.7, downward: 0.75, threshold: -28, inputGain: 1.35, outputGain: 0.95, mix: 1 } },
        { name: 'Dubstep Growl', values: { splitLow: 260, splitHigh: 2600, upward: 0.55, downward: 0.9, threshold: -32, inputGain: 1.6, outputGain: 0.85, mix: 0.9 } },
        { name: 'Lo-Fi Crush', values: { splitLow: 300, splitHigh: 1800, upward: 0.85, downward: 0.65, threshold: -34, inputGain: 1.8, outputGain: 0.9, mix: 0.8 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-cc');
    root.style.background = 'radial-gradient(120% 90% at 20% 0%, rgba(251,146,60,0.22), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(251,191,36,0.14), transparent 58%), linear-gradient(160deg, #1b120b 0%, #090706 52%, #151006 100%)';
    root.style.borderColor = 'rgba(251,146,60,0.24)';
    ensureGuiStyles(
      'pp-cc-style',
      `.pp-cc-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.24);background:#080605;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 20px rgba(0,0,0,0.44);}
.pp-cc-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,146,60,0.22);background:rgba(0,0,0,0.3);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-cc-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fff1df;}
.pp-cc-strip span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fbbf24;letter-spacing:0.04em;}
.pp-cc-split{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 6px;min-width:0;}
@media (max-width:350px){.pp-cc .pp-wgk-title-wrap{flex-basis:100%;}.pp-cc .pp-wgk-subtitle{text-align:left;}}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-cc-strip';
    const readoutMain = document.createElement('span');
    const readoutRight = document.createElement('span');
    readout.append(readoutMain, readoutRight);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 540;
    canvas.height = 216;
    canvas.className = 'pp-cc-canvas';
    canvas.setAttribute('aria-label', 'Crush Comp three-band crossover spectrum and gain reduction meters');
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

    body.appendChild(createSectionTitle('Crossover'));
    const splitGrid = createGrid(2, { gap: '8px 8px' });
    addKnob(splitGrid, 'splitLow', { label: 'Low Split', format: fmtHz, accent: '#22d3ee', size: 62 });
    addKnob(splitGrid, 'splitHigh', { label: 'High Split', format: fmtHz, accent: '#fb7185', size: 62 });
    body.appendChild(splitGrid);

    body.appendChild(createSectionTitle('Dynamics'));
    const dynGrid = createGrid(3, { gap: '8px 6px' });
    addKnob(dynGrid, 'upward', { label: 'Upward', format: fmtPct, accent: '#5ce1b9' });
    addKnob(dynGrid, 'downward', { label: 'Downward', format: fmtPct, accent: '#fb923c' });
    addKnob(dynGrid, 'threshold', { label: 'Threshold', format: (v) => `${v.toFixed(1)} dB`, accent: '#fbbf24' });
    body.appendChild(dynGrid);

    body.appendChild(createSectionTitle('Output'));
    const outGrid = createGrid(3, { gap: '8px 6px' });
    addKnob(outGrid, 'inputGain', { label: 'Input Gain', format: (v) => `${v.toFixed(2)}×`, accent: '#a78bfa' });
    addKnob(outGrid, 'outputGain', { label: 'Output Gain', format: (v) => `${v.toFixed(2)}×`, accent: '#a78bfa' });
    addKnob(outGrid, 'mix', { label: 'Mix', format: fmtPct, accent: '#f2ede2' });
    body.appendChild(outGrid);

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

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    const shown = { low: 0, mid: 0, high: 0 };
    const TAU = Math.PI * 2;
    let lastMain = '';
    let lastRight = '';

    const bandInfo = [
      { key: 'low', label: 'LOW', color: '#22d3ee' },
      { key: 'mid', label: 'MID', color: '#fbbf24' },
      { key: 'high', label: 'HIGH', color: '#fb7185' },
    ];

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const splitLow = Math.max(40, valueOf('splitLow', 180));
      const splitHigh = Math.max(splitLow * 1.2, valueOf('splitHigh', 2800));
      const upward = Math.max(0, Math.min(1, valueOf('upward', 0.5)));
      const downward = Math.max(0, Math.min(1, valueOf('downward', 0.6)));
      const threshold = valueOf('threshold', -24);
      const inputGain = valueOf('inputGain', 1);
      const outputGain = valueOf('outputGain', 1);
      const mix = Math.max(0, Math.min(1, valueOf('mix', 1)));

      const mainText = `LOW ${fmtHz(splitLow)} · HIGH ${fmtHz(splitHigh)} · THR ${threshold.toFixed(1)} dB`;
      const rightText = `UP ${Math.round(upward * 100)}% · DOWN ${Math.round(downward * 100)}% · MIX ${Math.round(mix * 100)}%`;
      if (mainText !== lastMain) { lastMain = mainText; readoutMain.textContent = mainText; }
      if (rightText !== lastRight) { lastRight = rightText; readoutRight.textContent = rightText; }

      const state = typeof node.getMeterState === 'function' ? node.getMeterState() : { low: 0, mid: 0, high: 0 };
      const rawVals = {
        low: Number.isFinite(Number(state?.low)) ? Number(state.low) : 0,
        mid: Number.isFinite(Number(state?.mid)) ? Number(state.mid) : 0,
        high: Number.isFinite(Number(state?.high)) ? Number(state.high) : 0,
      };
      const hasReal = Math.abs(rawVals.low) + Math.abs(rawVals.mid) + Math.abs(rawVals.high) > 0.02;
      bandInfo.forEach((band, i) => {
        const target = hasReal
          ? rawVals[band.key]
          : Math.sin(t * (1.15 + i * 0.27) + i * 1.9) * (2.2 + downward * 5.5) - downward * 3.2 + upward * 1.6 * Math.sin(t * 0.8 + i);
        shown[band.key] += (target - shown[band.key]) * 0.14;
      });

      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#14100b');
      bg.addColorStop(0.55, '#080605');
      bg.addColorStop(1, '#120c08');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 16;
      const padR = 16;
      const specTop = 28;
      const specH = 102;
      const grTop = 148;
      const grRowH = 19;
      const fMin = 30;
      const fMax = 18000;
      const logSpan = Math.log(fMax / fMin);
      const plotW = w - padL - padR;
      const xOf = (f) => padL + (Math.log(Math.max(fMin, Math.min(fMax, f)) / fMin) / logSpan) * plotW;

      // Band region backgrounds.
      const xLow = xOf(splitLow);
      const xHigh = xOf(splitHigh);
      const regions = [
        [padL, xLow, 'rgba(34,211,238,0.07)'],
        [xLow, xHigh, 'rgba(251,191,36,0.07)'],
        [xHigh, padL + plotW, 'rgba(251,113,133,0.07)'],
      ];
      regions.forEach(([x0, x1, color]) => {
        ctx.fillStyle = color;
        ctx.fillRect(x0, specTop, Math.max(0, x1 - x0), specH);
      });

      // Grid.
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = specTop + (specH * i) / 4;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      }
      [100, 1000, 10000].forEach((f) => {
        const x = xOf(f);
        ctx.beginPath(); ctx.moveTo(x, specTop); ctx.lineTo(x, specTop + specH); ctx.stroke();
      });

      // Spectrum bars coloured by band, with moving energy.
      const bars = 40;
      for (let i = 0; i < bars; i++) {
        const u = (i + 0.5) / bars;
        const f = fMin * Math.exp(u * logSpan);
        const isLow = f < splitLow;
        const isMid = !isLow && f < splitHigh;
        const band = isLow ? bandInfo[0] : isMid ? bandInfo[1] : bandInfo[2];
        const bandKey = isLow ? 'low' : isMid ? 'mid' : 'high';
        const grLift = hasReal ? Math.max(0, Math.min(0.55, -shown[bandKey] / 28)) : 0;
        const env = 0.24
          + 0.32 * Math.abs(Math.sin(u * 10.5 + t * 1.1 + (isLow ? 0 : isMid ? 1.3 : 2.5)))
          + grLift * 0.35
          + 0.09 * Math.sin(t * 2.3 + i * 0.7);
        const level = Math.max(0.04, Math.min(1, env * (0.55 + 0.45 * Math.min(1.5, inputGain * 0.8))));
        const bh = level * specH * 0.86;
        const bw = Math.max(2, plotW / bars - 2);
        const bx = padL + u * plotW;
        const by = specTop + specH - bh;
        const grad = ctx.createLinearGradient(0, by, 0, specTop + specH);
        grad.addColorStop(0, band.color);
        grad.addColorStop(1, 'rgba(0,0,0,0.08)');
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(bx, by, bw, bh);
      }
      ctx.globalAlpha = 1;

      // Crossover response curves.
      const curveFor = (kind) => {
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const f = fMin * Math.exp((i / 100) * logSpan);
          let r;
          const lo = 1 / (1 + Math.pow(f / splitLow, 4));
          const hi = 1 / (1 + Math.pow(splitHigh / Math.max(1, f), 4));
          if (kind === 0) r = lo;
          else if (kind === 2) r = hi;
          else r = Math.max(0, Math.min(1, 1 - lo - hi + 0.0));
          const x = padL + (i / 100) * plotW;
          const y = specTop + specH - Math.min(1, r) * specH * 0.9;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = bandInfo[kind].color;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.9;
        ctx.stroke();
      };
      ctx.save();
      ctx.shadowBlur = 5;
      [0, 1, 2].forEach((kind) => {
        ctx.shadowColor = bandInfo[kind].color;
        curveFor(kind);
      });
      ctx.restore();
      ctx.globalAlpha = 1;

      // Split markers.
      [splitLow, splitHigh].forEach((f, idx) => {
        const x = xOf(f);
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = idx === 0 ? 'rgba(34,211,238,0.65)' : 'rgba(251,113,133,0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, specTop); ctx.lineTo(x, specTop + specH); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = idx === 0 ? '#67e8f9' : '#fda4af';
        ctx.textBaseline = 'bottom';
        ctx.textAlign = idx === 0 ? 'left' : 'right';
        ctx.fillText(fmtHz(f), x + (idx === 0 ? 4 : -4), specTop + specH - 2);
      });

      // Gain reduction meter section.
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(padL, grTop - 12, plotW, grRowH * 3 + 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.strokeRect(padL + 0.5, grTop - 11.5, plotW - 1, grRowH * 3 + 9);
      bandInfo.forEach((band, i) => {
        const y = grTop + i * grRowH + 11;
        const db = Math.max(-30, Math.min(18, shown[band.key]));
        const trackX0 = padL + 44;
        const trackX1 = w - padR - 54;
        const trackW = trackX1 - trackX0;
        const center = trackX0 + trackW * 0.56;
        // Label.
        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillStyle = band.color;
        ctx.fillText(band.label, padL + 6, y);
        // Track.
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(trackX0, y - 4, trackW, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(center - 0.5, y - 6, 1, 12);
        // Ticks.
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        for (let k = 1; k < 6; k++) ctx.fillRect(trackX0 + (trackW * k) / 6, y + 4, 1, 2);
        if (db < 0) {
          const len = Math.min(1, -db / 24) * (trackX1 - center);
          ctx.fillStyle = -db > 12 ? '#fb7185' : db < -3 ? '#fb923c' : '#fbbf24';
          ctx.globalAlpha = 0.9;
          ctx.fillRect(center, y - 3.5, Math.max(1, len), 7);
          ctx.globalAlpha = 1;
        } else if (db > 0) {
          const len = Math.min(1, db / 18) * (center - trackX0);
          ctx.fillStyle = '#5ce1b9';
          ctx.fillRect(center - len, y - 3.5, Math.max(1, len), 7);
        }
        ctx.textAlign = 'right';
        ctx.fillStyle = db > 0 ? '#5ce1b9' : '#ffd9b0';
        ctx.fillText(`${db > 0 ? '+' : ''}${db.toFixed(1)} dB`, w - padR - 5, y);
      });

      // Canvas header labels.
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fb923c';
      ctx.fillText('3-BAND CROSSOVER · LIVE SPECTRUM', padL, 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`GAIN REDUCTION · THR ${threshold.toFixed(1)} dB`, w - padR, 8);
      ctx.font = '600 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(255,209,160,0.6)';
      ctx.textAlign = 'center';
      ctx.fillText(`${outputGain.toFixed(2)}× OUT · ${Math.round(mix * 100)}% MIX`, w / 2, h - 12);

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
