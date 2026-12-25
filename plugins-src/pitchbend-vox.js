/**
 * PocketProd PitchBend Vox - local WAM 2.0 real-time vocal pitch and formant shifter.
 * Low-latency granular pitch/formant shifting with Pitch, Formant, Mix and
 * two assignable LFO/envelope modulators for live sweeps.
 * Source for /plugins/pitchbend-vox/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#38bdf8';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.pitchbend-vox',
  name: 'PocketProd PitchBend Vox',
  vendor: 'PocketProd.',
  description: 'Zero-latency real-time Pitch and Formant shifter with 2 assignable LFO/envelope modulators for live pitch sweeps and Mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vocal', 'pitch', 'formant', 'bender', 'lfo', 'envelope', 'shifter'],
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
const getPitchBendVoxProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const TWO_PI = Math.PI * 2;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const RING = 4096;
  const GRAIN = 256;
  const MARGIN = GRAIN * 3 + 8;

  const lfoValue = (src, phase) => {
    if (src === 1) return Math.sin(TWO_PI * phase);
    if (src === 2) return 1 - 4 * Math.abs(((phase + 0.25) % 1) - 0.5);
    return 0;
  };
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

  class PocketProdPitchBendVoxProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        pitch: new WamParameterInfo('pitch', { type: 'float', label: 'Pitch', defaultValue: 0, minValue: -12, maxValue: 12, units: 'st' }),
        formant: new WamParameterInfo('formant', { type: 'float', label: 'Formant', defaultValue: 0, minValue: -12, maxValue: 12, units: 'st' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
        m1Src: new WamParameterInfo('m1Src', { type: 'choice', label: 'Mod 1 Source', defaultValue: 1, minValue: 0, maxValue: 3, choices: ['Off', 'LFO Sine', 'LFO Tri', 'Envelope'] }),
        m1Dest: new WamParameterInfo('m1Dest', { type: 'choice', label: 'Mod 1 Dest', defaultValue: 0, minValue: 0, maxValue: 1, choices: ['Pitch', 'Formant'] }),
        m1Amt: new WamParameterInfo('m1Amt', { type: 'float', label: 'Mod 1 Amount', defaultValue: 4, minValue: -12, maxValue: 12, units: 'st' }),
        m1Rate: new WamParameterInfo('m1Rate', { type: 'float', label: 'Mod 1 Rate', defaultValue: 0.4, minValue: 0.05, maxValue: 8, units: 'Hz' }),
        m2Src: new WamParameterInfo('m2Src', { type: 'choice', label: 'Mod 2 Source', defaultValue: 3, minValue: 0, maxValue: 3, choices: ['Off', 'LFO Sine', 'LFO Tri', 'Envelope'] }),
        m2Dest: new WamParameterInfo('m2Dest', { type: 'choice', label: 'Mod 2 Dest', defaultValue: 1, minValue: 0, maxValue: 1, choices: ['Pitch', 'Formant'] }),
        m2Amt: new WamParameterInfo('m2Amt', { type: 'float', label: 'Mod 2 Amount', defaultValue: 3, minValue: -12, maxValue: 12, units: 'st' }),
        m2Rate: new WamParameterInfo('m2Rate', { type: 'float', label: 'Mod 2 Rate', defaultValue: 1.2, minValue: 0.05, maxValue: 8, units: 'Hz' }),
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
      this._env = 0;
      this._phase1 = 0;
      this._phase2 = 0.25;
      this._lastM1 = 0;
      this._lastM2 = 0;
      this._lastPitch = 0;
      this._lastFormant = 0;
      this._meterLevel = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const sr = worklet.sampleRate || 48000;
      const basePitch = clampNum(at('pitch'), -12, 12);
      const baseFormant = clampNum(at('formant'), -12, 12);
      const mix = clampNum(at('mix'), 0, 1);
      const m1Src = Math.max(0, Math.min(3, Math.round(at('m1Src'))));
      const m1Dest = Math.max(0, Math.min(1, Math.round(at('m1Dest'))));
      const m1Amt = clampNum(at('m1Amt'), -12, 12);
      const m1Rate = clampNum(at('m1Rate'), 0.05, 8);
      const m2Src = Math.max(0, Math.min(3, Math.round(at('m2Src'))));
      const m2Dest = Math.max(0, Math.min(1, Math.round(at('m2Dest'))));
      const m2Amt = clampNum(at('m2Amt'), -12, 12);
      const m2Rate = clampNum(at('m2Rate'), 0.05, 8);
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const ringL = this._ringL, ringR = this._ringR;
      const fz1L = this._fz1L, fz2L = this._fz2L, fz1R = this._fz1R, fz2R = this._fz2R;
      const co = this._coefs;
      let writePos = this._writePos;
      let gAA = this._gAA, gBA = this._gBA, gAR = this._gAR, gBR = this._gBR;
      if (!this._primed) {
        gAR = ((writePos - MARGIN) % RING + RING) % RING;
        gBR = gAR;
        this._primed = true;
      }
      let env = this._env;
      let phase1 = this._phase1;
      let phase2 = this._phase2;
      let m1Val = 0, m2Val = 0, pitchTotal = basePitch, formantTotal = baseFormant;
      let maxLevel = 0;

      const updateFormantCoefs = () => {
        const ratio = Math.pow(2, clampNum(formantTotal, -19, 19) / 12);
        const baseF = [650, 1100, 2600];
        const gains = [4.5, 5.5, 5.0];
        const qs = [2.5, 3.0, 3.2];
        for (let f = 0; f < 3; f++) {
          const freq = clampNum(baseF[f] * ratio, 120, 9000);
          const c = makePeak(freq, qs[f], gains[f], sr);
          co[f * 5] = c[0]; co[f * 5 + 1] = c[1]; co[f * 5 + 2] = c[2]; co[f * 5 + 3] = c[3]; co[f * 5 + 4] = c[4];
        }
      };
      updateFormantCoefs();

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const xl = Number.isFinite(rawL) ? rawL : 0;
        const xr = Number.isFinite(rawR) ? rawR : 0;
        ringL[writePos] = xl;
        ringR[writePos] = xr;
        writePos = (writePos + 1) % RING;
        const d = Math.max(Math.abs(xl), Math.abs(xr));
        env = d > env ? d + (env - d) * 0.01 : d + (env - d) * 0.0005;
        const envVal = clampNum(env * 3.5, 0, 1);
        phase1 += m1Rate / sr; if (phase1 >= 1) phase1 -= 1;
        phase2 += m2Rate / sr; if (phase2 >= 1) phase2 -= 1;
        m1Val = m1Src === 3 ? envVal : lfoValue(m1Src, phase1);
        m2Val = m2Src === 3 ? envVal : lfoValue(m2Src, phase2);
        pitchTotal = basePitch + (m1Dest === 0 ? m1Val * m1Amt : 0) + (m2Dest === 0 ? m2Val * m2Amt : 0);
        formantTotal = baseFormant + (m1Dest === 1 ? m1Val * m1Amt : 0) + (m2Dest === 1 ? m2Val * m2Amt : 0);
        pitchTotal = clampNum(pitchTotal, -19, 19);
        formantTotal = clampNum(formantTotal, -19, 19);
        if (((n - startSample) & 31) === 0) updateFormantCoefs();
        const ratio = Math.pow(2, pitchTotal / 12);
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
        let yl = dL * (1 - mix) + vl * mix;
        let yr = dR * (1 - mix) + vr * mix;
        if (yl > 1.4) yl = 1.4 + Math.tanh(yl - 1.4) * 0.1;
        else if (yl < -1.4) yl = -1.4 - Math.tanh(-yl - 1.4) * 0.1;
        if (yr > 1.4) yr = 1.4 + Math.tanh(yr - 1.4) * 0.1;
        else if (yr < -1.4) yr = -1.4 - Math.tanh(-yr - 1.4) * 0.1;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        const lv = Math.max(Math.abs(yl), Math.abs(yr));
        if (lv > maxLevel) maxLevel = lv;
      }

      this._writePos = writePos;
      this._gAA = gAA; this._gBA = gBA; this._gAR = gAR; this._gBR = gBR;
      this._env = env;
      this._phase1 = phase1;
      this._phase2 = phase2;
      this._lastM1 = m1Val;
      this._lastM2 = m2Val;
      this._lastPitch = pitchTotal;
      this._lastFormant = formantTotal;
      this._meterLevel = this._meterLevel * 0.75 + Math.min(1, maxLevel) * 0.25;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              level: this._meterLevel,
              m1: this._lastM1,
              m2: this._lastM2,
              pitch: this._lastPitch,
              formant: this._lastFormant,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdPitchBendVoxProcessor) {
    ModuleScope.PocketProdPitchBendVoxProcessor = PocketProdPitchBendVoxProcessor;
    worklet.registerProcessor(moduleId, PocketProdPitchBendVoxProcessor);
  }
  return PocketProdPitchBendVoxProcessor;
};

class PocketProdPitchBendVoxNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getPitchBendVoxProcessor, moduleId);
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
    this._meterState = { level: 0, m1: 0, m2: 0, pitch: 0, formant: 0 };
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

export default class PocketProdPitchBendVoxPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdPitchBendVoxNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdPitchBendVoxNode(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    const ACCENT = '#60a5fa';
    const SRC_LABELS = ['Off', 'LFO Sine', 'LFO Tri', 'Envelope'];
    const DEST_LABELS = ['Pitch', 'Formant'];
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('PitchBend Vox GUI could not read parameters', err);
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
    const send = (id, value) => {
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));

    const plate = createFaceplate({
      title: 'PitchBend Vox',
      subtitle: 'LIVE PITCH MODULATOR',
      tagline: 'Low-latency granular pitch and formant shifter with two assignable LFO / envelope modulators.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Hard Melodic Trap (0ms)', values: { pitch: 0, formant: 0, mix: 1, m1Src: 0, m1Dest: 0, m1Amt: 0, m1Rate: 1, m2Src: 0, m2Dest: 1, m2Amt: 0, m2Rate: 1 } },
        { name: 'Natural Emo Rap', values: { pitch: 0, formant: -1, mix: 1, m1Src: 3, m1Dest: 0, m1Amt: 0.4, m1Rate: 0.4, m2Src: 0, m2Dest: 1, m2Amt: 0, m2Rate: 1 } },
        { name: 'Clean Pop Polish', values: { pitch: 0, formant: 0.5, mix: 1, m1Src: 1, m1Dest: 0, m1Amt: 0.15, m1Rate: 5, m2Src: 0, m2Dest: 1, m2Amt: 0, m2Rate: 1 } },
        { name: 'Deep Demon Formant (-5 st)', values: { pitch: -5, formant: -5, mix: 1, m1Src: 0, m1Dest: 0, m1Amt: 0, m1Rate: 1, m2Src: 0, m2Dest: 1, m2Amt: 0, m2Rate: 1 } },
        { name: 'Chipmunk Harmony (+7 st)', values: { pitch: 7, formant: 7, mix: 1, m1Src: 0, m1Dest: 0, m1Amt: 0, m1Rate: 1, m2Src: 0, m2Dest: 1, m2Amt: 0, m2Rate: 1 } },
        { name: 'Rage Ad-Lib Drop', values: { pitch: 0, formant: 0, mix: 1, m1Src: 3, m1Dest: 0, m1Amt: -12, m1Rate: 2.5, m2Src: 3, m2Dest: 1, m2Amt: -4, m2Rate: 2 } },
        { name: 'Vibrato Drip', values: { pitch: 0, formant: 0, mix: 1, m1Src: 1, m1Dest: 0, m1Amt: 3, m1Rate: 5.6, m2Src: 2, m2Dest: 1, m2Amt: 1, m2Rate: 0.3 } },
        { name: 'Robot Envelope', values: { pitch: -12, formant: 3, mix: 1, m1Src: 3, m1Dest: 0, m1Amt: 12, m1Rate: 2, m2Src: 0, m2Dest: 1, m2Amt: 0, m2Rate: 1 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-pbv');
    root.style.background = 'radial-gradient(120% 90% at 20% 0%, rgba(37,99,235,0.28), transparent 56%), radial-gradient(90% 75% at 86% 0%, rgba(56,189,248,0.13), transparent 58%), linear-gradient(160deg, #10203a 0%, #070d18 54%, #0d1a2f 100%)';
    root.style.borderColor = 'rgba(96,165,250,0.3)';
    root.style.setProperty('--wgk-ink', '#eef6ff');
    root.style.setProperty('--wgk-ink-soft', '#93abc9');
    root.style.setProperty('--wgk-line', 'rgba(96,165,250,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(4,10,20,0.44)');
    root.style.setProperty('--wgk-value-bg', 'rgba(4,10,22,0.86)');

    ensureGuiStyles(
      'pp-pbv-style',
      `.pp-pbv::before{display:none !important;}
.pp-pbv .pp-wgk-tagline{color:#9db7d9;}
.pp-pbv-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(96,165,250,0.24);background:rgba(4,12,26,0.55);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-pbv-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#dbeafe;letter-spacing:0.02em;}
.pp-pbv-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#60a5fa;letter-spacing:0.05em;}
.pp-pbv-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(96,165,250,0.28);background:#060f1d;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.44);}
.pp-pbv-mod{display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px;border-radius:11px;border:1px solid rgba(96,165,250,0.22);background:linear-gradient(180deg, rgba(15,35,64,0.52), rgba(5,12,24,0.6));box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);}
.pp-pbv-mod-title{display:flex;align-items:center;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;letter-spacing:0.1em;color:var(--pbv-mod-accent, #38bdf8);}
.pp-pbv-mod-dot{width:6px;height:6px;border-radius:50%;background:var(--pbv-mod-accent, #38bdf8);box-shadow:0 0 8px var(--pbv-mod-accent, #38bdf8);flex:none;}
.pp-pbv-mod .pp-wgk-knob-label{font-size:8px;}
@media (max-width:350px){.pp-pbv .pp-wgk-title-wrap{flex-basis:100%;}.pp-pbv .pp-wgk-subtitle{text-align:left;}}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-pbv-strip';
    const readoutMain = document.createElement('span');
    const readoutRight = document.createElement('span');
    readout.append(readoutMain, readoutRight);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 540;
    canvas.height = 220;
    canvas.className = 'pp-pbv-canvas';
    canvas.setAttribute('aria-label', 'PitchBend Vox live modulation scope with two LFO and envelope traces');
    body.appendChild(canvas);

    const fmtSt = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} st`;
    const fmtPct = (v) => `${Math.round(v * 100)}%`;

    body.appendChild(createSectionTitle('Base Shift'));
    const baseGrid = createGrid(3, { narrowCols: 2, gap: '8px 6px' });
    const knobs = new Map();
    const controls = [];
    const addKnob = (container, id, options) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), options);
      knobs.set(id, knob);
      controls.push(knob);
      container.appendChild(knob.el);
      return knob;
    };
    addKnob(baseGrid, 'pitch', { accent: '#60a5fa', size: 64, cap: 'obsidian', label: 'Pitch', format: fmtSt });
    addKnob(baseGrid, 'formant', { accent: '#a78bfa', size: 64, cap: 'obsidian', label: 'Formant', format: fmtSt });
    addKnob(baseGrid, 'mix', { accent: '#f2ede2', size: 64, cap: 'cream', label: 'Mix', format: fmtPct });
    body.appendChild(baseGrid);

    body.appendChild(createSectionTitle('Modulators'));
    const curSrc = [clamp(Math.round(initial('m1Src')), 0, 3), clamp(Math.round(initial('m2Src')), 0, 3)];
    const curDest = [clamp(Math.round(initial('m1Dest')), 0, 1), clamp(Math.round(initial('m2Dest')), 0, 1)];
    const mods = [];
    const modList = document.createElement('div');
    modList.className = 'pp-pbv-modlist';
    modList.style.cssText = 'display:flex;flex-direction:column;gap:8px;min-width:0;';

    for (let i = 0; i < 2; i++) {
      const n = i + 1;
      const modAccent = i === 0 ? '#38bdf8' : '#a78bfa';
      const card = document.createElement('div');
      card.className = 'pp-pbv-mod';
      card.style.setProperty('--pbv-mod-accent', modAccent);
      const title = document.createElement('div');
      title.className = 'pp-pbv-mod-title';
      const dot = document.createElement('span');
      dot.className = 'pp-pbv-mod-dot';
      title.append(dot, document.createTextNode(`MODULATOR ${n} · ${DEST_LABELS[curDest[i]].toUpperCase()}`));

      const srcRow = createButtonRow(SRC_LABELS, curSrc[i], {
        accent: modAccent,
        variant: 'pill',
        columns: 2,
        ariaLabel: `Mod ${n} source`,
        node,
        paramId: `m${n}Src`,
        defaultIndex: Math.round(infos.get(`m${n}Src`)?.defaultValue ?? 0),
        onChange: (index) => {
          curSrc[i] = index;
          send(`m${n}Src`, index);
          updateReadout();
        },
      });
      const destRow = createButtonRow(DEST_LABELS, curDest[i], {
        accent: modAccent,
        variant: 'pill',
        columns: 2,
        ariaLabel: `Mod ${n} destination`,
        node,
        paramId: `m${n}Dest`,
        defaultIndex: Math.round(infos.get(`m${n}Dest`)?.defaultValue ?? 0),
        onChange: (index) => {
          curDest[i] = index;
          send(`m${n}Dest`, index);
          updateReadout();
        },
      });
      const modGrid = createGrid(2, { gap: '8px 6px' });
      addKnob(modGrid, `m${n}Amt`, { accent: modAccent, size: 58, cap: 'obsidian', label: `Mod ${n} Amount`, format: fmtSt });
      addKnob(modGrid, `m${n}Rate`, { accent: '#f2ede2', size: 58, cap: 'obsidian', label: `Mod ${n} Rate`, format: (v) => `${v.toFixed(2)} Hz` });
      card.append(title, srcRow.el, destRow.el, modGrid);
      modList.appendChild(card);
      mods.push({ title, srcRow, destRow, dot });
    }
    body.appendChild(modList);

    const valueOf = (id, fallback = 0) => {
      const knob = knobs.get(id);
      const v = knob ? knob.getValue() : initial(id);
      return Number.isFinite(v) ? v : fallback;
    };

    const updateReadout = () => {
      const pitch = valueOf('pitch', 0);
      const formant = valueOf('formant', 0);
      const mix = valueOf('mix', 1);
      const livePitch = Math.max(-12, Math.min(12, pitch + (curSrc[0] !== 0 && curDest[0] === 0 ? valueOf('m1Amt', 0) * 0.6 : 0) + (curSrc[1] !== 0 && curDest[1] === 0 ? valueOf('m2Amt', 0) * 0.35 : 0)));
      const liveFormant = Math.max(-12, Math.min(12, formant + (curSrc[0] !== 0 && curDest[0] === 1 ? valueOf('m1Amt', 0) * 0.6 : 0) + (curSrc[1] !== 0 && curDest[1] === 1 ? valueOf('m2Amt', 0) * 0.35 : 0)));
      readoutMain.textContent = `PITCH ${fmtSt(livePitch)} · FORMANT ${fmtSt(liveFormant)}`;
      readoutMain.title = 'Base pitch and formant shift with two live modulators';
      readoutRight.textContent = `MIX ${Math.round(mix * 100)}% · 2 MOD`;
      for (let i = 0; i < 2; i++) {
        mods[i].title.lastChild.textContent = `MODULATOR ${i + 1} · ${DEST_LABELS[curDest[i]].toUpperCase()}`;
      }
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
      const srcMatch = /^m([12])Src$/.exec(data.id);
      if (srcMatch) {
        const idx = parseInt(srcMatch[1], 10) - 1;
        curSrc[idx] = clamp(Math.round(value), 0, 3);
        mods[idx].srcRow.setIndex(curSrc[idx]);
        updateReadout();
        return;
      }
      const destMatch = /^m([12])Dest$/.exec(data.id);
      if (destMatch) {
        const idx = parseInt(destMatch[1], 10) - 1;
        curDest[idx] = clamp(Math.round(value), 0, 1);
        mods[idx].destRow.setIndex(curDest[idx]);
        updateReadout();
        return;
      }
      const knob = knobs.get(data.id);
      if (knob) {
        knob.setFromCode(value);
        updateReadout();
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownLevel = 0;
    let lastPaint = -1;

    const lfo = (src, phase) => {
      const p = ((phase % 1) + 1) % 1;
      if (src === 1) return Math.sin(Math.PI * 2 * p);
      if (src === 2) return 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5);
      return 0;
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { level: 0, m1: 0, m2: 0, pitch: 0, formant: 0 };
      const level = clamp(meter.level, 0, 1);
      shownLevel += (level - shownLevel) * 0.15;
      if (lastPaint++ % 12 === 0) updateReadout();
      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const padL = 22;
        const padR = 22;
        const plotW = w - padL - padR;
        ctx.clearRect(0, 0, w, h);

        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0c1e3a');
        bg.addColorStop(0.55, '#060f1e');
        bg.addColorStop(1, '#0a1830');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const livePitch = Number.isFinite(meter.pitch) ? meter.pitch : valueOf('pitch', 0);
        const liveFormant = Number.isFinite(meter.formant) ? meter.formant : valueOf('formant', 0);
        const liveM1 = Number.isFinite(meter.m1) ? clamp(meter.m1, -1, 1) : 0;
        const liveM2 = Number.isFinite(meter.m2) ? clamp(meter.m2, -1, 1) : 0;

        ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#93c5fd';
        ctx.fillText('LIVE MODULATION SCOPE', padL, 8);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#dbeafe';
        ctx.fillText(`PITCH ${fmtSt(livePitch)} · FORMANT ${fmtSt(liveFormant)}`, w - padR, 8);

        const rowsY = [82, 166];
        const rowH = 62;
        for (let i = 0; i < 2; i++) {
          const n = i + 1;
          const src = curSrc[i];
          const dest = curDest[i];
          const amt = valueOf(`m${n}Amt`, 0);
          const rate = Math.max(0.05, valueOf(`m${n}Rate`, 0.5));
          const color = i === 0 ? '#38bdf8' : '#a78bfa';
          const dim = 'rgba(147,197,253,0.18)';
          const top = rowsY[i] - rowH * 0.5;
          const bottom = rowsY[i] + rowH * 0.5;
          ctx.fillStyle = 'rgba(255,255,255,0.022)';
          ctx.fillRect(padL, top, plotW, rowH);
          ctx.strokeStyle = 'rgba(96,165,250,0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(padL + 0.5, top + 0.5, plotW - 1, rowH - 1);
          // Center line and quarter guides.
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.beginPath();
          ctx.moveTo(padL, rowsY[i]);
          ctx.lineTo(padL + plotW, rowsY[i]);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(96,165,250,0.08)';
          for (let g = 1; g < 4; g++) {
            const gx = padL + (plotW / 4) * g;
            ctx.beginPath();
            ctx.moveTo(gx, top);
            ctx.lineTo(gx, bottom);
            ctx.stroke();
          }

          ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
          ctx.textBaseline = 'top';
          ctx.textAlign = 'left';
          ctx.fillStyle = src === 0 ? 'rgba(147,197,253,0.55)' : color;
          ctx.fillText(`MOD ${n} · ${SRC_LABELS[src].toUpperCase()} → ${DEST_LABELS[dest].toUpperCase()}`, padL + 6, top - 14);
          ctx.textAlign = 'right';
          ctx.fillStyle = 'rgba(219,234,254,0.78)';
          ctx.fillText(`AMT ${fmtSt(amt)} · ${src === 3 ? 'ENV' : rate.toFixed(2) + ' Hz'}`, padL + plotW - 6, top - 14);

          const amp = Math.min(1, Math.sqrt(Math.abs(amt) / 12)) * rowH * 0.42;
          const sign = amt < 0 ? -1 : 1;
          if (src !== 0 && amp > 0.01) {
            ctx.beginPath();
            for (let k = 0; k <= 150; k++) {
              const u = k / 150;
              let v;
              if (src === 3) {
                const burst = (u * Math.max(1, Math.round(rate * 1.8)) + t * 0.28) % 1;
                v = Math.sin(burst * Math.PI) * Math.exp(-burst * 3.1);
              } else {
                v = lfo(src, u * rate * 1.6 + t * 0.34 * (i === 0 ? 0.8 : 1.05));
              }
              const y = rowsY[i] - sign * v * amp;
              if (k === 0) ctx.moveTo(padL + u * plotW, y);
              else ctx.lineTo(padL + u * plotW, y);
            }
            ctx.save();
            ctx.shadowColor = color;
            ctx.shadowBlur = 8 + shownLevel * 8;
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.2;
            ctx.lineJoin = 'round';
            ctx.stroke();
            ctx.restore();

            const live = i === 0 ? liveM1 : liveM2;
            const markerX = padL + ((t * 0.18 * (i + 1)) % 1) * plotW;
            const markerY = rowsY[i] - sign * live * amp;
            ctx.beginPath();
            ctx.arc(markerX, markerY, 3.4 + shownLevel * 2.2, 0, Math.PI * 2);
            ctx.fillStyle = '#f8fbff';
            ctx.fill();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            ctx.strokeStyle = dim;
            ctx.lineWidth = 1.4;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(padL + 4, rowsY[i]);
            ctx.lineTo(padL + plotW - 4, rowsY[i]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(147,197,253,0.66)';
        ctx.textAlign = 'left';
        ctx.fillText('SINE / TRI / ENVELOPE · 2 ASSIGNABLE MODS', padL, h - 5);
        ctx.textAlign = 'right';
        ctx.fillStyle = shownLevel > 0.05 ? '#7dd3fc' : 'rgba(147,197,253,0.55)';
        ctx.fillText(shownLevel > 0.05 ? '● LIVE' : '○ READY', w - padR, h - 5);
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
