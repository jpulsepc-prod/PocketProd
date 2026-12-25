/**
 * PocketProd Tape Break - local WAM 2.0 turntable / tape-stop effect.
 * Ring-buffer varispeed playback with a stopped / spin-up state machine, selectable
 * linear-to-exponential brake curve, sub-drop oscillator and lo-fi low-pass sweep.
 * Dark charcoal tape-machine GUI with an interactive curve slope visualizer and a
 * large tactile STOP / BREAK button.
 * Source for /plugins/tape-break/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb7185';
const AMBER = '#fbbf24';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.tape-break',
  name: 'PocketProd Tape Break',
  vendor: 'PocketProd.',
  description: 'Turntable and tape-stop effect with pitch ramp, curve slope and lo-fi slowdown filter sweep.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'tape stop', 'turntable', 'pitch', 'brake', 'lofi'],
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
const getTapeBreakProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;

  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

  // Brake curve: speed factor 1 at p=0 down to 0 at p=1.
  const brake = (p, slope) => {
    if (p <= 0) return 1;
    if (p >= 1) return 0;
    if (slope < 0.02) return 1 - p;
    const k = slope * 6;
    const inv = 1 / (1 - Math.exp(-k));
    return (Math.exp(-k * p) - Math.exp(-k)) * inv;
  };

  class PocketProdTapeBreakProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        trigger: new WamParameterInfo('trigger', { type: 'float', label: 'Stop / Break', defaultValue: 0, minValue: 0, maxValue: 1, units: '' }),
        stopTime: new WamParameterInfo('stopTime', { type: 'float', label: 'Stop Time', defaultValue: 800, minValue: 10, maxValue: 4000, exponent: 0.5, units: 'ms' }),
        startTime: new WamParameterInfo('startTime', { type: 'float', label: 'Spin-Up Time', defaultValue: 600, minValue: 10, maxValue: 4000, exponent: 0.5, units: 'ms' }),
        slope: new WamParameterInfo('slope', { type: 'float', label: 'Curve Slope', defaultValue: 0.55, minValue: 0, maxValue: 1, units: '' }),
        subDrop: new WamParameterInfo('subDrop', { type: 'float', label: 'Sub-Drop', defaultValue: 0.45, minValue: 0, maxValue: 1, units: '' }),
        lofi: new WamParameterInfo('lofi', { type: 'float', label: 'Lo-Fi Filter', defaultValue: 0.4, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      let size = 64;
      const need = Math.ceil(sr * 4.3) + 2048;
      while (size < need) size <<= 1;
      this._size = size;
      this._mask = size - 1;
      this._ringL = new Float32Array(size);
      this._ringR = new Float32Array(size);
      this._write = 0;
      this._readPos = 0;
      this._mode = 0; // 0 play, 1 stopping, 2 spinning up, 3 stopped
      this._speed = 1;
      this._phase = 0;
      this._rampStart = 1;
      this._dryMix = 1;
      this._env = 0;
      this._subPhase = 0;
      this._ic1L = 0;
      this._ic2L = 0;
      this._ic1R = 0;
      this._ic2R = 0;
      this._meter = { speed: 1, mode: 0, trigger: 0, progress: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const v = (id) => p[id].values[startSample];
      const triggerOn = v('trigger') >= 0.5;
      const stopTimeMs = clampNum(v('stopTime'), 10, 4000);
      const startTimeMs = clampNum(v('startTime'), 10, 4000);
      const slope = clampNum(v('slope'), 0, 1);
      const subDrop = clampNum(v('subDrop'), 0, 1);
      const lofi = clampNum(v('lofi'), 0, 1);

      const hasInput = Boolean(input && input.length > 0);
      const inChannels = hasInput ? input.length : 0;
      const outChannels = Math.min(2, output.length);

      // Block-level trigger state transitions.
      let mode = this._mode;
      let phase = this._phase;
      let rampStart = this._rampStart;
      let readPos = this._readPos;
      let dryMix = this._dryMix;
      let speed = this._speed;
      let env = this._env;
      let subPhase = this._subPhase;
      let ic1L = this._ic1L;
      let ic2L = this._ic2L;
      let ic1R = this._ic1R;
      let ic2R = this._ic2R;
      let write = this._write;

      if (triggerOn && (mode === 0 || mode === 2)) {
        mode = 1;
        phase = 0;
        rampStart = speed;
        readPos = write;
      } else if (!triggerOn && (mode === 1 || mode === 3)) {
        const fromStopped = mode === 3;
        mode = 2;
        phase = 0;
        rampStart = fromStopped ? 0 : speed;
        readPos = write;
      }

      const stopInc = 1 / Math.max(1, (stopTimeMs / 1000) * sr);
      const startInc = 1 / Math.max(1, (startTimeMs / 1000) * sr);
      const dryCoef = 1 - Math.exp(-1 / (0.006 * sr));
      const envAttack = 1 - Math.exp(-1 / (0.005 * sr));
      const envRelease = 1 - Math.exp(-1 / (0.18 * sr));

      // Lo-fi low-pass sweep coefficients for this block (2-pole TPT SVF, Q = 0.8).
      const fc = clampNum(Math.min(sr * 0.45, 18000 * Math.pow(Math.max(speed, 0.005), 0.4 + lofi * 3.0)), 90, sr * 0.45);
      const g = Math.tan((Math.PI * fc) / sr);
      const k = 1.25;
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;

      const ringL = this._ringL;
      const ringR = this._ringR;
      const size = this._size;
      const mask = this._mask;
      const PI = Math.PI;

      for (let n = startSample; n < endSample; n++) {
        const rawL = hasInput ? input[0][n] : 0;
        const rawR = hasInput && inChannels > 1 ? input[1][n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        // Write the input into the ring buffer.
        const w = write;
        ringL[w] = dryL;
        ringR[w] = dryR;
        write = (w + 1) & mask;

        // Advance the ramp state for this sample.
        if (mode === 1) {
          phase += stopInc;
          if (phase >= 1) {
            phase = 1;
            speed = 0;
            mode = 3;
          } else {
            speed = rampStart * brake(phase, slope);
          }
        } else if (mode === 2) {
          phase += startInc;
          if (phase >= 1) {
            phase = 1;
            speed = 1;
            mode = 0;
          } else {
            speed = rampStart + (1 - rampStart) * (1 - brake(1 - phase, slope));
          }
        } else if (mode === 0) {
          speed = 1;
        } else {
          speed = 0;
        }

        const targetDry = mode === 0 ? 1 : 0;
        dryMix += (targetDry - dryMix) * dryCoef;
        if (dryMix > 0.999 && targetDry === 1) dryMix = 1;
        if (dryMix < 0.001 && targetDry === 0) dryMix = 0;

        // Wet ring-buffer varispeed path.
        let outL;
        let outR;
        if (mode === 0 && dryMix >= 0.999) {
          readPos = w;
          outL = dryL;
          outR = dryR;
        } else {
          const i0 = readPos | 0;
          const fr = readPos - i0;
          const i1 = (i0 + 1) & mask;
          const wetFade = speed <= 0.0005 ? 0 : Math.min(1, speed / 0.045);
          const wl = (ringL[i0] + (ringL[i1] - ringL[i0]) * fr) * wetFade;
          const wr = (ringR[i0] + (ringR[i1] - ringR[i0]) * fr) * wetFade;
          outL = dryL * dryMix + wl * (1 - dryMix);
          outR = dryR * dryMix + wr * (1 - dryMix);
          readPos += speed;
          if (readPos >= size) readPos -= size;
          if (!Number.isFinite(readPos)) readPos = w;
        }

        // Lo-fi low-pass sweep (transparent bypass while playing at full speed).
        if (mode === 0 && dryMix >= 0.999 && speed === 1) {
          ic1L = 0;
          ic2L = 0;
          ic1R = 0;
          ic2R = 0;
        } else {
          let v3 = outL - ic2L;
          let v1 = a1 * ic1L + a2 * v3;
          let v2 = ic2L + a2 * ic1L + a3 * v3;
          ic1L = 2 * v1 - ic1L;
          ic2L = 2 * v2 - ic2L;
          outL = v2;

          v3 = outR - ic2R;
          v1 = a1 * ic1R + a2 * v3;
          v2 = ic2R + a2 * ic1R + a3 * v3;
          ic1R = 2 * v1 - ic1R;
          ic2R = 2 * v2 - ic2R;
          outR = v2;
        }

        // Sub-drop sine oscillator that falls as the tape slows.
        const absIn = Math.max(Math.abs(dryL), Math.abs(dryR));
        env += (absIn > env ? envAttack : envRelease) * (absIn - env);
        subPhase += (28 + 46 * speed) / sr;
        if (subPhase >= 1) subPhase -= 1;
        const slow = 1 - speed;
        if (subDrop > 0.0001 && slow > 0.0005) {
          // Fade the sub-drop out as the tape reaches a full stop so STOPPED is silent.
          const subGain = subDrop * slow * Math.min(1, env * 1.8) * Math.min(1, speed * 12) * 0.75;
          if (subGain > 1e-6) {
            const sub = Math.sin(TAU * subPhase) * subGain;
            outL += sub;
            outR += sub;
          }
        }

        // Gentle output soft clip and guard against non-finite values.
        outL = Math.tanh(outL * 1.05) / 1.05;
        outR = Math.tanh(outR * 1.05) / 1.05;
        if (!Number.isFinite(outL)) outL = 0;
        if (!Number.isFinite(outR)) outR = 0;
        if (outChannels > 0) output[0][n] = outL;
        if (outChannels > 1) output[1][n] = outR;
      }

      this._write = write;
      this._readPos = readPos;
      this._mode = mode;
      this._speed = speed;
      this._phase = phase;
      this._rampStart = rampStart;
      this._dryMix = dryMix;
      this._env = env;
      this._subPhase = subPhase;
      this._ic1L = ic1L;
      this._ic2L = ic2L;
      this._ic1R = ic1R;
      this._ic2R = ic2R;

      this._meter.speed = speed;
      this._meter.mode = mode;
      this._meter.trigger = triggerOn ? 1 : 0;
      this._meter.progress = phase;

      this._blocks++;
      if (this._blocks >= 4) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              speed: this._meter.speed,
              mode: this._meter.mode,
              trigger: this._meter.trigger,
              progress: this._meter.progress,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdTapeBreakProcessor) {
    ModuleScope.PocketProdTapeBreakProcessor = PocketProdTapeBreakProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdTapeBreakProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdTapeBreakProcessor;
};

class PocketProdTapeBreakNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getTapeBreakProcessor, moduleId);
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
    this._meterState = { speed: 1, mode: 0, trigger: 0, progress: 0 };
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

const TAU = 6.283185307179586;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const brakeCurve = (p, slope) => {
  if (p <= 0) return 1;
  if (p >= 1) return 0;
  if (slope < 0.02) return 1 - p;
  const k = slope * 6;
  return (Math.exp(-k * p) - Math.exp(-k)) / (1 - Math.exp(-k));
};
const easeUpCurve = (p, slope) => 1 - brakeCurve(1 - p, slope);

const formatMs = (val) => (val < 1000 ? `${Math.round(val)} ms` : `${(val / 1000).toFixed(2)} s`);
const formatPct = (val) => `${Math.round(val * 100)}%`;

export default class PocketProdTapeBreakPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdTapeBreakNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdTapeBreakNode(this);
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
      console.warn('Tape Break GUI could not read parameters', err);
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

    let triggerOn = initial('trigger') >= 0.5;

    const plate = createFaceplate({
      title: 'Tape Break',
      subtitle: 'TURNTABLE BRAKE',
      tagline: 'Dark vinyl platter with physical brake. Hold STOP to slow the platter, release to spin back up.',
      accent: AMBER,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Quick Brake', values: { stopTime: 320, startTime: 450, slope: 0.65, subDrop: 0.35, lofi: 0.3 } },
        { name: 'Long Spin-Down', values: { stopTime: 1800, startTime: 1400, slope: 0.35, subDrop: 0.6, lofi: 0.45 } },
        { name: 'Vinyl Rumble', values: { stopTime: 900, startTime: 900, slope: 0.5, subDrop: 0.8, lofi: 0.65 } },
        { name: 'Deep Sub Drop', values: { stopTime: 1200, startTime: 700, slope: 0.75, subDrop: 0.95, lofi: 0.2 } },
        { name: 'Tape Stop', values: { stopTime: 700, startTime: 900, slope: 0.85, subDrop: 0.25, lofi: 0.85 } },
        { name: 'Slow Pitch Down', values: { stopTime: 2800, startTime: 2000, slope: 0.15, subDrop: 0.5, lofi: 0.55 } },
        { name: 'Instant Stop', values: { stopTime: 90, startTime: 120, slope: 0.9, subDrop: 0.1, lofi: 0.15 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'radial-gradient(120% 90% at 18% 0%, rgba(111, 36, 48, 0.3), transparent 55%), linear-gradient(160deg, #171114 0%, #090709 48%, #130f12 100%)';

    ensureGuiStyles(
      'pp-tb-style',
      `.pp-tb-stage{position:relative;width:100%;min-width:0;border-radius:3px;overflow:hidden;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}
.pp-tb-stage canvas{display:block;width:100%;height:auto;border:0 !important;border-radius:0 !important;box-shadow:none !important;}
.pp-tb-stop{position:absolute;left:27.5%;top:50%;transform:translate(-50%,-50%);width:15.5%;max-width:78px;min-width:46px;aspect-ratio:1/1;border-radius:50%;padding:0;border:1px solid #111315;background:radial-gradient(circle at 35% 28%, #FFE0BF 0%, #FF9A2E 18%, #FF8800 44%, #B85E00 74%, #3A2208 100%);color:#1B1205;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:clamp(8px,2.4vw,11px);font-weight:800;letter-spacing:0.08em;line-height:1.05;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;text-shadow:0 1px 0 rgba(255,255,255,0.25);box-shadow:inset 0 3px 8px rgba(255,255,255,0.3), inset 0 -7px 13px rgba(0,0,0,0.45), 0 0 0 4px rgba(255,136,0,0.14), 0 0 20px rgba(255,136,0,0.4), 0 8px 14px rgba(0,0,0,0.55);transition:transform 80ms ease, filter 80ms ease, box-shadow 120ms ease;}
.pp-tb-stop:hover{filter:brightness(1.08);}
.pp-tb-stop:focus-visible{outline:2px solid #FFB259;outline-offset:3px;}
.pp-tb-stop[aria-pressed="true"]{transform:translate(-50%,-50%) scale(0.94);background:radial-gradient(circle at 35% 28%, #ffffff 0%, #FFD2A6 15%, #FF9A2E 42%, #D96F00 78%, #2A1608 100%);box-shadow:inset 0 3px 9px rgba(255,255,255,0.45), inset 0 -6px 12px rgba(0,0,0,0.5), 0 0 0 5px rgba(255,180,90,0.22), 0 0 30px rgba(255,136,0,0.8), 0 4px 10px rgba(0,0,0,0.55);}
.pp-tb-stop small{display:block;font-size:0.62em;font-weight:700;letter-spacing:0.14em;opacity:0.82;margin-top:2px;}`
    );

    const stage = document.createElement('div');
    stage.className = 'pp-tb-stage';
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 220;
    canvas.setAttribute('aria-label', 'Tape Break spinning turntable platter');
    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'pp-tb-stop';
    stopBtn.setAttribute('aria-label', 'Stop and brake turntable');
    stopBtn.setAttribute('aria-pressed', String(triggerOn));
    stopBtn.innerHTML = '<span>STOP</span><small>HOLD</small>';
    stage.append(canvas, stopBtn);
    body.appendChild(stage);

    const paintStop = () => {
      stopBtn.setAttribute('aria-pressed', String(triggerOn));
      const small = stopBtn.querySelector('small');
      if (small) small.textContent = triggerOn ? 'BRAKE' : 'HOLD';
    };
    const setTrigger = (on) => {
      if (triggerOn === on) return;
      triggerOn = on;
      send('trigger', on ? 1 : 0);
      paintStop();
    };
    stopBtn.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      try { stopBtn.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
      setTrigger(true);
      event.preventDefault();
    });
    const releaseTrigger = () => setTrigger(false);
    stopBtn.addEventListener('pointerup', releaseTrigger);
    stopBtn.addEventListener('pointercancel', releaseTrigger);
    stopBtn.addEventListener('lostpointercapture', releaseTrigger);
    stopBtn.addEventListener('keydown', (event) => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      if (!event.repeat) setTrigger(true);
    });
    stopBtn.addEventListener('keyup', (event) => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      setTrigger(false);
    });
    paintStop();

    if (infos.get('stopTime')) infos.get('stopTime').format = (v) => `${Math.round(v)} ms`;
    if (infos.get('startTime')) infos.get('startTime').format = (v) => `${Math.round(v)} ms`;
    if (infos.get('slope')) infos.get('slope').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('subDrop')) infos.get('subDrop').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('lofi')) infos.get('lofi').format = (v) => `${Math.round(v * 100)}%`;

    body.appendChild(createSectionTitle('Brake Mechanics'));
    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 2 });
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
    addKnob('stopTime', '#fb7185');
    addKnob('startTime', '#fbbf24');
    addKnob('slope', '#fb923c');
    addKnob('subDrop', '#f472b6');
    addKnob('lofi', '#94a3b8');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const knob = rows.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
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
      if (data.id === 'trigger') {
        triggerOn = value >= 0.5;
        paintStop();
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let shownSpeed = triggerOn ? 0 : 1;
    let angle = 0;
    let t = 0;
    let lastNow = performance.now();
    let prevBrakeVisual = triggerOn;
    let sparkAccum = 0;
    const sparks = [];
    const spawnSpark = (ox, oy, boost) => {
      const a = Math.random() * Math.PI * 2;
      const speed = (50 + Math.random() * 130) * (0.7 + boost * 0.8);
      sparks.push({
        x: ox + (Math.random() - 0.5) * 14,
        y: oy + (Math.random() - 0.5) * 10,
        px: ox,
        py: oy,
        vx: Math.cos(a) * speed - 30,
        vy: Math.sin(a) * speed - 45,
        life: 0.28 + Math.random() * 0.42,
        maxLife: 0.7,
        size: 1 + Math.random() * 1.8,
        color: Math.random() < 0.35 ? '#FFF1D6' : Math.random() < 0.6 ? '#FFB259' : '#FF8800',
      });
      if (sparks.length > 120) sparks.shift();
    };

    const draw = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000 || 0.016));
      lastNow = now;
      t += dt;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { speed: triggerOn ? 0 : 1, mode: 0, trigger: triggerOn ? 1 : 0, progress: 0 };
      const mSpeed = Number.isFinite(meter.speed) ? clamp01(meter.speed) : triggerOn ? 0 : 1;
      const brakeActive = triggerOn || (Number.isFinite(meter.trigger) ? meter.trigger >= 0.5 : false);
      const targetSpeed = brakeActive ? 0 : 1;
      const stopMs = Math.max(10, valueOf('stopTime', 800));
      const startMs = Math.max(10, valueOf('startTime', 600));
      const rampSec = Math.max(0.03, (brakeActive ? stopMs : startMs) / 1000);
      const maxStep = dt / rampSec;
      const diff = targetSpeed - shownSpeed;
      if (Math.abs(diff) <= maxStep) shownSpeed = targetSpeed;
      else shownSpeed += Math.sign(diff) * maxStep;
      // Follow the live worklet speed when it is actively ramping so the visual stays in sync.
      if (Number.isFinite(meter.speed) && Math.abs(mSpeed - shownSpeed) > 0.08) {
        shownSpeed += (mSpeed - shownSpeed) * Math.min(1, dt * 10);
      }
      shownSpeed = clamp01(shownSpeed);
      const audio = getReactiveAudio(node);
      angle += dt * (0.1 + 8.2 * shownSpeed + audio.level * 1.1);
      const braking = brakeActive || (Number.isFinite(meter.mode) && Math.round(meter.mode) === 1);

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#171A1D');
      bg.addColorStop(0.55, '#0B0D0E');
      bg.addColorStop(1, '#121517');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.275;
      const cy = h * 0.5;
      const radius = Math.min(w * 0.205, h * 0.43);
      // Brake sparks: sparks fly from the brake contact while the platter spins down.
      const brakeX = cx + radius * 0.82;
      const brakeY = cy + radius * 0.62;
      if (braking) {
        sparkAccum += dt * (18 + 70 * Math.max(shownSpeed, 0.25) + audio.peak * 55);
        if (!prevBrakeVisual) sparkAccum += 10;
        while (sparkAccum >= 1) {
          sparkAccum -= 1;
          spawnSpark(brakeX, brakeY, Math.max(shownSpeed, audio.peak));
        }
      }
      prevBrakeVisual = braking;
      if (braking) {
        const glow = ctx.createRadialGradient(brakeX, brakeY, 1, brakeX, brakeY, 34 + audio.peak * 14);
        glow.addColorStop(0, `rgba(255,214,140,${0.42 + shownSpeed * 0.22})`);
        glow.addColorStop(0.45, 'rgba(251,146,60,0.2)');
        glow.addColorStop(1, 'rgba(251,146,60,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(brakeX, brakeY, 40 + audio.peak * 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Turntable deck shadow and platter rim.
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#1A1D20';
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const rim = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      rim.addColorStop(0, '#b9afaa');
      rim.addColorStop(0.28, '#4a4346');
      rim.addColorStop(0.55, '#968c88');
      rim.addColorStop(0.8, '#302b2d');
      rim.addColorStop(1, '#7d7470');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
      ctx.fill();

      const disc = ctx.createRadialGradient(cx - radius * 0.28, cy - radius * 0.3, 3, cx, cy, radius);
      disc.addColorStop(0, '#343034');
      disc.addColorStop(0.34, '#17161a');
      disc.addColorStop(0.7, '#0a090b');
      disc.addColorStop(0.93, '#161317');
      disc.addColorStop(1, '#070608');
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating vinyl grooves.
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * 0.16);
      for (let i = 0; i < 13; i++) {
        const rr = radius * (0.34 + i * 0.049);
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.075)' : 'rgba(255,255,255,0.035)';
        ctx.lineWidth = i % 3 === 0 ? 1.1 : 0.8;
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Rotating specular sheen wedges show physical speed.
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      // Reel spokes and strobe dots make slow-down clearly visible.
      ctx.strokeStyle = 'rgba(214,207,199,0.32)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.34, Math.sin(a) * radius * 0.34);
        ctx.lineTo(Math.cos(a) * radius * 0.8, Math.sin(a) * radius * 0.8);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.2;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,136,0,0.85)' : 'rgba(74,222,128,0.7)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * radius * 0.9, Math.sin(a) * radius * 0.9, i % 2 === 0 ? 2.4 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 3; i++) {
        const start = i * (Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius * 0.97, start, start + 0.34);
        ctx.closePath();
        const sweep = ctx.createLinearGradient(0, 0, Math.cos(start) * radius, Math.sin(start) * radius);
        sweep.addColorStop(0, 'rgba(255,244,230,0)');
        sweep.addColorStop(0.6, 'rgba(255,231,204,0.075)');
        sweep.addColorStop(1, 'rgba(255,231,204,0.015)');
        ctx.fillStyle = sweep;
        ctx.fill();
      }
      const glare = ctx.createLinearGradient(-radius, -radius, radius, radius);
      glare.addColorStop(0, 'rgba(255,255,255,0.12)');
      glare.addColorStop(0.35, 'rgba(255,255,255,0)');
      glare.addColorStop(0.7, 'rgba(255,255,255,0)');
      glare.addColorStop(1, 'rgba(255,255,255,0.06)');
      ctx.fillStyle = glare;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.98, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Audio-reactive groove glow ring.
      if (audio.level > 0.02 || audio.spring > 0.05) {
        ctx.save();
        ctx.strokeStyle = `rgba(253,186,116,${0.16 + audio.level * 0.3 + audio.spring * 0.25})`;
        ctx.lineWidth = 2 + Math.min(3.5, audio.spring * 2.5);
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 6 + audio.spring * 18;
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Center label ring around the physical STOP button.
      ctx.fillStyle = '#3A2A16';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.31, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,136,0,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.31, 0, Math.PI * 2);
      ctx.stroke();

      // Tonearm parked along the right edge of the platter.
      const armX = cx + radius + 26;
      const armTopY = cy - radius * 0.85;
      ctx.strokeStyle = 'rgba(214,207,199,0.62)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(armX + 10, armTopY - 10);
      ctx.lineTo(armX - 4, cy - radius * 0.2);
      ctx.stroke();
      ctx.fillStyle = '#8f8882';
      ctx.beginPath();
      ctx.arc(armX + 10, armTopY - 10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2ede2';
      ctx.fillRect(armX - 10, cy - radius * 0.24, 12, 13);

      // Live brake sparks and embers.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vy += 150 * dt;
        s.vx *= 1 - dt * 1.4;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const a = Math.min(1, s.life / s.maxLife * 1.8);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = a;
        ctx.lineWidth = s.size;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.restore();

      // Right-side speed telemetry.
      const ix = w * 0.5;
      const iw = w - ix - 18;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = '#FFB259';
      ctx.fillText('PLATTER SPEED', ix, 18);

      ctx.save();
      ctx.font = '800 36px "JetBrains Mono", ui-monospace, monospace';
      const speedColor = shownSpeed < 0.05 ? '#FF4D3D' : shownSpeed < 0.6 ? '#FF8800' : '#4ADE80';
      ctx.shadowColor = speedColor;
      ctx.shadowBlur = 12;
      ctx.fillStyle = speedColor;
      ctx.fillText(`${Math.round(shownSpeed * 100)}%`, ix, 34);
      ctx.restore();

      let modeLabel = 'PLAY';
      let modeColor = '#4ADE80';
      const rawMode = Number.isFinite(meter.mode) ? Math.round(meter.mode) : 0;
      if (rawMode === 1) { modeLabel = 'BRAKING'; modeColor = '#FF8800'; }
      else if (rawMode === 2) { modeLabel = 'STOPPED'; modeColor = '#FF4D3D'; }
      else if (rawMode === 3) { modeLabel = 'SPIN UP'; modeColor = '#FFB259'; }
      else if (brakeActive) { modeLabel = 'BRAKING'; modeColor = '#FF8800'; }
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      const pillW = 74;
      ctx.fillStyle = modeColor + '22';
      ctx.strokeStyle = modeColor + '88';
      ctx.lineWidth = 1;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(ix, 82, pillW, 20, 10);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(ix, 82, pillW, 20);
        ctx.strokeRect(ix, 82, pillW, 20);
      }
      ctx.fillStyle = modeColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(modeLabel, ix + pillW / 2, 92.5);

      const pitch = shownSpeed > 0.004 ? 12 * Math.log2(shownSpeed) : -60;
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(242,237,226,0.82)';
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(shownSpeed > 0.004 ? `${pitch >= 0 ? '+' : ''}${pitch.toFixed(1)} st` : '∞ drop', w - 18, 92);

      // Speed rail.
      const railY = 122;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(ix, railY, iw, 8);
      const fillW = Math.max(2, iw * shownSpeed);
      const railGrad = ctx.createLinearGradient(ix, 0, ix + iw, 0);
      railGrad.addColorStop(0, '#FF8800');
      railGrad.addColorStop(0.55, '#FFB259');
      railGrad.addColorStop(1, '#4ADE80');
      ctx.save();
      ctx.shadowColor = shownSpeed < 0.05 ? 'rgba(255,77,61,0.8)' : 'rgba(74,222,128,0.55)';
      ctx.shadowBlur = 9;
      ctx.fillStyle = railGrad;
      ctx.fillRect(ix, railY, fillW, 8);
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (let i = 1; i < 10; i++) ctx.fillRect(ix + (iw * i) / 10, railY, 1, 8);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(168,160,150,0.9)';
      ctx.fillText('33⅓ RPM · RING BUFFER VARISPEED', ix, 140);
      ctx.fillStyle = '#FFB259';
      ctx.fillText(`STOP ${Math.round(stopMs)} ms · START ${Math.round(startMs)} ms`, ix, 158);

      const barW = iw / 5;
      const vals = [valueOf('slope', 0.55), valueOf('subDrop', 0.45), valueOf('lofi', 0.4)];
      const labels = ['SLOPE', 'SUB', 'LO-FI'];
      const colors = ['#FF8800', '#4ADE80', '#9AA5AE'];
      for (let i = 0; i < 3; i++) {
        const bx = ix + i * barW;
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(bx, 184, barW - 10, 5);
        ctx.fillStyle = colors[i];
        ctx.fillRect(bx, 184, (barW - 10) * clamp01(vals[i]), 5);
        ctx.fillStyle = 'rgba(168,160,150,0.72)';
        ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(labels[i], bx, 194);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    root.disconnectGui = () => {
      alive = false;
      cancelAnimationFrame(raf);
      node.removeEventListener('wam-automation', onAutomation);
      stopBtn.removeEventListener('pointerup', releaseTrigger);
      stopBtn.removeEventListener('pointercancel', releaseTrigger);
      stopBtn.removeEventListener('lostpointercapture', releaseTrigger);
    };
    return root;
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
