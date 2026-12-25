/**
 * PocketProd VintageSpace - local WAM 2.0 algorithmic reverb.
 * Modulated 8-line feedback delay network with Mode (Concert Hall, Plate,
 * Chamber, Massive Warp), Color (1970s, 1980s, Now), Decay, Pre-Delay,
 * Mod Rate/Depth, Low/High Cut EQ and Mix.
 * Source for /plugins/vintage-space/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#c084fc';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.vintage-space',
  name: 'PocketProd VintageSpace',
  vendor: 'PocketProd.',
  description: 'Modulated FDN algorithmic reverb with Concert Hall, Plate, Chamber and Massive Warp modes, 1970s/1980s/Now color, Decay, Pre-Delay, modulation, EQ and Mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'reverb', 'hall', 'plate', 'chamber', 'fdn', 'valhalla', 'ambience'],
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
const getVintageSpaceProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const TWO_PI = Math.PI * 2;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const LINES = 8;
  const MODE_LINES = [
    [1931, 2203, 2539, 2843, 3217, 3581, 3911, 4273],
    [1217, 1367, 1523, 1693, 1871, 2053, 2237, 2411],
    [1559, 1747, 1901, 2111, 2333, 2557, 2777, 3011],
    [2939, 3313, 3691, 4079, 4483, 4903, 5347, 5801],
  ];
  const PAT_L = [1, 1, -1, 1, -1, 1, -1, -1];
  const PAT_R = [1, -1, 1, 1, -1, -1, 1, -1];
  const AP_BASE = [113, 197, 337, 557];

  const wht = (a) => {
    for (let h = 1; h < 8; h <<= 1) {
      for (let i = 0; i < 8; i += h << 1) {
        for (let j = 0; j < h; j++) {
          const x = a[i + j];
          const y = a[i + j + h];
          a[i + j] = x + y;
          a[i + j + h] = x - y;
        }
      }
    }
    const n = 0.35355339059327373;
    for (let i = 0; i < 8; i++) a[i] *= n;
  };
  const readLine = (buf, w, delay, size) => {
    let pos = w - delay;
    while (pos < 0) pos += size;
    while (pos >= size) pos -= size;
    const i0 = Math.floor(pos);
    const frac = pos - i0;
    const i1 = i0 + 1 >= size ? 0 : i0 + 1;
    return buf[i0] + (buf[i1] - buf[i0]) * frac;
  };

  class PocketProdVintageSpaceProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        mode: new WamParameterInfo('mode', { type: 'choice', label: 'Mode', defaultValue: 0, minValue: 0, maxValue: 3, choices: ['Concert Hall', 'Plate', 'Chamber', 'Massive Warp'] }),
        color: new WamParameterInfo('color', { type: 'choice', label: 'Color', defaultValue: 1, minValue: 0, maxValue: 2, choices: ['1970s', '1980s', 'Now'] }),
        decay: new WamParameterInfo('decay', { type: 'float', label: 'Decay', defaultValue: 0.62, minValue: 0, maxValue: 1, units: '' }),
        preDelay: new WamParameterInfo('preDelay', { type: 'float', label: 'Pre-Delay', defaultValue: 25, minValue: 0, maxValue: 200, units: 'ms' }),
        modRate: new WamParameterInfo('modRate', { type: 'float', label: 'Mod Rate', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        modDepth: new WamParameterInfo('modDepth', { type: 'float', label: 'Mod Depth', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
        lowCut: new WamParameterInfo('lowCut', { type: 'float', label: 'Low Cut', defaultValue: 120, minValue: 20, maxValue: 1000, units: 'Hz' }),
        highCut: new WamParameterInfo('highCut', { type: 'float', label: 'High Cut', defaultValue: 9000, minValue: 2000, maxValue: 16000, units: 'Hz' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      const maxLine = Math.ceil(6200 * (sr / 48000)) + 96;
      this._maxLine = maxLine;
      this._bufL = [];
      this._bufR = [];
      for (let i = 0; i < LINES; i++) {
        this._bufL.push(new Float32Array(maxLine));
        this._bufR.push(new Float32Array(maxLine));
      }
      this._lineW = new Int32Array(LINES);
      this._lpL = new Float32Array(LINES);
      this._lpR = new Float32Array(LINES);
      this._modPhase = new Float32Array(LINES);
      for (let i = 0; i < LINES; i++) this._modPhase[i] = (i * 0.137) % 1;
      this._tmpL = new Float32Array(LINES);
      this._tmpR = new Float32Array(LINES);
      this._outL = new Float32Array(LINES);
      this._outR = new Float32Array(LINES);
      this._fbGain = new Float32Array(LINES);
      this._lineLen = new Float32Array(LINES);

      const preSize = Math.ceil(0.25 * sr) + 8;
      this._preSize = preSize;
      this._preL = new Float32Array(preSize);
      this._preR = new Float32Array(preSize);
      this._preW = 0;

      this._apL = [];
      this._apR = [];
      for (let a = 0; a < 4; a++) {
        const len = Math.max(8, Math.round(AP_BASE[a] * (sr / 48000)));
        this._apL.push(new Float32Array(len));
        this._apR.push(new Float32Array(len));
      }
      this._apIdxL = new Int32Array(4);
      this._apIdxR = new Int32Array(4);
      this._hpInL = 0; this._hpOutL = 0; this._hpInR = 0; this._hpOutR = 0;
      this._hcL = 0; this._hcR = 0;
      this._meterLevel = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const sr = this._sr;
      const mode = Math.max(0, Math.min(3, Math.round(at('mode'))));
      const color = Math.max(0, Math.min(2, Math.round(at('color'))));
      const decay = clampNum(at('decay'), 0, 1);
      const preDelayMs = clampNum(at('preDelay'), 0, 200);
      const modRate = clampNum(at('modRate'), 0, 1);
      const modDepth = clampNum(at('modDepth'), 0, 1);
      const lowCut = clampNum(at('lowCut'), 20, 1000);
      const highCut = clampNum(at('highCut'), 2000, 16000);
      const mix = clampNum(at('mix'), 0, 1);

      const t60 = 0.35 + Math.pow(decay, 1.5) * (mode === 3 ? 14 : mode === 1 ? 5 : mode === 2 ? 6 : 9);
      const base = MODE_LINES[mode];
      const lineLen = this._lineLen;
      for (let i = 0; i < LINES; i++) {
        const len = clampNum(Math.round(base[i] * (sr / 48000)), 8, this._maxLine - 8);
        lineLen[i] = len;
        this._fbGain[i] = Math.min(0.995, Math.pow(10, (-3 * (len / sr)) / Math.max(0.1, t60)));
      }
      const dampHz = color === 0 ? 3200 : color === 1 ? 6200 : 10500;
      const dampC = 1 - Math.exp((-TWO_PI * dampHz) / sr);
      const drive = color === 0 ? 1.45 : color === 1 ? 1.18 : 1.0;
      const lfoInc = (0.05 + modRate * 1.7) / sr;
      const modSamples = modDepth * (mode === 3 ? 48 : 20) * (sr / 48000);
      const preSamples = clampNum(Math.round(preDelayMs * 0.001 * sr), 0, this._preSize - 2);
      const hpC = Math.exp((-TWO_PI * lowCut) / sr);
      const hcC = 1 - Math.exp((-TWO_PI * highCut) / sr);
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;

      const preL = this._preL, preR = this._preR, preSize = this._preSize;
      let preW = this._preW;
      const bufL = this._bufL, bufR = this._bufR, lineW = this._lineW;
      const maxLine = this._maxLine;
      const lpL = this._lpL, lpR = this._lpR;
      const modPhase = this._modPhase;
      const tmpL = this._tmpL, tmpR = this._tmpR, outLL = this._outL, outRR = this._outR;
      const fbGain = this._fbGain;
      const apL = this._apL, apR = this._apR, apIdxL = this._apIdxL, apIdxR = this._apIdxR;
      let hpInL = this._hpInL, hpOutL = this._hpOutL, hpInR = this._hpInR, hpOutR = this._hpOutR;
      let hcL = this._hcL, hcR = this._hcR;
      let maxLevel = 0;
      const apG = 0.55;

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        preL[preW] = dryL;
        preR[preW] = dryR;
        let rp = preW - preSamples;
        if (rp < 0) rp += preSize;
        let dl = preL[rp];
        let dr = preR[rp];
        preW++;
        if (preW >= preSize) preW = 0;

        for (let a = 0; a < 4; a++) {
          const bl = apL[a], br = apR[a];
          const il = apIdxL[a], ir = apIdxR[a];
          const ol = -apG * dl + bl[il];
          bl[il] = dl + apG * ol;
          const or = -apG * dr + br[ir];
          br[ir] = dr + apG * or;
          dl = ol;
          dr = or;
          apIdxL[a] = il + 1 >= bl.length ? 0 : il + 1;
          apIdxR[a] = ir + 1 >= br.length ? 0 : ir + 1;
        }

        for (let i = 0; i < LINES; i++) {
          let ph = modPhase[i] + lfoInc;
          if (ph >= 1) ph -= 1;
          modPhase[i] = ph;
          const mod = Math.sin(TWO_PI * ph) * modSamples;
          const d = clampNum(lineLen[i] + mod, 4, maxLine - 4);
          let yl = readLine(bufL[i], lineW[i], d, maxLine);
          let yr = readLine(bufR[i], lineW[i], d, maxLine);
          lpL[i] += dampC * (yl - lpL[i]);
          lpR[i] += dampC * (yr - lpR[i]);
          yl = drive > 1 ? Math.tanh(lpL[i] * drive) / drive : lpL[i];
          yr = drive > 1 ? Math.tanh(lpR[i] * drive) / drive : lpR[i];
          outLL[i] = yl;
          outRR[i] = yr;
          tmpL[i] = yl;
          tmpR[i] = yr;
        }
        wht(tmpL);
        wht(tmpR);
        let sumL = 0;
        let sumR = 0;
        for (let i = 0; i < LINES; i++) {
          sumL += outLL[i];
          sumR += outRR[i];
          const w = lineW[i];
          bufL[i][w] = tmpL[i] * fbGain[i] + PAT_L[i] * dl * 0.42;
          bufR[i][w] = tmpR[i] * fbGain[i] + PAT_R[i] * dr * 0.42;
          lineW[i] = w + 1 >= maxLine ? 0 : w + 1;
        }
        let wetL = sumL * 0.38;
        let wetR = sumR * 0.38;
        hcL += hcC * (wetL - hcL);
        hcR += hcC * (wetR - hcR);
        const hpLout = hpC * (hpOutL + hcL - hpInL);
        const hpRout = hpC * (hpOutR + hcR - hpInR);
        hpInL = hcL; hpInR = hcR;
        hpOutL = hpLout; hpOutR = hpRout;
        let yl = dryL * (1 - mix) + hpLout * mix;
        let yr = dryR * (1 - mix) + hpRout * mix;
        if (yl > 1.5) yl = 1.5 + Math.tanh(yl - 1.5) * 0.1;
        else if (yl < -1.5) yl = -1.5 - Math.tanh(-yl - 1.5) * 0.1;
        if (yr > 1.5) yr = 1.5 + Math.tanh(yr - 1.5) * 0.1;
        else if (yr < -1.5) yr = -1.5 - Math.tanh(-yr - 1.5) * 0.1;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        const lv = Math.max(Math.abs(yl), Math.abs(yr));
        if (lv > maxLevel) maxLevel = lv;
      }

      this._preW = preW;
      this._hpInL = hpInL; this._hpOutL = hpOutL; this._hpInR = hpInR; this._hpOutR = hpOutR;
      this._hcL = hcL; this._hcR = hcR;
      this._meterLevel = this._meterLevel * 0.78 + Math.min(1, maxLevel) * 0.22;
      this._blocks++;
      if (this._blocks >= 6) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { level: this._meterLevel, mode, color } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdVintageSpaceProcessor) {
    ModuleScope.PocketProdVintageSpaceProcessor = PocketProdVintageSpaceProcessor;
    worklet.registerProcessor(moduleId, PocketProdVintageSpaceProcessor);
  }
  return PocketProdVintageSpaceProcessor;
};

class PocketProdVintageSpaceNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getVintageSpaceProcessor, moduleId);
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
    this._meterState = { level: 0, mode: 0, color: 0 };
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

export default class PocketProdVintageSpacePlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdVintageSpaceNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdVintageSpaceNode(this);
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
      console.warn('VintageSpace GUI could not read parameters', err);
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

    const MODE_LABELS = ['Concert Hall', 'Plate', 'Chamber', 'Massive Warp'];
    const COLOR_LABELS = ['1970s', '1980s', 'Now'];
    let curMode = Math.max(0, Math.min(3, Math.round(initial('mode'))));
    let curColor = Math.max(0, Math.min(2, Math.round(initial('color'))));

    const plate = createFaceplate({
      title: 'VintageSpace',
      subtitle: 'ALGORITHMIC REVERB',
      tagline: 'Minimalist flat-vector cobalt and amber reverb space with modern macro control.',
      accent: '#fbbf24',
      variant: 'obsidian',
      screws: false,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Emo Rap Plate', values: { mode: 1, color: 2, decay: 0.52, preDelay: 22, modRate: 0.28, modDepth: 0.22, lowCut: 160, highCut: 11000, mix: 0.32 } },
        { name: 'Lush Ad-Lib Hall', values: { mode: 0, color: 1, decay: 0.82, preDelay: 40, modRate: 0.15, modDepth: 0.35, lowCut: 120, highCut: 10000, mix: 0.45 } },
        { name: 'Concert Hall', values: { mode: 0, color: 2, decay: 0.72, preDelay: 28, modRate: 0.2, modDepth: 0.25, lowCut: 90, highCut: 12000, mix: 0.4 } },
        { name: 'Vocal Plate', values: { mode: 1, color: 2, decay: 0.55, preDelay: 18, modRate: 0.3, modDepth: 0.2, lowCut: 180, highCut: 12000, mix: 0.3 } },
        { name: 'Tight Chamber', values: { mode: 2, color: 1, decay: 0.38, preDelay: 8, modRate: 0.4, modDepth: 0.18, lowCut: 150, highCut: 8000, mix: 0.28 } },
        { name: 'Massive Warp', values: { mode: 3, color: 0, decay: 0.9, preDelay: 70, modRate: 0.5, modDepth: 0.65, lowCut: 220, highCut: 6200, mix: 0.5 } },
        { name: 'Tape Plate 79', values: { mode: 1, color: 0, decay: 0.7, preDelay: 45, modRate: 0.18, modDepth: 0.5, lowCut: 140, highCut: 5200, mix: 0.42 } },
        { name: 'Dark Hall', values: { mode: 0, color: 0, decay: 0.8, preDelay: 32, modRate: 0.16, modDepth: 0.4, lowCut: 200, highCut: 4200, mix: 0.38 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'linear-gradient(155deg, #102a63 0%, #0a1b3f 54%, #0c2352 100%)';
    root.style.border = '1px solid rgba(96,165,250,0.34)';
    root.style.borderRadius = '18px';
    root.style.boxShadow = '0 12px 26px rgba(0,8,24,0.4)';
    root.style.setProperty('--wgk-ink', '#f8fbff');
    root.style.setProperty('--wgk-ink-soft', '#9bb8e6');
    root.style.setProperty('--wgk-line', 'rgba(147,197,253,0.24)');
    root.style.setProperty('--wgk-inset', 'rgba(4,16,42,0.42)');
    root.style.setProperty('--wgk-value-bg', 'rgba(4,15,38,0.86)');

    ensureGuiStyles(
      'pp-vs-style',
      `.pp-vs::before{display:none !important;}
.pp-vs .pp-wgk-tagline{color:#9bb8e6;}
.pp-vs .pp-wgk-title{letter-spacing:0.06em;}
.pp-vs .pp-wgk-subtitle{color:#fbbf24;}
.pp-vs-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(147,197,253,0.28);background:#081836;box-shadow:none;}
.pp-vs-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.3);background:rgba(5,17,42,0.62);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-vs-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#f8fbff;letter-spacing:0.03em;}
.pp-vs-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.05em;}
@media (max-width:350px){.pp-vs .pp-wgk-title-wrap{flex-basis:100%;}.pp-vs .pp-wgk-subtitle{text-align:left;}}`,
    );
    root.classList.add('pp-vs');

    const strip = document.createElement('div');
    strip.className = 'pp-vs-strip';
    const stripMain = document.createElement('span');
    const stripTag = document.createElement('span');
    strip.append(stripMain, stripTag);
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 180;
    canvas.className = 'pp-vs-canvas';
    canvas.setAttribute('aria-label', 'VintageSpace flat-vector cobalt and amber reverb visualizer');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Space'));
    const modeRow = createButtonRow(MODE_LABELS, curMode, {
      node,
      paramId: 'mode',
      defaultIndex: 0,
      accent: '#fbbf24',
      variant: 'pill',
      columns: 2,
      ariaLabel: 'Reverb mode',
      onChange: (index) => {
        curMode = index;
        send('mode', index);
        updateStrip();
      },
    });
    body.appendChild(modeRow.el);

    body.appendChild(createSectionTitle('Color'));
    const colorRow = createButtonRow(COLOR_LABELS, curColor, {
      node,
      paramId: 'color',
      defaultIndex: 1,
      accent: '#60a5fa',
      variant: 'pill',
      columns: 3,
      ariaLabel: 'Reverb color',
      onChange: (index) => {
        curColor = index;
        send('color', index);
        updateStrip();
      },
    });
    body.appendChild(colorRow.el);

    if (infos.get('decay')) infos.get('decay').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('preDelay')) infos.get('preDelay').format = (v) => `${Math.round(v)} ms`;
    if (infos.get('modRate')) infos.get('modRate').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('modDepth')) infos.get('modDepth').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('lowCut')) infos.get('lowCut').format = (v) => `${Math.round(v)} Hz`;
    if (infos.get('highCut')) infos.get('highCut').format = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} kHz` : `${Math.round(v)} Hz`);
    if (infos.get('mix')) infos.get('mix').format = (v) => `${Math.round(v * 100)}%`;

    body.appendChild(createSectionTitle('Macro'));
    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 2 });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, label, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size: 54,
        cap: 'obsidian',
        label,
      });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('decay', 'Decay', '#fbbf24');
    addKnob('preDelay', 'Pre-Delay', '#60a5fa');
    addKnob('modRate', 'Mod Rate', '#fbbf24');
    addKnob('modDepth', 'Mod Depth', '#60a5fa');
    addKnob('lowCut', 'Low Cut', '#93c5fd');
    addKnob('highCut', 'High Cut', '#fbbf24');
    addKnob('mix', 'Mix', '#f8fbff');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateStrip = () => {
      const decay = clamp01(valueOf('decay', 0.62));
      const pre = Math.max(0, Math.min(200, valueOf('preDelay', 25)));
      const mix = clamp01(valueOf('mix', 0.35));
      stripMain.textContent = `${MODE_LABELS[curMode].toUpperCase()} · ${COLOR_LABELS[curColor]} · DECAY ${Math.round(decay * 100)}%`;
      stripTag.textContent = `PRE ${Math.round(pre)} ms · MIX ${Math.round(mix * 100)}%`;
    };
    updateStrip();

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
      if (data.id === 'mode') {
        curMode = Math.max(0, Math.min(3, Math.round(value)));
        modeRow.setIndex(curMode);
      } else if (data.id === 'color') {
        curColor = Math.max(0, Math.min(2, Math.round(value)));
        colorRow.setIndex(curColor);
      }
      updateStrip();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;

    const coords = (hz) => {
      const lo = Math.log10(20);
      const hi = Math.log10(16000);
      return (Math.log10(hz) - lo) / (hi - lo);
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const palette = curColor === 0
        ? { bg: '#0b1733', deep: '#122b59', mid: '#1b417c', amber: '#e9a23b', amberSoft: '#f3c26b', ice: '#a8c7ef' }
        : curColor === 1
          ? { bg: '#081a3a', deep: '#103165', mid: '#1a4788', amber: '#f5a623', amberSoft: '#fbcb70', ice: '#7fb5f5' }
          : { bg: '#071a36', deep: '#0f3260', mid: '#18487b', amber: '#ffb52e', amberSoft: '#ffe0a3', ice: '#b7dcff' };
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, w, h);

      const decay = clamp01(valueOf('decay', 0.62));
      const preDelay = Math.max(0, Math.min(200, valueOf('preDelay', 25)));
      const modRate = clamp01(valueOf('modRate', 0.35));
      const modDepth = clamp01(valueOf('modDepth', 0.3));
      const lowCut = Math.max(20, Math.min(1000, valueOf('lowCut', 120)));
      const highCut = Math.max(2000, Math.min(16000, valueOf('highCut', 9000)));
      const mix = clamp01(valueOf('mix', 0.35));
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { level: 0, mode: curMode, color: curColor };
      const level = clamp01(meter.level);

      // Flat cobalt geometry blocks.
      ctx.fillStyle = palette.deep;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
      ctx.fillStyle = palette.mid;
      if (curMode === 0) {
        // Wide hall arches.
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.92, w * 0.34, Math.PI, Math.PI * 2);
        ctx.fill();
      } else if (curMode === 1) {
        // Plate parallel bars.
        for (let i = 0; i < 6; i++) {
          const bw = w / 9;
          ctx.fillRect(w * 0.14 + i * (w / 7), 0, bw, h);
        }
      } else if (curMode === 2) {
        // Chamber nested floor blocks.
        ctx.fillRect(w * 0.12, h * 0.5, w * 0.76, h * 0.4);
      } else {
        // Massive warp diagonal ribbons.
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.translate(w * 0.5, h * 0.5);
          ctx.rotate(-0.42 + i * 0.21);
          ctx.fillRect(-w, -4 - i * 9, w * 2, 4 + i * 3);
          ctx.restore();
        }
      }

      // Flat amber orb and concentric decay rings emanating from a point.
      const ox = w * 0.33;
      const oy = h * 0.52;
      const maxR = Math.min(w * 0.28, h * 0.38);
      ctx.fillStyle = palette.amber;
      ctx.beginPath();
      ctx.arc(ox, oy, 15 + decay * 6, 0, Math.PI * 2);
      ctx.fill();

      const rings = 5 + Math.round(decay * 5);
      for (let i = 0; i < rings; i++) {
        const u = (i + 0.5 + ((t * (0.12 + modRate * 0.3)) % 1)) / rings;
        const rr = 24 + u * maxR * (1.12 + decay * 0.4);
        const alpha = Math.max(0.06, (1 - u) * (0.4 + decay * 0.45) * (0.72 + mix * 0.28));
        ctx.strokeStyle = i % 2 === 0 ? palette.amberSoft : palette.ice;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.2;
        ctx.beginPath();
        const wob = Math.sin(t * (0.6 + modRate * 2.2) + i * 0.8) * modDepth * 5;
        // Open arc leaves breathing room and looks flat-vector.
        const gap = 0.35 + mix * 0.45;
        const start = -0.4 + i * 0.35 + wob * 0.02;
        ctx.arc(ox, oy, Math.max(4, rr + wob), start, start + Math.PI * 2 - gap);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Modulator orbit dot.
      const orbA = t * (0.6 + modRate * 2.6);
      const orbitR = 24 + modDepth * 14;
      ctx.fillStyle = palette.amberSoft;
      ctx.beginPath();
      ctx.arc(ox + Math.cos(orbA) * orbitR, oy + Math.sin(orbA) * orbitR, 2.6, 0, Math.PI * 2);
      ctx.fill();

      // Flat frequency filter window along bottom.
      const fx0 = w * 0.56;
      const fw = w * 0.38;
      const fy = h - 30;
      ctx.fillStyle = 'rgba(3,12,30,0.72)';
      ctx.fillRect(fx0, fy, fw, 10);
      const xLow = fx0 + coords(lowCut) * fw;
      const xHigh = fx0 + coords(highCut) * fw;
      ctx.fillStyle = palette.amber;
      ctx.fillRect(Math.min(xLow, xHigh), fy, Math.max(2, Math.abs(xHigh - xLow)), 10);
      ctx.fillStyle = palette.ice;
      ctx.fillRect(xLow - 1.1, fy - 3, 2.2, 16);
      ctx.fillRect(xHigh - 1.1, fy - 3, 2.2, 16);

      // Pre-delay tick + level dot.
      const preX = fx0 + (preDelay / 200) * 34;
      ctx.strokeStyle = palette.amberSoft;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(preX, 26);
      ctx.lineTo(preX, 44);
      ctx.stroke();
      ctx.fillStyle = palette.amberSoft;
      ctx.fillRect(preX - 2.5, 26, 5, 4);
      ctx.font = '700 6.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = palette.ice;
      ctx.fillText('PRE', preX + 5, 29);

      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#f8fbff';
      ctx.fillText(`${MODE_LABELS[curMode].toUpperCase()} · ${COLOR_LABELS[curColor]}`, 16, 12);
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.amberSoft;
      ctx.fillText(`DECAY ${Math.round(decay * 100)}%`, w - 16, 12);
      ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(168,199,239,0.82)';
      ctx.fillText(`LOW ${Math.round(lowCut)} Hz · HIGH ${highCut >= 1000 ? `${(highCut / 1000).toFixed(1)} kHz` : `${Math.round(highCut)} Hz`}`, 16, h - 9);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(243,194,107,0.8)';
      ctx.fillText(`LEVEL ${Math.round(level * 100)}%`, w - 16, h - 9);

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
