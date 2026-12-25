/**
 * PocketProd Sylenth Analog 4 - local WAM 2.0 virtual analog polyphonic instrument.
 * Four oscillators in Part A / Part B layers (2 oscillators, resonant LP/BP/HP filter,
 * Amp and Mod envelopes per layer) plus a built-in step arpeggiator.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb923c';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.sylenth-analog-4',
  name: 'PocketProd Sylenth Analog 4',
  vendor: 'PocketProd.',
  description: 'Four-oscillator virtual analog polyphonic synth in Part A / Part B layers, each with 2 oscillators, resonant LP/BP/HP filter and Amp/Mod envelopes, plus a built-in step arpeggiator.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['instrument', 'synth', 'analog', 'virtual analog', 'arpeggiator', 'sylenth'],
  isInstrument: true,
  website: '',
  hasAudioInput: false,
  hasAudioOutput: true,
  hasAutomationInput: true,
  hasAutomationOutput: false,
  hasMidiInput: true,
  hasMidiOutput: false,
  hasOscInput: false,
  hasOscOutput: false,
  hasSysexInput: false,
  hasSysexOutput: false,
  hasMpeInput: false,
  hasMpeOutput: false,
};

// Serialized into the AudioWorklet scope. Must be fully self-contained.
const getSylenthAnalogProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = Math.PI * 2;
  const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const VOICES = 10;
  const WAVE_CHOICES = ['Saw', 'Square', 'Pulse', 'Triangle', 'Sine', 'Noise'];
  const ARP_BEATS = [1, 0.5, 0.25, 1 / 3, 1 / 6];

  const oscWave = (kind, ph, noiseFn) => {
    const p = ph - Math.floor(ph);
    if (kind === 0) return 2 * p - 1;
    if (kind === 1) return p < 0.5 ? 0.85 : -0.85;
    if (kind === 2) return p < 0.28 ? 0.9 : -0.55;
    if (kind === 3) return 1 - 4 * Math.abs(p - 0.5);
    if (kind === 4) return Math.sin(TAU * p);
    return noiseFn();
  };
  const envStep = (env, a, d, s, r, sr, gate) => {
    if (env.stage === 0) return 0;
    if (env.stage === 1) {
      env.level += 1 / Math.max(0.001, a) / sr;
      if (env.level >= 1) {
        env.level = 1;
        env.stage = 2;
      }
    } else if (env.stage === 2) {
      env.level += (s - env.level) * Math.min(1, 1 / Math.max(0.002, d) / sr);
    } else if (env.stage === 3) {
      env.level += (s - env.level) * 0.01;
    } else {
      env.level -= env.level / Math.max(0.004, r) / sr;
      if (env.level <= 0.0003) {
        env.level = 0;
        env.stage = 0;
      }
    }
    return env.level;
  };
  const P = (id, label, def, min, max, extra) =>
    new WamParameterInfo(id, Object.assign({ type: 'float', label, defaultValue: def, minValue: min, maxValue: max }, extra || {}));
  const C = (id, label, def, choices) =>
    new WamParameterInfo(id, { type: 'choice', label, defaultValue: def, minValue: 0, maxValue: choices.length - 1, choices });

  const makeLayer = () => ({
    active: false,
    pitch: 60,
    freq: 261.6,
    vel: 0.8,
    gate: false,
    age: 0,
    arpTtl: 0,
    ph: [0, 0, 0, 0],
    ic1: [0, 0],
    ic2: [0, 0],
    amp: [
      { stage: 0, level: 0 },
      { stage: 0, level: 0 },
    ],
    mod: [
      { stage: 0, level: 0 },
      { stage: 0, level: 0 },
    ],
  });

  class PocketProdSylenthAnalogProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
      this._noiseSeed = 0x1234567;
    }

    _noise() {
      let s = this._noiseSeed;
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      this._noiseSeed = s | 0;
      return (this._noiseSeed / 2147483648) * 0.7;
    }

    _generateWamParameterInfo() {
      const layer = (p) => {
        const out = {};
        out[`${p}Osc1Wave`] = C(`${p}Osc1Wave`, 'Osc 1 Wave', 0, WAVE_CHOICES);
        out[`${p}Osc1Level`] = P(`${p}Osc1Level`, 'Osc 1 Level', 0.75, 0, 1);
        out[`${p}Osc1Detune`] = P(`${p}Osc1Detune`, 'Osc 1 Detune', 0, -50, 50, { units: 'ct' });
        out[`${p}Osc1Oct`] = C(`${p}Osc1Oct`, 'Osc 1 Octave', 2, ['-2', '-1', '0', '+1', '+2']);
        out[`${p}Osc2Wave`] = C(`${p}Osc2Wave`, 'Osc 2 Wave', 1, WAVE_CHOICES);
        out[`${p}Osc2Level`] = P(`${p}Osc2Level`, 'Osc 2 Level', 0.55, 0, 1);
        out[`${p}Osc2Detune`] = P(`${p}Osc2Detune`, 'Osc 2 Detune', 7, -50, 50, { units: 'ct' });
        out[`${p}Osc2Oct`] = C(`${p}Osc2Oct`, 'Osc 2 Octave', p === 'a' ? 2 : 3, ['-2', '-1', '0', '+1', '+2']);
        out[`${p}FilterType`] = C(`${p}FilterType`, 'Filter Type', 0, ['Low Pass', 'Band Pass', 'High Pass']);
        out[`${p}Cutoff`] = P(`${p}Cutoff`, 'Cutoff', 2200, 30, 18000, { units: 'Hz', exponent: 0.6 });
        out[`${p}Res`] = P(`${p}Res`, 'Resonance', 0.3, 0, 1);
        out[`${p}AmpA`] = P(`${p}AmpA`, 'Amp Attack', 0.03, 0, 1);
        out[`${p}AmpD`] = P(`${p}AmpD`, 'Amp Decay', 0.3, 0, 1);
        out[`${p}AmpS`] = P(`${p}AmpS`, 'Amp Sustain', 0.75, 0, 1);
        out[`${p}AmpR`] = P(`${p}AmpR`, 'Amp Release', 0.22, 0, 1);
        out[`${p}ModA`] = P(`${p}ModA`, 'Mod Attack', 0.005, 0, 1);
        out[`${p}ModD`] = P(`${p}ModD`, 'Mod Decay', 0.25, 0, 1);
        out[`${p}ModS`] = P(`${p}ModS`, 'Mod Sustain', 0.2, 0, 1);
        out[`${p}ModR`] = P(`${p}ModR`, 'Mod Release', 0.25, 0, 1);
        out[`${p}ModAmt`] = P(`${p}ModAmt`, 'Filter Env Amount', 0.5, 0, 1);
        out[`${p}Level`] = P(`${p}Level`, 'Layer Level', 0.72, 0, 1);
        out[`${p}Pan`] = P(`${p}Pan`, 'Layer Pan', p === 'a' ? -0.15 : 0.15, -1, 1);
        return out;
      };
      const steps = {};
      for (let i = 1; i <= 8; i++) steps[`arpStep${i}`] = P(`arpStep${i}`, `Step ${i}`, 1, 0, 1, { discreteStep: 1 });
      return Object.assign(
        {
          bpm: P('bpm', 'Tempo', 120, 60, 180, { units: 'BPM' }),
          arpOn: C('arpOn', 'Arpeggiator', 0, ['Off', 'On']),
          arpMode: C('arpMode', 'Arp Mode', 2, ['Up', 'Down', 'Up-Down', 'Random']),
          arpRate: C('arpRate', 'Arp Rate', 2, ['1/4', '1/8', '1/16', '1/8T', '1/16T']),
          arpOctaves: C('arpOctaves', 'Arp Octaves', 1, ['1', '2', '3']),
          arpGate: P('arpGate', 'Arp Gate', 0.65, 0.05, 1),
          master: P('master', 'Master', 0.8, 0, 1),
        },
        layer('a'),
        layer('b'),
        steps,
      );
    }

    _initialize() {
      super._initialize();
      this._sr = worklet.sampleRate || 48000;
      this._voices = [];
      for (let i = 0; i < VOICES; i++) this._voices.push(makeLayer());
      this._age = 0;
      this._held = [];
      this._arpPhase = 0;
      this._arpStep = 0;
      this._arpIdx = 0;
      this._arpDir = 1;
      this._arpWasOn = false;
    }

    _heldList() {
      const held = this._held.slice().sort((a, b) => a.pitch - b.pitch);
      return held;
    }

    _arpNotes(octaves) {
      const base = this._heldList();
      const out = [];
      for (let oct = 0; oct < octaves; oct++) for (const h of base) out.push({ pitch: h.pitch + oct * 12, vel: h.vel });
      return out;
    }

    _startVoice(pitch, vel, arpTtl) {
      let target = null;
      let oldest = null;
      for (let i = 0; i < VOICES; i++) {
        const v = this._voices[i];
        if (!v.active) {
          target = v;
          break;
        }
        if (!oldest || v.age < oldest.age) oldest = v;
      }
      if (!target) target = oldest;
      const f = 440 * Math.pow(2, (pitch - 69) / 12);
      target.active = true;
      target.pitch = pitch;
      target.freq = f;
      target.vel = clamp(vel, 0.05, 1);
      target.gate = true;
      target.age = ++this._age;
      target.arpTtl = arpTtl || 0;
      for (let i = 0; i < 4; i++) target.ph[i] = 0;
      for (let i = 0; i < 2; i++) {
        target.ic1[i] = 0;
        target.ic2[i] = 0;
        target.amp[i].stage = 1;
        target.amp[i].level = 0;
        target.mod[i].stage = 1;
        target.mod[i].level = 0;
      }
    }

    _releaseVoice(v) {
      v.gate = false;
      for (let i = 0; i < 2; i++) {
        if (v.amp[i].stage !== 0) v.amp[i].stage = 4;
        if (v.mod[i].stage !== 0) v.mod[i].stage = 4;
      }
    }

    _noteOn(pitch, vel, arpOn) {
      if (!this._held.some((h) => h.pitch === pitch)) this._held.push({ pitch, vel });
      else {
        const h = this._held.find((x) => x.pitch === pitch);
        if (h) h.vel = vel;
      }
      if (!arpOn) this._startVoice(pitch, vel, 0);
    }

    _noteOff(pitch, arpOn) {
      this._held = this._held.filter((h) => h.pitch !== pitch);
      if (!arpOn) {
        for (let i = 0; i < VOICES; i++) {
          const v = this._voices[i];
          if (v.active && v.gate && v.pitch === pitch && v.arpTtl <= 0) this._releaseVoice(v);
        }
      }
    }

    _allOff() {
      this._held = [];
      for (let i = 0; i < VOICES; i++) {
        const v = this._voices[i];
        v.active = false;
        v.gate = false;
        v.arpTtl = 0;
        for (let l = 0; l < 2; l++) {
          v.amp[l].stage = 0;
          v.amp[l].level = 0;
          v.mod[l].stage = 0;
          v.mod[l].level = 0;
        }
      }
    }

    _onMidi(midiData) {
      const b = midiData && midiData.bytes;
      if (!b || b.length < 2) return;
      const st = b[0] & 0xf0;
      const d1 = b[1] & 0x7f;
      const d2 = b[2] == null ? 0 : b[2] & 0x7f;
      const arpOn = this._parameterState.arpOn && Math.round(this._parameterState.arpOn.value) === 1;
      if (st === 0x90 && d2 > 0) this._noteOn(d1, d2 / 127, arpOn);
      else if (st === 0x80 || (st === 0x90 && d2 === 0)) this._noteOff(d1, arpOn);
      else if (st === 0xb0 && (d1 === 123 || d1 === 120)) this._allOff();
    }

    _process(startSample, endSample, inputs, outputs) {
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const sr = this._sr;
      const p = this._parameterInterpolators;
      const at = (id) => (p[id] ? p[id].values[startSample] : 0);
      const bpm = clamp(at('bpm'), 60, 180);
      const arpOn = Math.round(at('arpOn')) === 1;
      const arpMode = clamp(Math.round(at('arpMode')), 0, 3);
      const arpRate = clamp(Math.round(at('arpRate')), 0, ARP_BEATS.length - 1);
      const arpOctaves = clamp(Math.round(at('arpOctaves')) + 1, 1, 3);
      const arpGate = clamp(at('arpGate'), 0.05, 1);
      const arpTtlMax = Math.max(1, Math.round(((60 / bpm) * ARP_BEATS[arpRate] * arpGate) * sr));
      const stepOn = [];
      for (let i = 1; i <= 8; i++) stepOn.push(Math.round(at(`arpStep${i}`)) !== 0);
      const master = clamp(at('master'), 0, 1) * 0.42;
      const layers = [];
      for (const pre of ['a', 'b']) {
        layers.push({
          wave1: clamp(Math.round(at(`${pre}Osc1Wave`)), 0, 5),
          level1: clamp(at(`${pre}Osc1Level`), 0, 1),
          det1: clamp(at(`${pre}Osc1Detune`), -50, 50),
          oct1: Math.round(at(`${pre}Osc1Oct`)) - 2,
          wave2: clamp(Math.round(at(`${pre}Osc2Wave`)), 0, 5),
          level2: clamp(at(`${pre}Osc2Level`), 0, 1),
          det2: clamp(at(`${pre}Osc2Detune`), -50, 50),
          oct2: Math.round(at(`${pre}Osc2Oct`)) - 2,
          fType: clamp(Math.round(at(`${pre}FilterType`)), 0, 2),
          cutoff: clamp(at(`${pre}Cutoff`), 30, sr * 0.42),
          res: clamp(at(`${pre}Res`), 0, 1),
          ampP: [0.002 + Math.pow(clamp(at(`${pre}AmpA`), 0, 1), 2) * 3, 0.005 + Math.pow(clamp(at(`${pre}AmpD`), 0, 1), 2) * 3, clamp(at(`${pre}AmpS`), 0, 1), 0.005 + Math.pow(clamp(at(`${pre}AmpR`), 0, 1), 2) * 4],
          modP: [0.002 + Math.pow(clamp(at(`${pre}ModA`), 0, 1), 2) * 3, 0.005 + Math.pow(clamp(at(`${pre}ModD`), 0, 1), 2) * 3, clamp(at(`${pre}ModS`), 0, 1), 0.005 + Math.pow(clamp(at(`${pre}ModR`), 0, 1), 2) * 4],
          modAmt: clamp(at(`${pre}ModAmt`), 0, 1),
          level: clamp(at(`${pre}Level`), 0, 1),
          pan: clamp(at(`${pre}Pan`), -1, 1),
        });
      }
      const arpInc = ((bpm / 60) / ARP_BEATS[arpRate]) / sr;
      if (!arpOn && this._arpWasOn) {
        for (const v of this._voices) if (v.active && v.arpTtl > 0 && v.gate) this._releaseVoice(v);
        this._arpPhase = 0;
      }
      this._arpWasOn = arpOn;
      const voices = this._voices;
      let arpPhase = this._arpPhase;
      let arpStep = this._arpStep;
      let arpIdx = this._arpIdx;
      let arpDir = this._arpDir;

      for (let n = startSample; n < endSample; n++) {
        if (arpOn) {
          arpPhase += arpInc;
          if (arpPhase >= 1) {
            arpPhase -= 1;
            const notes = this._arpNotes(arpOctaves);
            if (notes.length > 0 && stepOn[arpStep]) {
              let pick = 0;
              if (arpMode === 0) pick = arpIdx % notes.length;
              else if (arpMode === 1) pick = (notes.length - 1 - (arpIdx % notes.length) + notes.length) % notes.length;
              else if (arpMode === 2) {
                pick = clamp(arpIdx, 0, Math.max(0, notes.length - 1));
              } else pick = Math.floor(Math.random() * notes.length);
              const note = notes[pick % notes.length];
              this._startVoice(note.pitch, note.vel, arpTtlMax);
              if (arpMode === 2) {
                arpIdx += arpDir;
                if (arpIdx >= notes.length - 1) {
                  arpIdx = Math.max(0, notes.length - 1);
                  arpDir = -1;
                } else if (arpIdx <= 0) {
                  arpIdx = 0;
                  arpDir = 1;
                }
              } else {
                arpIdx++;
              }
            }
            arpStep = (arpStep + 1) & 7;
          }
        }
        let sumL = 0;
        let sumR = 0;
        for (let vi = 0; vi < VOICES; vi++) {
          const v = voices[vi];
          if (!v.active) continue;
          if (v.arpTtl > 0) {
            v.arpTtl--;
            if (v.arpTtl <= 0 && v.gate) this._releaseVoice(v);
          }
          let anyActive = false;
          for (let li = 0; li < 2; li++) {
            const L = layers[li];
            const ampEnv = envStep(v.amp[li], L.ampP[0], L.ampP[1], L.ampP[2], L.ampP[3], sr, v.gate);
            const modEnv = envStep(v.mod[li], L.modP[0], L.modP[1], L.modP[2], L.modP[3], sr, v.gate);
            if (v.amp[li].stage !== 0) anyActive = true;
            const cutoff = clamp(L.cutoff * Math.pow(2, modEnv * L.modAmt * 5), 25, sr * 0.44);
            const g = Math.tan(Math.PI * cutoff / sr);
            const kQ = 1 / (0.35 + L.res * 12);
            const a1 = 1 / (1 + g * (g + kQ));
            const a2 = g * a1;
            const a3 = g * a2;
            const f1 = v.freq * Math.pow(2, L.oct1 + L.det1 / 1200);
            const f2 = v.freq * Math.pow(2, L.oct2 + L.det2 / 1200);
            v.ph[li * 2] += f1 / sr;
            if (v.ph[li * 2] >= 1) v.ph[li * 2] -= Math.floor(v.ph[li * 2]);
            v.ph[li * 2 + 1] += f2 / sr;
            if (v.ph[li * 2 + 1] >= 1) v.ph[li * 2 + 1] -= Math.floor(v.ph[li * 2 + 1]);
            const s = oscWave(L.wave1, v.ph[li * 2], () => this._noise()) * L.level1 + oscWave(L.wave2, v.ph[li * 2 + 1], () => this._noise()) * L.level2;
            const x = s * 0.55;
            let ic1 = v.ic1[li];
            let ic2 = v.ic2[li];
            const v3 = x - ic2;
            const y1 = a1 * ic1 + a2 * v3;
            const y2 = ic2 + a2 * ic1 + a3 * v3;
            ic1 = 2 * y1 - ic1;
            ic2 = 2 * y2 - ic2;
            v.ic1[li] = ic1;
            v.ic2[li] = ic2;
            const filtered = L.fType === 0 ? y2 : L.fType === 1 ? y1 : x - kQ * y1 - y2;
            const out = filtered * ampEnv * v.vel * L.level;
            const pan = L.pan;
            const gl = Math.cos((pan + 1) * Math.PI * 0.25) * (pan <= 0 ? 1 : Math.SQRT1_2) * 1.1;
            const gr = Math.sin((pan + 1) * Math.PI * 0.25) * (pan >= 0 ? 1 : Math.SQRT1_2) * 1.1;
            sumL += out * gl;
            sumR += out * gr;
          }
          if (!anyActive) {
            v.active = false;
            v.gate = false;
          }
        }
        let yl = Math.tanh(sumL * master * 1.25) * 0.9;
        let yr = Math.tanh(sumR * master * 1.25) * 0.9;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
      }
      this._arpPhase = arpPhase;
      this._arpStep = arpStep;
      this._arpIdx = arpIdx;
      this._arpDir = arpDir;
      this._blocks++;
      if (this._blocks >= 8) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { active: this._voices.some((v) => v.active) } });
        } catch {
          // Port closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdSylenthAnalogProcessor) {
    ModuleScope.PocketProdSylenthAnalogProcessor = PocketProdSylenthAnalogProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdSylenthAnalogProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdSylenthAnalogProcessor;
};

class PocketProdSylenthAnalogNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getSylenthAnalogProcessor, moduleId);
  }

  constructor(module) {
    super(module, {
      numberOfInputs: 0,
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

export default class PocketProdSylenthAnalogPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdSylenthAnalogNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdSylenthAnalogNode(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    const AMBER = '#f59e0b';
    const CYAN = '#38bdf8';
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('SylenthAnalog GUI could not read parameters', err);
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
      const info = infos.get(id);
      if (!info) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };
    const fmtHz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)} kHz` : `${Math.round(v)} Hz`);
    const fmtPct = (v) => `${Math.round(v * 100)}%`;
    const fmtMs = (v) => `${Math.round(v * 1000)} ms`;
    const fmtCt = (v) => `${v >= 0 ? '+' : ''}${Math.round(v)} ct`;
    const fmtPan = (v) => (Math.abs(v) < 0.03 ? 'C' : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`);
    const fmtBpm = (v) => `${Math.round(v)} BPM`;

    const plate = createFaceplate({
      title: 'Sylenth Analog 4',
      subtitle: 'DUAL LAYER VA',
      tagline: 'Metallic silver and anthracite dual-layer hardware synth with four oscillators, resonant filters, envelopes and step arp.',
      accent: AMBER,
      variant: 'silver',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Arp Trance Gate', values: { bpm: 120, arpOn: 1, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.42, arpStep1: 1, arpStep2: 0, arpStep3: 1, arpStep4: 1, arpStep5: 0, arpStep6: 1, arpStep7: 1, arpStep8: 0, aOsc1Wave: 0, aOsc1Level: 0.8, aOsc1Detune: -9, aOsc1Oct: 2, aOsc2Wave: 2, aOsc2Level: 0.56, aOsc2Detune: 9, aOsc2Oct: 3, aFilterType: 0, aCutoff: 3400, aRes: 0.38, aAmpA: 0.004, aAmpD: 0.1, aAmpS: 0.2, aAmpR: 0.12, aModA: 0.004, aModD: 0.16, aModS: 0.08, aModR: 0.14, aModAmt: 0.64, aLevel: 0.8, aPan: -0.2, bOsc1Wave: 1, bOsc1Level: 0.6, bOsc1Detune: -6, bOsc1Oct: 3, bOsc2Wave: 4, bOsc2Level: 0.42, bOsc2Detune: 7, bOsc2Oct: 3, bFilterType: 0, bCutoff: 4200, bRes: 0.3, bAmpA: 0.003, bAmpD: 0.09, bAmpS: 0.16, bAmpR: 0.1, bModA: 0.004, bModD: 0.14, bModS: 0.1, bModR: 0.12, bModAmt: 0.55, bLevel: 0.58, bPan: 0.2, master: 0.8 } },
        { name: 'Init Hoover', values: { bpm: 120, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 0, aOsc1Level: 0.82, aOsc1Detune: -14, aOsc1Oct: 1, aOsc2Wave: 2, aOsc2Level: 0.7, aOsc2Detune: 13, aOsc2Oct: 1, aFilterType: 0, aCutoff: 6400, aRes: 0.24, aAmpA: 0.012, aAmpD: 0.3, aAmpS: 0.9, aAmpR: 0.32, aModA: 0.01, aModD: 0.3, aModS: 0.5, aModR: 0.3, aModAmt: 0.34, aLevel: 0.82, aPan: -0.22, bOsc1Wave: 0, bOsc1Level: 0.74, bOsc1Detune: 15, bOsc1Oct: 1, bOsc2Wave: 2, bOsc2Level: 0.62, bOsc2Detune: -12, bOsc2Oct: 1, bFilterType: 0, bCutoff: 5600, bRes: 0.22, bAmpA: 0.016, bAmpD: 0.32, bAmpS: 0.88, bAmpR: 0.34, bModA: 0.01, bModD: 0.3, bModS: 0.5, bModR: 0.3, bModAmt: 0.3, bLevel: 0.78, bPan: 0.22, master: 0.76 } },
        { name: 'Lush Polysynth', values: { bpm: 120, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 0, aOsc1Level: 0.7, aOsc1Detune: -13, aOsc1Oct: 2, aOsc2Wave: 3, aOsc2Level: 0.52, aOsc2Detune: 12, aOsc2Oct: 2, aFilterType: 0, aCutoff: 1900, aRes: 0.2, aAmpA: 0.32, aAmpD: 0.45, aAmpS: 0.84, aAmpR: 0.6, aModA: 0.28, aModD: 0.4, aModS: 0.45, aModR: 0.4, aModAmt: 0.26, aLevel: 0.72, aPan: -0.28, bOsc1Wave: 0, bOsc1Level: 0.64, bOsc1Detune: 14, bOsc1Oct: 2, bOsc2Wave: 4, bOsc2Level: 0.46, bOsc2Detune: -10, bOsc2Oct: 3, bFilterType: 0, bCutoff: 2400, bRes: 0.18, bAmpA: 0.4, bAmpD: 0.48, bAmpS: 0.82, bAmpR: 0.66, bModA: 0.3, bModD: 0.42, bModS: 0.45, bModR: 0.45, bModAmt: 0.22, bLevel: 0.64, bPan: 0.28, master: 0.78 } },
        { name: 'Punchy Pluck', values: { bpm: 120, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 0, aOsc1Level: 0.82, aOsc1Detune: -5, aOsc1Oct: 3, aOsc2Wave: 1, aOsc2Level: 0.48, aOsc2Detune: 7, aOsc2Oct: 2, aFilterType: 0, aCutoff: 1900, aRes: 0.44, aAmpA: 0.003, aAmpD: 0.16, aAmpS: 0.06, aAmpR: 0.18, aModA: 0.003, aModD: 0.14, aModS: 0.04, aModR: 0.16, aModAmt: 0.7, aLevel: 0.8, aPan: -0.12, bOsc1Wave: 3, bOsc1Level: 0.5, bOsc1Detune: 4, bOsc1Oct: 3, bOsc2Wave: 4, bOsc2Level: 0.36, bOsc2Detune: -6, bOsc2Oct: 3, bFilterType: 0, bCutoff: 2800, bRes: 0.34, bAmpA: 0.003, bAmpD: 0.14, bAmpS: 0.04, bAmpR: 0.2, bModA: 0.003, bModD: 0.12, bModS: 0.04, bModR: 0.14, bModAmt: 0.62, bLevel: 0.5, bPan: 0.18, master: 0.8 } },
        { name: 'Warm Analog Bass', values: { bpm: 120, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 0, aOsc1Level: 0.88, aOsc1Detune: -4, aOsc1Oct: 1, aOsc2Wave: 1, aOsc2Level: 0.6, aOsc2Detune: 4, aOsc2Oct: 1, aFilterType: 0, aCutoff: 440, aRes: 0.24, aAmpA: 0.004, aAmpD: 0.24, aAmpS: 0.86, aAmpR: 0.14, aModA: 0.004, aModD: 0.2, aModS: 0.3, aModR: 0.16, aModAmt: 0.44, aLevel: 0.86, aPan: 0, bOsc1Wave: 0, bOsc1Level: 0.46, bOsc1Detune: 0, bOsc1Oct: 0, bOsc2Wave: 4, bOsc2Level: 0.42, bOsc2Detune: 0, bOsc2Oct: 1, bFilterType: 0, bCutoff: 340, bRes: 0.1, bAmpA: 0.005, bAmpD: 0.26, bAmpS: 0.84, bAmpR: 0.14, bModA: 0.005, bModD: 0.2, bModS: 0.25, bModR: 0.16, bModAmt: 0.2, bLevel: 0.44, bPan: 0, master: 0.84 } },
        { name: 'Supersaw Anthem', values: { bpm: 120, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 0, aOsc1Level: 0.82, aOsc1Detune: -22, aOsc1Oct: 2, aOsc2Wave: 0, aOsc2Level: 0.66, aOsc2Detune: 20, aOsc2Oct: 3, aFilterType: 0, aCutoff: 7200, aRes: 0.2, aAmpA: 0.02, aAmpD: 0.35, aAmpS: 0.88, aAmpR: 0.42, aModA: 0.012, aModD: 0.3, aModS: 0.55, aModR: 0.35, aModAmt: 0.5, aLevel: 0.82, aPan: -0.42, bOsc1Wave: 0, bOsc1Level: 0.78, bOsc1Detune: 24, bOsc1Oct: 2, bOsc2Wave: 2, bOsc2Level: 0.58, bOsc2Detune: -18, bOsc2Oct: 3, bFilterType: 0, bCutoff: 7800, bRes: 0.18, bAmpA: 0.024, bAmpD: 0.35, bAmpS: 0.86, bAmpR: 0.46, bModA: 0.012, bModD: 0.3, bModS: 0.55, bModR: 0.35, bModAmt: 0.45, bLevel: 0.76, bPan: 0.42, master: 0.82 } },
        { name: 'Trance Lead', values: { bpm: 140, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 0, aOsc1Level: 0.84, aOsc1Detune: -9, aOsc1Oct: 3, aOsc2Wave: 2, aOsc2Level: 0.56, aOsc2Detune: 9, aOsc2Oct: 3, aFilterType: 0, aCutoff: 5400, aRes: 0.38, aAmpA: 0.008, aAmpD: 0.26, aAmpS: 0.78, aAmpR: 0.28, aModA: 0.006, aModD: 0.22, aModS: 0.35, aModR: 0.3, aModAmt: 0.54, aLevel: 0.8, aPan: -0.16, bOsc1Wave: 2, bOsc1Level: 0.66, bOsc1Detune: 8, bOsc1Oct: 3, bOsc2Wave: 0, bOsc2Level: 0.5, bOsc2Detune: -8, bOsc2Oct: 2, bFilterType: 0, bCutoff: 6200, bRes: 0.3, bAmpA: 0.01, bAmpD: 0.28, bAmpS: 0.74, bAmpR: 0.3, bModA: 0.006, bModD: 0.22, bModS: 0.35, bModR: 0.3, bModAmt: 0.46, bLevel: 0.62, bPan: 0.16, master: 0.8 } },
        { name: 'Detroit Bass', values: { bpm: 128, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 0, aOsc1Level: 0.86, aOsc1Detune: -3, aOsc1Oct: 1, aOsc2Wave: 4, aOsc2Level: 0.5, aOsc2Detune: 3, aOsc2Oct: 1, aFilterType: 0, aCutoff: 480, aRes: 0.36, aAmpA: 0.003, aAmpD: 0.2, aAmpS: 0.72, aAmpR: 0.12, aModA: 0.003, aModD: 0.12, aModS: 0.2, aModR: 0.14, aModAmt: 0.52, aLevel: 0.84, aPan: 0, bOsc1Wave: 1, bOsc1Level: 0.42, bOsc1Detune: 0, bOsc1Oct: 0, bOsc2Wave: 4, bOsc2Level: 0.48, bOsc2Detune: 2, bOsc2Oct: 1, bFilterType: 0, bCutoff: 360, bRes: 0.14, bAmpA: 0.004, bAmpD: 0.22, bAmpS: 0.7, bAmpR: 0.12, bModA: 0.004, bModD: 0.14, bModS: 0.18, bModR: 0.14, bModAmt: 0.3, bLevel: 0.4, bPan: 0, master: 0.86 } },
        { name: 'Sylenth Bell', values: { bpm: 120, arpOn: 0, arpMode: 2, arpRate: 2, arpOctaves: 0, arpGate: 0.65, arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1, arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1, aOsc1Wave: 4, aOsc1Level: 0.78, aOsc1Detune: -6, aOsc1Oct: 3, aOsc2Wave: 3, aOsc2Level: 0.5, aOsc2Detune: 7, aOsc2Oct: 4, aFilterType: 0, aCutoff: 6000, aRes: 0.26, aAmpA: 0.003, aAmpD: 0.46, aAmpS: 0.06, aAmpR: 0.52, aModA: 0.003, aModD: 0.3, aModS: 0.1, aModR: 0.4, aModAmt: 0.62, aLevel: 0.76, aPan: -0.2, bOsc1Wave: 3, bOsc1Level: 0.58, bOsc1Detune: 6, bOsc1Oct: 3, bOsc2Wave: 4, bOsc2Level: 0.48, bOsc2Detune: -9, bOsc2Oct: 4, bFilterType: 0, bCutoff: 6800, bRes: 0.22, bAmpA: 0.004, bAmpD: 0.4, bAmpS: 0.05, bAmpR: 0.56, bModA: 0.004, bModD: 0.26, bModS: 0.08, bModR: 0.42, bModAmt: 0.56, bLevel: 0.6, bPan: 0.2, master: 0.78 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-sy');
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.34) 0 1px, rgba(0,0,0,0.055) 1px 2px, rgba(255,255,255,0.13) 2px 4px), repeating-linear-gradient(0deg, rgba(255,255,255,0.1) 0 1px, rgba(0,0,0,0.035) 1px 3px), linear-gradient(162deg, #eef1f5 0%, #cdd3dc 24%, #a7aeb9 48%, #7c8490 74%, #545b66 100%)';
    root.style.setProperty('--wgk-ink', '#131923');
    root.style.setProperty('--wgk-ink-soft', '#334155');
    root.style.setProperty('--wgk-line', 'rgba(17,24,39,0.3)');
    root.style.setProperty('--wgk-inset', 'rgba(17,24,39,0.16)');
    root.style.setProperty('--wgk-value-bg', 'rgba(8,11,16,0.86)');

    ensureGuiStyles(
      'pp-sy-style',
      `.pp-sy .pp-wgk-head{align-items:center;}
.pp-sy .pp-wgk-tagline{color:#334155;font-weight:500;}
.pp-sy-lcd{display:flex;flex-direction:column;gap:2px;min-width:0;padding:8px 10px 7px;border-radius:9px;border:1px solid rgba(6,34,27,0.9);background:linear-gradient(165deg, #10261e 0%, #07140f 55%, #0a1d17 100%);box-shadow:inset 0 2px 7px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(125,211,252,0.08), 0 1px 0 rgba(255,255,255,0.55);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-sy-lcd-head{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;font-size:7.5px;font-weight:700;letter-spacing:0.12em;color:#67e8f9;text-transform:uppercase;}
.pp-sy-lcd-head span:last-child{color:#86d9a8;flex:none;}
.pp-sy-lcd-main{font-size:14px;font-weight:700;letter-spacing:0.02em;line-height:1.2;color:#fde68a;text-shadow:0 0 10px rgba(251,191,36,0.28);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-sy-lcd-meta{font-size:7.5px;font-weight:600;letter-spacing:0.03em;color:#9fd3b4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-sy-lcd-wave{display:block;width:100%;height:34px;margin-top:2px;border-radius:4px;background:#040c09;}
.pp-sy-layer-switch{display:flex;flex-direction:column;gap:4px;min-width:0;padding:5px;border-radius:10px;border:1px solid rgba(17,24,39,0.3);background:linear-gradient(180deg, rgba(34,40,48,0.95), rgba(14,17,22,0.96));box-shadow:inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 5px rgba(0,0,0,0.25);}
.pp-sy-layer-switch .pp-wgk-btns{gap:5px;}
.pp-sy-layer-switch .pp-wgk-btn{min-height:40px;border-radius:7px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:10px;letter-spacing:0.1em;border-color:rgba(255,255,255,0.18);}
.pp-sy-dark{display:flex;flex-direction:column;gap:7px;min-width:0;padding:8px;border-radius:11px;border:1px solid rgba(255,255,255,0.14);background:repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0 1px, rgba(0,0,0,0.1) 1px 3px), linear-gradient(160deg, #2a2f37 0%, #13161b 50%, #1f242c 100%);color:#eef2f8;box-shadow:inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -2px 5px rgba(0,0,0,0.55), 0 3px 8px rgba(0,0,0,0.28);--wgk-ink:#f3f6fb;--wgk-ink-soft:#9aa7b9;--wgk-line:rgba(255,255,255,0.13);--wgk-inset:rgba(0,0,0,0.28);--wgk-value-bg:rgba(0,0,0,0.56);}
.pp-sy-dark .pp-wgk-section{color:#fbbf24;}
.pp-sy-dark .pp-wgk-section::after{background:linear-gradient(90deg, rgba(251,191,36,0.5), transparent);}
.pp-sy-module{display:flex;flex-direction:column;gap:5px;min-width:0;padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.22);}
.pp-sy-module-head,.pp-sy-minihead{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#fbbf24;}
.pp-sy-module-head{display:flex;align-items:center;gap:5px;color:#e2e8f0;}
.pp-sy-module-head::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 7px currentColor;flex:none;}
.pp-sy-field{display:flex;flex-direction:column;gap:3px;min-width:0;}
.pp-sy-field-label{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#93a3b8;}
.pp-sy-dark .pp-wgk-btn{min-height:32px;padding:0 2px;border-radius:6px;font-size:8px;letter-spacing:0;border-color:rgba(255,255,255,0.14);background:linear-gradient(180deg, rgba(255,255,255,0.1), rgba(0,0,0,0.28));color:#cbd5e1;}
.pp-sy-dark .pp-wgk-btn[aria-pressed="true"]{color:#fff8e6;}
.pp-sy-steps{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;min-width:0;}
.pp-sy-step{min-width:0;min-height:36px;padding:0;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:linear-gradient(180deg, #343a42 0%, #171b21 50%, #0e1116 100%);color:#8fa0b5;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;font-weight:700;cursor:pointer;touch-action:manipulation;box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 4px rgba(0,0,0,0.5);}
.pp-sy-step[aria-pressed="true"]{border-color:#fbbf24;color:#1b1306;background:linear-gradient(180deg, #fcd34d 0%, #f59e0b 55%, #b45309 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.6), 0 0 10px rgba(251,191,36,0.45);}
.pp-sy-steps-label{display:flex;align-items:center;justify-content:space-between;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#93a3b8;}
.pp-sy-steps-label span:last-child{color:#fbbf24;}
.pp-sy-out-note{padding:5px 8px;border-radius:8px;border:1px solid rgba(17,24,39,0.24);background:rgba(255,255,255,0.22);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.06em;color:#334155;display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;}
@media (max-width:350px){
  .pp-sy .pp-wgk-title-wrap{flex-basis:100%;}
  .pp-sy .pp-wgk-subtitle{text-align:left;}
  .pp-sy-lcd-main{font-size:12px;}
  .pp-sy-steps{grid-template-columns:repeat(4,minmax(0,1fr));}
}`,
    );

    // Blue-green hardware LCD screen with live waveform.
    const lcd = document.createElement('div');
    lcd.className = 'pp-sy-lcd';
    const lcdHead = document.createElement('div');
    lcdHead.className = 'pp-sy-lcd-head';
    const lcdHeadL = document.createElement('span');
    lcdHeadL.textContent = 'PROGRAM A01 · PART A';
    const lcdHeadR = document.createElement('span');
    lcdHeadR.textContent = 'LCD · VA';
    lcdHead.append(lcdHeadL, lcdHeadR);
    const lcdMain = document.createElement('div');
    lcdMain.className = 'pp-sy-lcd-main';
    const lcdMeta = document.createElement('div');
    lcdMeta.className = 'pp-sy-lcd-meta';
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 520;
    lcdCanvas.height = 68;
    lcdCanvas.className = 'pp-sy-lcd-wave';
    lcdCanvas.setAttribute('aria-label', 'Sylenth Analog 4 LCD waveform');
    lcd.append(lcdHead, lcdMain, lcdMeta, lcdCanvas);
    body.appendChild(lcd);

    let lcdDirty = true;
    const knobById = new Map();
    const rowById = new Map();
    const setterById = new Map();
    const val = (id, fallback = 0) => {
      const knob = knobById.get(id);
      if (knob) return knob.getValue();
      const v = initial(id);
      return Number.isFinite(v) ? v : fallback;
    };
    const cur = (id) => {
      const row = rowById.get(id);
      return row ? row.getIndex() : Math.round(initial(id));
    };
    const addKnob = (parent, id, opts = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      const accent = opts.accent || AMBER;
      const size = opts.size || 48;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size,
        cap: opts.cap || 'obsidian',
        label: opts.label || info.label,
        format: opts.format,
        pointerColor: opts.pointerColor,
        onInput: (v) => {
          send(id, v);
          lcdDirty = true;
        },
      });
      knobById.set(id, knob);
      parent.appendChild(knob.el);
      return knob;
    };
    const addChoice = (parent, id, opts = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      const choices = Array.isArray(info.choices) && info.choices.length ? info.choices : ['Off', 'On'];
      const columns = opts.columns || Math.min(4, choices.length);
      const accent = opts.accent || AMBER;
      const row = createButtonRow(choices, Math.round(initial(id)), {
        accent,
        columns,
        variant: opts.variant || 'segment',
        ariaLabel: opts.label || info.label || id,
        node,
        paramId: id,
        defaultIndex: Math.round(info.defaultValue ?? 0),
        onChange: (index) => {
          send(id, index);
          lcdDirty = true;
        },
      });
      rowById.set(id, row);
      setterById.set(id, (v) => {
        row.setIndex(Math.round(v));
        lcdDirty = true;
      });
      const wrap = document.createElement('div');
      wrap.className = 'pp-sy-field';
      const lab = document.createElement('span');
      lab.className = 'pp-sy-field-label';
      lab.textContent = opts.labelText || info.label || id;
      wrap.append(lab, row.el);
      parent.appendChild(wrap);
      return row;
    };

    // Metalized Part A / Part B selector.
    const switchWrap = document.createElement('div');
    switchWrap.className = 'pp-sy-layer-switch';
    const layerPanels = [];
    let activeLayer = 0;
    const layerRow = createButtonRow(['PART A', 'PART B'], 0, {
      accent: AMBER,
      variant: 'push',
      columns: 2,
      ariaLabel: 'Synth layer',
      onChange: (index) => {
        activeLayer = index;
        layerPanels.forEach((panel, i) => {
          panel.style.display = i === index ? '' : 'none';
        });
        lcdDirty = true;
      },
    });
    switchWrap.appendChild(layerRow.el);
    body.appendChild(switchWrap);

    const buildLayer = (pre, letter, accent) => {
      const panel = createPanel('pp-sy-dark pp-sy-layer');
      panel.appendChild(createSectionTitle(`Part ${letter} · Oscillators`));
      const oscGrid = createGrid(2, { gap: '8px', narrowCols: 1 });
      for (let n = 1; n <= 2; n++) {
        const osc = document.createElement('div');
        osc.className = 'pp-sy-module';
        const head = document.createElement('div');
        head.className = 'pp-sy-module-head';
        head.textContent = `OSC ${n}`;
        osc.appendChild(head);
        addChoice(osc, `${pre}Osc${n}Wave`, { labelText: `Osc ${n} Wave`, columns: 3, accent });
        addChoice(osc, `${pre}Osc${n}Oct`, { labelText: `Osc ${n} Octave`, columns: 5, accent });
        const kg = createGrid(2, { gap: '6px 4px', narrowCols: 2 });
        addKnob(kg, `${pre}Osc${n}Level`, { accent, size: 46, label: 'Level', format: fmtPct });
        addKnob(kg, `${pre}Osc${n}Detune`, { accent, size: 46, label: 'Detune', format: fmtCt });
        osc.appendChild(kg);
        oscGrid.appendChild(osc);
      }
      panel.appendChild(oscGrid);

      panel.appendChild(createSectionTitle(`Part ${letter} · Resonant Filter`));
      const filt = document.createElement('div');
      filt.className = 'pp-sy-module';
      addChoice(filt, `${pre}FilterType`, { labelText: 'Filter Type', columns: 3, accent: '#34d399' });
      const fg = createGrid(3, { gap: '7px 4px', narrowCols: 2 });
      addKnob(fg, `${pre}Cutoff`, { accent: '#34d399', size: 48, label: 'Cutoff', format: fmtHz });
      addKnob(fg, `${pre}Res`, { accent: '#34d399', size: 48, label: 'Resonance', format: fmtPct });
      addKnob(fg, `${pre}ModAmt`, { accent: '#34d399', size: 48, label: 'Env Amount', format: fmtPct });
      filt.appendChild(fg);
      panel.appendChild(filt);

      panel.appendChild(createSectionTitle(`Part ${letter} · Envelopes`));
      const envBox = document.createElement('div');
      envBox.className = 'pp-sy-module';
      const envTitle = document.createElement('div');
      envTitle.className = 'pp-sy-minihead';
      envTitle.textContent = 'Amp Envelope';
      envBox.appendChild(envTitle);
      const ampGrid = createGrid(4, { gap: '7px 4px', narrowCols: 2 });
      ['A', 'D', 'S', 'R'].forEach((suffix, idx) => {
        addKnob(ampGrid, `${pre}Amp${suffix}`, {
          accent,
          size: 46,
          label: ['Attack', 'Decay', 'Sustain', 'Release'][idx],
          format: idx === 2 ? fmtPct : fmtMs,
        });
      });
      envBox.appendChild(ampGrid);
      const modTitle = document.createElement('div');
      modTitle.className = 'pp-sy-minihead';
      modTitle.textContent = 'Mod Envelope';
      envBox.appendChild(modTitle);
      const modGrid = createGrid(4, { gap: '7px 4px', narrowCols: 2 });
      ['A', 'D', 'S', 'R'].forEach((suffix, idx) => {
        addKnob(modGrid, `${pre}Mod${suffix}`, {
          accent: CYAN,
          size: 46,
          label: ['Attack', 'Decay', 'Sustain', 'Release'][idx],
          format: idx === 2 ? fmtPct : fmtMs,
        });
      });
      envBox.appendChild(modGrid);
      panel.appendChild(envBox);
      return panel;
    };

    layerPanels[0] = buildLayer('a', 'A', AMBER);
    layerPanels[1] = buildLayer('b', 'B', CYAN);
    layerPanels[1].style.display = 'none';
    body.append(layerPanels[0], layerPanels[1]);

    // Arp + 8-step sequencer panel.
    const arpPanel = createPanel('pp-sy-dark');
    arpPanel.appendChild(createSectionTitle('Arpeggiator & Step Sequencer'));
    const arpChoices = createGrid(2, { gap: '7px 6px', narrowCols: 2 });
    addChoice(arpChoices, 'arpOn', { labelText: 'Arpeggiator', columns: 2, accent: '#34d399' });
    addChoice(arpChoices, 'arpMode', { labelText: 'Arp Mode', columns: 2, accent: '#34d399' });
    addChoice(arpChoices, 'arpOctaves', { labelText: 'Octaves', columns: 3, accent: '#34d399' });
    addChoice(arpChoices, 'arpRate', { labelText: 'Arp Rate', columns: 3, accent: '#34d399' });
    arpPanel.appendChild(arpChoices);
    const arpKnobs = createGrid(2, { gap: '7px 6px', narrowCols: 2 });
    addKnob(arpKnobs, 'arpGate', { accent: '#34d399', size: 50, label: 'Arp Gate', format: fmtPct });
    addKnob(arpKnobs, 'bpm', { accent: '#34d399', size: 50, label: 'Tempo', format: fmtBpm });
    arpPanel.appendChild(arpKnobs);
    const stepsLabel = document.createElement('div');
    stepsLabel.className = 'pp-sy-steps-label';
    const stepsLeft = document.createElement('span');
    stepsLeft.textContent = '8-Step Trigger Pattern';
    const stepsRight = document.createElement('span');
    stepsRight.textContent = 'TOUCH TO TOGGLE';
    stepsLabel.append(stepsLeft, stepsRight);
    arpPanel.appendChild(stepsLabel);
    const stepsWrap = document.createElement('div');
    stepsWrap.className = 'pp-sy-steps';
    const stepState = [];
    const stepButtons = [];
    for (let n = 1; n <= 8; n++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-sy-step';
      btn.textContent = String(n);
      btn.setAttribute('aria-label', `Arp step ${n}`);
      const on = initial(`arpStep${n}`) >= 0.5;
      stepState.push(on);
      btn.setAttribute('aria-pressed', String(on));
      btn.addEventListener('click', () => {
        stepState[n - 1] = !stepState[n - 1];
        btn.setAttribute('aria-pressed', String(stepState[n - 1]));
        send(`arpStep${n}`, stepState[n - 1] ? 1 : 0);
        lcdDirty = true;
      });
      stepButtons.push(btn);
      stepsWrap.appendChild(btn);
    }
    arpPanel.appendChild(stepsWrap);
    body.appendChild(arpPanel);

    // Output and layer mix panel.
    const outPanel = createPanel('pp-sy-dark');
    outPanel.appendChild(createSectionTitle('Output & Layer Mix'));
    const outGrid = createGrid(3, { gap: '8px 4px', narrowCols: 2 });
    addKnob(outGrid, 'aLevel', { accent: AMBER, size: 50, label: 'Part A Level', format: fmtPct });
    addKnob(outGrid, 'aPan', { accent: AMBER, size: 50, label: 'Part A Pan', format: fmtPan });
    addKnob(outGrid, 'bLevel', { accent: CYAN, size: 50, label: 'Part B Level', format: fmtPct });
    addKnob(outGrid, 'bPan', { accent: CYAN, size: 50, label: 'Part B Pan', format: fmtPan });
    addKnob(outGrid, 'master', { accent: '#f8fafc', size: 52, label: 'Master', format: fmtPct });
    outPanel.appendChild(outGrid);
    body.appendChild(outPanel);
    const note = document.createElement('div');
    note.className = 'pp-sy-out-note';
    note.innerHTML = '<span>4 OSC · 2 LAYERS · 8 VOICES</span><span>DUAL LAYER VA · LCD</span>';
    body.appendChild(note);

    const waveChoices = (infos.get('aOsc1Wave')?.choices && infos.get('aOsc1Wave').choices.length)
      ? infos.get('aOsc1Wave').choices
      : ['Saw', 'Square', 'Pulse', 'Triangle', 'Sine', 'Noise'];
    const filterChoices = (infos.get('aFilterType')?.choices && infos.get('aFilterType').choices.length)
      ? infos.get('aFilterType').choices
      : ['Low Pass', 'Band Pass', 'High Pass'];

    const refreshLcd = () => {
      const pre = activeLayer === 0 ? 'a' : 'b';
      const w1 = waveChoices[cur(`${pre}Osc1Wave`)] || 'Saw';
      const w2 = waveChoices[cur(`${pre}Osc2Wave`)] || 'Saw';
      const ft = filterChoices[cur(`${pre}FilterType`)] || 'Low Pass';
      const cutoff = val(`${pre}Cutoff`, 2200);
      const bpm = Math.round(val('bpm', 120));
      const arp = cur('arpOn') ? 'ON' : 'OFF';
      const mix = Math.round(ySylMix());
      lcdHeadL.textContent = `PROGRAM A01 · PART ${pre.toUpperCase()}`;
      lcdHeadR.textContent = `A ${Math.round(val('aLevel', 0.72) * 100)}% · B ${Math.round(val('bLevel', 0.72) * 100)}%`;
      lcdMain.textContent = `${w1.toUpperCase()} 1 + ${w2.toUpperCase()} 2`;
      lcdMeta.textContent = `${ft.toUpperCase()} ${fmtHz(cutoff)} · ${bpm} BPM · ARP ${arp} · MIX ${mix}%`;
    };
    const ySylMix = () => clampSyl((val('aLevel', 0.72) * 0.5 + val('bLevel', 0.72) * 0.5) * 100, 0, 100);
    const clampSyl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const knob = knobById.get(data.id);
      if (knob) knob.setFromCode(value);
      const setter = setterById.get(data.id);
      if (setter) setter(value);
      const stepMatch = /^arpStep([1-8])$/.exec(data.id);
      if (stepMatch) {
        const idx = parseInt(stepMatch[1], 10) - 1;
        stepState[idx] = value >= 0.5;
        if (stepButtons[idx]) stepButtons[idx].setAttribute('aria-pressed', String(stepState[idx]));
      }
      lcdDirty = true;
    };
    node.addEventListener('wam-automation', onAutomation);

    // LCD waveform animation.
    const ctx = lcdCanvas.getContext('2d');
    const waveAt = (kind, phase) => {
      const p = phase - Math.floor(phase);
      if (kind === 0) return 2 * p - 1;
      if (kind === 1) return p < 0.5 ? 1 : -1;
      if (kind === 2) return p < 0.25 ? 1 : -1;
      if (kind === 3) return 1 - 4 * Math.abs(p - 0.5);
      if (kind === 4) return Math.sin(p * Math.PI * 2);
      return Math.sin(p * 17.3 + 0.5) * Math.sin(p * 5.7) * 0.9;
    };
    let raf = 0;
    let alive = true;
    let t = 0;
    let lcdFrame = 0;
    const draw = () => {
      if (!alive) return;
      t += 0.016;
      lcdFrame += 1;
      if (ctx) {
        const w = lcdCanvas.width;
        const h = lcdCanvas.height;
        const mid = h * 0.52;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#061812');
        bg.addColorStop(0.6, '#04100b');
        bg.addColorStop(1, '#082018');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(103,232,249,0.09)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= w; x += 52) {
          ctx.beginPath();
          ctx.moveTo(x + 0.5, 0);
          ctx.lineTo(x + 0.5, h);
          ctx.stroke();
        }
        for (let y = 0; y <= h; y += 17) {
          ctx.beginPath();
          ctx.moveTo(0, y + 0.5);
          ctx.lineTo(w, y + 0.5);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(253,230,138,0.16)';
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(w, mid);
        ctx.stroke();
        const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { active: false };
        const activePulse = meter && meter.active ? 1.22 : 1;
        const activeAccent = activeLayer === 0 ? '#fbbf24' : '#38bdf8';
        for (let layer = 1; layer >= 0; layer--) {
          const pre = layer === 0 ? 'a' : 'b';
          const kind1 = cur(`${pre}Osc1Wave`);
          const kind2 = cur(`${pre}Osc2Wave`);
          const lvl1 = val(`${pre}Osc1Level`, 0.75);
          const lvl2 = val(`${pre}Osc2Level`, 0.55);
          const det1 = val(`${pre}Osc1Detune`, 0) / 50;
          const det2 = val(`${pre}Osc2Detune`, 7) / 50;
          const oct1 = cur(`${pre}Osc1Oct`) - 2;
          const oct2 = cur(`${pre}Osc2Oct`) - 2;
          const isActive = layer === activeLayer;
          const amp = (h * 0.34) * (isActive ? 1 : 0.45) * activePulse * (0.35 + 0.65 * Math.max(lvl1, lvl2 * 0.8));
          if (!amp) continue;
          ctx.save();
          ctx.globalAlpha = isActive ? 1 : 0.28;
          ctx.strokeStyle = isActive ? activeAccent : (layer === 0 ? '#f59e0b' : '#22d3ee');
          ctx.lineWidth = isActive ? 2.2 : 1.2;
          if (isActive) {
            ctx.shadowColor = activeAccent;
            ctx.shadowBlur = 9;
          }
          ctx.beginPath();
          for (let x = 0; x <= w; x += 3) {
            const u = x / w;
            const ph = u * (4.2 + oct1 * 0.9) + t * (0.45 + 0.1 * oct1);
            const s1 = waveAt(kind1, ph * (1 + det1 * 0.018 + 0.009));
            const s2 = waveAt(kind2, ph * (1 + oct2 * 0.5) * (1 + det2 * 0.024 + 0.006) + 0.18);
            const s = s1 * lvl1 * 0.72 + s2 * lvl2 * 0.55;
            const y = mid - clampSyl(s, -1.25, 1.25) * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(134,217,168,0.8)';
        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`PART ${activeLayer === 0 ? 'A' : 'B'} · LIVE`, 8, 5);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(253,230,138,0.75)';
        ctx.fillText(meter && meter.active ? '● VOICES ACTIVE' : '○ READY', w - 8, 5);
      }
      if (lcdDirty || lcdFrame % 24 === 0) {
        lcdDirty = false;
        refreshLcd();
      }
      raf = requestAnimationFrame(draw);
    };
    refreshLcd();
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
