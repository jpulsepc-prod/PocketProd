/**
 * PocketProd AlterVox - local WAM 2.0 granular pitch and formant shifter.
 * Pitch (-12 to +12 st), Formant (-12 to +12 st), Free / Quantize / Robot
 * pitch-lock mode, tube Drive and Mix. Magenta studio GUI.
 * Source for /plugins/altervox/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f472b6';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.altervox',
  name: 'PocketProd AlterVox',
  vendor: 'PocketProd.',
  description: 'PSOLA/granular Pitch (-12 to +12 st) and Formant (-12 to +12 st) shifter with Quantize / Robot pitch-lock mode, tube Drive and Mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vocal', 'pitch', 'formant', 'alterboy', 'robot', 'quantize', 'shifter'],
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
const getAltervoxProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const TWO_PI = Math.PI * 2;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const RING = 8192;
  const GRAIN = 1024;
  const MARGIN = GRAIN * 2 + 8;

  const makePeak = (freq, q, gainDb, sr) => {
    const A = Math.pow(10, gainDb / 40);
    const w0 = (2 * PI * freq) / sr;
    const cs = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * Math.max(0.2, q));
    const a0 = 1 + alpha / A;
    return [(1 + alpha * A) / a0, (-2 * cs) / a0, (1 - alpha * A) / a0, (-2 * cs) / a0, (1 - alpha / A) / a0];
  };
  const readRing = (ring, pos) => {
    const i0 = Math.floor(pos);
    const frac = pos - i0;
    const a = ring[((i0 % RING) + RING) % RING];
    const b = ring[(((i0 + 1) % RING) + RING) % RING];
    return a + (b - a) * frac;
  };

  class PocketProdAltervoxProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        pitch: new WamParameterInfo('pitch', { type: 'float', label: 'Pitch', defaultValue: 0, minValue: -12, maxValue: 12, units: 'st' }),
        formant: new WamParameterInfo('formant', { type: 'float', label: 'Formant', defaultValue: 0, minValue: -12, maxValue: 12, units: 'st' }),
        mode: new WamParameterInfo('mode', { type: 'choice', label: 'Mode', defaultValue: 0, minValue: 0, maxValue: 2, choices: ['Free', 'Quantize', 'Robot'] }),
        drive: new WamParameterInfo('drive', { type: 'float', label: 'Drive', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      this._ringL = new Float32Array(RING);
      this._ringR = new Float32Array(RING);
      this._writePos = 0;
      this._primed = false;
      this._gAA = 0;
      this._gBA = GRAIN / 2;
      this._gAR = 0;
      this._gBR = 0;
      this._fz1L = new Float32Array(3);
      this._fz2L = new Float32Array(3);
      this._fz1R = new Float32Array(3);
      this._fz2R = new Float32Array(3);
      this._coefs = new Float32Array(15);
      this._meterLevel = 0;
      this._blocks = 0;
      this._time = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const sr = worklet.sampleRate || 48000;
      const mode = Math.max(0, Math.min(2, Math.round(at('mode'))));
      let pitchSt = clampNum(at('pitch'), -12, 12);
      const formantSt = clampNum(at('formant'), -12, 12);
      const drive = clampNum(at('drive'), 0, 1);
      const mix = clampNum(at('mix'), 0, 1);
      const locked = mode === 1 || mode === 2;
      if (locked) pitchSt = Math.round(pitchSt);
      const ratio = Math.pow(2, pitchSt / 12);
      const formantRatio = Math.pow(2, formantSt / 12);
      const co = this._coefs;
      const baseF = [650, 1100, 2600];
      const gains = [4.5, 5.5, 5.0];
      const qs = [2.5, 3.0, 3.2];
      for (let f = 0; f < 3; f++) {
        const freq = clampNum(baseF[f] * formantRatio, 120, 9000);
        const c = makePeak(freq, qs[f], gains[f], sr);
        co[f * 5] = c[0]; co[f * 5 + 1] = c[1]; co[f * 5 + 2] = c[2]; co[f * 5 + 3] = c[3]; co[f * 5 + 4] = c[4];
      }
      const ringL = this._ringL, ringR = this._ringR;
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let writePos = this._writePos;
      let gAA = this._gAA, gBA = this._gBA, gAR = this._gAR, gBR = this._gBR;
      if (!this._primed) {
        gAR = ((writePos - MARGIN) % RING + RING) % RING;
        gBR = gAR;
        this._primed = true;
      }
      const fz1L = this._fz1L, fz2L = this._fz2L, fz1R = this._fz1R, fz2R = this._fz2R;
      const driveGain = 1 + drive * 9;
      const driveNorm = 1 / Math.pow(driveGain, 0.55);
      let time = this._time;
      let maxLevel = 0;

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const xl = Number.isFinite(rawL) ? rawL : 0;
        const xr = Number.isFinite(rawR) ? rawR : 0;
        ringL[writePos] = xl;
        ringR[writePos] = xr;
        writePos = (writePos + 1) % RING;
        if (gAA >= GRAIN) {
          gAA = 0;
          gAR = ((writePos - MARGIN) % RING + RING) % RING;
        }
        if (gBA >= GRAIN) {
          gBA = 0;
          gBR = ((writePos - MARGIN) % RING + RING) % RING;
        }
        const wA = 0.5 - 0.5 * Math.cos((TWO_PI * gAA) / GRAIN);
        const wB = 1 - wA;
        const grainL = readRing(ringL, gAR) * wA + readRing(ringL, gBR) * wB;
        const grainR = readRing(ringR, gAR) * wA + readRing(ringR, gBR) * wB;
        gAA += 1; gBA += 1;
        gAR += ratio; gBR += ratio;
        if (gAR >= RING) gAR -= RING;
        if (gBR >= RING) gBR -= RING;

        const dryPos = ((writePos - MARGIN) % RING + RING) % RING;
        const dL = ringL[dryPos];
        const dR = ringR[dryPos];

        // Shifted vocal formant resonators.
        let vl = grainL;
        for (let f = 0; f < 3; f++) {
          const k = f * 5;
          const y = co[k] * vl + fz1L[f];
          fz1L[f] = co[k + 1] * vl - co[k + 3] * y + fz2L[f];
          fz2L[f] = co[k + 2] * vl - co[k + 4] * y;
          vl = y;
        }
        let vr = grainR;
        for (let f = 0; f < 3; f++) {
          const k = f * 5;
          const y = co[k] * vr + fz1R[f];
          fz1R[f] = co[k + 1] * vr - co[k + 3] * y + fz2R[f];
          fz2R[f] = co[k + 2] * vr - co[k + 4] * y;
          vr = y;
        }

        // Tube drive blend.
        let wL = vl;
        let wR = vr;
        if (drive > 0.001) {
          const sL = Math.tanh(vl * driveGain) * driveNorm;
          const sR = Math.tanh(vr * driveGain) * driveNorm;
          wL = vl * (1 - drive) + sL * drive;
          wR = vr * (1 - drive) + sR * drive;
        }
        // Robot pitch-lock adds a metallic ring modulation.
        if (mode === 2) {
          const ringMod = Math.sin(TWO_PI * 58 * time) >= 0 ? 1 : -1;
          const rm = 0.64 + 0.36 * ringMod;
          wL *= rm;
          wR *= rm;
        }
        let yl = dL * (1 - mix) + wL * mix;
        let yr = dR * (1 - mix) + wR * mix;
        if (yl > 1.4) yl = 1.4 + Math.tanh(yl - 1.4) * 0.1;
        else if (yl < -1.4) yl = -1.4 - Math.tanh(-yl - 1.4) * 0.1;
        if (yr > 1.4) yr = 1.4 + Math.tanh(yr - 1.4) * 0.1;
        else if (yr < -1.4) yr = -1.4 - Math.tanh(-yr - 1.4) * 0.1;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        const lv = Math.max(Math.abs(yl), Math.abs(yr));
        if (lv > maxLevel) maxLevel = lv;
        time += 1 / sr;
      }

      this._writePos = writePos;
      this._gAA = gAA; this._gBA = gBA; this._gAR = gAR; this._gBR = gBR;
      this._time = time;
      this._meterLevel = this._meterLevel * 0.75 + Math.min(1, maxLevel) * 0.25;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { level: this._meterLevel, pitch: pitchSt, formant: formantSt, mode } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdAltervoxProcessor) {
    ModuleScope.PocketProdAltervoxProcessor = PocketProdAltervoxProcessor;
    worklet.registerProcessor(moduleId, PocketProdAltervoxProcessor);
  }
  return PocketProdAltervoxProcessor;
};

class PocketProdAltervoxNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getAltervoxProcessor, moduleId);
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
    this._meterState = { level: 0, pitch: 0, formant: 0, mode: 0 };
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

export default class PocketProdAltervoxPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdAltervoxNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdAltervoxNode(this);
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
      console.warn('AlterVox GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id) => {
      const value = values[id]?.value;
      return Number.isFinite(value) ? value : infos.get(id)?.defaultValue ?? 0;
    };
    const send = (id, value) => {
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };
    const fmtPct = (value) => `${Math.round(value * 100)}%`;
    const fmtSt = (value, digits = 1) => `${value >= 0 ? '+' : ''}${Number(value).toFixed(digits)} st`;
    const MODE_LABELS = ['Free', 'Quantize', 'Robot'];

    const plate = createFaceplate({
      title: 'AlterVox',
      subtitle: 'GRANULAR PITCH + FORMANT',
      tagline: 'Granular vocal shifter with Free, Quantize / Robot lock, tube drive and mix.',
      accent: '#f472b6',
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Deep Demon Formant (-5 st)', values: { pitch: -5, formant: -5, mode: 0, drive: 0.3, mix: 1 } },
        { name: 'Chipmunk Harmony (+7 st)', values: { pitch: 7, formant: 7, mode: 0, drive: 0.15, mix: 1 } },
        { name: 'Hard Melodic Trap (0ms)', values: { pitch: 0, formant: 0, mode: 1, drive: 0.3, mix: 1 } },
        { name: 'Robot Voice', values: { pitch: 0, formant: 0, mode: 2, drive: 0.5, mix: 1 } },
        { name: 'Octave Down', values: { pitch: -12, formant: -6, mode: 0, drive: 0.2, mix: 1 } },
        { name: 'Octave Up', values: { pitch: 12, formant: 6, mode: 0, drive: 0.25, mix: 1 } },
        { name: 'Rage Ad-Lib', values: { pitch: 2, formant: 3, mode: 1, drive: 0.7, mix: 1 } },
        { name: 'Smooth Fifth', values: { pitch: 7, formant: 0, mode: 0, drive: 0.15, mix: 0.9 } },
        { name: 'Soft Doubled Whisper', values: { pitch: -2, formant: 2, mode: 0, drive: 0.1, mix: 0.8 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-av');
    root.style.background = 'radial-gradient(120% 90% at 20% 0%, rgba(244,114,182,0.26), transparent 56%), radial-gradient(90% 80% at 86% 0%, rgba(34,211,238,0.14), transparent 58%), linear-gradient(160deg, #2b1423 0%, #0d0610 52%, #20101c 100%)';
    root.style.borderColor = 'rgba(244,114,182,0.26)';
    root.style.setProperty('--wgk-ink', '#fdf2f8');
    root.style.setProperty('--wgk-ink-soft', '#c3a3b7');
    root.style.setProperty('--wgk-line', 'rgba(244,114,182,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(12,5,10,0.42)');

    ensureGuiStyles(
      'pp-av-style',
      `.pp-av::before{display:none !important;}
.pp-av .pp-wgk-tagline{color:#c3a3b7;}
.pp-av-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.22);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-av-strip-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fce7f3;letter-spacing:0.02em;}
.pp-av-strip-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#f472b6;letter-spacing:0.06em;}
.pp-av-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(244,114,182,0.22);background:#0b0510;box-shadow:inset 0 1px 0 rgba(255,255,255,0.06),0 8px 18px rgba(0,0,0,0.42);}
.pp-av-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.16);background:rgba(0,0,0,0.24);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#c3a3b7;letter-spacing:0.05em;}
.pp-av-readout span:last-child{color:#67e8f9;white-space:nowrap;}
@media (max-width:350px){.pp-av .pp-wgk-title-wrap{flex-basis:100%;}.pp-av .pp-wgk-subtitle{text-align:left;}}`,
    );

    let curMode = Math.max(0, Math.min(2, Math.round(initial('mode'))));

    const strip = document.createElement('div');
    strip.className = 'pp-av-strip';
    const stripMain = document.createElement('span');
    stripMain.className = 'pp-av-strip-main';
    const stripTag = document.createElement('span');
    stripTag.className = 'pp-av-strip-tag';
    strip.append(stripMain, stripTag);
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 210;
    canvas.className = 'pp-av-canvas';
    canvas.setAttribute('aria-label', 'AlterVox granular pitch and formant visualizer');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Shift Mode'));
    const modeRow = createButtonRow(MODE_LABELS, curMode, {
      accent: '#f472b6',
      variant: 'segment',
      columns: 3,
      ariaLabel: 'Pitch mode',
      node,
      paramId: 'mode',
      defaultIndex: Math.round(infos.get('mode')?.defaultValue ?? 0),
      onChange: (index) => {
        curMode = index;
        send('mode', index);
        paintReadout();
      },
    });
    body.appendChild(modeRow.el);

    body.appendChild(createSectionTitle('Vocal Shifter'));
    const grid = createGrid(2, { gap: '10px 8px' });
    const knobById = new Map();
    const addKnob = (id, accent, format, cap = 'obsidian', size = 62) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), { accent, size, cap, format });
      knobById.set(id, knob);
      grid.appendChild(knob.el);
      return knob;
    };
    addKnob('pitch', '#f472b6', (value) => fmtSt(value, 1), 'obsidian');
    addKnob('formant', '#22d3ee', (value) => fmtSt(value, 1), 'navy');
    addKnob('drive', '#fb923c', fmtPct, 'bakelite');
    addKnob('mix', '#f2ede2', fmtPct, 'aluminum');
    body.appendChild(grid);

    const readout = document.createElement('div');
    readout.className = 'pp-av-readout';
    const readoutLeft = document.createElement('span');
    readoutLeft.textContent = 'GRANULAR ENGINE · 1024 SAMPLE GRAINS';
    const readoutRight = document.createElement('span');
    readoutRight.textContent = 'LOW LATENCY · TRUE BYPASS';
    readout.append(readoutLeft, readoutRight);
    body.appendChild(readout);

    const valueOf = (id, fallback) => {
      const knob = knobById.get(id);
      const value = knob ? knob.getValue() : initial(id);
      return Number.isFinite(value) ? value : fallback;
    };

    let lastMain = '';
    let lastTag = '';
    const paintReadout = () => {
      const pitchValue = valueOf('pitch', 0);
      const formantValue = valueOf('formant', 0);
      const mixValue = valueOf('mix', 1);
      const main = `PITCH ${fmtSt(pitchValue, 1)} · FORMANT ${fmtSt(formantValue, 1)}`;
      if (main !== lastMain) {
        lastMain = main;
        stripMain.textContent = main;
        stripMain.title = 'Granular pitch and formant shift';
      }
      const tag = `${MODE_LABELS[curMode].toUpperCase()} · MIX ${Math.round(mixValue * 100)}%`;
      if (tag !== lastTag) {
        lastTag = tag;
        stripTag.textContent = tag;
      }
    };
    paintReadout();

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      if (data.id === 'mode') {
        curMode = Math.max(0, Math.min(2, Math.round(value)));
        modeRow.setIndex(curMode);
        paintReadout();
        return;
      }
      const knob = knobById.get(data.id);
      if (knob) knob.setFromCode(value);
      paintReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownLevel = 0;
    let paintCount = 0;

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      if (paintCount++ % 8 === 0) paintReadout();
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : {};
      const rawLevel = Number.isFinite(meter.level) ? meter.level : 0;
      const targetLevel = rawLevel > 0.001 ? rawLevel : 0.22 + 0.08 * Math.sin(t * 1.3);
      shownLevel += (targetLevel - shownLevel) * 0.14;
      const pitchValue = valueOf('pitch', 0);
      const formantValue = valueOf('formant', 0);
      const driveValue = valueOf('drive', 0.25);
      const mode = curMode;
      const amp = 0.42 + 0.38 * shownLevel;
      const pitchRatio = Math.pow(2, (mode === 0 ? pitchValue : Math.round(pitchValue)) / 12);
      const formantRatio = Math.pow(2, formantValue / 12);

      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const padL = 20;
        const padR = 20;
        const padT = 30;
        const padB = 46;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const midY = padT + plotH * 0.46;
        const baseY = padT + plotH;
        ctx.save();
        ctx.clearRect(0, 0, w, h);

        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#29111f');
        bg.addColorStop(0.52, '#0d0510');
        bg.addColorStop(1, '#1a0b19');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const wash = ctx.createRadialGradient(w * 0.5, h * 0.16, 6, w * 0.5, h * 0.16, w * 0.72);
        wash.addColorStop(0, `rgba(244,114,182,${0.12 + shownLevel * 0.10})`);
        wash.addColorStop(0.56, 'rgba(34,211,238,0.04)');
        wash.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = 'rgba(255,255,255,0.022)';
        ctx.fillRect(padL, padT, plotW, plotH);
        ctx.strokeStyle = 'rgba(244,114,182,0.10)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          const x = padL + (plotW / 4) * i;
          ctx.beginPath();
          ctx.moveTo(x, padT);
          ctx.lineTo(x, padT + plotH);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(padL, midY);
        ctx.lineTo(padL + plotW, midY);
        ctx.stroke();

        // Grain window arcs along the lower edge.
        for (let g = 0; g < 6; g++) {
          const u = ((g + 0.12 + t * 0.10) % 1 + 1) % 1;
          const gx = padL + u * plotW;
          const gw = plotW / 8;
          ctx.beginPath();
          ctx.moveTo(gx, baseY);
          ctx.quadraticCurveTo(gx + gw / 2, baseY - 22, gx + gw, baseY);
          ctx.strokeStyle = 'rgba(244,114,182,0.22)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Formant resonator bells.
        const baseF = [650, 1100, 2600];
        const colors = ['rgba(244,114,182,0.34)', 'rgba(34,211,238,0.34)', 'rgba(165,243,252,0.28)'];
        const strokes = ['#f9a8d4', '#67e8f9', '#a5f3fc'];
        for (let f = 0; f < 3; f++) {
          const freq = Math.max(150, Math.min(7500, baseF[f] * formantRatio));
          const u = Math.log(freq / 150) / Math.log(7500 / 150);
          const fx = padL + u * plotW;
          const peakH = plotH * (0.28 + 0.05 * f);
          ctx.beginPath();
          ctx.moveTo(fx - 26, baseY);
          for (let i = 0; i <= 20; i++) {
            const p = i / 20;
            const local = (p - 0.5) * 4.4;
            const y = baseY - peakH * Math.exp(-local * local);
            ctx.lineTo(fx - 26 + p * 52, y);
          }
          ctx.lineTo(fx + 26, baseY);
          ctx.closePath();
          ctx.fillStyle = colors[f];
          ctx.fill();
          ctx.strokeStyle = strokes[f];
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillStyle = strokes[f];
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(`F${f + 1}`, fx, padT + 2);
        }

        // Dry reference wave.
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const u = i / 140;
          const y = midY - Math.sin(u * Math.PI * 2 * 2.6 + t * 1.3) * plotH * 0.2 * amp;
          if (i === 0) ctx.moveTo(padL + u * plotW, y);
          else ctx.lineTo(padL + u * plotW, y);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Shifted wet wave, coloured by mode and pitch.
        ctx.beginPath();
        for (let i = 0; i <= 190; i++) {
          const u = i / 190;
          const phase = u * Math.PI * 2 * 2.6 * pitchRatio + t * 2.0;
          let sample = Math.sin(phase);
          if (mode === 2) sample = Math.tanh(sample * 4.5) * 0.86;
          else if (mode === 1) sample = Math.sin(Math.round(phase * 2) / 2);
          const gEnv = 0.78 + 0.22 * Math.sin(u * Math.PI * 6 - t * 2.8);
          const y = midY - sample * plotH * 0.36 * amp * gEnv;
          if (i === 0) ctx.moveTo(padL + u * plotW, y);
          else ctx.lineTo(padL + u * plotW, y);
        }
        const waveGrad = ctx.createLinearGradient(padL, 0, padL + plotW, 0);
        waveGrad.addColorStop(0, '#f472b6');
        waveGrad.addColorStop(1, '#22d3ee');
        ctx.strokeStyle = waveGrad;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(244,114,182,0.55)';
        ctx.shadowBlur = 9;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Top labels.
        ctx.textBaseline = 'alphabetic';
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f9a8d4';
        ctx.fillText('GRANULAR SHIFT · GRAIN 1024', padL, 18);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fce7f3';
        ctx.fillText(`${driveValue > 0.01 ? `DRIVE ${Math.round(driveValue * 100)}%` : 'CLEAN'} · ${fmtSt(formantValue, 1)}`, w - padR, 18);

        // Bottom mode pill and tags.
        const pillW = 116;
        ctx.fillStyle = 'rgba(244,114,182,0.14)';
        ctx.beginPath();
        ctx.roundRect(padL, h - 27, pillW, 18, 5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244,114,182,0.38)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#fce7f3';
        ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`MODE ${MODE_LABELS[mode].toUpperCase()}`, padL + pillW / 2, h - 18);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#c3a3b7';
        ctx.fillText(`PITCH ${fmtSt(pitchValue, 1)} · LOW-LATENCY GRAIN`, w - padR, h - 18);
        ctx.restore();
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
