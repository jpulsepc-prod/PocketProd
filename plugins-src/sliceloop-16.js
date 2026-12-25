/**
 * PocketProd SliceLoop 16 - local WAM 2.0 tempo-synced 16-step buffer slicer.
 * Each 1/16-note step triggers Normal, Reverse, 1/32 Stutter, Tape Stop or
 * Bandpass Filter. Lime studio GUI with a 16-step pad and live slice display.
 * Source for /plugins/sliceloop-16/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#a3e635';
const STEP_CHOICES = ['Normal', 'Reverse', '1/32 Stutter', 'Tape Stop', 'Bandpass Filter'];
const STEP_SHORT = ['N', 'REV', '1/32', 'STOP', 'BP'];
const STEP_COLORS = ['#94a3b8', '#f472b6', '#fbbf24', '#fb923c', '#38bdf8'];
const DEFAULT_STEPS = [0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 3, 0, 4];

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.sliceloop-16',
  name: 'PocketProd SliceLoop 16',
  vendor: 'PocketProd.',
  description: 'Tempo-synced 16-step buffer slicer with Normal, Reverse, 1/32 Stutter, Tape Stop and Bandpass Filter effects per step.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'slicer', 'glitch', 'stutter', 'reverse', 'tape stop', 'looperator', '16 step'],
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
const getSliceLoop16Processor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const DEFAULT_STEPS = [0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 3, 0, 4];
  const STEP_CHOICES = ['Normal', 'Reverse', '1/32 Stutter', 'Tape Stop', 'Bandpass Filter'];
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const softLimit = (x) => {
    if (x > 1) return 1 + Math.tanh(x - 1) * 0.15;
    if (x < -1) return -1 - Math.tanh(-x - 1) * 0.15;
    return x;
  };

  class PocketProdSliceLoop16Processor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      const params = {
        tempo: new WamParameterInfo('tempo', { type: 'float', label: 'Tempo (Sync)', defaultValue: 120, minValue: 70, maxValue: 180, exponent: 0.4, units: 'BPM' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
      for (let i = 0; i < 16; i++) {
        params['s' + i] = new WamParameterInfo('s' + i, { type: 'choice', label: 'Step ' + (i + 1), defaultValue: DEFAULT_STEPS[i], minValue: 0, maxValue: 4, choices: STEP_CHOICES });
      }
      return params;
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      const size = Math.ceil(sr * 1.8) + 64;
      this._size = size;
      this._ringL = new Float32Array(size);
      this._ringR = new Float32Array(size);
      this._write = 0;
      this._stepPos = 0;
      this._stepK = 0;
      this._stepStart = 0;
      this._stopPos = -1;
      this._lastIdx = -1;
      this._lastMode = -1;
      this._ramp = 0;
      this._lastOutL = 0;
      this._lastOutR = 0;
      this._ic1L = 0;
      this._ic2L = 0;
      this._ic1R = 0;
      this._ic2R = 0;
      this._blocks = 0;
      this._meter = { step: 0, phase: 0, mode: 0 };
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const tempo = clampNum(at('tempo'), 70, 180);
      const mix = clampNum(at('mix'), 0, 1);
      const stepSamples = Math.max(32, (sr * (60 / tempo)) / 4);
      const stepInc = 1 / stepSamples;
      const sliceSamples = Math.max(16, Math.floor(stepSamples * 0.5));
      const modes = this._modes || (this._modes = new Int8Array(16));
      for (let i = 0; i < 16; i++) {
        const id = 's' + i;
        const v = p[id] ? p[id].values[startSample] : DEFAULT_STEPS[i];
        modes[i] = clampNum(Math.round(Number.isFinite(v) ? v : DEFAULT_STEPS[i]), 0, 4);
      }

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const ringL = this._ringL;
      const ringR = this._ringR;
      const ringSize = this._size;
      let write = this._write;
      let stepPos = this._stepPos;
      let stepK = this._stepK;
      let stepStart = this._stepStart;
      let stopPos = this._stopPos;
      let lastIdx = this._lastIdx;
      let lastMode = this._lastMode;
      let ramp = this._ramp;
      let lastOutL = this._lastOutL;
      let lastOutR = this._lastOutR;
      let ic1L = this._ic1L, ic2L = this._ic2L, ic1R = this._ic1R, ic2R = this._ic2R;
      let a1B = 1, a2B = 0, a3B = 0;
      let coefTick = 0;

      const readRing = (buf, pos) => {
        let q = pos % ringSize;
        if (q < 0) q += ringSize;
        const i0 = q | 0;
        const fr = q - i0;
        const i1 = i0 + 1 >= ringSize ? 0 : i0 + 1;
        const s0 = buf[i0];
        const s1 = buf[i1];
        return s0 + (s1 - s0) * fr;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        const floorPos = Math.floor(stepPos);
        const idx = ((floorPos % 16) + 16) % 16;
        const frac = stepPos - floorPos;
        const mode = modes[idx];
        const newStep = idx !== lastIdx;
        if (newStep) {
          lastIdx = idx;
          stepK = 0;
          stepStart = write;
          stopPos = write - 1;
          ramp = 48;
          lastMode = mode;
          if (mode === 4) { ic1L = 0; ic2L = 0; ic1R = 0; ic2R = 0; coefTick = 0; }
        } else if (mode !== lastMode) {
          lastMode = mode;
          stopPos = write - 1;
          ramp = 48;
          if (mode === 4) { ic1L = 0; ic2L = 0; ic1R = 0; ic2R = 0; coefTick = 0; }
        }

        // Record the live input in the slice ring buffer before reading.
        ringL[write] = dryL;
        ringR[write] = dryR;

        let fxL = dryL;
        let fxR = dryR;
        if (mode === 1) {
          const rp = stepStart - 1 - stepK;
          fxL = readRing(ringL, rp);
          fxR = readRing(ringR, rp);
        } else if (mode === 2) {
          const rp = stepStart + (stepK % sliceSamples);
          fxL = readRing(ringL, rp);
          fxR = readRing(ringR, rp);
        } else if (mode === 3) {
          const speed = Math.pow(Math.max(0, 1 - frac), 1.7);
          fxL = readRing(ringL, stopPos);
          fxR = readRing(ringR, stopPos);
          stopPos += speed;
          const fade = 1 - frac * frac * frac;
          fxL *= fade;
          fxR *= fade;
        } else if (mode === 4) {
          if ((coefTick++ & 7) === 0) {
            const freq = clampNum(500 * Math.pow(8.4, frac), 120, Math.min(9000, sr * 0.42));
            const g = Math.tan((PI * freq) / sr);
            const k = 0.45;
            a1B = 1 / (1 + g * (g + k));
            a2B = g * a1B;
            a3B = g * a2B;
          }
          let v3 = dryL - ic2L;
          let v1 = a1B * ic1L + a2B * v3;
          let v2 = ic2L + a2B * ic1L + a3B * v3;
          ic1L = 2 * v1 - ic1L;
          ic2L = 2 * v2 - ic2L;
          fxL = v1 * 1.3;
          v3 = dryR - ic2R;
          v1 = a1B * ic1R + a2B * v3;
          v2 = ic2R + a2B * ic1R + a3B * v3;
          ic1R = 2 * v1 - ic1R;
          ic2R = 2 * v2 - ic2R;
          fxR = v1 * 1.3;
        }

        let finalL = dryL * (1 - mix) + fxL * mix;
        let finalR = dryR * (1 - mix) + fxR * mix;
        if (ramp > 0) {
          const alpha = 1 - ramp / 48;
          finalL = lastOutL + (finalL - lastOutL) * alpha;
          finalR = lastOutR + (finalR - lastOutR) * alpha;
          ramp--;
        }
        if (!Number.isFinite(finalL)) finalL = 0;
        if (!Number.isFinite(finalR)) finalR = 0;
        finalL = softLimit(finalL);
        finalR = softLimit(finalR);
        outL[n] = finalL;
        if (outR) outR[n] = finalR;
        lastOutL = finalL;
        lastOutR = finalR;

        write++;
        if (write >= ringSize) write = 0;
        stepK++;
        stepPos += stepInc;
        if (stepPos >= 16) stepPos -= 16;
      }

      this._write = write;
      this._stepPos = stepPos;
      this._stepK = stepK;
      this._stepStart = stepStart;
      this._stopPos = stopPos;
      this._lastIdx = lastIdx;
      this._lastMode = lastMode;
      this._ramp = ramp;
      this._lastOutL = lastOutL;
      this._lastOutR = lastOutR;
      this._ic1L = ic1L; this._ic2L = ic2L; this._ic1R = ic1R; this._ic2R = ic2R;
      const fpos = Math.floor(stepPos);
      const mStep = ((fpos % 16) + 16) % 16;
      const mPhase = stepPos - fpos;
      this._meter = { step: mStep, phase: mPhase, mode: lastMode };
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { step: mStep, phase: mPhase, mode: lastMode } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdSliceLoop16Processor) {
    ModuleScope.PocketProdSliceLoop16Processor = PocketProdSliceLoop16Processor;
    try {
      worklet.registerProcessor(moduleId, PocketProdSliceLoop16Processor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdSliceLoop16Processor;
};

class PocketProdSliceLoop16Node extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getSliceLoop16Processor, moduleId);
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
    this._meterState = { step: 0, phase: 0, mode: 0 };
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

export default class PocketProdSliceLoop16Plugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdSliceLoop16Node.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdSliceLoop16Node(this);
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
      console.warn('SliceLoop 16 GUI could not read parameters', err);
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
    const sendMany = (patch) => {
      const payload = {};
      for (const [id, value] of Object.entries(patch)) {
        if (!infos.get(id) || !Number.isFinite(value)) continue;
        payload[id] = { id, value, normalized: false };
      }
      if (Object.keys(payload).length === 0) return;
      Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
    };
    const send = (id, value) => sendMany({ [id]: value });
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    const steps = [];
    for (let i = 0; i < 16; i++) {
      const id = 's' + i;
      const rawVal = values[id]?.value;
      const fallback = infos.has(id) ? infos.get(id).defaultValue : DEFAULT_STEPS[i];
      steps.push(Math.max(0, Math.min(4, Math.round(Number.isFinite(rawVal) ? rawVal : fallback))));
    }
    let selectedStep = 0;
    let activePreset = 0;
    const SLICE_PRESETS = [
      { name: 'Classic', steps: [0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 3, 0, 4] },
      { name: 'Stutter', steps: [0, 2, 2, 2, 0, 2, 2, 2, 0, 2, 2, 2, 0, 2, 2, 2] },
      { name: 'Reverse', steps: [1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0] },
      { name: 'Filter', steps: [4, 4, 0, 4, 0, 4, 4, 0, 4, 0, 4, 4, 0, 4, 0, 4] },
    ];
    const BAR_HEIGHT = [0.36, 0.62, 0.9, 0.74, 0.52];

    const plate = createFaceplate({
      title: 'SliceLoop 16',
      subtitle: 'BUFFER SLICER',
      tagline: 'Touch-editable 16-step buffer slicer with glowing neon step bars, playhead sync and instant pattern thumbnails.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Classic', values: { tempo: 120, mix: 1, s0: 0, s1: 0, s2: 1, s3: 0, s4: 0, s5: 2, s6: 0, s7: 0, s8: 0, s9: 0, s10: 1, s11: 0, s12: 0, s13: 3, s14: 0, s15: 4 } },
        { name: 'Stutter', values: { tempo: 120, mix: 1, s0: 0, s1: 2, s2: 2, s3: 2, s4: 0, s5: 2, s6: 2, s7: 2, s8: 0, s9: 2, s10: 2, s11: 2, s12: 0, s13: 2, s14: 2, s15: 2 } },
        { name: 'Reverse Swell', values: { tempo: 120, mix: 0.9, s0: 1, s1: 0, s2: 1, s3: 0, s4: 0, s5: 1, s6: 0, s7: 0, s8: 1, s9: 0, s10: 1, s11: 0, s12: 0, s13: 1, s14: 0, s15: 0 } },
        { name: 'Filter Chop', values: { tempo: 120, mix: 0.9, s0: 4, s1: 4, s2: 0, s3: 4, s4: 0, s5: 4, s6: 4, s7: 0, s8: 4, s9: 0, s10: 4, s11: 4, s12: 0, s13: 4, s14: 0, s15: 4 } },
        { name: 'Tape Stop Hits', values: { tempo: 120, mix: 1, s0: 0, s1: 3, s2: 0, s3: 0, s4: 1, s5: 0, s6: 3, s7: 0, s8: 0, s9: 3, s10: 0, s11: 2, s12: 0, s13: 3, s14: 0, s15: 4 } },
        { name: 'Glitch Fill', values: { tempo: 120, mix: 1, s0: 0, s1: 0, s2: 2, s3: 2, s4: 0, s5: 2, s6: 0, s7: 1, s8: 1, s9: 0, s10: 2, s11: 2, s12: 3, s13: 2, s14: 4, s15: 2 } },
        { name: '1/4 Slice', values: { tempo: 120, mix: 0.95, s0: 0, s1: 0, s2: 0, s3: 0, s4: 4, s5: 0, s6: 1, s7: 0, s8: 0, s9: 0, s10: 0, s11: 0, s12: 4, s13: 0, s14: 1, s15: 0 } },
        { name: 'Gate Chop', values: { tempo: 120, mix: 1, s0: 0, s1: 3, s2: 0, s3: 3, s4: 0, s5: 0, s6: 3, s7: 0, s8: 3, s9: 0, s10: 0, s11: 3, s12: 0, s13: 3, s14: 0, s15: 4 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'radial-gradient(120% 90% at 22% 0%, rgba(77, 124, 15, 0.28), transparent 58%), linear-gradient(160deg, #111a0d 0%, #070a05 52%, #0d140a 100%)';

    ensureGuiStyles(
      'pp-sl16-style',
      `.pp-sl16-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(163,230,53,0.24);background:#070b05;touch-action:none;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.4);}
.pp-sl16-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-width:0;}
.pp-sl16-preset{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;min-height:52px;padding:4px 3px 3px;border:1px solid rgba(255,255,255,0.1);border-radius:9px;background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18));color:#b6c6a4;font-family:inherit;font-size:8px;font-weight:700;cursor:pointer;touch-action:manipulation;overflow:hidden;}
.pp-sl16-preset canvas{display:block;width:100%;height:22px;border-radius:4px;background:rgba(0,0,0,0.35);}
.pp-sl16-preset span{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;}
.pp-sl16-preset[aria-pressed="true"]{border-color:#a3e635;color:#f7fee7;background:linear-gradient(180deg, rgba(163,230,53,0.22), rgba(54,83,20,0.24));box-shadow:0 0 12px rgba(163,230,53,0.26), inset 0 1px 0 rgba(255,255,255,0.2);}
.pp-sl16-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(163,230,53,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-sl16-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#ecfccb;}
.pp-sl16-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#bef264;letter-spacing:0.06em;}`,
    );

    const strip = document.createElement('div');
    strip.className = 'pp-sl16-strip';
    const stripMain = document.createElement('span');
    const stripTag = document.createElement('span');
    strip.append(stripMain, stripTag);
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 214;
    canvas.className = 'pp-sl16-canvas';
    canvas.setAttribute('aria-label', 'SliceLoop 16 touch-editable 16-step bar editor');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Pattern Thumbnails'));
    const presetRow = document.createElement('div');
    presetRow.className = 'pp-sl16-presets';
    const presetButtons = [];
    const paintPresets = () => {
      presetButtons.forEach((entry, idx) => entry.btn.setAttribute('aria-pressed', String(idx === activePreset)));
    };
    SLICE_PRESETS.forEach((preset, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-sl16-preset';
      btn.title = preset.name;
      btn.setAttribute('aria-label', `${preset.name} slice pattern`);
      const thumb = document.createElement('canvas');
      thumb.width = 96;
      thumb.height = 28;
      const label = document.createElement('span');
      label.textContent = preset.name;
      btn.append(thumb, label);
      const tctx = thumb.getContext('2d');
      if (tctx) {
        const tw = thumb.width;
        const th = thumb.height;
        tctx.clearRect(0, 0, tw, th);
        tctx.fillStyle = 'rgba(163,230,53,0.07)';
        tctx.fillRect(0, 0, tw, th);
        for (let i = 0; i < 16; i++) {
          const mode = preset.steps[i];
          const bh = 3 + BAR_HEIGHT[mode] * (th - 6);
          const x = 3 + i * ((tw - 6) / 16);
          const bw = (tw - 6) / 16 - 1.4;
          tctx.fillStyle = STEP_COLORS[mode];
          tctx.globalAlpha = mode === 0 ? 0.4 : 0.95;
          tctx.fillRect(x, th - 2 - bh, bw, bh);
        }
        tctx.globalAlpha = 1;
      }
      btn.addEventListener('click', () => {
        activePreset = index;
        for (let i = 0; i < 16; i++) steps[i] = preset.steps[i];
        selectedStep = 0;
        const patch = {};
        for (let i = 0; i < 16; i++) patch[`s${i}`] = steps[i];
        sendMany(patch);
        modeRow.setIndex(steps[selectedStep]);
        syncStepRows();
        modeTitle.textContent = `Step ${String(selectedStep + 1).padStart(2, '0')} Mode`;
        paintPresets();
        updateStrip();
      });
      presetButtons.push({ btn });
      presetRow.appendChild(btn);
    });
    body.appendChild(presetRow);

    const modeTitle = createSectionTitle('Step 01 Mode');
    body.appendChild(modeTitle);
    const modeRow = createButtonRow(STEP_SHORT, steps[selectedStep], {
      accent: ACCENT,
      variant: 'key',
      columns: 5,
      ariaLabel: 'Selected step mode',
      onChange: (index) => {
        steps[selectedStep] = index;
        activePreset = -1;
        send('s' + selectedStep, index);
        syncStepRows();
        paintPresets();
        updateStrip();
      },
    });
    body.appendChild(modeRow.el);

    // Hidden per-step proxy rows: let the built-in preset bar read and apply every step parameter.
    const stepRows = steps.map((value, idx) => createButtonRow(STEP_SHORT, value, {
      accent: ACCENT,
      variant: 'key',
      columns: 5,
      ariaLabel: `Step ${idx + 1} mode`,
      node,
      paramId: `s${idx}`,
      defaultIndex: Math.round(infos.get(`s${idx}`)?.defaultValue ?? value),
      onChange: (index) => {
        steps[idx] = index;
        activePreset = -1;
        if (idx === selectedStep) modeRow.setIndex(index);
        paintPresets();
        updateStrip();
      },
    }));
    const syncStepRows = () => {
      for (let i = 0; i < stepRows.length; i++) stepRows[i].setIndex(steps[i]);
    };

    if (infos.get('tempo')) infos.get('tempo').format = (v) => `${Math.round(v)} BPM`;
    if (infos.get('mix')) infos.get('mix').format = (v) => `${Math.round(v * 100)}%`;

    body.appendChild(createSectionTitle('Transport'));
    const grid = createGrid(2, { gap: '6px 8px' });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { accent, size: 62, cap: 'obsidian' });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('tempo', ACCENT);
    addKnob('mix', '#f2ede2');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const knob = rows.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };
    const updateStrip = () => {
      stripMain.textContent = `${Math.round(valueOf('tempo', 120))} BPM · STEP ${String(selectedStep + 1).padStart(2, '0')} ${STEP_CHOICES[steps[selectedStep]].toUpperCase()}`;
      stripTag.textContent = activePreset >= 0 ? SLICE_PRESETS[activePreset].name.toUpperCase() : 'CUSTOM';
    };
    updateStrip();
    paintPresets();

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      if (/^s\d+$/.test(data.id)) {
        const idx = parseInt(data.id.slice(1), 10);
        if (idx >= 0 && idx < 16) {
          steps[idx] = Math.max(0, Math.min(4, Math.round(value)));
          activePreset = -1;
          stepRows[idx].setIndex(steps[idx]);
          if (idx === selectedStep) modeRow.setIndex(steps[idx]);
          paintPresets();
          updateStrip();
        }
        return;
      }
      for (const item of controls) {
        if (item.id === data.id) item.knob.setFromCode(value);
      }
      updateStrip();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    const PAD_L = 18;
    const PAD_R = 18;
    const PAD_T = 24;
    const PAD_B = 34;
    let dragging = false;
    let dragMode = 0;
    let dragLast = -1;
    let raf = 0;
    let alive = true;
    let shownPhase = 0;
    let lastStep = -1;
    let paintCount = 0;

    const colFromEvent = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      const plotW = canvas.width - PAD_L - PAD_R;
      const idx = Math.floor(((x - PAD_L) / plotW) * 16);
      return idx >= 0 && idx < 16 ? idx : -1;
    };
    const applyStepMode = (idx) => {
      if (idx < 0 || idx >= 16) return;
      if (steps[idx] === dragMode) return;
      steps[idx] = dragMode;
      activePreset = -1;
      stepRows[idx].setIndex(dragMode);
      send('s' + idx, dragMode);
      if (idx === selectedStep) modeRow.setIndex(dragMode);
      paintPresets();
      updateStrip();
    };
    const onPointerDown = (event) => {
      const idx = colFromEvent(event);
      if (idx < 0) return;
      selectedStep = idx;
      dragMode = (steps[idx] + 1) % 5;
      steps[idx] = dragMode;
      activePreset = -1;
      stepRows[idx].setIndex(dragMode);
      dragLast = idx;
      dragging = true;
      try { canvas.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
      send('s' + idx, dragMode);
      modeRow.setIndex(dragMode);
      modeTitle.textContent = `Step ${String(idx + 1).padStart(2, '0')} Mode`;
      paintPresets();
      updateStrip();
      event.preventDefault();
    };
    const onPointerMove = (event) => {
      if (!dragging) return;
      const idx = colFromEvent(event);
      if (idx < 0 || idx === dragLast) return;
      dragLast = idx;
      applyStepMode(idx);
      event.preventDefault();
    };
    const onPointerUp = () => {
      dragging = false;
      dragLast = -1;
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    const draw = () => {
      if (!alive) return;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { step: 0, phase: 0, mode: 0 };
      const mStep = Number.isFinite(meter.step) ? ((Math.round(meter.step) % 16) + 16) % 16 : 0;
      const mPhase = clamp01(meter.phase);
      let diff = mPhase - shownPhase;
      if (diff < -0.5) diff += 1;
      else if (diff > 0.5) diff -= 1;
      shownPhase = (shownPhase + diff * 0.35 + 1) % 1;
      if (mStep !== lastStep) {
        lastStep = mStep;
        if (paintCount++ % 12 === 0) updateStrip();
      }

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#101a0c');
      bg.addColorStop(0.55, '#070b05');
      bg.addColorStop(1, '#0c1309');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const plotW = w - PAD_L - PAD_R;
      const plotH = h - PAD_T - PAD_B;
      const colW = plotW / 16;
      const baseY = PAD_T + plotH;

      // Guide grid every 4 steps.
      for (let i = 0; i <= 4; i++) {
        const x = PAD_L + (plotW * i) / 4;
        ctx.strokeStyle = i === 0 || i === 4 ? 'rgba(163,230,53,0.28)' : 'rgba(163,230,53,0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, PAD_T);
        ctx.lineTo(x, PAD_T + plotH);
        ctx.stroke();
      }
      for (let i = 0; i <= 2; i++) {
        const y = PAD_T + (plotH * i) / 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.055)';
        ctx.beginPath();
        ctx.moveTo(PAD_L, y);
        ctx.lineTo(PAD_L + plotW, y);
        ctx.stroke();
      }

      // Active column wash.
      ctx.fillStyle = 'rgba(163,230,53,0.1)';
      ctx.fillRect(PAD_L + mStep * colW, PAD_T, colW, plotH);

      for (let i = 0; i < 16; i++) {
        const mode = steps[i];
        const color = STEP_COLORS[mode];
        const bh = Math.max(4, BAR_HEIGHT[mode] * (plotH - 10));
        const x = PAD_L + i * colW + 2.5;
        const bw = Math.max(2, colW - 5);
        const y = baseY - bh;
        const selected = i === selectedStep;
        const active = i === mStep;

        ctx.save();
        ctx.shadowColor = mode === 0 ? 'rgba(148,163,184,0.3)' : color;
        ctx.shadowBlur = active ? 15 : mode === 0 ? 3 : 8;
        const grad = ctx.createLinearGradient(0, y, 0, baseY);
        const alpha = mode === 0 ? 0.45 : 1;
        grad.addColorStop(0, color);
        grad.addColorStop(0.4, color);
        grad.addColorStop(1, 'rgba(8,12,7,0.35)');
        ctx.globalAlpha = alpha;
        ctx.fillStyle = grad;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(x, y, bw, bh, Math.min(4, bw / 2));
          ctx.fill();
        } else {
          ctx.fillRect(x, y, bw, bh);
        }
        ctx.restore();

        // Neon top line and label.
        ctx.fillStyle = mode === 0 ? 'rgba(226,232,240,0.65)' : 'rgba(255,255,255,0.94)';
        ctx.fillRect(x + 1, y + 0.5, Math.max(1, bw - 2), 1.5);
        ctx.font = '700 6.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = mode === 0 ? 'rgba(203,213,225,0.72)' : '#ffffff';
        ctx.fillText(STEP_SHORT[mode], PAD_L + (i + 0.5) * colW, baseY + 5);
        if (selected) {
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(PAD_L + i * colW + 1, PAD_T + 1, colW - 2, plotH - 2);
        }
      }

      // Playhead cursor.
      const cursorX = PAD_L + ((mStep + shownPhase) / 16) * plotW;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 1.7;
      ctx.shadowColor = 'rgba(247,254,231,0.8)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(cursorX, PAD_T);
      ctx.lineTo(cursorX, PAD_T + plotH);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cursorX, PAD_T, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#f7fee7';
      ctx.fill();
      ctx.restore();

      ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#bef264';
      ctx.fillText('16-STEP NEON SLICER · TAP / DRAG TO CYCLE MODE', PAD_L, 7);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ecfccb';
      ctx.fillText(`STEP ${String(mStep + 1).padStart(2, '0')} · ${STEP_CHOICES[steps[mStep]].toUpperCase()}`, w - PAD_R, 7);
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(190,242,100,0.72)';
      ctx.fillText(`SELECTED ${String(selectedStep + 1).padStart(2, '0')} · ${STEP_CHOICES[steps[selectedStep]].toUpperCase()}`, PAD_L, h - 5);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(236,252,203,0.75)';
      ctx.fillText(`${Math.round(valueOf('tempo', 120))} BPM · 1 BAR`, w - PAD_R, h - 5);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    root.disconnectGui = () => {
      alive = false;
      cancelAnimationFrame(raf);
      node.removeEventListener('wam-automation', onAutomation);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
    return root;
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
