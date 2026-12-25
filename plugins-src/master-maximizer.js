/**
 * PocketProd Master Maximizer - local WAM 2.0 mastering brickwall limiter.
 * IRC-style transparent lookahead limiter with Threshold, Ceiling, Fast/Smooth
 * character, sample / true-peak clip protection and scrolling gain reduction.
 * Source for /plugins/master-maximizer/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fbbf24';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.master-maximizer',
  name: 'PocketProd Master Maximizer',
  vendor: 'PocketProd.',
  description: 'IRC-style transparent brickwall lookahead limiter with Threshold, Ceiling, Fast/Smooth character and true-peak clip protection.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'mastering', 'limiter', 'maximizer', 'loudness', 'brickwall', 'true-peak', 'ozone'],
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
const getMasterMaximizerProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const LOOKAHEAD_SEC = 0.0025;
  const HIST_LEN = 96;
  const TAPS = 12;
  const HALF = 6;
  const TP_SAFETY = 1.035;

  class PocketProdMasterMaximizerProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        threshold: new WamParameterInfo('threshold', { type: 'float', label: 'Threshold', defaultValue: -6, minValue: -24, maxValue: 0, units: 'dB' }),
        ceiling: new WamParameterInfo('ceiling', { type: 'float', label: 'Ceiling', defaultValue: -0.3, minValue: -6, maxValue: 0, units: 'dB' }),
        character: new WamParameterInfo('character', { type: 'choice', label: 'Character', defaultValue: 1, minValue: 0, maxValue: 1, choices: ['Fast', 'Smooth'] }),
        tp: new WamParameterInfo('tp', { type: 'choice', label: 'Peak Mode', defaultValue: 1, minValue: 0, maxValue: 1, choices: ['Sample Peak', 'True Peak'] }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._delay = Math.max(1, Math.round(LOOKAHEAD_SEC * sr));
      const size = this._delay + 8;
      this._size = size;
      this._bufL = new Float32Array(size);
      this._bufR = new Float32Array(size);
      this._write = 0;
      this._env = 1;
      this._preGainSm = 1;
      // 4x true-peak interpolation filter (3 fractional phases, 12-tap Hann-windowed sinc).
      this._tpCoef = [];
      for (let p = 1; p < 4; p++) {
        const frac = p / 4;
        const c = new Float32Array(TAPS);
        let sum = 0;
        for (let k = 0; k < TAPS; k++) {
          const x = k - HALF + 1 - frac;
          const sinc = Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
          const win = 0.5 + 0.5 * Math.cos((Math.PI * x) / HALF);
          c[k] = sinc * win;
          sum += c[k];
        }
        for (let k = 0; k < TAPS; k++) c[k] /= sum || 1;
        this._tpCoef.push(c);
      }
      this._tpHistL = new Float32Array(TAPS);
      this._tpHistR = new Float32Array(TAPS);
      this._tpPos = 0;
      this._hist = new Float32Array(HIST_LEN);
      this._histPos = 0;
      this._meterGr = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const sr = worklet.sampleRate || 48000;
      const thrDb = clampNum(at('threshold'), -24, 0);
      const ceilDb = clampNum(at('ceiling'), -6, 0);
      const character = Math.round(at('character')) === 0 ? 0 : 1;
      const truePeak = Math.round(at('tp')) === 1;
      const ceilingAmp = Math.pow(10, ceilDb / 20);
      const thrAmp = Math.max(1e-4, Math.pow(10, thrDb / 20));
      const preTarget = ceilingAmp / thrAmp;
      const attackT = character === 0 ? 0.0003 : 0.0015;
      const releaseT = character === 0 ? 0.03 : 0.12;
      const attackC = 1 - Math.exp(-1 / (attackT * sr));
      const releaseC = 1 - Math.exp(-1 / (releaseT * sr));

      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;

      const bufL = this._bufL;
      const bufR = this._bufR;
      const size = this._size;
      const delay = this._delay;
      let write = this._write;
      let env = this._env;
      let preGainSm = this._preGainSm;
      const tpHistL = this._tpHistL;
      const tpHistR = this._tpHistR;
      const tpCoef = this._tpCoef;
      let tpPos = this._tpPos;
      let blockMaxGr = 0;
      let blockMaxOut = 0;
      const preSmC = 0.004;

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const l = Number.isFinite(rawL) ? rawL : 0;
        const r = Number.isFinite(rawR) ? rawR : 0;
        preGainSm += (preTarget - preGainSm) * preSmC;

        tpHistL[tpPos] = l;
        tpHistR[tpPos] = r;
        let peakRaw = Math.max(Math.abs(l), Math.abs(r));
        if (truePeak) {
          // Estimate inter-sample peaks with a 12-tap sinc interpolator at 4x phases.
          for (let ph = 0; ph < 3; ph++) {
            const coef = tpCoef[ph];
            let accL = 0;
            let accR = 0;
            for (let k = 0; k < TAPS; k++) {
              let idx = tpPos + k - HALF;
              if (idx < 0) idx += TAPS;
              else if (idx >= TAPS) idx -= TAPS;
              accL += coef[k] * tpHistL[idx];
              accR += coef[k] * tpHistR[idx];
            }
            const est = Math.max(Math.abs(accL), Math.abs(accR)) * TP_SAFETY;
            if (est > peakRaw) peakRaw = est;
          }
        }
        tpPos++;
        if (tpPos >= TAPS) tpPos = 0;
        const peak = peakRaw * preGainSm;

        const gReq = peak > ceilingAmp ? ceilingAmp / peak : 1;
        if (gReq < env) env += (gReq - env) * attackC;
        else env += (gReq - env) * releaseC;
        env = clampNum(env, 1e-5, 1);

        bufL[write] = l;
        bufR[write] = r;
        let read = write - delay;
        if (read < 0) read += size;
        const dl = bufL[read];
        const dr = bufR[read];
        write++;
        if (write >= size) write = 0;

        const gain = preGainSm * env;
        let yl = dl * gain;
        let yr = dr * gain;
        // Brickwall safety clamp at the exact ceiling.
        if (yl > ceilingAmp) yl = ceilingAmp;
        else if (yl < -ceilingAmp) yl = -ceilingAmp;
        if (yr > ceilingAmp) yr = ceilingAmp;
        else if (yr < -ceilingAmp) yr = -ceilingAmp;
        if (!Number.isFinite(yl)) yl = 0;
        if (!Number.isFinite(yr)) yr = 0;
        outL[n] = yl;
        if (outR) outR[n] = yr;

        const grDb = env < 0.9999 ? -20 * Math.log10(Math.max(1e-5, env)) : 0;
        if (grDb > blockMaxGr) blockMaxGr = grDb;
        const outAbs = Math.max(Math.abs(yl), Math.abs(yr));
        if (outAbs > blockMaxOut) blockMaxOut = outAbs;
      }

      this._write = write;
      this._env = env;
      this._preGainSm = preGainSm;
      this._tpPos = tpPos;

      this._hist[this._histPos] = blockMaxGr;
      this._histPos = this._histPos + 1 >= HIST_LEN ? 0 : this._histPos + 1;
      this._meterGr = this._meterGr * 0.62 + blockMaxGr * 0.38;
      void blockMaxOut;

      this._blocks++;
      if (this._blocks >= 2) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { gr: this._meterGr, history: Array.from(this._hist) } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdMasterMaximizerProcessor) {
    ModuleScope.PocketProdMasterMaximizerProcessor = PocketProdMasterMaximizerProcessor;
    worklet.registerProcessor(moduleId, PocketProdMasterMaximizerProcessor);
  }
  return PocketProdMasterMaximizerProcessor;
};

class PocketProdMasterMaximizerNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getMasterMaximizerProcessor, moduleId);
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
    this._meterState = { gr: 0, history: [] };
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

export default class PocketProdMasterMaximizerPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdMasterMaximizerNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdMasterMaximizerNode(this);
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
      console.warn('Master Maximizer GUI could not read parameters', err);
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
    const clampGr = (v) => Math.max(0, Math.min(24, Number.isFinite(v) ? v : 0));

    let curChar = Math.max(0, Math.min(1, Math.round(initial('character'))));
    let curTp = Math.max(0, Math.min(1, Math.round(initial('tp'))));

    const plate = createFaceplate({
      title: 'Master Maximizer',
      subtitle: 'LOOKAHEAD LIMITER',
      tagline: 'Scrolling real-time gain-reduction trace graph with sample or true-peak brickwall ceiling.',
      accent: ACCENT,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Streaming Ready', values: { threshold: -8, ceiling: -1, character: 1, tp: 1 } },
        { name: 'Club Loud', values: { threshold: -12, ceiling: -0.3, character: 0, tp: 1 } },
        { name: 'Transparent', values: { threshold: -3, ceiling: -0.1, character: 1, tp: 1 } },
        { name: 'Drum Bus', values: { threshold: -6, ceiling: -0.5, character: 0, tp: 0 } },
        { name: 'Vinyl Warmth', values: { threshold: -5, ceiling: -0.8, character: 1, tp: 0 } },
        { name: 'Trap Master', values: { threshold: -10, ceiling: -0.2, character: 0, tp: 1 } },
        { name: 'CD Loud', values: { threshold: -9, ceiling: -0.1, character: 0, tp: 0 } },
        { name: 'Podcast Safe', values: { threshold: -7, ceiling: -1.5, character: 1, tp: 1 } },
        { name: 'EDM Festival', values: { threshold: -11, ceiling: -0.3, character: 0, tp: 1 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-mx');
    root.style.background = 'radial-gradient(120% 90% at 20% 0%, rgba(251,191,36,0.22), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(251,146,60,0.14), transparent 58%), linear-gradient(160deg, #1b150a 0%, #080704 50%, #151006 100%)';
    root.style.borderColor = 'rgba(251,191,36,0.3)';

    ensureGuiStyles(
      'pp-mx-style',
      `.pp-mx .pp-wgk-title{font-size:17.5px;letter-spacing:0.03em;}
@media (max-width:350px){.pp-mx .pp-wgk-title-wrap{flex-basis:100%;}.pp-mx .pp-wgk-subtitle{text-align:left;}}
.pp-mx-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(251,191,36,0.28);background:#0a0804;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-mx-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.26);background:rgba(0,0,0,0.36);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-mx-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fef3c7;}
.pp-mx-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.07em;}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-mx-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-mx-main';
    const readoutTag = document.createElement('span');
    readoutTag.className = 'pp-mx-tag';
    readout.append(readoutMain, readoutTag);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 234;
    canvas.className = 'pp-mx-canvas';
    canvas.setAttribute('aria-label', 'Master Maximizer scrolling real-time gain-reduction trace');
    body.appendChild(canvas);

    if (infos.get('threshold')) infos.get('threshold').format = (v) => `${v.toFixed(1)} dB`;
    if (infos.get('ceiling')) infos.get('ceiling').format = (v) => `${v.toFixed(1)} dBFS`;

    body.appendChild(createSectionTitle('Limiter Threshold & Ceiling'));
    const grid = createGrid(2, { gap: '6px 10px' });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { accent, size: 64, cap: 'obsidian' });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('threshold', '#fbbf24');
    addKnob('ceiling', '#fb923c');
    body.appendChild(grid);

    body.appendChild(createSectionTitle('Dynamics & Peak'));
    const charRow = createButtonRow(['Fast', 'Smooth'], curChar, {
      accent: '#fbbf24',
      variant: 'key',
      columns: 2,
      ariaLabel: 'Limiter character',
      node,
      paramId: 'character',
      defaultIndex: 1,
      onChange: (index) => {
        curChar = index;
        send('character', index);
        updateReadout();
      },
    });
    const tpRow = createButtonRow(['Sample Peak', 'True Peak'], curTp, {
      accent: '#fb923c',
      variant: 'key',
      columns: 2,
      ariaLabel: 'Peak detection mode',
      node,
      paramId: 'tp',
      defaultIndex: 1,
      onChange: (index) => {
        curTp = index;
        send('tp', index);
        updateReadout();
      },
    });
    const choiceGrid = createGrid(2, { gap: '6px' });
    choiceGrid.append(charRow.el, tpRow.el);
    body.appendChild(choiceGrid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateReadout = () => {
      const threshold = Math.max(-24, Math.min(0, valueOf('threshold', -6)));
      const ceiling = Math.max(-6, Math.min(0, valueOf('ceiling', -0.3)));
      readoutMain.textContent = `THRESHOLD ${threshold.toFixed(1)} dB · CEILING ${ceiling.toFixed(1)} dBFS`;
      readoutTag.textContent = `${curTp === 1 ? 'TRUE PEAK' : 'SAMPLE PEAK'} · ${curChar === 0 ? 'FAST' : 'SMOOTH'}`;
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
      if (data.id === 'character') {
        curChar = Math.max(0, Math.min(1, Math.round(value)));
        charRow.setIndex(curChar);
      } else if (data.id === 'tp') {
        curTp = Math.max(0, Math.min(1, Math.round(value)));
        tpRow.setIndex(curTp);
      }
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let shownGr = 0;
    let t = 0;
    const grHistory = [];
    for (let i = 0; i < 150; i++) grHistory.push(0);

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { gr: 0, history: [] };
      let rawGr = clampGr(meter.gr);
      const remoteHist = Array.isArray(meter.history) ? meter.history.filter((v) => Number.isFinite(v)) : [];
      if (rawGr < 0.01 && remoteHist.length > 0) {
        const tail = remoteHist.slice(-12);
        rawGr = clampGr(tail.reduce((a, b) => Math.max(a, b), 0));
      }
      shownGr += (rawGr - shownGr) * 0.26;
      if (shownGr < 0.015 && rawGr === 0) shownGr = 0;
      const liveGr = clampGr(Math.max(rawGr, shownGr * 0.9));
      grHistory.push(liveGr);
      if (grHistory.length > 150) grHistory.shift();

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1b1408');
      bg.addColorStop(0.52, '#0a0804');
      bg.addColorStop(1, '#140f06');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const plotL = 42;
      const plotR = 18;
      const plotT = 42;
      const plotB = 34;
      const plotW = w - plotL - plotR;
      const plotH = h - plotT - plotB;
      const topY = plotT;
      const bottomY = plotT + plotH;
      const maxDb = 18;

      ctx.fillStyle = 'rgba(255,255,255,0.022)';
      ctx.fillRect(plotL, topY, plotW, plotH);

      // Gain reduction grid.
      ctx.font = '700 7.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      for (let d = 0; d <= maxDb; d += 3) {
        const y = topY + (d / maxDb) * plotH;
        ctx.strokeStyle = d === 0 ? 'rgba(251,191,36,0.42)' : d % 6 === 0 ? 'rgba(251,191,36,0.16)' : 'rgba(251,191,36,0.08)';
        ctx.lineWidth = d === 0 ? 1.3 : 1;
        ctx.beginPath();
        ctx.moveTo(plotL, y);
        ctx.lineTo(plotL + plotW, y);
        ctx.stroke();
        if (d % 3 === 0) {
          ctx.fillStyle = d === 0 ? '#fbbf24' : 'rgba(253,230,138,0.56)';
          ctx.textAlign = 'right';
          ctx.fillText(d === 0 ? '0 dB' : `-${d}`, plotL - 6, y);
        }
      }
      for (let i = 0; i <= 6; i++) {
        const x = plotL + (plotW * i) / 6;
        ctx.strokeStyle = 'rgba(251,191,36,0.055)';
        ctx.beginPath();
        ctx.moveTo(x, topY);
        ctx.lineTo(x, bottomY);
        ctx.stroke();
      }

      // Scrolling GR area and glowing trace.
      const n = grHistory.length;
      const xAt = (i) => plotL + plotW - ((n - 1 - i) / 149) * plotW;
      const yAt = (gr) => topY + Math.max(0, Math.min(1, (gr * 0.95) / maxDb)) * plotH;

      ctx.beginPath();
      ctx.moveTo(xAt(0), topY);
      for (let i = 0; i < n; i++) ctx.lineTo(xAt(i), yAt(grHistory[i]));
      ctx.lineTo(xAt(n - 1), topY);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, topY, 0, bottomY);
      fill.addColorStop(0, 'rgba(251,191,36,0.05)');
      fill.addColorStop(0.44, 'rgba(251,191,36,0.26)');
      fill.addColorStop(1, 'rgba(249,115,22,0.46)');
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = xAt(i);
        const y = yAt(grHistory[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.shadowColor = 'rgba(251,191,36,0.8)';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      const lastX = xAt(n - 1);
      const lastY = yAt(grHistory[n - 1]);
      ctx.save();
      ctx.shadowColor = 'rgba(254,243,199,0.9)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(lastX, lastY, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7d6';
      ctx.fill();
      ctx.restore();

      // Live GR bar at right edge.
      const liveH = Math.max(0, Math.min(1, (shownGr * 0.95) / maxDb)) * plotH;
      ctx.fillStyle = 'rgba(251,191,36,0.2)';
      ctx.fillRect(w - 9, topY, 4, plotH);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(w - 9, topY, 4, liveH);

      // Header labels and live readout.
      ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('SCROLLING GAIN REDUCTION · 18 dB RANGE', plotL, 9);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff7d6';
      ctx.font = '800 13px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`-${shownGr.toFixed(1)} dB GR`, w - plotR, 7);
      ctx.font = '700 7.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(253,230,138,0.74)';
      ctx.fillText(`${curTp === 1 ? 'TRUE PEAK' : 'SAMPLE PEAK'} · ${curChar === 0 ? 'FAST' : 'SMOOTH'}`, w - plotR, 25);

      // Bottom labels.
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(253,230,138,0.74)';
      ctx.font = '700 7.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`THR ${Math.max(-24, Math.min(0, valueOf('threshold', -6))).toFixed(1)} dB · CEIL ${Math.max(-6, Math.min(0, valueOf('ceiling', -0.3))).toFixed(1)} dBFS`, plotL, h - 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(253,230,138,0.62)';
      ctx.fillText('NOW →', w - plotR, h - 8);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(253,230,138,0.5)';
      ctx.fillText('SCROLL', plotL + plotW / 2, h - 8);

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
