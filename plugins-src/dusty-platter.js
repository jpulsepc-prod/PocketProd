/**
 * PocketProd Dusty Platter - local WAM 2.0 vinyl and worn-record effect.
 * Decade EQ curve from the 1930s to the 2000s, mechanical turntable noise, record wear,
 * dust / crackle impulse generator and a slow warp LFO delay. Dark sepia record-player
 * GUI with a spinning vinyl display and portrait-friendly controls.
 * Source for /plugins/dusty-platter/index.js. Bundled with @webaudiomodules/sdk.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#e2a96b';
const TAU = 6.283185307179586;

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.dusty-platter',
  name: 'PocketProd Dusty Platter',
  vendor: 'PocketProd.',
  description: 'Vinyl emulation with an 8-decade EQ curve, mechanical noise, wear, dust/crackle impulse generator and warp depth.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vinyl', 'lofi', 'lo-fi', 'izotope vinyl', 'crackle', 'dust', 'warp', 'turntable', 'retro'],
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
const getDustyPlatterProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  // [low cut Hz, high cut Hz, mid presence Hz, mid gain dB]
  const DECADE_EQ = [
    [240, 3200, 900, 3],
    [150, 4300, 900, 2.2],
    [95, 5600, 800, 1.6],
    [68, 7500, 1200, 1.2],
    [48, 9800, 1000, 0.4],
    [36, 12500, 3000, 1.2],
    [28, 15500, 2200, 0.6],
    [20, 19000, 1200, 0],
  ];

  class PocketProdDustyPlatterProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        decade: new WamParameterInfo('decade', {
          type: 'choice',
          label: 'Decade EQ',
          defaultValue: 4,
          minValue: 0,
          maxValue: 7,
          choices: ['1930s', '1940s', '1950s', '1960s', '1970s', '1980s', '1990s', '2000s'],
        }),
        mechanical: new WamParameterInfo('mechanical', { type: 'float', label: 'Mechanical Noise', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        wear: new WamParameterInfo('wear', { type: 'float', label: 'Wear', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        dust: new WamParameterInfo('dust', { type: 'float', label: 'Dust / Crackle', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        warp: new WamParameterInfo('warp', { type: 'float', label: 'Warp Depth', defaultValue: 0.2, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;

      // Warp delay line (~70 ms).
      let size = 1024;
      const need = Math.ceil(sr * 0.07) + 512;
      while (size < need) size <<= 1;
      this._size = size;
      this._mask = size - 1;
      this._ringL = new Float32Array(size);
      this._ringR = new Float32Array(size);
      this._write = 0;
      this._wowPhase = 0;
      this._wow2Phase = 0;

      // 12 biquad states: [channel * 6 + filter * 2 + pole].
      this._eq = new Float64Array(12);
      this._eqDecade = -1;
      this._b0 = [1, 1, 1];
      this._b1 = [0, 0, 0];
      this._b2 = [0, 0, 0];
      this._a1 = [0, 0, 0];
      this._a2 = [0, 0, 0];

      // Mechanical noise, wear and dust state.
      this._rngL = 0x13579bdf;
      this._rngR = 0x2468ace0;
      this._mechLpL = 0;
      this._mechLpR = 0;
      this._humPhase = 0;
      this._hum2Phase = 0;
      this._wearLpL = 0;
      this._wearLpR = 0;
      this._clickEnvL = 0;
      this._clickEnvR = 0;
      this._blocks = 0;
    }

    _updateEq(decade, sr) {
      if (this._eqDecade === decade) return;
      this._eqDecade = decade;
      const prof = DECADE_EQ[decade] || DECADE_EQ[4];
      const maxHz = sr * 0.45;
      const low = clampNum(prof[0], 15, maxHz);
      const high = clampNum(Math.max(low * 1.5, prof[1]), 100, maxHz);
      const mid = clampNum(prof[2], 80, maxHz);
      const gainDb = prof[3];
      const calc = (type) => {
        const w0 = (TAU * (type === 0 ? low : type === 2 ? high : mid)) / sr;
        const cos = Math.cos(w0);
        const sin = Math.sin(w0);
        if (type === 1) {
          const A = Math.pow(10, gainDb / 40);
          const alpha = sin / (2 * 0.9);
          const a0 = 1 + alpha / A;
          return [(1 + alpha * A) / a0, (-2 * cos) / a0, (1 - alpha * A) / a0, (-2 * cos) / a0, (1 - alpha / A) / a0];
        }
        const alpha = sin / (2 * 0.707);
        const a0 = 1 + alpha;
        if (type === 0) return [(1 + cos) / 2 / a0, -(1 + cos) / a0, (1 + cos) / 2 / a0, (-2 * cos) / a0, (1 - alpha) / a0];
        return [(1 - cos) / 2 / a0, (1 - cos) / a0, (1 - cos) / 2 / a0, (-2 * cos) / a0, (1 - alpha) / a0];
      };
      for (let f = 0; f < 3; f++) {
        const c = calc(f);
        this._b0[f] = c[0];
        this._b1[f] = c[1];
        this._b2[f] = c[2];
        this._a1[f] = c[3];
        this._a2[f] = c[4];
      }
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const decade = clampNum(Math.round(at('decade')), 0, 7);
      const mechanical = clampNum(at('mechanical'), 0, 1);
      const wear = clampNum(at('wear'), 0, 1);
      const dust = clampNum(at('dust'), 0, 1);
      const warp = clampNum(at('warp'), 0, 1);
      this._updateEq(decade, sr);

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const channels = Math.min(2, output.length);
      const outL = output[0];
      const outR = channels > 1 ? output[1] : null;

      const warpActive = warp > 0.0005;
      const mechActive = mechanical > 0.0005;
      const wearActive = wear > 0.0005;
      const dustActive = dust > 0.0005;

      const wearPre = 1 + wear * 5;
      const wearBias = wear * 0.12;
      const wearBiasTanh = Math.tanh(wearBias);
      const wearPost = 1 / (0.65 + wear * 4.35);
      const wearFc = clampNum(15000 * Math.pow(0.15, wear), 1800, sr * 0.45);
      const wearCoef = 1 - Math.exp((-TAU * wearFc) / sr);

      let write = this._write;
      let wowPhase = this._wowPhase;
      let wow2Phase = this._wow2Phase;
      const ringL = this._ringL;
      const ringR = this._ringR;
      const size = this._size;
      const mask = this._mask;

      let rngL = this._rngL;
      let rngR = this._rngR;
      let mechLpL = this._mechLpL;
      let mechLpR = this._mechLpR;
      let humPhase = this._humPhase;
      let hum2Phase = this._hum2Phase;
      let wearLpL = this._wearLpL;
      let wearLpR = this._wearLpR;
      let clickEnvL = this._clickEnvL;
      let clickEnvR = this._clickEnvR;
      const eq = this._eq;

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

      const runEq = (x, base) => {
        let y = x;
        for (let f = 0; f < 3; f++) {
          const off = base + f * 2;
          const z1 = eq[off];
          const z2 = eq[off + 1];
          const out = this._b0[f] * y + z1;
          eq[off] = this._b1[f] * y - this._a1[f] * out + z2;
          eq[off + 1] = this._b2[f] * y - this._a2[f] * out;
          y = out;
        }
        return y;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = hasInput ? input[0][n] : 0;
        const rawR = hasInput && inCh > 1 ? input[1][n] : rawL;
        let curL = Number.isFinite(rawL) ? rawL : 0;
        let curR = Number.isFinite(rawR) ? rawR : 0;

        // Warp depth: slow wow and flutter pitch drift. Always capture into the delay ring.
        ringL[write] = curL;
        ringR[write] = curR;
        if (warpActive) {
          wowPhase += 0.55 / sr;
          if (wowPhase >= 1) wowPhase -= 1;
          wow2Phase += 2.8 / sr;
          if (wow2Phase >= 1) wow2Phase -= 1;
          const mod = Math.sin(TAU * wowPhase) + 0.18 * Math.sin(TAU * wow2Phase);
          const delaySamples = Math.max(1, (0.01 + warp * 0.009 * mod) * sr);
          const rp = write - delaySamples;
          curL = readRing(ringL, rp);
          curR = readRing(ringR, rp);
        }
        write = (write + 1) & mask;

        // Decade EQ curve: high-pass, mid presence, low-pass.
        curL = runEq(curL, 0);
        curR = runEq(curR, 6);

        // Wear: worn groove saturation and HF roll-off.
        if (wearActive) {
          const satL = (Math.tanh(curL * wearPre + wearBias) - wearBiasTanh) * wearPost;
          const satR = (Math.tanh(curR * wearPre + wearBias) - wearBiasTanh) * wearPost;
          wearLpL += wearCoef * (satL - wearLpL);
          wearLpR += wearCoef * (satR - wearLpR);
          curL = wearLpL;
          curR = wearLpR;
        }

        // Mechanical noise: motor rumble, 60/120 Hz hum and light surface hiss.
        if (mechActive) {
          rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
          const nL = rngL / 2147483648 - 1;
          rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
          const nR = rngR / 2147483648 - 1;
          mechLpL += 0.035 * (nL - mechLpL);
          mechLpR += 0.035 * (nR - mechLpR);
          humPhase += 60 / sr;
          if (humPhase >= 1) humPhase -= 1;
          hum2Phase += 120 / sr;
          if (hum2Phase >= 1) hum2Phase -= 1;
          const hum = Math.sin(TAU * humPhase) * 0.55 + Math.sin(TAU * hum2Phase) * 0.22;
          const hissL = nL - mechLpL * 0.8;
          const hissR = nR - mechLpR * 0.8;
          curL += (mechLpL * 1.3 + hissL * 0.16 + hum * 0.42) * mechanical * 0.34;
          curR += (mechLpR * 1.3 + hissR * 0.16 + hum * 0.42) * mechanical * 0.34;
        }

        // Dust / crackle: sparse random impulses with a short decaying envelope.
        if (dustActive) {
          rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
          const nL = rngL / 2147483648 - 1;
          rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
          const nR = rngR / 2147483648 - 1;
          clickEnvL *= 0.94;
          clickEnvR *= 0.94;
          rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
          if (rngL / 4294967296 < 0.0005 + dust * 0.0024) {
            rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
            clickEnvL = Math.max(clickEnvL, 0.3 + 0.7 * (rngL / 4294967296));
          }
          rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
          if (rngR / 4294967296 < 0.0005 + dust * 0.0024) {
            rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
            clickEnvR = Math.max(clickEnvR, 0.3 + 0.7 * (rngR / 4294967296));
          }
          curL += (nL * clickEnvL * 1.5 + nL * 0.015 * dust) * dust * 0.5;
          curR += (nR * clickEnvR * 1.5 + nR * 0.015 * dust) * dust * 0.5;
        }

        curL = Math.tanh(curL * 1.04) / 1.04;
        curR = Math.tanh(curR * 1.04) / 1.04;
        if (!Number.isFinite(curL)) curL = 0;
        if (!Number.isFinite(curR)) curR = 0;
        outL[n] = curL;
        if (outR) outR[n] = curR;
      }

      this._write = write;
      this._wowPhase = wowPhase;
      this._wow2Phase = wow2Phase;
      this._rngL = rngL;
      this._rngR = rngR;
      this._mechLpL = mechLpL;
      this._mechLpR = mechLpR;
      this._humPhase = humPhase;
      this._hum2Phase = hum2Phase;
      this._wearLpL = wearLpL;
      this._wearLpR = wearLpR;
      this._clickEnvL = clickEnvL;
      this._clickEnvR = clickEnvR;
      this._blocks++;
    }
  }

  if (!ModuleScope.PocketProdDustyPlatterProcessor) {
    ModuleScope.PocketProdDustyPlatterProcessor = PocketProdDustyPlatterProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdDustyPlatterProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdDustyPlatterProcessor;
};

class PocketProdDustyPlatterNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getDustyPlatterProcessor, moduleId);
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

const DECADE_LABELS = ['1930s', '1940s', '1950s', '1960s', '1970s', '1980s', '1990s', '2000s'];
const DECADE_RANGES = [
  '240 Hz – 3.2 kHz',
  '150 Hz – 4.3 kHz',
  '95 Hz – 5.6 kHz',
  '68 Hz – 7.5 kHz',
  '48 Hz – 9.8 kHz',
  '36 Hz – 12.5 kHz',
  '28 Hz – 15.5 kHz',
  '20 Hz – 19 kHz',
];

export default class PocketProdDustyPlatterPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdDustyPlatterNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdDustyPlatterNode(this);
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
      console.warn('Dusty Platter GUI could not read parameters', err);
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

    let curDecade = Math.max(0, Math.min(7, Math.round(initial('decade'))));

    const plate = createFaceplate({
      title: 'Dusty Platter',
      subtitle: 'VINYL DECK',
      tagline: 'Vintage 1950s–2000s record player deck. Spin the decade selector dial and season the groove.',
      accent: ACCENT,
      variant: 'console',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Light Dust', values: { decade: 6, mechanical: 0.15, wear: 0.1, dust: 0.2, warp: 0.08 } },
        { name: 'Worn 45', values: { decade: 3, mechanical: 0.45, wear: 0.55, dust: 0.5, warp: 0.3 } },
        { name: 'Crackle Tape', values: { decade: 5, mechanical: 0.3, wear: 0.4, dust: 0.8, warp: 0.15 } },
        { name: 'Warped Groove', values: { decade: 4, mechanical: 0.25, wear: 0.35, dust: 0.45, warp: 0.75 } },
        { name: 'Heavy Static', values: { decade: 2, mechanical: 0.7, wear: 0.8, dust: 0.9, warp: 0.5 } },
        { name: 'Dusty Vinyl 1970', values: { decade: 4, mechanical: 0.5, wear: 0.7, dust: 0.75, warp: 0.35 } },
        { name: 'Old LP', values: { decade: 1, mechanical: 0.4, wear: 0.65, dust: 0.6, warp: 0.4 } },
        { name: 'Radio Static', values: { decade: 2, mechanical: 0.85, wear: 0.6, dust: 0.95, warp: 0.2 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,220,170,0.045) 0 1px, rgba(0,0,0,0.1) 1px 3px, transparent 3px 7px), radial-gradient(120% 90% at 22% 0%, rgba(218,160,94,0.26), transparent 58%), linear-gradient(160deg, #3d2919 0%, #20140c 52%, #2e1d11 100%)';
    root.style.borderColor = 'rgba(226,169,107,0.32)';
    root.style.setProperty('--wgk-ink', '#f7ead9');
    root.style.setProperty('--wgk-ink-soft', '#c6aa8a');
    root.style.setProperty('--wgk-line', 'rgba(226,169,107,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(10,6,3,0.34)');

    ensureGuiStyles(
      'pp-dp-style',
      `.pp-dp-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(226,169,107,0.26);background:rgba(12,7,4,0.5);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-dp-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#f7ead9;letter-spacing:0.04em;}
.pp-dp-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#e2a96b;letter-spacing:0.1em;}
.pp-dp-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(226,169,107,0.28);background:#100b07;touch-action:none;outline:none;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.45);}
.pp-dp-canvas:focus-visible{box-shadow:0 0 0 2px #e2a96b, 0 8px 20px rgba(0,0,0,0.45);}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-dp-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-dp-main';
    const readoutTag = document.createElement('span');
    readoutTag.className = 'pp-dp-tag';
    readout.append(readoutMain, readoutTag);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 228;
    canvas.className = 'pp-dp-canvas';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'slider');
    canvas.setAttribute('aria-label', 'Record player deck with decade selector dial');
    canvas.setAttribute('aria-valuemin', '0');
    canvas.setAttribute('aria-valuemax', '7');
    canvas.setAttribute('aria-valuenow', String(curDecade));
    canvas.setAttribute('aria-valuetext', DECADE_LABELS[curDecade]);
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Groove Condition'));
    if (infos.get('mechanical')) infos.get('mechanical').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('wear')) infos.get('wear').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('dust')) infos.get('dust').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('warp')) infos.get('warp').format = (v) => `${Math.round(v * 100)}%`;

    const grid = createGrid(2, { gap: '7px 10px' });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, label, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size: 64,
        cap: 'bakelite',
        label,
        pointerColor: '#fef3c7',
      });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('mechanical', 'Mechanical', '#e2a96b');
    addKnob('wear', 'Wear', '#fb923c');
    addKnob('dust', 'Dust / Crackle', '#facc15');
    addKnob('warp', 'Warp Depth', '#c4b5fd');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateReadout = () => {
      readoutMain.textContent = `${DECADE_LABELS[curDecade]} EQUALIZATION · ${DECADE_RANGES[curDecade]}`;
      readoutTag.textContent = '33⅓ RPM · STEREO';
      canvas.setAttribute('aria-valuenow', String(curDecade));
      canvas.setAttribute('aria-valuetext', DECADE_LABELS[curDecade]);
    };
    updateReadout();

    // Detached helper knob registers the decade dial with the preset bar; it never shows in the GUI.
    if (infos.get('decade')) {
      createKnob(node, infos.get('decade'), curDecade, {
        accent: ACCENT,
        label: 'Decade EQ',
        showLabel: false,
        showValue: false,
        onInput: (value) => {
          const next = Math.max(0, Math.min(7, Math.round(value)));
          curDecade = next;
          send('decade', next);
          updateReadout();
        },
      });
    }

    const canvasPoint = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { x: 0, y: 0 };
      return {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    };
    const dialCenter = () => ({ x: canvas.width * 0.705, y: canvas.height * 0.5 });
    const setDecadeFromPoint = (point) => {
      const c = dialCenter();
      if (point.x < canvas.width * 0.5) return;
      const dx = point.x - c.x;
      const dy = point.y - c.y;
      if (Math.hypot(dx, dy) < 14) return;
      // Clockwise angle from straight up, clamped to the -135..+135 degree dial arc.
      const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
      const clamped = Math.max(-135, Math.min(135, deg));
      const norm = (clamped + 135) / 270;
      const next = Math.max(0, Math.min(7, Math.round(norm * 7)));
      if (next !== curDecade) {
        curDecade = next;
        send('decade', next);
        updateReadout();
      }
    };
    let dialDragging = false;
    const onPointerDown = (event) => {
      const point = canvasPoint(event);
      if (point.x < canvas.width * 0.5) return;
      dialDragging = true;
      try { canvas.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
      setDecadeFromPoint(point);
      canvas.focus({ preventScroll: true });
      event.preventDefault();
    };
    const onPointerMove = (event) => {
      if (!dialDragging) return;
      setDecadeFromPoint(canvasPoint(event));
      event.preventDefault();
    };
    const onPointerUp = () => { dialDragging = false; };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('keydown', (event) => {
      let next = curDecade;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next -= 1;
      else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next += 1;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = 7;
      else return;
      event.preventDefault();
      next = Math.max(0, Math.min(7, next));
      if (next !== curDecade) {
        curDecade = next;
        send('decade', next);
        updateReadout();
      }
    });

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
      if (data.id === 'decade') {
        curDecade = Math.max(0, Math.min(7, Math.round(value)));
        updateReadout();
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let angle = 0;
    let shownDecade = curDecade;
    let t = 0;
    let lastNow = performance.now();

    const draw = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000 || 0.016));
      lastNow = now;
      t += dt;
      const mechanical = clamp01(valueOf('mechanical', 0.25));
      const wear = clamp01(valueOf('wear', 0.25));
      const dust = clamp01(valueOf('dust', 0.35));
      const warp = clamp01(valueOf('warp', 0.2));
      const spinSpeed = 2.25 + Math.sin(t * (0.8 + warp * 2.4)) * warp * 0.75;
      angle += dt * spinSpeed;
      shownDecade += (curDecade - shownDecade) * Math.min(1, dt * 12);

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#2a1c11');
      bg.addColorStop(0.5, '#130d08');
      bg.addColorStop(1, '#0c0805');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Brushed wood deck lines.
      ctx.strokeStyle = 'rgba(226,169,107,0.06)';
      ctx.lineWidth = 1;
      for (let y = 8; y < h; y += 12) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Left: spinning record platter.
      const cx = w * 0.235;
      const cy = h * 0.5;
      const radius = Math.min(w * 0.18, h * 0.38);
      const wobbleScale = 1 + Math.sin(t * (1.8 + warp * 3)) * warp * 0.015;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 7;
      ctx.fillStyle = '#211913';
      ctx.beginPath();
      ctx.arc(0, 0, radius + 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const rimGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      rimGrad.addColorStop(0, '#e7cfa9');
      rimGrad.addColorStop(0.3, '#7c6248');
      rimGrad.addColorStop(0.55, '#c9a87e');
      rimGrad.addColorStop(0.8, '#4e3b2b');
      rimGrad.addColorStop(1, '#b18d63');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(wobbleScale, 2 - wobbleScale);
      const disc = ctx.createRadialGradient(-radius * 0.28, -radius * 0.3, 2, 0, 0, radius);
      disc.addColorStop(0, '#38322d');
      disc.addColorStop(0.4, '#181614');
      disc.addColorStop(0.82, '#0b0a09');
      disc.addColorStop(1, '#25201b');
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.rotate(angle * 0.22);
      for (let i = 0; i < 8; i++) {
        const rr = radius * (0.42 + i * 0.068);
        ctx.strokeStyle = `rgba(226,169,107,${0.12 + wear * 0.14})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Rotating specular sheen.
      ctx.save();
      ctx.rotate(angle);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        ctx.strokeStyle = `rgba(255,240,218,${0.1 + 0.08 * Math.sin(t * 2 + i)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.78, a, a + 0.3);
        ctx.stroke();
      }
      // Rotating dust specks.
      const specks = Math.round(dust * 26);
      for (let i = 0; i < specks; i++) {
        const a = angle * 0.6 + (i * 2.399) % (Math.PI * 2);
        const rr = radius * (0.22 + ((i * 0.137) % 0.72));
        const size = i % 4 === 0 ? 2 : 1.4;
        ctx.fillStyle = `rgba(255,236,205,${0.16 + (i % 3) * 0.1})`;
        ctx.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, size, size);
      }
      ctx.restore();
      ctx.restore();

      // Center label with rotation mark.
      const labelGrad = ctx.createRadialGradient(cx - radius * 0.15, cy - radius * 0.15, 1, cx, cy, radius * 0.31);
      labelGrad.addColorStop(0, '#e8c48f');
      labelGrad.addColorStop(1, '#a97543');
      ctx.fillStyle = labelGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * 0.4);
      ctx.strokeStyle = 'rgba(42,24,10,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.2);
      ctx.lineTo(0, -radius * 0.08);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#0c0b0a';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(35,21,10,0.85)';
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PP', cx, cy - radius * 0.4);

      // Tonearm.
      const armX = cx + radius + 25;
      ctx.strokeStyle = 'rgba(235,222,200,0.72)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(armX + 12, cy - radius * 1.12);
      ctx.lineTo(armX - 2, cy - radius * 0.46);
      ctx.stroke();
      ctx.fillStyle = '#d6b587';
      ctx.beginPath();
      ctx.arc(armX + 12, cy - radius * 1.12, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0e2ca';
      ctx.fillRect(armX - 6, cy - radius * 0.52, 8, 13);

      // Right: decade selector dial.
      const dx = w * 0.705;
      const dy = h * 0.5;
      const dialR = Math.min(66, h * 0.29);
      const startDeg = -135;
      const sweepDeg = 270;

      // Brass bezel.
      const bezel = ctx.createLinearGradient(dx - dialR, dy - dialR, dx + dialR, dy + dialR);
      bezel.addColorStop(0, '#f0d49d');
      bezel.addColorStop(0.35, '#9a7640');
      bezel.addColorStop(0.65, '#e0bd82');
      bezel.addColorStop(1, '#6d522d');
      ctx.fillStyle = bezel;
      ctx.beginPath();
      ctx.arc(dx, dy, dialR + 9, 0, Math.PI * 2);
      ctx.fill();
      const face = ctx.createRadialGradient(dx - dialR * 0.25, dy - dialR * 0.3, 2, dx, dy, dialR);
      face.addColorStop(0, '#f7e8c8');
      face.addColorStop(0.55, '#d8ba86');
      face.addColorStop(1, '#9f7a47');
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.arc(dx, dy, dialR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(62,40,18,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(dx, dy, dialR, 0, Math.PI * 2);
      ctx.stroke();

      // Dial ticks and decade labels around the arc.
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 8; i++) {
        const deg = startDeg + (sweepDeg * i) / 7;
        const rad = ((deg - 90) * Math.PI) / 180;
        const x0 = dx + Math.cos(rad) * (dialR - 8);
        const y0 = dy + Math.sin(rad) * (dialR - 8);
        const x1 = dx + Math.cos(rad) * (dialR - 1);
        const y1 = dy + Math.sin(rad) * (dialR - 1);
        const on = i === curDecade;
        ctx.strokeStyle = on ? '#7c2d12' : 'rgba(62,40,18,0.55)';
        ctx.lineWidth = on ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        const lr = dialR + 18;
        const lx = dx + Math.cos(rad) * lr;
        const ly = dy + Math.sin(rad) * lr;
        ctx.font = `${on ? '700 8px' : '600 7px'} "JetBrains Mono", ui-monospace, monospace`;
        ctx.fillStyle = on ? '#fde68a' : 'rgba(226,169,107,0.68)';
        ctx.fillText(DECADE_LABELS[i].replace('s', ''), lx, ly + (i === 4 ? 1 : 0));
      }

      // Dial pointer.
      const pointDeg = startDeg + (sweepDeg * shownDecade) / 7;
      const pointRad = ((pointDeg - 90) * Math.PI) / 180;
      ctx.save();
      ctx.shadowColor = 'rgba(239,68,68,0.6)';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(dx + Math.cos(pointRad) * (dialR * 0.18), dy + Math.sin(pointRad) * (dialR * 0.18));
      ctx.lineTo(dx + Math.cos(pointRad) * (dialR - 6), dy + Math.sin(pointRad) * (dialR - 6));
      ctx.stroke();
      ctx.restore();
      const cap = ctx.createRadialGradient(dx - 3, dy - 4, 1, dx, dy, dialR * 0.2);
      cap.addColorStop(0, '#fff7e0');
      cap.addColorStop(1, '#7c5a31');
      ctx.fillStyle = cap;
      ctx.beginPath();
      ctx.arc(dx, dy, dialR * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Center decade readout on dial.
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = '#3a2411';
      ctx.fillText(DECADE_LABELS[curDecade], dx, dy + dialR * 0.34);
      ctx.font = '700 6.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(58,36,17,0.78)';
      ctx.fillText('DECADE EQ', dx, dy - dialR * 0.32);

      // Corner labels.
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = '#e2a96b';
      ctx.fillText('SIDE A · 33⅓ RPM', 16, 12);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f7ead9';
      ctx.fillText('VINYL DECK', w - 16, 12);
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.font = '600 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(230,203,164,0.85)';
      ctx.fillText(`DUST ${Math.round(dust * 100)}% · WEAR ${Math.round(wear * 100)}% · WARP ${Math.round(warp * 100)}%`, 16, h - 10);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(226,169,107,0.85)';
      ctx.fillText(`${DECADE_RANGES[curDecade]}`, w - 16, h - 10);
      ctx.fillStyle = `rgba(250,204,21,${0.25 + mechanical * 0.55})`;
      for (let i = 0; i < 5; i++) {
        const bh = 3 + mechanical * 9 * (0.4 + 0.6 * Math.abs(Math.sin(t * 3.2 + i * 0.8)));
        ctx.fillRect(18 + i * 6, h - 25 - bh, 3, bh);
      }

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
