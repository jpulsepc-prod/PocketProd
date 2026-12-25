/**
 * PocketProd BeatGate Matrix - local WAM 2.0 tempo-synced stutter, gate and scratch effect.
 * A 16-step volume gate drives a circular buffer playback engine with reverse buffer
 * playback and pitch-envelope scratch curves. Preset buttons cover 1/2 Gate,
 * Trance Gate, Reverse and Turntable patterns. Dark studio GUI with a 4x4 step matrix
 * and a live scratch-curve display.
 * Source for /plugins/beatgate-matrix/index.js. Bundled with @webaudiomodules/sdk.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, registerPluginPresetControl } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb923c';
const TAU = 6.283185307179586;

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.beatgate-matrix',
  name: 'PocketProd BeatGate Matrix',
  vendor: 'PocketProd.',
  description: 'Tempo-synced 16-step volume gating, reverse buffer playback and pitch-envelope scratch curves with Gross Beat style pattern presets.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'gate', 'trance gate', 'stutter', 'gross beat', 'reverse', 'scratch', 'creative'],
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
const getBeatGateMatrixProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const DEFAULT_GATES = [1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0];

  const warpCurve = (u, curve, scratch) => {
    const s = clampNum(scratch, 0, 1);
    if (s <= 0.0001) return u;
    if (curve === 0) return Math.pow(u, 1 + 2.2 * s);
    if (curve === 1) return 1 - Math.pow(1 - u, 1 + 2.2 * s);
    if (curve === 2) return clampNum(u + 0.35 * s * Math.sin(TAU * u), 0, 1);
    return clampNum(u + 0.28 * s * Math.sin(TAU * 2 * u), 0, 1);
  };

  class PocketProdBeatGateMatrixProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      const info = {
        tempo: new WamParameterInfo('tempo', { type: 'float', label: 'Tempo (Sync)', defaultValue: 120, minValue: 70, maxValue: 180, exponent: 0.4, units: 'BPM' }),
        reverse: new WamParameterInfo('reverse', { type: 'float', label: 'Reverse Buffer', defaultValue: 0, minValue: 0, maxValue: 1, units: '' }),
        scratch: new WamParameterInfo('scratch', { type: 'float', label: 'Scratch Amount', defaultValue: 0, minValue: 0, maxValue: 1, units: '' }),
        curve: new WamParameterInfo('curve', {
          type: 'choice',
          label: 'Pitch Envelope',
          defaultValue: 0,
          minValue: 0,
          maxValue: 3,
          choices: ['Ramp', 'Swell', 'Bounce', 'Turntable'],
        }),
      };
      for (let i = 0; i < 16; i++) {
        info[`g${i}`] = new WamParameterInfo(`g${i}`, {
          type: 'boolean',
          label: `Step ${i + 1}`,
          defaultValue: DEFAULT_GATES[i],
          minValue: 0,
          maxValue: 1,
          discreteStep: 1,
        });
      }
      return info;
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      let size = 1024;
      const need = Math.ceil(sr * 0.55) + 4096;
      while (size < need) size <<= 1;
      this._size = size;
      this._mask = size - 1;
      this._ringL = new Float32Array(size);
      this._ringR = new Float32Array(size);
      this._write = 0;
      this._step = 0;
      this._stepPhase = 0;
      this._stepSamples = Math.max(64, (sr * (60 / 120)) / 4);
      this._srcStart = -this._stepSamples;
      this._srcEnd = 0;
      this._gateEnv = 0;
      this._blocks = 0;
      this._meter = { step: 0, phase: 0, gateEnv: 0, reverse: 0, scratch: 0, curve: 0 };
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const tempo = clampNum(at('tempo'), 70, 180);
      const reverse = clampNum(at('reverse'), 0, 1);
      const scratch = clampNum(at('scratch'), 0, 1);
      const curve = clampNum(Math.round(at('curve')), 0, 3);
      const gates = this._gates || (this._gates = new Uint8Array(16));
      for (let i = 0; i < 16; i++) {
        const info = p[`g${i}`];
        gates[i] = info && info.values[startSample] >= 0.5 ? 1 : 0;
      }

      const stepSamples = Math.max(64, (sr * (60 / tempo)) / 4); // 1/16 note per step
      const stepInc = 1 / stepSamples;
      const fxAmt = clampNum(Math.max(reverse, scratch), 0, 1);
      const attackCoef = 1 - Math.exp(-1 / (0.004 * sr));
      const releaseCoef = 1 - Math.exp(-1 / (0.012 * sr));

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const channels = Math.min(2, output.length);
      const outL = output[0];
      const outR = channels > 1 ? output[1] : null;
      const ringL = this._ringL;
      const ringR = this._ringR;
      const size = this._size;
      const mask = this._mask;
      let write = this._write;
      let step = this._step;
      let stepPhase = this._stepPhase;
      let srcStart = this._srcStart;
      let srcEnd = this._srcEnd;
      let gateEnv = this._gateEnv;

      const readRing = (buf, pos) => {
        let q = pos % size;
        if (q < 0) q += size;
        const i0 = q | 0;
        const fr = q - i0;
        const i1 = (i0 + 1) & mask;
        const s0 = buf[i0];
        const s1 = buf[i1];
        return s0 + (s1 - s0) * fr;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = hasInput ? input[0][n] : 0;
        const rawR = hasInput && inCh > 1 ? input[1][n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;

        // Write the input into the circular buffer before reading the captured step.
        ringL[write] = dryL;
        ringR[write] = dryR;

        const u = stepPhase < 0 ? 0 : stepPhase >= 1 ? 0.999999 : stepPhase;
        const w = warpCurve(u, curve, scratch);
        const forwardPos = srcStart + w * stepSamples;
        const reversePos = srcEnd - 1 - w * stepSamples;
        const fxPos = forwardPos + (reversePos - forwardPos) * reverse;
        const wetL = readRing(ringL, fxPos);
        const wetR = readRing(ringR, fxPos);

        let outLv = dryL * (1 - fxAmt) + wetL * fxAmt;
        let outRv = dryR * (1 - fxAmt) + wetR * fxAmt;

        const targetGate = gates[step] ? 1 : 0;
        gateEnv += (targetGate - gateEnv) * (targetGate > gateEnv ? attackCoef : releaseCoef);
        if (gateEnv < 0.0001 && targetGate === 0) gateEnv = 0;
        if (gateEnv > 0.9999 && targetGate === 1) gateEnv = 1;

        outLv *= gateEnv;
        outRv *= gateEnv;
        if (!Number.isFinite(outLv)) outLv = 0;
        if (!Number.isFinite(outRv)) outRv = 0;
        // Mild safety saturation.
        outLv = Math.tanh(outLv * 1.02) / 1.02;
        outRv = Math.tanh(outRv * 1.02) / 1.02;

        outL[n] = outLv;
        if (outR) outR[n] = outRv;

        write = (write + 1) & mask;

        stepPhase += stepInc;
        if (stepPhase >= 1) {
          stepPhase -= 1;
          step = (step + 1) & 15;
          // Capture the last step window for the next step's reverse / scratch playback.
          srcEnd = write;
          srcStart = write - stepSamples;
        }
      }

      this._write = write;
      this._step = step;
      this._stepPhase = stepPhase;
      this._srcStart = srcStart;
      this._srcEnd = srcEnd;
      this._stepSamples = stepSamples;
      this._gateEnv = gateEnv;

      this._meter.step = step;
      this._meter.phase = stepPhase;
      this._meter.gateEnv = gateEnv;
      this._meter.reverse = reverse;
      this._meter.scratch = scratch;
      this._meter.curve = curve;

      this._blocks++;
      if (this._blocks >= 4) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              step: this._meter.step,
              phase: this._meter.phase,
              gateEnv: this._meter.gateEnv,
              reverse: this._meter.reverse,
              scratch: this._meter.scratch,
              curve: this._meter.curve,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdBeatGateMatrixProcessor) {
    ModuleScope.PocketProdBeatGateMatrixProcessor = PocketProdBeatGateMatrixProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdBeatGateMatrixProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdBeatGateMatrixProcessor;
};

class PocketProdBeatGateMatrixNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getBeatGateMatrixProcessor, moduleId);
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
    this._meterState = { step: 0, phase: 0, gateEnv: 0, reverse: 0, scratch: 0, curve: 0 };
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

const CURVE_LABELS = ['Ramp', 'Swell', 'Bounce', 'Turntable'];
const PRESETS = [
  { name: '1/2 Gate', gates: [1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0], reverse: 0, scratch: 0, curve: 0 },
  { name: 'Trance Gate', gates: [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1], reverse: 0, scratch: 0, curve: 0 },
  { name: 'Reverse', gates: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], reverse: 1, scratch: 0, curve: 0 },
  { name: 'Turntable', gates: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], reverse: 0, scratch: 1, curve: 3 },
];

const guiWarpCurve = (u, curve, scratch) => {
  const s = Math.max(0, Math.min(1, scratch));
  if (s <= 0.0001) return u;
  if (curve === 0) return Math.pow(u, 1 + 2.2 * s);
  if (curve === 1) return 1 - Math.pow(1 - u, 1 + 2.2 * s);
  if (curve === 2) return Math.max(0, Math.min(1, u + 0.35 * s * Math.sin(TAU * u)));
  return Math.max(0, Math.min(1, u + 0.28 * s * Math.sin(TAU * 2 * u)));
};

export default class PocketProdBeatGateMatrixPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdBeatGateMatrixNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdBeatGateMatrixNode(this);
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
      console.warn('BeatGate Matrix GUI could not read parameters', err);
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

    let gates = Array.from({ length: 16 }, (_, i) => (initial(`g${i}`) >= 0.5 ? 1 : 0));
    let curCurve = Math.max(0, Math.min(3, Math.round(initial('curve'))));
    let activePreset = 0;

    const plate = createFaceplate({
      title: 'BeatGate Matrix',
      subtitle: '16-STEP GATE',
      tagline: 'Touch-editable 16-step neon gate matrix with playhead sync, reverse buffer and scratch pitch envelopes.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: '1/2 Bar Sidechain Pump', values: { tempo: 120, reverse: 0, scratch: 0, curve: 1, g0: 1, g1: 1, g2: 1, g3: 1, g4: 1, g5: 1, g6: 1, g7: 1, g8: 0, g9: 0, g10: 0, g11: 0, g12: 0, g13: 0, g14: 0, g15: 0 } },
        { name: 'Clean Gate', values: { tempo: 120, reverse: 0, scratch: 0, curve: 0, g0: 1, g1: 1, g2: 1, g3: 1, g4: 1, g5: 1, g6: 1, g7: 1, g8: 1, g9: 1, g10: 1, g11: 1, g12: 1, g13: 1, g14: 1, g15: 1 } },
        { name: 'Reverse Swell', values: { tempo: 120, reverse: 1, scratch: 0.25, curve: 1, g0: 1, g1: 1, g2: 1, g3: 1, g4: 0, g5: 0, g6: 0, g7: 0, g8: 1, g9: 1, g10: 1, g11: 1, g12: 0, g13: 0, g14: 0, g15: 0 } },
        { name: 'Tape Scratch', values: { tempo: 100, reverse: 0.5, scratch: 0.85, curve: 3, g0: 1, g1: 1, g2: 1, g3: 0, g4: 1, g5: 1, g6: 0, g7: 0, g8: 1, g9: 1, g10: 1, g11: 0, g12: 1, g13: 0, g14: 0, g15: 0 } },
        { name: 'Bounce Stutter', values: { tempo: 140, reverse: 0.2, scratch: 0.45, curve: 2, g0: 1, g1: 1, g2: 0, g3: 1, g4: 1, g5: 0, g6: 1, g7: 0, g8: 1, g9: 1, g10: 0, g11: 1, g12: 1, g13: 0, g14: 1, g15: 0 } },
        { name: 'Slow Chop', values: { tempo: 85, reverse: 0.75, scratch: 0.1, curve: 0, g0: 1, g1: 1, g2: 1, g3: 1, g4: 0, g5: 0, g6: 0, g7: 0, g8: 1, g9: 1, g10: 0, g11: 0, g12: 0, g13: 0, g14: 0, g15: 0 } },
        { name: 'Trance Gate', values: { tempo: 138, reverse: 0, scratch: 0, curve: 0, g0: 1, g1: 0, g2: 1, g3: 0, g4: 1, g5: 1, g6: 0, g7: 1, g8: 1, g9: 0, g10: 1, g11: 0, g12: 0, g13: 1, g14: 1, g15: 0 } },
        { name: '1/4 Pump', values: { tempo: 128, reverse: 0, scratch: 0, curve: 0, g0: 1, g1: 1, g2: 1, g3: 0, g4: 1, g5: 1, g6: 1, g7: 0, g8: 1, g9: 1, g10: 1, g11: 0, g12: 1, g13: 1, g14: 1, g15: 0 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-bgm');
    root.style.background = 'radial-gradient(120% 90% at 20% 0%, rgba(146, 64, 14, 0.32), transparent 58%), linear-gradient(160deg, #1b120c 0%, #090706 52%, #160e0a 100%)';

    ensureGuiStyles(
      'pp-bgm-style',
      `.pp-bgm-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.24);background:#0b0705;touch-action:none;cursor:crosshair;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.4);}
.pp-bgm-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-width:0;}
.pp-bgm-preset{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;min-height:52px;padding:4px 3px 3px;border:1px solid rgba(255,255,255,0.1);border-radius:9px;background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18));color:#b8aa9c;font-family:inherit;font-size:8px;font-weight:700;letter-spacing:0.02em;cursor:pointer;touch-action:manipulation;overflow:hidden;}
.pp-bgm-preset canvas{display:block;width:100%;height:22px;border-radius:4px;background:rgba(0,0,0,0.35);}
.pp-bgm-preset span{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;}
.pp-bgm-preset[aria-pressed="true"]{border-color:#fb923c;color:#fff7ed;background:linear-gradient(180deg, rgba(251,146,60,0.24), rgba(124,45,18,0.24));box-shadow:0 0 12px rgba(251,146,60,0.28), inset 0 1px 0 rgba(255,255,255,0.2);}
@media (max-width:350px){.pp-bgm .pp-wgk-title-wrap{flex-basis:100%;}.pp-bgm .pp-wgk-subtitle{text-align:left;}.pp-bgm .pp-wgk-btns .pp-wgk-btn{padding-left:2px;padding-right:2px;font-size:8px;letter-spacing:0;}}`,
    );

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 195;
    canvas.className = 'pp-bgm-canvas';
    canvas.setAttribute('aria-label', 'BeatGate Matrix touch-editable 16-step gate editor');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Preset Curves'));
    const presetRow = document.createElement('div');
    presetRow.className = 'pp-bgm-presets';
    const presetButtons = [];
    const paintPresets = () => {
      presetButtons.forEach((entry, idx) => {
        entry.btn.setAttribute('aria-pressed', String(idx === activePreset));
      });
    };
    PRESETS.forEach((preset, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-bgm-preset';
      btn.title = preset.name;
      btn.setAttribute('aria-label', `${preset.name} preset`);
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
        tctx.fillStyle = 'rgba(251,146,60,0.08)';
        tctx.fillRect(0, 0, tw, th);
        for (let i = 0; i < 16; i++) {
          const open = preset.gates[i] === 1;
          let u = (i + 0.5) / 16;
          if (preset.reverse > 0.5) u = 1 - u;
          const env = open ? guiWarpCurve(u, preset.curve, preset.scratch) : 0;
          const bh = open ? 5 + env * (th - 9) : 2;
          const x = 3 + i * ((tw - 6) / 16);
          const bw = (tw - 6) / 16 - 1.4;
          tctx.fillStyle = open ? (preset.reverse > 0.5 ? '#f9a8d4' : preset.scratch > 0.5 ? '#c4b5fd' : '#fb923c') : 'rgba(255,255,255,0.14)';
          tctx.fillRect(x, th - 2 - bh, bw, bh);
        }
      }
      btn.addEventListener('click', () => {
        activePreset = index;
        gates = preset.gates.slice();
        curCurve = preset.curve;
        curveRow.setIndex(curCurve);
        const patch = { reverse: preset.reverse, scratch: preset.scratch, curve: preset.curve };
        for (let i = 0; i < 16; i++) patch[`g${i}`] = gates[i];
        sendMany(patch);
        paintPresets();
        updateReadout();
      });
      presetButtons.push({ btn });
      presetRow.appendChild(btn);
    });
    body.appendChild(presetRow);

    body.appendChild(createSectionTitle('Pitch Envelope'));
    const curveRow = createButtonRow(CURVE_LABELS, curCurve, {
      accent: ACCENT,
      variant: 'key',
      columns: 4,
      ariaLabel: 'Pitch envelope curve',
      node,
      paramId: 'curve',
      defaultIndex: Math.round(infos.get('curve')?.defaultValue ?? 0),
      onChange: (index) => {
        curCurve = index;
        activePreset = -1;
        send('curve', index);
        paintPresets();
        updateReadout();
      },
    });
    body.appendChild(curveRow.el);

    if (infos.get('tempo')) infos.get('tempo').format = (v) => `${Math.round(v)} BPM`;
    if (infos.get('reverse')) infos.get('reverse').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('scratch')) infos.get('scratch').format = (v) => `${Math.round(v * 100)}%`;

    body.appendChild(createSectionTitle('Transport'));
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
    addKnob('reverse', '#f472b6');
    addKnob('scratch', '#a78bfa');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const knob = rows.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };
    const updateReadout = () => {
      readoutMain.textContent = `${Math.round(valueOf('tempo', 120))} BPM · ${CURVE_LABELS[curCurve]} · ${gates.reduce((a, b) => a + b, 0)}/16 OPEN`;
      readoutTag.textContent = activePreset >= 0 ? PRESETS[activePreset].name.toUpperCase() : 'CUSTOM';
    };

    // Register the 16 canvas-editable gate steps with the plugin preset bar so presets restore the full pattern.
    const gateDefaults = [1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0];
    for (let i = 0; i < 16; i++) {
      const idx = i;
      registerPluginPresetControl(node, {
        paramId: `g${idx}`,
        defaultValue: Number(infos.get(`g${idx}`)?.defaultValue ?? gateDefaults[idx]),
        getValue: () => gates[idx],
        apply: (value) => {
          const next = value >= 0.5 ? 1 : 0;
          gates[idx] = next;
          activePreset = -1;
          send(`g${idx}`, next);
          paintPresets();
          updateReadout();
        },
      });
    }

    // Compact readout strip.
    const strip = document.createElement('div');
    strip.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,146,60,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;';
    const readoutMain = document.createElement('span');
    readoutMain.style.cssText = 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fff1e6;';
    const readoutTag = document.createElement('span');
    readoutTag.style.cssText = 'flex:none;white-space:nowrap;font-size:8px;font-weight:700;letter-spacing:0.08em;color:#fdba74;';
    strip.append(readoutMain, readoutTag);
    body.insertBefore(strip, canvas);

    paintPresets();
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
      if (/^g\d+$/.test(data.id)) {
        const idx = parseInt(data.id.slice(1), 10);
        if (idx >= 0 && idx < 16) {
          gates[idx] = value >= 0.5 ? 1 : 0;
          activePreset = -1;
          paintPresets();
        }
      } else if (data.id === 'curve') {
        curCurve = Math.max(0, Math.min(3, Math.round(value)));
        curveRow.setIndex(curCurve);
      }
      if (data.id === 'reverse' || data.id === 'scratch') activePreset = -1;
      paintPresets();
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    const PAD_L = 18;
    const PAD_R = 18;
    const PAD_T = 24;
    const PAD_B = 24;
    let dragging = false;
    let dragValue = 1;
    let dragLast = -1;
    let raf = 0;
    let alive = true;
    let shownPhase = 0;
    let lastStep = -1;
    let t = 0;

    const colFromEvent = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      const plotW = canvas.width - PAD_L - PAD_R;
      const idx = Math.floor(((x - PAD_L) / plotW) * 16);
      return idx >= 0 && idx < 16 ? idx : -1;
    };
    const applyGate = (idx) => {
      if (idx < 0 || idx >= 16) return;
      if (gates[idx] === dragValue) return;
      gates[idx] = dragValue;
      activePreset = -1;
      send(`g${idx}`, dragValue);
      paintPresets();
      updateReadout();
    };
    const onPointerDown = (event) => {
      const idx = colFromEvent(event);
      if (idx < 0) return;
      dragging = true;
      dragLast = idx;
      dragValue = gates[idx] ? 0 : 1;
      try { canvas.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
      applyGate(idx);
      event.preventDefault();
    };
    const onPointerMove = (event) => {
      if (!dragging) return;
      const idx = colFromEvent(event);
      if (idx < 0 || idx === dragLast) return;
      dragLast = idx;
      applyGate(idx);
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
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { step: 0, phase: 0, gateEnv: 0, reverse: 0, scratch: 0, curve: curCurve };
      const mStep = Number.isFinite(meter.step) ? ((Math.round(meter.step) % 16) + 16) % 16 : 0;
      const mPhase = clamp01(meter.phase);
      let diff = mPhase - shownPhase;
      if (diff < -0.5) diff += 1;
      else if (diff > 0.5) diff -= 1;
      shownPhase = (shownPhase + diff * 0.35 + 1) % 1;
      if (mStep !== lastStep) lastStep = mStep;

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1a0e08');
      bg.addColorStop(0.55, '#090605');
      bg.addColorStop(1, '#120a07');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const plotW = w - PAD_L - PAD_R;
      const plotH = h - PAD_T - PAD_B;
      const colW = plotW / 16;
      const baseY = PAD_T + plotH;
      const reverseAmt = Math.max(clamp01(Number.isFinite(meter.reverse) ? meter.reverse : 0), valueOf('reverse', 0));
      const scratchAmt = Math.max(clamp01(Number.isFinite(meter.scratch) ? meter.scratch : 0), valueOf('scratch', 0));
      const gateEnv = clamp01(Number.isFinite(meter.gateEnv) ? meter.gateEnv : 0);

      // Grid lines every 4 steps.
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const x = PAD_L + (plotW * i) / 4;
        ctx.strokeStyle = i === 0 || i === 4 ? 'rgba(251,146,60,0.3)' : 'rgba(251,146,60,0.12)';
        ctx.beginPath();
        ctx.moveTo(x, PAD_T);
        ctx.lineTo(x, PAD_T + plotH);
        ctx.stroke();
      }
      for (let i = 0; i <= 2; i++) {
        const y = PAD_T + (plotH * i) / 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(PAD_L, y);
        ctx.lineTo(PAD_L + plotW, y);
        ctx.stroke();
      }

      const heights = [];
      for (let i = 0; i < 16; i++) {
        let u = (i + 0.5) / 16;
        if (reverseAmt > 0.5) u = 1 - u;
        const env = gates[i] ? guiWarpCurve(u, curCurve, scratchAmt) : 0;
        const norm = gates[i] ? 0.28 + 0.68 * env : 0.055;
        heights.push(norm);
        const bh = Math.max(3, norm * (plotH - 8));
        const x = PAD_L + i * colW + 2.5;
        const bw = Math.max(2, colW - 5);
        const y = baseY - bh;
        const active = i === mStep;

        if (gates[i]) {
          ctx.save();
          ctx.shadowColor = reverseAmt > 0.5 ? 'rgba(244,114,182,0.75)' : scratchAmt > 0.08 ? 'rgba(167,139,250,0.7)' : 'rgba(251,146,60,0.85)';
          ctx.shadowBlur = active ? 14 : 8;
          const barGrad = ctx.createLinearGradient(0, y, 0, baseY);
          if (reverseAmt > 0.5) {
            barGrad.addColorStop(0, '#fbcfe8');
            barGrad.addColorStop(0.45, '#f472b6');
            barGrad.addColorStop(1, '#831843');
          } else if (scratchAmt > 0.08) {
            barGrad.addColorStop(0, '#ddd6fe');
            barGrad.addColorStop(0.5, '#a78bfa');
            barGrad.addColorStop(1, '#4c1d95');
          } else {
            barGrad.addColorStop(0, '#fed7aa');
            barGrad.addColorStop(0.42, '#fb923c');
            barGrad.addColorStop(1, '#9a3412');
          }
          ctx.fillStyle = barGrad;
          if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(x, y, bw, bh, Math.min(5, bw / 2));
            ctx.fill();
          } else {
            ctx.fillRect(x, y, bw, bh);
          }
          ctx.restore();
          // Neon top cap.
          ctx.fillStyle = 'rgba(255,247,237,0.92)';
          ctx.fillRect(x + 1, y + 0.5, Math.max(1, bw - 2), 1.6);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.1)';
          ctx.fillRect(x, baseY - bh, bw, bh);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(x, baseY - 2, bw, 2);
        }
      }

      // Smooth envelope line across bar tops.
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const x = PAD_L + (i + 0.5) * colW;
        const y = baseY - heights[i] * (plotH - 8);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(253,186,116,0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Active playhead cursor.
      const cursorX = PAD_L + ((mStep + shownPhase) / 16) * plotW;
      ctx.fillStyle = 'rgba(251,146,60,0.13)';
      ctx.fillRect(PAD_L + mStep * colW, PAD_T, colW, plotH);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,247,237,0.92)';
      ctx.lineWidth = 1.7;
      ctx.shadowColor = 'rgba(255,237,213,0.8)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(cursorX, PAD_T);
      ctx.lineTo(cursorX, PAD_T + plotH);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cursorX, PAD_T, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7ed';
      ctx.fill();
      ctx.restore();

      // Step index ticks.
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let i = 0; i < 16; i++) {
        if (i % 4 === 0 || i === mStep) {
          ctx.fillStyle = i === mStep ? '#fff7ed' : 'rgba(253,186,116,0.58)';
          ctx.fillText(String(i + 1), PAD_L + (i + 0.5) * colW, baseY + 6);
        }
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = '#fdba74';
      ctx.fillText('NEON 16-STEP GATE · TOUCH / DRAG', PAD_L, 7);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff1e6';
      ctx.fillText(`ENV ${CURVE_LABELS[curCurve].toUpperCase()}${gateEnv > 0.05 ? ` · GATE ${Math.round(gateEnv * 100)}%` : ''}`, w - PAD_R, 7);
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(253,186,116,0.72)';
      ctx.fillText(`STEP ${String(mStep + 1).padStart(2, '0')} / 16`, PAD_L, h - 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,241,230,0.72)';
      ctx.fillText(`${Math.round(valueOf('tempo', 120))} BPM · 1 BAR`, w - PAD_R, h - 6);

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
