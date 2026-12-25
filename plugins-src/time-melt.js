/**
 * PocketProd TimeMelt - local WAM 2.0 half-time loop and band-split effect.
 * Captures the input in a circular stereo ring buffer and plays back overlapping
 * loop windows at 0.5x speed for a -12 st drop. Tempo-synced windows run from
 * 1/16 note to 2 bars, with a Smooth/Fade crossfade curve, Low/High band split
 * and a dry/wet Mix. Dark blue studio GUI with a live loop-window visualizer.
 * Source for /plugins/time-melt/index.js. Bundled with @webaudiomodules/sdk.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#38bdf8';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.time-melt',
  name: 'PocketProd TimeMelt',
  vendor: 'PocketProd.',
  description: 'Half-time effect with a 0.5x circular ring-buffer loop, 1/16 to 2-bar sync windows, Smooth/Fade crossfade, Low/High band split and Mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'half time', 'halftime', 'time', 'loop', 'pitch', 'cableguys', 'creative'],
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
const getTimeMeltProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const WINDOW_BEATS = [0.25, 0.5, 1, 2, 4, 8]; // 1/16, 1/8, 1/4, 1/2, 1 bar, 2 bars
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

  class PocketProdTimeMeltProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        window: new WamParameterInfo('window', {
          type: 'choice',
          label: 'Loop Window',
          defaultValue: 3,
          minValue: 0,
          maxValue: 5,
          choices: ['1/16', '1/8', '1/4', '1/2', '1 Bar', '2 Bars'],
        }),
        tempo: new WamParameterInfo('tempo', { type: 'float', label: 'Tempo (Sync)', defaultValue: 120, minValue: 70, maxValue: 180, exponent: 0.4, units: 'BPM' }),
        smooth: new WamParameterInfo('smooth', { type: 'float', label: 'Smooth / Fade', defaultValue: 0.45, minValue: 0, maxValue: 1, units: '' }),
        band: new WamParameterInfo('band', {
          type: 'choice',
          label: 'Band Split',
          defaultValue: 0,
          minValue: 0,
          maxValue: 1,
          choices: ['Low', 'High'],
        }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      // 2 bars at the slowest tempo plus the 2x grain read lag.
      const size = Math.ceil(sr * 14.2) + 32;
      this._size = size;
      this._ringL = new Float32Array(size);
      this._ringR = new Float32Array(size);
      this._write = 0;
      this._phase = 0;
      this._L = Math.max(64, sr * 2 * (60 / 120)); // default: 1/2 note at 120 BPM
      this._ic1L = 0;
      this._ic2L = 0;
      this._ic1R = 0;
      this._ic2R = 0;
      this._blocks = 0;
      this._meter = { phase: 0, windowSec: 1, band: 0, mix: 1 };
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const tempo = clampNum(at('tempo'), 70, 180);
      const windowIdx = clampNum(Math.round(at('window')), 0, WINDOW_BEATS.length - 1);
      const beats = WINDOW_BEATS[windowIdx];
      const bandLow = Math.round(at('band')) < 1;
      const smoothBlock = clampNum(at('smooth'), 0, 1);

      const targetL = Math.max(64, sr * (60 / tempo) * beats);
      // Smooth the loop length change over about 120 ms to avoid read jumps.
      const blockLen = Math.max(1, endSample - startSample);
      const smoothCoef = 1 - Math.exp(-blockLen / (0.12 * sr));
      let L = this._L;
      if (!Number.isFinite(L) || L < 64) L = targetL;
      L += (targetL - L) * smoothCoef;

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const channels = Math.min(2, output.length);
      const outL = output[0];
      const outR = channels > 1 ? output[1] : null;

      const ringL = this._ringL;
      const ringR = this._ringR;
      const size = this._size;
      let write = this._write;
      let phase = this._phase;

      // 2-pole TPT low-pass crossover at 700 Hz for the Low/High band split.
      const splitHz = 700;
      const g = Math.tan((PI * splitHz) / sr);
      const k = 1.4142;
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      let ic1L = this._ic1L;
      let ic2L = this._ic2L;
      let ic1R = this._ic1R;
      let ic2R = this._ic2R;

      const readRing = (buf, pos) => {
        let q = pos % size;
        if (q < 0) q += size;
        const i0 = q | 0;
        const fr = q - i0;
        const i1 = i0 + 1 >= size ? 0 : i0 + 1;
        const s0 = buf[i0];
        const s1 = buf[i1];
        return s0 + (s1 - s0) * fr;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = hasInput ? input[0][n] : 0;
        const rawR = hasInput && inCh > 1 ? input[1][n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        // Split the input with a complementary 2-pole low-pass / high-pass pair.
        let v3 = dryL - ic2L;
        let v1 = a1 * ic1L + a2 * v3;
        let v2 = ic2L + a2 * ic1L + a3 * v3;
        ic1L = 2 * v1 - ic1L;
        ic2L = 2 * v2 - ic2L;
        const lowL = v2;
        const highL = dryL - lowL;

        v3 = dryR - ic2R;
        v1 = a1 * ic1R + a2 * v3;
        v2 = ic2R + a2 * ic1R + a3 * v3;
        ic1R = 2 * v1 - ic1R;
        ic2R = 2 * v2 - ic2R;
        const lowR = v2;
        const highR = dryR - lowR;

        // Only the selected band enters the half-speed loop buffer.
        const selL = bandLow ? lowL : highL;
        const selR = bandLow ? lowR : highR;
        ringL[write] = selL;
        ringR[write] = selR;
        write++;
        if (write >= size) write = 0;

        // Two overlapping loop grains read the ring at 0.5 samples per output sample.
        const elapsed = phase * L;
        const posCur = write - 1 - L - 0.5 * elapsed;
        const posPrev = write - 1 - 1.5 * L - 0.5 * elapsed;
        const curL = readRing(ringL, posCur);
        const curR = readRing(ringR, posCur);
        const prevL = readRing(ringL, posPrev);
        const prevR = readRing(ringR, posPrev);

        const smooth = clampNum(p.smooth ? p.smooth.values[n] : smoothBlock, 0, 1);
        const mix = clampNum(p.mix ? p.mix.values[n] : at('mix'), 0, 1);
        const wNew = (1 - smooth) * phase + smooth * Math.sin(phase * PI * 0.5);
        const wPrev = (1 - smooth) * (1 - phase) + smooth * Math.cos(phase * PI * 0.5);

        const wetSelL = curL * wNew + prevL * wPrev;
        const wetSelR = curR * wNew + prevR * wPrev;
        const wetL = wetSelL + (bandLow ? highL : lowL);
        const wetR = wetSelR + (bandLow ? highR : lowR);

        let finalL = dryL * (1 - mix) + wetL * mix;
        let finalR = dryR * (1 - mix) + wetR * mix;
        if (!Number.isFinite(finalL)) finalL = 0;
        if (!Number.isFinite(finalR)) finalR = 0;
        // Soft guard so layered window fades never clip.
        finalL = Math.tanh(finalL * 1.02) / 1.02;
        finalR = Math.tanh(finalR * 1.02) / 1.02;

        outL[n] = finalL;
        if (outR) outR[n] = finalR;

        phase += 1 / L;
        if (phase >= 1) phase -= 1;
        else if (phase < 0) phase = 0;
      }

      this._L = L;
      this._write = write;
      this._phase = phase;
      this._ic1L = ic1L;
      this._ic2L = ic2L;
      this._ic1R = ic1R;
      this._ic2R = ic2R;

      this._meter.phase = phase;
      this._meter.windowSec = L / sr;
      this._meter.band = bandLow ? 0 : 1;
      this._meter.mix = clampNum(p.mix ? p.mix.values[endSample - 1] : at('mix'), 0, 1);

      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              phase: this._meter.phase,
              windowSec: this._meter.windowSec,
              band: this._meter.band,
              mix: this._meter.mix,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdTimeMeltProcessor) {
    ModuleScope.PocketProdTimeMeltProcessor = PocketProdTimeMeltProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdTimeMeltProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdTimeMeltProcessor;
};

class PocketProdTimeMeltNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getTimeMeltProcessor, moduleId);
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
    this._meterState = { phase: 0, windowSec: 1, band: 0, mix: 1 };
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

const WINDOW_LABELS = ['1/16', '1/8', '1/4', '1/2', '1 Bar', '2 Bars'];
const WINDOW_BEATS = [0.25, 0.5, 1, 2, 4, 8];

export default class PocketProdTimeMeltPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdTimeMeltNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdTimeMeltNode(this);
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
      console.warn('TimeMelt GUI could not read parameters', err);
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

    const WINDOW_LABELS = ['1/16', '1/8', '1/4', '1/2', '1 Bar', '2 Bars'];
    const WINDOW_BEATS = [0.25, 0.5, 1, 2, 4, 8];
    let curWindow = Math.max(0, Math.min(5, Math.round(initial('window'))));
    let curBand = Math.max(0, Math.min(1, Math.round(initial('band'))));

    const plate = createFaceplate({
      title: 'TimeMelt',
      subtitle: '0.5× LOOP WINDOW',
      tagline: 'Sleek loop-window visualizer. Watch the half-speed playhead sweep across the frozen buffer.',
      accent: ACCENT,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: '1/2 Speed Trap Melody', values: { window: 4, tempo: 120, smooth: 0.35, band: 1, mix: 1 } },
        { name: 'Classic Half-Time', values: { window: 3, tempo: 120, smooth: 0.45, band: 1, mix: 1 } },
        { name: 'Quick Stutter', values: { window: 0, tempo: 120, smooth: 0.25, band: 0, mix: 0.85 } },
        { name: 'Tape Echo Loop', values: { window: 2, tempo: 120, smooth: 0.6, band: 0, mix: 0.75 } },
        { name: 'High Band Drift', values: { window: 4, tempo: 110, smooth: 0.55, band: 1, mix: 0.9 } },
        { name: 'Frozen Wash', values: { window: 5, tempo: 100, smooth: 0.8, band: 0, mix: 1 } },
        { name: 'Half-Time Drums', values: { window: 3, tempo: 120, smooth: 0.3, band: 0, mix: 0.92 } },
        { name: 'Slow Jam', values: { window: 5, tempo: 82, smooth: 0.7, band: 0, mix: 1 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'radial-gradient(120% 90% at 82% 0%, rgba(251,191,36,0.1), transparent 52%), radial-gradient(100% 80% at 10% 0%, rgba(56,189,248,0.18), transparent 58%), linear-gradient(160deg, #071019 0%, #03080d 52%, #07111a 100%)';

    ensureGuiStyles(
      'pp-tm-style',
      `.pp-tm-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(56,189,248,0.26);background:#040c14;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.42);}
.pp-tm-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(56,189,248,0.2);background:rgba(2,10,18,0.6);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-tm-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#e0f2fe;letter-spacing:0.04em;}
.pp-tm-tag{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fbbf24;letter-spacing:0.08em;}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-tm-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-tm-main';
    const readoutTag = document.createElement('span');
    readoutTag.className = 'pp-tm-tag';
    readout.append(readoutMain, readoutTag);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 200;
    canvas.className = 'pp-tm-canvas';
    canvas.setAttribute('aria-label', 'TimeMelt half-speed loop-window visualizer');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Loop Window'));
    const windowRow = createButtonRow(WINDOW_LABELS, curWindow, {
      accent: ACCENT,
      variant: 'key',
      columns: 3,
      ariaLabel: 'Loop window length',
      node,
      paramId: 'window',
      defaultIndex: Math.round(infos.get('window')?.defaultValue ?? 3),
      onChange: (index) => {
        curWindow = index;
        send('window', index);
        updateReadout();
      },
    });
    body.appendChild(windowRow.el);

    const bandRow = createButtonRow(['Low', 'High'], curBand, {
      accent: '#fbbf24',
      variant: 'pill',
      columns: 2,
      ariaLabel: 'Band split',
      node,
      paramId: 'band',
      defaultIndex: Math.round(infos.get('band')?.defaultValue ?? 0),
      onChange: (index) => {
        curBand = index;
        send('band', index);
        updateReadout();
      },
    });
    body.appendChild(bandRow.el);

    if (infos.get('tempo')) infos.get('tempo').format = (v) => `${Math.round(v)} BPM`;
    if (infos.get('smooth')) infos.get('smooth').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('mix')) infos.get('mix').format = (v) => `${Math.round(v * 100)}%`;

    body.appendChild(createSectionTitle('Sync & Blend'));
    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 3 });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { accent, size: 58, cap: 'obsidian' });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('tempo', ACCENT);
    addKnob('smooth', '#fbbf24');
    addKnob('mix', '#f2ede2');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const knob = rows.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };
    const windowSecFor = () => {
      const tempo = Math.max(70, Math.min(180, valueOf('tempo', 120)));
      return (60 / tempo) * (WINDOW_BEATS[curWindow] || 1);
    };
    const updateReadout = () => {
      const sec = windowSecFor();
      readoutMain.textContent = `WINDOW ${WINDOW_LABELS[curWindow]} · ${sec.toFixed(2)} s · ${Math.round(valueOf('tempo', 120))} BPM`;
      readoutTag.textContent = `${curBand === 0 ? 'LOW BAND' : 'HIGH BAND'} · 0.5×`;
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
      if (data.id === 'window') {
        curWindow = Math.max(0, Math.min(5, Math.round(value)));
        windowRow.setIndex(curWindow);
      } else if (data.id === 'band') {
        curBand = Math.max(0, Math.min(1, Math.round(value)));
        bandRow.setIndex(curBand);
      }
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let playPhase = 0;
    let t = 0;
    let lastNow = performance.now();

    const waveAt = (u, time) => {
      const base = Math.sin(u * Math.PI * 2 * 3 + time * 0.6) * 0.44
        + Math.sin(u * Math.PI * 2 * 7 - time * 0.4) * 0.2
        + Math.sin(u * Math.PI * 2 * 13 + 0.7) * 0.08;
      const env = 0.7 + 0.3 * Math.sin(u * Math.PI * 2 * 1.5 + time * 0.25);
      return base * env;
    };

    const draw = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000 || 0.016));
      lastNow = now;
      t += dt;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { phase: 0, windowSec: windowSecFor(), band: curBand, mix: 1 };
      const windowSec = Math.max(0.12, Number.isFinite(meter.windowSec) && meter.windowSec > 0.03 ? meter.windowSec : windowSecFor());
      // Half-speed loop sweep: one pass across the window takes 2x the window time.
      playPhase = (playPhase + dt / (2 * windowSec)) % 1;

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#081420');
      bg.addColorStop(0.55, '#040c14');
      bg.addColorStop(1, '#06101a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 22;
      const padR = 20;
      const padT = 28;
      const padB = 28;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const midY = padT + plotH / 2;

      // Faint oscilloscope grid.
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(56,189,248,0.08)';
      for (let i = 0; i <= 8; i++) {
        const x = padL + (plotW * i) / 8;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
        ctx.stroke();
      }
      for (let i = 0; i <= 4; i++) {
        const y = padT + (plotH * i) / 4;
        ctx.strokeStyle = i === 2 ? 'rgba(56,189,248,0.18)' : 'rgba(56,189,248,0.07)';
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
      }

      // Loop window glass panel.
      ctx.fillStyle = 'rgba(7, 27, 43, 0.55)';
      ctx.fillRect(padL, padT, plotW, plotH);
      ctx.strokeStyle = 'rgba(56,189,248,0.28)';
      ctx.strokeRect(padL + 0.5, padT + 0.5, plotW - 1, plotH - 1);

      // Buffer waveform (cyan) across the window.
      const drawWave = (offset, alpha, color, lineWidth, scale) => {
        ctx.beginPath();
        for (let i = 0; i <= 150; i++) {
          const u = i / 150;
          const x = padL + u * plotW;
          const y = midY + waveAt((u + offset) % 1, t) * plotH * 0.38 * scale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.globalAlpha = 1;
      };

      // Mirrored secondary waveform for depth.
      drawWave(playPhase * 0.5, 0.2, '#38bdf8', 1.4, 0.72);
      drawWave(0, 0.86, '#38bdf8', 2.1, 1.0);

      // Amber half-speed read head region and waveform portion.
      const px = padL + playPhase * plotW;
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, Math.max(0, px - padL), plotH);
      ctx.clip();
      ctx.fillStyle = 'rgba(251,191,36,0.08)';
      ctx.fillRect(padL, padT, plotW, plotH);
      drawWave(0, 0.95, '#fbbf24', 2.4, 1.0);
      ctx.restore();

      // Frozen segment boundary at the loop window end.
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(251,191,36,0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL + plotW, padT);
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Playhead (half-speed sweep).
      ctx.save();
      ctx.strokeStyle = 'rgba(255,231,163,0.95)';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = 'rgba(251,191,36,0.85)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + plotH);
      ctx.stroke();
      const wy = midY + waveAt(playPhase, t) * plotH * 0.38;
      ctx.beginPath();
      ctx.arc(px, wy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7e0';
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // Playhead cap.
      ctx.beginPath();
      ctx.moveTo(px - 5, padT - 5);
      ctx.lineTo(px + 5, padT - 5);
      ctx.lineTo(px, padT + 1);
      ctx.closePath();
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.restore();

      // Ghost 1x reference playhead ticks along bottom.
      const ghostX = padL + ((playPhase * 2) % 1) * plotW;
      ctx.strokeStyle = 'rgba(56,189,248,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ghostX, padT + plotH - 6);
      ctx.lineTo(ghostX, padT + plotH);
      ctx.stroke();

      // Labels.
      ctx.font = '700 9.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('LOOP WINDOW · 0.5× HALF-SPEED', padL, 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`${windowSec.toFixed(2)} s · ${WINDOW_LABELS[curWindow]}`, w - padR, 8);
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(125,211,252,0.74)';
      ctx.fillText('PHASE', padL, h - 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(253,224,71,0.85)';
      ctx.fillText(`${curBand === 0 ? 'LOW' : 'HIGH'} BAND · SWEEP ${Math.round(playPhase * 100)}%`, w - padR, h - 8);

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
