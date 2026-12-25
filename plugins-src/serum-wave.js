/**
 * PocketProd SerumWave - local WAM 2.0 polyphonic wavetable instrument.
 * Dual morphing wavetable oscillators, 8-voice unison detune/blend, sub oscillator,
 * multi-mode resonant filter, 3 ADSR envelopes, 3 tempo-synced LFOs and an FX rack
 * (Hyper/Dimension, Distortion, Chorus, Reverb).
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f472b6';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.serum-wave',
  name: 'PocketProd SerumWave',
  vendor: 'PocketProd.',
  description: 'Dual morphing wavetable polyphonic synth with 8-voice unison detune/blend, sub oscillator, multi-mode resonant filter, 3 ADSR envelopes, 3 tempo-synced LFOs and Hyper/Dimension, Distortion, Chorus and Reverb FX rack.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['instrument', 'synth', 'wavetable', 'unison', 'serum', 'polyphonic'],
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
const getSerumWaveProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = Math.PI * 2;
  const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const VOICES = 10;
  const UNI = 8;
  const LFO_BEATS = [4, 2, 1, 0.5, 0.25, 1 / 3, 1 / 6];

  const wtSample = (kind, pos, ph) => {
    const p = ph - Math.floor(ph);
    if (kind === 0) {
      const saw = 2 * p - 1;
      const sq = p < 0.5 ? 1 : -1;
      const tri = 1 - 4 * Math.abs(p - 0.5);
      return pos < 0.5 ? saw + (sq - saw) * pos * 2 : sq + (tri - sq) * (pos - 0.5) * 2;
    }
    if (kind === 1) {
      const fold = 1 + pos * 4;
      const base = Math.sin(TAU * p + pos * 3.1);
      const dig = Math.sin(TAU * p * (1 + Math.floor(pos * 3))) * 0.65;
      return Math.tanh((base * 0.6 + dig) * fold * 1.4) * 0.9;
    }
    if (kind === 2) {
      const saw = 2 * p - 1;
      const growl = Math.sin(TAU * p * (1 + pos * 5) + saw * (1 + pos * 2));
      return Math.tanh((saw * 0.65 + growl * 0.65) * (1.2 + pos * 2)) * 0.85;
    }
    const ratio = 1 + pos * 3.5;
    const mod = Math.sin(TAU * p * ratio) * pos * 2.4;
    return Math.sin(TAU * p + mod) * 0.85 + Math.sin(TAU * p * 2) * 0.15;
  };

  const envStep = (env, a, d, s, r, sr, gate) => {
    if (env.stage === 0) return 0;
    if (env.stage === 1) {
      env.level += 1 / Math.max(0.002, a) / sr;
      if (env.level >= 1) {
        env.level = 1;
        env.stage = 2;
      }
    } else if (env.stage === 2) {
      env.level += (s - env.level) * Math.min(1, 1 / Math.max(0.002, d) / sr);
      if (env.level < 0.0005 && s <= 0.001) env.stage = gate ? 3 : 4;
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

  class PocketProdSerumWaveProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      const lfo = (n, rateDef, targetDef, depthDef) => {
        const out = {};
        out[`lfo${n}Rate`] = C(`lfo${n}Rate`, `LFO ${n} Rate`, rateDef, ['1/1', '1/2', '1/4', '1/8', '1/16', '1/8T', '1/16T']);
        out[`lfo${n}Target`] = C(`lfo${n}Target`, `LFO ${n} Target`, targetDef, ['Off', 'Cutoff', 'Pitch', 'WT Pos', 'Volume']);
        out[`lfo${n}Depth`] = P(`lfo${n}Depth`, `LFO ${n} Depth`, depthDef, 0, 1);
        return out;
      };
      return Object.assign(
        {
          bpm: P('bpm', 'Tempo', 120, 60, 180, { units: 'BPM' }),
          osc1Wave: C('osc1Wave', 'Osc 1 Table', 0, ['Basic Shapes', 'Digital', 'Monster', 'FM / Harmonic']),
          osc1Pos: P('osc1Pos', 'Osc 1 Position', 0.2, 0, 1),
          osc1Level: P('osc1Level', 'Osc 1 Level', 0.72, 0, 1),
          osc1Oct: C('osc1Oct', 'Osc 1 Octave', 2, ['-2', '-1', '0', '+1', '+2']),
          osc2Wave: C('osc2Wave', 'Osc 2 Table', 1, ['Basic Shapes', 'Digital', 'Monster', 'FM / Harmonic']),
          osc2Pos: P('osc2Pos', 'Osc 2 Position', 0.35, 0, 1),
          osc2Level: P('osc2Level', 'Osc 2 Level', 0.55, 0, 1),
          osc2Oct: C('osc2Oct', 'Osc 2 Octave', 2, ['-2', '-1', '0', '+1', '+2']),
          uniDetune: P('uniDetune', 'Unison Detune', 0.32, 0, 1),
          uniBlend: P('uniBlend', 'Unison Blend', 0.65, 0, 1),
          subLevel: P('subLevel', 'Sub Level', 0.38, 0, 1),
          subWave: C('subWave', 'Sub Wave', 0, ['Sine', 'Saw', 'Square']),
          subOct: C('subOct', 'Sub Octave', 0, ['-1 Oct', '-2 Oct']),
          filterType: C('filterType', 'Filter Type', 0, ['Low Pass', 'High Pass', 'Band Pass', 'Notch']),
          cutoff: P('cutoff', 'Cutoff', 2200, 30, 18000, { units: 'Hz', exponent: 0.6 }),
          resonance: P('resonance', 'Resonance', 0.28, 0, 1),
          filterDrive: P('filterDrive', 'Filter Drive', 0.15, 0, 1),
          ampA: P('ampA', 'Amp Attack', 0.008, 0, 1),
          ampD: P('ampD', 'Amp Decay', 0.25, 0, 1),
          ampS: P('ampS', 'Amp Sustain', 0.72, 0, 1),
          ampR: P('ampR', 'Amp Release', 0.22, 0, 1),
          env2A: P('env2A', 'Filter Attack', 0.006, 0, 1),
          env2D: P('env2D', 'Filter Decay', 0.22, 0, 1),
          env2S: P('env2S', 'Filter Sustain', 0.25, 0, 1),
          env2R: P('env2R', 'Filter Release', 0.3, 0, 1),
          env2Amt: P('env2Amt', 'Filter Env Amount', 0.55, 0, 1),
          env3A: P('env3A', 'Aux Attack', 0.01, 0, 1),
          env3D: P('env3D', 'Aux Decay', 0.35, 0, 1),
          env3S: P('env3S', 'Aux Sustain', 0.3, 0, 1),
          env3R: P('env3R', 'Aux Release', 0.3, 0, 1),
          env3Amt: P('env3Amt', 'WT Pos Env Amount', 0.35, 0, 1),
          fxHyper: P('fxHyper', 'Hyper / Dimension', 0.32, 0, 1),
          fxDist: P('fxDist', 'Distortion', 0.12, 0, 1),
          fxChorus: P('fxChorus', 'Chorus', 0.26, 0, 1),
          fxReverb: P('fxReverb', 'Reverb', 0.24, 0, 1),
          master: P('master', 'Master', 0.8, 0, 1),
        },
        lfo(1, 2, 1, 0.25),
        lfo(2, 3, 3, 0.15),
        lfo(3, 4, 0, 0.0),
      );
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._voices = [];
      for (let i = 0; i < VOICES; i++) {
        this._voices.push({
          active: false,
          pitch: 60,
          freq: 261.6,
          vel: 0.8,
          age: 0,
          gate: false,
          ph1: new Float32Array(UNI),
          ph2: new Float32Array(UNI),
          sub: 0,
          env: [
            { stage: 0, level: 0 },
            { stage: 0, level: 0 },
            { stage: 0, level: 0 },
          ],
          ic: new Float32Array(8),
        });
      }
      this._age = 0;
      this._lfoPhase = new Float32Array(3);
      this._lfoPhase[1] = 0.25;
      this._lfoPhase[2] = 0.5;
      this._fxBufL = new Float32Array(4096);
      this._fxBufR = new Float32Array(4096);
      this._fxW = 0;
      this._fxPh = 0;
      this._rev = [];
      const comb = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116];
      for (let i = 0; i < 8; i++) this._rev.push({ buf: new Float32Array(Math.max(32, Math.round(comb[i] * sr / 44100))), idx: 0, lp: 0 });
      this._revWetL = 0;
      this._revWetR = 0;
    }

    _noteOn(pitch, vel) {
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
      target.ph1.fill(0);
      target.ph2.fill(0);
      target.sub = 0;
      target.ic.fill(0);
      target.env[0].stage = 1;
      target.env[0].level = 0;
      target.env[1].stage = 1;
      target.env[1].level = 0;
      target.env[2].stage = 1;
      target.env[2].level = 0;
    }

    _noteOff(pitch) {
      for (let i = 0; i < VOICES; i++) {
        const v = this._voices[i];
        if (v.active && v.gate && v.pitch === pitch) {
          v.gate = false;
          for (let e = 0; e < 3; e++) if (v.env[e].stage !== 0) v.env[e].stage = 4;
        }
      }
    }

    _allOff() {
      for (let i = 0; i < VOICES; i++) {
        const v = this._voices[i];
        v.gate = false;
        v.active = false;
        for (let e = 0; e < 3; e++) {
          v.env[e].stage = 0;
          v.env[e].level = 0;
        }
      }
    }

    _onMidi(midiData) {
      const b = midiData && midiData.bytes;
      if (!b || b.length < 2) return;
      const st = b[0] & 0xf0;
      const d1 = b[1] & 0x7f;
      const d2 = b[2] == null ? 0 : b[2] & 0x7f;
      if (st === 0x90 && d2 > 0) this._noteOn(d1, d2 / 127);
      else if (st === 0x80 || (st === 0x90 && d2 === 0)) this._noteOff(d1);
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
      const o1Wave = clamp(Math.round(at('osc1Wave')), 0, 3);
      const o2Wave = clamp(Math.round(at('osc2Wave')), 0, 3);
      const o1PosBase = clamp(at('osc1Pos'), 0, 1);
      const o2PosBase = clamp(at('osc2Pos'), 0, 1);
      const o1Level = clamp(at('osc1Level'), 0, 1);
      const o2Level = clamp(at('osc2Level'), 0, 1);
      const o1Oct = Math.round(at('osc1Oct')) - 2;
      const o2Oct = Math.round(at('osc2Oct')) - 2;
      const uniDet = clamp(at('uniDetune'), 0, 1);
      const uniBlend = clamp(at('uniBlend'), 0, 1);
      const subLevel = clamp(at('subLevel'), 0, 1);
      const subWave = clamp(Math.round(at('subWave')), 0, 2);
      const subOct = Math.round(at('subOct')) === 0 ? 0.5 : 0.25;
      const fType = clamp(Math.round(at('filterType')), 0, 3);
      const cutoff = clamp(at('cutoff'), 30, sr * 0.42);
      const res = clamp(at('resonance'), 0, 1);
      const fDrive = clamp(at('filterDrive'), 0, 1);
      const envP = [
        [clamp(at('ampA'), 0, 1) * 1.5, clamp(at('ampD'), 0, 1) * 1.5, clamp(at('ampS'), 0, 1), clamp(at('ampR'), 0, 1) * 2],
        [clamp(at('env2A'), 0, 1) * 1.5, clamp(at('env2D'), 0, 1) * 1.5, clamp(at('env2S'), 0, 1), clamp(at('env2R'), 0, 1) * 2],
        [clamp(at('env3A'), 0, 1) * 1.5, clamp(at('env3D'), 0, 1) * 1.5, clamp(at('env3S'), 0, 1), clamp(at('env3R'), 0, 1) * 2],
      ];
      const env2Amt = clamp(at('env2Amt'), 0, 1);
      const env3Amt = clamp(at('env3Amt'), 0, 1);
      const lfoRate = [];
      const lfoTarget = [];
      const lfoDepth = [];
      for (let k = 1; k <= 3; k++) {
        const div = clamp(Math.round(at(`lfo${k}Rate`)), 0, LFO_BEATS.length - 1);
        lfoRate.push(((bpm / 60) / LFO_BEATS[div]) / sr);
        lfoTarget.push(clamp(Math.round(at(`lfo${k}Target`)), 0, 4));
        lfoDepth.push(clamp(at(`lfo${k}Depth`), 0, 1));
      }
      const fxHyper = clamp(at('fxHyper'), 0, 1);
      const fxDist = clamp(at('fxDist'), 0, 1);
      const fxChorus = clamp(at('fxChorus'), 0, 1);
      const fxReverb = clamp(at('fxReverb'), 0, 1);
      const master = clamp(at('master'), 0, 1) * 0.38;
      const invUni = 1 / Math.sqrt(UNI);
      const detuneCents = uniDet * 42;
      const q = 0.35 + res * 12;
      const dDrive = 1 + fDrive * 3;
      const voices = this._voices;
      const fxBufL = this._fxBufL;
      const fxBufR = this._fxBufR;
      const rev = this._rev;
      const revLen = rev.length;
      let fxW = this._fxW;
      let fxPh = this._fxPh;
      const lfoPh = this._lfoPhase;

      for (let n = startSample; n < endSample; n++) {
        for (let k = 0; k < 3; k++) {
          lfoPh[k] += lfoRate[k];
          if (lfoPh[k] >= 1) lfoPh[k] -= 1;
        }
        const lfo = [Math.sin(TAU * lfoPh[0]), Math.sin(TAU * lfoPh[1]), Math.sin(TAU * lfoPh[2])];
        let sumL = 0;
        let sumR = 0;
        for (let vi = 0; vi < VOICES; vi++) {
          const v = voices[vi];
          if (!v.active) continue;
          const e0 = envStep(v.env[0], envP[0][0], envP[0][1], envP[0][2], envP[0][3], sr, v.gate);
          const e1 = envStep(v.env[1], envP[1][0], envP[1][1], envP[1][2], envP[1][3], sr, v.gate);
          const e2 = envStep(v.env[2], envP[2][0], envP[2][1], envP[2][2], envP[2][3], sr, v.gate);
          if (v.env[0].stage === 0) {
            v.active = false;
            continue;
          }
          let cutMod = e1 * env2Amt * 5;
          let pitchMod = 0;
          let posMod = e2 * env3Amt * 0.45;
          let volMod = 1;
          for (let k = 0; k < 3; k++) {
            const tgt = lfoTarget[k];
            if (tgt === 0 || lfoDepth[k] <= 0) continue;
            const d = lfo[k] * lfoDepth[k];
            if (tgt === 1) cutMod += d * 4;
            else if (tgt === 2) pitchMod += d * 12;
            else if (tgt === 3) posMod += d * 0.5;
            else volMod *= 1 - Math.max(0, d) * 0.8;
          }
          const fc = clamp(cutoff * Math.pow(2, cutMod), 25, sr * 0.44);
          const g = Math.tan(Math.PI * fc / sr);
          const kQ = 1 / q;
          const a1 = 1 / (1 + g * (g + kQ));
          const a2 = g * a1;
          const a3 = g * a2;
          const fMul = v.freq * Math.pow(2, pitchMod / 12);
          const pos1 = ((o1PosBase + posMod) % 1 + 1) % 1;
          const pos2 = ((o2PosBase + posMod * 0.7) % 1 + 1) % 1;
          const base1 = fMul * Math.pow(2, o1Oct);
          const base2 = fMul * Math.pow(2, o2Oct);
          let vL = 0;
          let vR = 0;
          for (let u = 0; u < UNI; u++) {
            const spread = UNI > 1 ? (u / (UNI - 1)) * 2 - 1 : 0;
            const pan = spread * (0.15 + uniBlend * 0.85);
            const gl = Math.cos((pan + 1) * Math.PI * 0.25);
            const gr = Math.sin((pan + 1) * Math.PI * 0.25);
            const det = Math.pow(2, (spread * detuneCents) / 1200);
            v.ph1[u] += (base1 * det) / sr;
            if (v.ph1[u] >= 1) v.ph1[u] -= Math.floor(v.ph1[u]);
            v.ph2[u] += (base2 / det) / sr;
            if (v.ph2[u] >= 1) v.ph2[u] -= Math.floor(v.ph2[u]);
            const s = wtSample(o1Wave, pos1, v.ph1[u]) * o1Level + wtSample(o2Wave, pos2, v.ph2[u]) * o2Level * 0.8;
            vL += s * gl;
            vR += s * gr;
          }
          vL *= invUni;
          vR *= invUni;
          v.sub += (fMul * subOct) / sr;
          if (v.sub >= 1) v.sub -= Math.floor(v.sub);
          let subS = 0;
          if (subWave === 0) subS = Math.sin(TAU * v.sub);
          else if (subWave === 1) subS = 2 * v.sub - 1;
          else subS = v.sub < 0.5 ? 1 : -1;
          vL += subS * subLevel * 0.9;
          vR += subS * subLevel * 0.9;
          let xL = vL * dDrive;
          let xR = vR * dDrive;
          if (fDrive > 0.001) {
            xL = Math.tanh(xL) / Math.tanh(dDrive);
            xR = Math.tanh(xR) / Math.tanh(dDrive);
          }
          let ic1L = v.ic[0];
          let ic2L = v.ic[1];
          let ic1R = v.ic[2];
          let ic2R = v.ic[3];
          let v3 = xL - ic2L;
          let y1 = a1 * ic1L + a2 * v3;
          let y2 = ic2L + a2 * ic1L + a3 * v3;
          ic1L = 2 * y1 - ic1L;
          ic2L = 2 * y2 - ic2L;
          let fL = fType === 0 ? y2 : fType === 1 ? xL - kQ * y1 - y2 : fType === 2 ? y1 : xL - kQ * y1;
          v3 = xR - ic2R;
          y1 = a1 * ic1R + a2 * v3;
          y2 = ic2R + a2 * ic1R + a3 * v3;
          ic1R = 2 * y1 - ic1R;
          ic2R = 2 * y2 - ic2R;
          let fR = fType === 0 ? y2 : fType === 1 ? xR - kQ * y1 - y2 : fType === 2 ? y1 : xR - kQ * y1;
          v.ic[0] = ic1L;
          v.ic[1] = ic2L;
          v.ic[2] = ic1R;
          v.ic[3] = ic2R;
          const amp = e0 * v.vel * volMod;
          sumL += fL * amp;
          sumR += fR * amp;
        }

        // FX rack: Hyper/Dimension stereo micro-delay + Chorus.
        fxPh += 0.55 / sr;
        if (fxPh >= 1) fxPh -= 1;
        const chorusL = Math.sin(TAU * fxPh) * 0.5 + 0.5;
        const chorusR = Math.sin(TAU * (fxPh + 0.37)) * 0.5 + 0.5;
        const dryL = sumL;
        const dryR = sumR;
        fxBufL[fxW] = dryL;
        fxBufR[fxW] = dryR;
        const readAt = (buf, delay) => {
          let idx = fxW - delay;
          while (idx < 0) idx += 4096;
          const i0 = Math.floor(idx);
          const i1 = (i0 + 1) & 4095;
          const fr = idx - i0;
          return buf[i0 & 4095] * (1 - fr) + buf[i1] * fr;
        };
        const hypDelL = 140 + Math.round(chorusL * 80);
        const hypDelR = 170 + Math.round(chorusR * 80);
        let wetL = sumL * (1 - fxHyper * 0.35) + readAt(fxBufR, hypDelR) * fxHyper * 0.55;
        let wetR = sumR * (1 - fxHyper * 0.35) + readAt(fxBufL, hypDelL) * fxHyper * 0.55;
        const chDelL = Math.round((0.011 + chorusL * 0.008) * sr);
        const chDelR = Math.round((0.014 + chorusR * 0.009) * sr);
        wetL += readAt(fxBufL, chDelL) * fxChorus * 0.45;
        wetR += readAt(fxBufR, chDelR) * fxChorus * 0.45;
        fxW = (fxW + 1) & 4095;
        // Distortion.
        if (fxDist > 0.001) {
          const dr = 1 + fxDist * 14;
          wetL = Math.tanh(wetL * dr) / Math.tanh(dr);
          wetR = Math.tanh(wetR * dr) / Math.tanh(dr);
        }
        // Stereo reverb network.
        let revL = 0;
        let revR = 0;
        const revFb = 0.62 + fxReverb * 0.26;
        for (let c = 0; c < revLen; c++) {
          const line = rev[c];
          const len = line.buf.length;
          const tap = line.buf[line.idx];
          line.lp += 0.35 * (tap - line.lp);
          const input = (c % 2 === 0 ? wetL : wetR) * 0.25 + (c >= 4 ? revR * 0.1 : revL * 0.1);
          line.buf[line.idx] = input + line.lp * revFb;
          line.idx = line.idx + 1 >= len ? 0 : line.idx + 1;
          if (c % 2 === 0) revL += tap;
          else revR += tap;
        }
        revL *= 0.16 * fxReverb;
        revR *= 0.16 * fxReverb;
        wetL += revL;
        wetR += revR;
        let yL = wetL * master;
        let yR = wetR * master;
        yL = Math.tanh(yL * 1.25) * 0.9;
        yR = Math.tanh(yR * 1.25) * 0.9;
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }
      this._fxW = fxW;
      this._fxPh = fxPh;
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

  if (!ModuleScope.PocketProdSerumWaveProcessor) {
    ModuleScope.PocketProdSerumWaveProcessor = PocketProdSerumWaveProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdSerumWaveProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdSerumWaveProcessor;
};

class PocketProdSerumWaveNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getSerumWaveProcessor, moduleId);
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

export default class PocketProdSerumWavePlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdSerumWaveNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdSerumWaveNode(this);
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
      console.warn('SerumWave GUI could not read parameters', err);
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
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
    const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
    const fmtPct = (v) => `${Math.round(clamp01(v) * 100)}%`;
    const fmtHz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)} kHz` : `${Math.round(v)} Hz`);
    const fmtTime = (v) => `${Math.round(clamp01(v) * 1000)} ms`;
    const fmtCt = (v) => `${Math.round(clamp01(v) * 50)} ct`;
    const fmtRate = (v) => `${Math.round(v)} BPM`;
    const ACCENT = '#f472b6';
    const LFO_COLORS = ['#f472b6', '#a78bfa', '#22d3ee'];

    const plate = createFaceplate({
      title: 'SerumWave',
      subtitle: 'DUAL WAVETABLE',
      tagline: 'Dark-neon wavetable synth with animated 3D tables, dual filters and draggable LFO shapes.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Init Saw', values: { bpm: 120, osc1Wave: 0, osc1Pos: 0, osc1Level: 0.8, osc1Oct: 2, osc2Wave: 0, osc2Pos: 0, osc2Level: 0, osc2Oct: 2, uniDetune: 0.08, uniBlend: 0.3, subLevel: 0.1, subWave: 0, subOct: 0, filterType: 0, cutoff: 12000, resonance: 0.05, filterDrive: 0, ampA: 0.005, ampD: 0.3, ampS: 0.85, ampR: 0.18, env2A: 0.005, env2D: 0.2, env2S: 0.5, env2R: 0.25, env2Amt: 0.1, env3A: 0.01, env3D: 0.3, env3S: 0.3, env3R: 0.3, env3Amt: 0, fxHyper: 0, fxDist: 0, fxChorus: 0, fxReverb: 0.05, lfo1Rate: 2, lfo1Target: 0, lfo1Depth: 0, lfo2Rate: 3, lfo2Target: 0, lfo2Depth: 0, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.8 } },
        { name: 'Rage SuperLead', values: { bpm: 120, osc1Wave: 2, osc1Pos: 0.55, osc1Level: 0.92, osc1Oct: 3, osc2Wave: 1, osc2Pos: 0.4, osc2Level: 0.6, osc2Oct: 3, uniDetune: 0.42, uniBlend: 0.85, subLevel: 0.22, subWave: 0, subOct: 0, filterType: 0, cutoff: 6200, resonance: 0.3, filterDrive: 0.55, ampA: 0.004, ampD: 0.2, ampS: 0.78, ampR: 0.22, env2A: 0.004, env2D: 0.2, env2S: 0.4, env2R: 0.25, env2Amt: 0.5, env3A: 0.005, env3D: 0.25, env3S: 0.3, env3R: 0.3, env3Amt: 0.2, fxHyper: 0.5, fxDist: 0.35, fxChorus: 0.2, fxReverb: 0.22, lfo1Rate: 3, lfo1Target: 2, lfo1Depth: 0.08, lfo2Rate: 3, lfo2Target: 0, lfo2Depth: 0, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.82 } },
        { name: 'Pluggnb Sine Bell', values: { bpm: 120, osc1Wave: 3, osc1Pos: 0.35, osc1Level: 0.85, osc1Oct: 3, osc2Wave: 3, osc2Pos: 0.6, osc2Level: 0.5, osc2Oct: 4, uniDetune: 0.14, uniBlend: 0.5, subLevel: 0.12, subWave: 0, subOct: 0, filterType: 0, cutoff: 9000, resonance: 0.12, filterDrive: 0.08, ampA: 0.002, ampD: 0.24, ampS: 0.05, ampR: 0.32, env2A: 0.002, env2D: 0.18, env2S: 0.05, env2R: 0.3, env2Amt: 0.55, env3A: 0.002, env3D: 0.22, env3S: 0.05, env3R: 0.3, env3Amt: 0.4, fxHyper: 0.3, fxDist: 0.05, fxChorus: 0.35, fxReverb: 0.42, lfo1Rate: 3, lfo1Target: 3, lfo1Depth: 0.06, lfo2Rate: 3, lfo2Target: 0, lfo2Depth: 0, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.8 } },
        { name: 'Hyperpop Detune', values: { bpm: 120, osc1Wave: 1, osc1Pos: 0.65, osc1Level: 0.85, osc1Oct: 3, osc2Wave: 1, osc2Pos: 0.25, osc2Level: 0.7, osc2Oct: 3, uniDetune: 0.85, uniBlend: 0.95, subLevel: 0.25, subWave: 0, subOct: 0, filterType: 0, cutoff: 11000, resonance: 0.22, filterDrive: 0.25, ampA: 0.003, ampD: 0.25, ampS: 0.8, ampR: 0.28, env2A: 0.004, env2D: 0.22, env2S: 0.45, env2R: 0.3, env2Amt: 0.35, env3A: 0.005, env3D: 0.3, env3S: 0.4, env3R: 0.3, env3Amt: 0.3, fxHyper: 0.8, fxDist: 0.2, fxChorus: 0.55, fxReverb: 0.45, lfo1Rate: 4, lfo1Target: 3, lfo1Depth: 0.12, lfo2Rate: 2, lfo2Target: 2, lfo2Depth: 0.06, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.82 } },
        { name: 'Sub Zero 808', values: { bpm: 120, osc1Wave: 2, osc1Pos: 0.15, osc1Level: 0.9, osc1Oct: 1, osc2Wave: 0, osc2Pos: 0, osc2Level: 0.35, osc2Oct: 1, uniDetune: 0.06, uniBlend: 0.35, subLevel: 0.92, subWave: 0, subOct: 1, filterType: 0, cutoff: 420, resonance: 0.14, filterDrive: 0.3, ampA: 0.002, ampD: 0.3, ampS: 0.9, ampR: 0.06, env2A: 0.002, env2D: 0.22, env2S: 0.4, env2R: 0.15, env2Amt: 0.25, env3A: 0.002, env3D: 0.25, env3S: 0.1, env3R: 0.2, env3Amt: 0.05, fxHyper: 0.05, fxDist: 0.18, fxChorus: 0.02, fxReverb: 0, lfo1Rate: 2, lfo1Target: 0, lfo1Depth: 0, lfo2Rate: 3, lfo2Target: 0, lfo2Depth: 0, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.88 } },
        { name: 'Dark Pad Choir', values: { bpm: 120, osc1Wave: 0, osc1Pos: 0.25, osc1Level: 0.7, osc1Oct: 2, osc2Wave: 3, osc2Pos: 0.5, osc2Level: 0.62, osc2Oct: 2, uniDetune: 0.52, uniBlend: 0.9, subLevel: 0.22, subWave: 0, subOct: 0, filterType: 0, cutoff: 1100, resonance: 0.18, filterDrive: 0.12, ampA: 0.55, ampD: 0.55, ampS: 0.86, ampR: 0.75, env2A: 0.5, env2D: 0.55, env2S: 0.55, env2R: 0.6, env2Amt: 0.25, env3A: 0.45, env3D: 0.6, env3S: 0.5, env3R: 0.6, env3Amt: 0.35, fxHyper: 0.55, fxDist: 0.05, fxChorus: 0.65, fxReverb: 0.78, lfo1Rate: 0, lfo1Target: 1, lfo1Depth: 0.14, lfo2Rate: 2, lfo2Target: 3, lfo2Depth: 0.2, lfo3Rate: 4, lfo3Target: 4, lfo3Depth: 0.06, master: 0.78 } },
        { name: 'Acid Squelch', values: { bpm: 120, osc1Wave: 0, osc1Pos: 0.08, osc1Level: 0.92, osc1Oct: 2, osc2Wave: 1, osc2Pos: 0.8, osc2Level: 0.15, osc2Oct: 2, uniDetune: 0.05, uniBlend: 0.35, subLevel: 0.35, subWave: 1, subOct: 0, filterType: 0, cutoff: 320, resonance: 0.88, filterDrive: 0.65, ampA: 0.002, ampD: 0.22, ampS: 0.62, ampR: 0.1, env2A: 0.002, env2D: 0.1, env2S: 0.04, env2R: 0.15, env2Amt: 0.9, env3A: 0.002, env3D: 0.2, env3S: 0.2, env3R: 0.2, env3Amt: 0.2, fxHyper: 0.08, fxDist: 0.45, fxChorus: 0.06, fxReverb: 0.1, lfo1Rate: 3, lfo1Target: 1, lfo1Depth: 0.22, lfo2Rate: 3, lfo2Target: 0, lfo2Depth: 0, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.78 } },
        { name: 'Warm Pad', values: { bpm: 120, osc1Wave: 0, osc1Pos: 0.35, osc1Level: 0.72, osc1Oct: 2, osc2Wave: 2, osc2Pos: 0.4, osc2Level: 0.6, osc2Oct: 1, uniDetune: 0.55, uniBlend: 0.85, subLevel: 0.25, subWave: 0, subOct: 0, filterType: 0, cutoff: 1300, resonance: 0.22, filterDrive: 0.1, ampA: 0.38, ampD: 0.5, ampS: 0.82, ampR: 0.55, env2A: 0.4, env2D: 0.5, env2S: 0.5, env2R: 0.3, env2Amt: 0.3, env3Amt: 0, fxHyper: 0.45, fxDist: 0.05, fxChorus: 0.5, fxReverb: 0.55, lfo1Rate: 2, lfo1Target: 0, lfo1Depth: 0, lfo2Rate: 3, lfo2Target: 3, lfo2Depth: 0.15, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.78 } },
        { name: 'Glass Pluck', values: { bpm: 120, osc1Wave: 3, osc1Pos: 0.6, osc1Level: 0.8, osc1Oct: 3, osc2Wave: 0, osc2Pos: 0.2, osc2Level: 0.35, osc2Oct: 2, uniDetune: 0.25, uniBlend: 0.55, subLevel: 0.1, subWave: 0, subOct: 0, filterType: 0, cutoff: 3600, resonance: 0.35, filterDrive: 0.1, ampA: 0.005, ampD: 0.16, ampS: 0.05, ampR: 0.28, env2A: 0.005, env2D: 0.18, env2S: 0.08, env2R: 0.3, env2Amt: 0.7, env3Amt: 0.4, fxHyper: 0.35, fxDist: 0.08, fxChorus: 0.3, fxReverb: 0.42, lfo1Rate: 2, lfo1Target: 1, lfo1Depth: 0.12, lfo2Rate: 3, lfo2Target: 0, lfo2Depth: 0, lfo3Rate: 4, lfo3Target: 0, lfo3Depth: 0, master: 0.8 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-sw');
    root.style.background = 'radial-gradient(120% 95% at 18% 0%, rgba(126,34,206,0.34), transparent 58%), radial-gradient(95% 70% at 92% 8%, rgba(34,211,238,0.16), transparent 60%), linear-gradient(160deg, #160b23 0%, #090610 52%, #130a1d 100%)';
    root.style.borderColor = 'rgba(244,114,182,0.28)';
    root.style.setProperty('--wgk-ink', '#fdf2f8');
    root.style.setProperty('--wgk-ink-soft', '#b6a4cf');
    root.style.setProperty('--wgk-line', 'rgba(244,114,182,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(10,6,18,0.52)');
    root.style.setProperty('--wgk-value-bg', 'rgba(8,5,15,0.86)');

    ensureGuiStyles(
      'pp-sw-style',
      `.pp-sw .pp-wgk-title{letter-spacing:0.08em;text-shadow:0 0 16px rgba(244,114,182,0.5);}
.pp-sw .pp-wgk-kicker{color:#8ee8f5;}
.pp-sw .pp-wgk-subtitle{color:#22d3ee;text-shadow:0 0 10px rgba(34,211,238,0.4);}
.pp-sw .pp-wgk-tagline{color:#c0aed8;}
.pp-sw-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.28);background:linear-gradient(90deg, rgba(244,114,182,0.09), rgba(34,211,238,0.06));font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-sw-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fce7f3;letter-spacing:0.02em;}
.pp-sw-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#67e8f9;letter-spacing:0.06em;}
.pp-sw-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(244,114,182,0.26);background:#080511;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 22px rgba(0,0,0,0.46);}
.pp-sw-lfo-canvas{touch-action:none;cursor:crosshair;}
.pp-sw-tabs .pp-wgk-btn{min-height:38px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;background:linear-gradient(180deg, rgba(244,114,182,0.08), rgba(0,0,0,0.24));}
.pp-sw-card{display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px;border-radius:11px;border:1px solid rgba(244,114,182,0.18);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.2));box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);box-sizing:border-box;}
.pp-sw-cardtitle{display:flex;align-items:center;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;letter-spacing:0.11em;text-transform:uppercase;line-height:1.3;min-width:0;}
.pp-sw-cardtitle::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;}
.pp-sw-hint{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;letter-spacing:0.05em;color:#8f7aa8;line-height:1.45;}
@media (max-width:400px){.pp-sw .pp-sw-oscgrid{grid-template-columns:minmax(0,1fr) !important;}}.pp-sw .pp-sw-oscgrid>*{min-width:0;}
@media (max-width:350px){.pp-sw .pp-wgk-title-wrap{flex-basis:100%;}.pp-sw .pp-wgk-subtitle{text-align:left;}}`,
    );

    const knobs = new Map();
    const rows = new Map();
    const addKnob = (parent, id, opts = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      if (opts.format) info.format = opts.format;
      const knob = createKnob(node, info, initial(id), {
        accent: opts.accent || ACCENT,
        size: opts.size || 58,
        cap: opts.cap || 'obsidian',
        label: opts.label,
        format: opts.format,
      });
      knobs.set(id, knob);
      parent.appendChild(knob.el);
      return knob;
    };
    const addRow = (parent, id, opts = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      const choices = Array.isArray(info.choices) && info.choices.length ? info.choices : ['Off', 'On'];
      const labels = opts.labels || choices;
      const row = createButtonRow(labels, Math.round(initial(id)), {
        accent: opts.accent || ACCENT,
        variant: opts.variant || 'pill',
        columns: opts.columns || Math.min(labels.length, 4),
        ariaLabel: opts.label || info.label || id,
        node,
        paramId: id,
        defaultIndex: Math.round(info.defaultValue ?? 0),
        onChange: (index) => {
          send(id, index);
          refreshStrip();
        },
      });
      rows.set(id, row);
      if (opts.className) row.el.classList.add(opts.className);
      parent.appendChild(row.el);
      return row;
    };
    const valOf = (id, fallback) => {
      const knob = knobs.get(id);
      return knob ? knob.getValue() : initial(id);
    };
    const idxOf = (id) => {
      const row = rows.get(id);
      return row ? row.getIndex() : Math.round(initial(id));
    };
    const labelOf = (id, fallback) => {
      const choices = infos.get(id)?.choices;
      return Array.isArray(choices) ? choices[Math.max(0, Math.min(choices.length - 1, idxOf(id)))] || fallback : fallback;
    };

    const strip = document.createElement('div');
    strip.className = 'pp-sw-strip';
    const stripMain = document.createElement('span');
    const stripTag = document.createElement('span');
    strip.append(stripMain, stripTag);
    body.appendChild(strip);

    const oscPanel = document.createElement('div');
    oscPanel.style.cssText = 'display:flex;flex-direction:column;gap:9px;min-width:0;';
    const fxPanel = document.createElement('div');
    fxPanel.style.cssText = 'display:flex;flex-direction:column;gap:9px;min-width:0;display:none;';
    const matPanel = document.createElement('div');
    matPanel.style.cssText = 'display:flex;flex-direction:column;gap:9px;min-width:0;display:none;';

    // ---------------- OSC tab ----------------
    const waveCanvas = document.createElement('canvas');
    waveCanvas.width = 520;
    waveCanvas.height = 232;
    waveCanvas.className = 'pp-sw-canvas';
    waveCanvas.setAttribute('aria-label', 'SerumWave animated 3D wavetable and filter response');
    oscPanel.appendChild(waveCanvas);

    oscPanel.appendChild(createSectionTitle('Wavetable Oscillators'));
    const oscGrid = createGrid(2, { gap: '7px', narrowCols: 1 });
    oscGrid.classList.add('pp-sw-oscgrid');
    const makeOscCard = (n, color) => {
      const card = document.createElement('div');
      card.className = 'pp-sw-card';
      const title = document.createElement('div');
      title.className = 'pp-sw-cardtitle';
      title.style.color = color;
      title.textContent = `OSC ${n}`;
      card.appendChild(title);
      addRow(card, `osc${n}Wave`, { accent: color, columns: 2, label: `Osc ${n} Table` });
      const kg = createGrid(2, { gap: '5px' });
      addKnob(kg, `osc${n}Pos`, { accent: color, format: fmtPct, size: 58, label: 'Position' });
      addKnob(kg, `osc${n}Level`, { accent: color, format: fmtPct, size: 58, label: 'Level' });
      card.appendChild(kg);
      addRow(card, `osc${n}Oct`, { accent: color, columns: 5, variant: 'segment', label: `Osc ${n} Octave` });
      oscGrid.appendChild(card);
    };
    makeOscCard(1, '#f472b6');
    makeOscCard(2, '#a78bfa');
    oscPanel.appendChild(oscGrid);

    const uniCard = document.createElement('div');
    uniCard.className = 'pp-sw-card';
    const uniTitle = document.createElement('div');
    uniTitle.className = 'pp-sw-cardtitle';
    uniTitle.style.color = '#22d3ee';
    uniTitle.textContent = '8-VOICE UNISON';
    uniCard.appendChild(uniTitle);
    const uniGrid = createGrid(2, { gap: '6px' });
    addKnob(uniGrid, 'uniDetune', { accent: '#22d3ee', format: fmtCt, size: 58 });
    addKnob(uniGrid, 'uniBlend', { accent: '#22d3ee', format: fmtPct, size: 58 });
    uniCard.appendChild(uniGrid);
    oscPanel.appendChild(uniCard);

    oscPanel.appendChild(createSectionTitle('Sub · Filter · Envelopes'));
    const sfGrid = createGrid(2, { gap: '7px', narrowCols: 1 });
    const subCard = document.createElement('div');
    subCard.className = 'pp-sw-card';
    const subTitle = document.createElement('div');
    subTitle.className = 'pp-sw-cardtitle';
    subTitle.style.color = '#5ce1b9';
    subTitle.textContent = 'SUB OSCILLATOR';
    subCard.appendChild(subTitle);
    const subKnobGrid = createGrid(2, { gap: '5px' });
    addKnob(subKnobGrid, 'subLevel', { accent: '#5ce1b9', format: fmtPct, size: 56 });
    subCard.appendChild(subKnobGrid);
    addRow(subCard, 'subWave', { accent: '#5ce1b9', columns: 3 });
    addRow(subCard, 'subOct', { accent: '#5ce1b9', columns: 2 });
    sfGrid.appendChild(subCard);

    const filtCard = document.createElement('div');
    filtCard.className = 'pp-sw-card';
    const filtTitle = document.createElement('div');
    filtTitle.className = 'pp-sw-cardtitle';
    filtTitle.style.color = '#67e8f9';
    filtTitle.textContent = 'MULTI-MODE FILTER';
    filtCard.appendChild(filtTitle);
    addRow(filtCard, 'filterType', { accent: '#67e8f9', columns: 2 });
    const filtGrid = createGrid(2, { gap: '5px' });
    addKnob(filtGrid, 'cutoff', { accent: '#67e8f9', format: fmtHz, size: 56 });
    addKnob(filtGrid, 'resonance', { accent: '#67e8f9', format: fmtPct, size: 56 });
    addKnob(filtGrid, 'filterDrive', { accent: '#fbbf24', format: fmtPct, size: 56 });
    addKnob(filtGrid, 'env2Amt', { accent: '#fbbf24', format: fmtPct, size: 56, label: 'Env Amount' });
    filtCard.appendChild(filtGrid);
    sfGrid.appendChild(filtCard);
    oscPanel.appendChild(sfGrid);

    const envDefs = [
      ['AMP ENVELOPE', 'amp', '#f472b6', false],
      ['FILTER ENVELOPE', 'env2', '#22d3ee', false],
      ['AUX / WT ENVELOPE', 'env3', '#fbbf24', true],
    ];
    envDefs.forEach(([label, pre, color, withAmt]) => {
      const card = document.createElement('div');
      card.className = 'pp-sw-card';
      const title = document.createElement('div');
      title.className = 'pp-sw-cardtitle';
      title.style.color = color;
      title.textContent = label;
      card.appendChild(title);
      const eg = createGrid(5, { gap: '5px 4px', narrowCols: 2 });
      const rows4 = [['Attack', 'A', fmtTime], ['Decay', 'D', fmtTime], ['Sustain', 'S', fmtPct], ['Release', 'R', fmtTime]];
      rows4.forEach(([name, suffix, fmt]) => addKnob(eg, `${pre}${suffix}`, { accent: color, format: fmt, size: 52, label: name }));
      if (withAmt) addKnob(eg, 'env3Amt', { accent: color, format: fmtPct, size: 52, label: 'Amount' });
      card.appendChild(eg);
      oscPanel.appendChild(card);
    });

    // ---------------- FX tab ----------------
    const fxCanvas = document.createElement('canvas');
    fxCanvas.width = 520;
    fxCanvas.height = 124;
    fxCanvas.className = 'pp-sw-canvas';
    fxCanvas.setAttribute('aria-label', 'SerumWave animated FX rack signal flow');
    fxPanel.appendChild(fxCanvas);
    fxPanel.appendChild(createSectionTitle('FX Rack'));
    const fxCard = document.createElement('div');
    fxCard.className = 'pp-sw-card';
    const fxGrid = createGrid(3, { gap: '7px 5px', narrowCols: 2 });
    addKnob(fxGrid, 'fxHyper', { accent: '#c084fc', format: fmtPct, size: 62, label: 'Hyper' });
    addKnob(fxGrid, 'fxDist', { accent: '#fb923c', format: fmtPct, size: 62 });
    addKnob(fxGrid, 'fxChorus', { accent: '#22d3ee', format: fmtPct, size: 62 });
    addKnob(fxGrid, 'fxReverb', { accent: '#818cf8', format: fmtPct, size: 62 });
    addKnob(fxGrid, 'master', { accent: '#f9a8d4', format: fmtPct, size: 66 });
    fxCard.appendChild(fxGrid);
    fxPanel.appendChild(fxCard);
    const fxHint = document.createElement('div');
    fxHint.className = 'pp-sw-hint';
    fxHint.textContent = 'SIGNAL FLOW: HYPER / DIMENSION → DISTORTION → CHORUS → REVERB → MASTER';
    fxPanel.appendChild(fxHint);

    // ---------------- MATRIX tab ----------------
    const lfoState = [0, 1, 2].map(() => {
      const shape = [];
      for (let k = 0; k < 16; k++) shape.push(Math.sin((k / 15) * Math.PI * 2));
      return shape;
    });
    let activeLfo = 0;
    const lfoPanels = [];
    const lfoSelector = createButtonRow(['LFO 1', 'LFO 2', 'LFO 3'], 0, {
      accent: '#a78bfa',
      variant: 'pill',
      columns: 3,
      ariaLabel: 'Select LFO to edit',
      onChange: (index) => {
        activeLfo = index;
        lfoPanels.forEach((panel, i) => {
          panel.style.display = i === activeLfo ? '' : 'none';
        });
        refreshStrip();
      },
    });
    matPanel.appendChild(lfoSelector.el);
    const lfoCanvas = document.createElement('canvas');
    lfoCanvas.width = 520;
    lfoCanvas.height = 156;
    lfoCanvas.className = 'pp-sw-canvas pp-sw-lfo-canvas';
    lfoCanvas.setAttribute('aria-label', 'Draggable LFO shape editor');
    matPanel.appendChild(lfoCanvas);
    const lfoHint = document.createElement('div');
    lfoHint.className = 'pp-sw-hint';
    lfoHint.textContent = 'DRAG THE 16 SHAPE POINTS UP OR DOWN · DEPTH UPDATES LIVE · SELECT LFO 1 / 2 / 3 ABOVE';
    matPanel.appendChild(lfoHint);
    for (let n = 1; n <= 3; n++) {
      const card = document.createElement('div');
      card.className = 'pp-sw-card';
      card.style.display = n === 1 ? '' : 'none';
      const color = LFO_COLORS[n - 1];
      const title = document.createElement('div');
      title.className = 'pp-sw-cardtitle';
      title.style.color = color;
      title.textContent = `LFO ${n} · TEMPO SYNC`;
      card.appendChild(title);
      addRow(card, `lfo${n}Rate`, { accent: color, columns: 4, label: `LFO ${n} Rate` });
      addRow(card, `lfo${n}Target`, { accent: color, columns: 4, label: `LFO ${n} Target` });
      const kg = createGrid(2, { gap: '6px' });
      addKnob(kg, `lfo${n}Depth`, { accent: color, format: fmtPct, size: 62 });
      card.appendChild(kg);
      lfoPanels.push(card);
      matPanel.appendChild(card);
    }
    const bpmCard = document.createElement('div');
    bpmCard.className = 'pp-sw-card';
    const bpmTitle = document.createElement('div');
    bpmTitle.className = 'pp-sw-cardtitle';
    bpmTitle.style.color = '#5ce1b9';
    bpmTitle.textContent = 'GLOBAL TEMPO / MATRIX';
    bpmCard.appendChild(bpmTitle);
    const bpmGrid = createGrid(2, { gap: '6px' });
    addKnob(bpmGrid, 'bpm', { accent: '#5ce1b9', format: fmtRate, size: 58 });
    bpmCard.appendChild(bpmGrid);
    matPanel.appendChild(bpmCard);

    const panels = [oscPanel, fxPanel, matPanel];
    body.appendChild(oscPanel);
    body.appendChild(fxPanel);
    body.appendChild(matPanel);
    let activeTab = 0;
    const tabRow = createButtonRow(['OSC', 'FX', 'MATRIX'], 0, {
      accent: '#f472b6',
      variant: 'segment',
      columns: 3,
      ariaLabel: 'SerumWave tabs',
      onChange: (index) => setTab(index),
    });
    tabRow.el.classList.add('pp-sw-tabs');
    body.insertBefore(tabRow.el, oscPanel);
    function setTab(index) {
      activeTab = index;
      panels.forEach((panel, i) => {
        panel.style.display = i === activeTab ? 'flex' : 'none';
      });
      refreshStrip();
    }

    function refreshStrip() {
      const o1 = labelOf('osc1Wave', 'Basic Shapes');
      const o2 = labelOf('osc2Wave', 'Digital');
      const f = labelOf('filterType', 'Low Pass');
      const lfoN = activeLfo + 1;
      const lfoRate = labelOf(`lfo${lfoN}Rate`, '1/4');
      const lfoTarget = labelOf(`lfo${lfoN}Target`, 'Off');
      stripMain.textContent = `OSC1 ${o1.toUpperCase()} · OSC2 ${o2.toUpperCase()} · ${f.toUpperCase()} ${fmtHz(valOf('cutoff', 2200))}`;
      stripTag.textContent = `${lfoRate} → ${lfoTarget.toUpperCase()} · ${Math.round(valOf('bpm', 120))} BPM`;
    }

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id || !infos.has(data.id)) return;
      const info = infos.get(data.id);
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      if (knobs.has(data.id)) knobs.get(data.id).setFromCode(value);
      if (rows.has(data.id)) rows.get(data.id).setIndex(Math.round(value));
      refreshStrip();
    };
    node.addEventListener('wam-automation', onAutomation);

    // Animated wavetable sample function mirrored from the DSP for the visualizer.
    const wtSample = (kind, pos, ph) => {
      const p = ph - Math.floor(ph);
      if (kind === 0) {
        const saw = 2 * p - 1;
        const sq = p < 0.5 ? 1 : -1;
        const tri = 1 - 4 * Math.abs(p - 0.5);
        return pos < 0.5 ? saw + (sq - saw) * pos * 2 : sq + (tri - sq) * (pos - 0.5) * 2;
      }
      if (kind === 1) {
        const fold = 1 + pos * 4;
        const base = Math.sin(Math.PI * 2 * p + pos * 3.1);
        const dig = Math.sin(Math.PI * 2 * p * (1 + Math.floor(pos * 3))) * 0.65;
        return Math.tanh((base * 0.6 + dig) * fold * 1.4) * 0.9;
      }
      if (kind === 2) {
        const saw = 2 * p - 1;
        const growl = Math.sin(Math.PI * 2 * p * (1 + pos * 5) + saw * (1 + pos * 2));
        return Math.tanh((saw * 0.65 + growl * 0.65) * (1.2 + pos * 2)) * 0.85;
      }
      const ratio = 1 + pos * 3.5;
      const mod = Math.sin(Math.PI * 2 * p * ratio) * pos * 2.4;
      return Math.sin(Math.PI * 2 * p + mod) * 0.85 + Math.sin(Math.PI * 2 * p * 2) * 0.15;
    };

    const filterMag = (type, u, cutoffU, res) => {
      const rel = u - cutoffU;
      const shape = clamp01(u);
      let mag;
      if (type === 0) mag = 1 / (1 + Math.pow(Math.max(0, rel + 0.62) / 0.24, 5.2));
      else if (type === 1) mag = 1 - 1 / (1 + Math.pow(Math.max(0, rel + 0.62) / 0.24, 5.2));
      else if (type === 2) mag = Math.exp(-Math.pow(rel / 0.17, 2));
      else mag = 1 - 0.86 * Math.exp(-Math.pow(rel / 0.14, 2));
      const peak = Math.exp(-Math.pow(rel / 0.11, 2)) * (0.35 + res * 1.05);
      return clampNum(mag * 0.82 + peak, 0, 1.32) * (type === 2 ? 0.95 : 1);
    };

    const waveCtx = waveCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    const lfoCtx = lfoCanvas.getContext('2d');
    let alive = true;
    let raf = 0;
    let t = 0;
    let frameNo = 0;
    let meterState = { active: false };

    const drawWavetable = () => {
      const ctx = waveCtx;
      if (!ctx) return;
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#12081f');
      bg.addColorStop(0.52, '#080511');
      bg.addColorStop(1, '#0c0a1d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.42, w * 0.6);
      const activePulse = meterState.active ? 0.2 + Math.sin(t * 6) * 0.05 : 0.1;
      glow.addColorStop(0, `rgba(244,114,182,${activePulse})`);
      glow.addColorStop(0.5, 'rgba(126,34,206,0.1)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(244,114,182,0.1)';
      ctx.lineWidth = 1;
      for (let x = 40; x < w; x += 55) {
        ctx.beginPath();
        ctx.moveTo(x, 24);
        ctx.lineTo(x, 176);
        ctx.stroke();
      }
      for (let y = 46; y <= 134; y += 22) {
        ctx.beginPath();
        ctx.moveTo(22, y);
        ctx.lineTo(w - 22, y);
        ctx.stroke();
      }

      const kind1 = idxOf('osc1Wave');
      const kind2 = idxOf('osc2Wave');
      const pos1 = clamp01(valOf('osc1Pos', 0.2));
      const pos2 = clamp01(valOf('osc2Pos', 0.35));
      const level1 = clamp01(valOf('osc1Level', 0.72));
      const level2 = clamp01(valOf('osc2Level', 0.55));
      const cutoff = valOf('cutoff', 2200);
      const res = clamp01(valOf('resonance', 0.28));
      const filterType = idxOf('filterType');

      const rowCount = 7;
      for (let r = 0; r < rowCount; r++) {
        const depth = r / (rowCount - 1);
        const halfSpan = 168 + r * 28;
        const x0 = w / 2 - halfSpan;
        const x1 = w / 2 + halfSpan;
        const baseY = 48 + r * 13;
        const amp = 22 + r * 5;
        const rowPos = clamp01(pos1 + (r - 3) * 0.065 + Math.sin(t * 0.7 + r * 0.8) * 0.02);
        const steps = 84;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const sample = wtSample(kind1, rowPos, u * 2 + t * (0.18 + r * 0.025) + r * 0.06);
          const y = baseY - sample * amp * (0.72 + level1 * 0.32);
          const x = x0 + u * (x1 - x0);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const fill = ctx.createLinearGradient(0, baseY - amp, 0, baseY + amp);
        const alpha = 0.035 + depth * 0.12;
        fill.addColorStop(0, `rgba(244,114,182,${alpha * 1.5})`);
        fill.addColorStop(0.55, `rgba(168,85,247,${alpha})`);
        fill.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.lineTo(x1, baseY + amp * 0.5);
        ctx.lineTo(x0, baseY + amp * 0.5);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const sample = wtSample(kind1, rowPos, u * 2 + t * (0.18 + r * 0.025) + r * 0.06);
          const y = baseY - sample * amp * (0.72 + level1 * 0.32);
          const x = x0 + u * (x1 - x0);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.save();
        ctx.shadowColor = r === rowCount - 1 ? '#f472b6' : '#a855f7';
        ctx.shadowBlur = 4 + depth * 10;
        ctx.strokeStyle = `rgba(${Math.round(167 + depth * 77)},${Math.round(139 - depth * 25)},${Math.round(250 - depth * 6)},${0.24 + depth * 0.68})`;
        ctx.lineWidth = 1.1 + depth * 1.7;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      }

      // Foreground osc 2 ghost trace for the dual-wavetable layer.
      if (level2 > 0.02) {
        const x0 = 38;
        const x1 = w - 38;
        const baseY = 145;
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const u = i / 96;
          const sample = wtSample(kind2, clamp01(pos2 + Math.sin(t * 0.6) * 0.025), u * 2 + t * 0.35);
          const x = x0 + u * (x1 - x0);
          const y = baseY - sample * 15 * (0.5 + level2 * 0.5);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = `rgba(103,232,249,${0.3 + level2 * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // Filter response strip.
      const fy = 184;
      const fh = 40;
      ctx.fillStyle = 'rgba(5,4,12,0.72)';
      ctx.fillRect(24, fy, w - 48, fh);
      ctx.strokeStyle = 'rgba(34,211,238,0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(24.5, fy + 0.5, w - 49, fh - 1);
      for (let i = 1; i < 4; i++) {
        const gx = 24 + ((w - 48) * i) / 4;
        ctx.beginPath();
        ctx.moveTo(gx, fy);
        ctx.lineTo(gx, fy + fh);
        ctx.stroke();
      }
      const cutoffU = clamp01(Math.log(Math.max(30, cutoff) / 30) / Math.log(18000 / 30));
      const curveY = fy + 12;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const mag = filterMag(filterType, u, cutoffU, res);
        const x = 24 + u * (w - 48);
        const y = curveY + (1 - Math.min(1, mag)) * (fh - 16);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 9;
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      const markerX = 24 + cutoffU * (w - 48);
      ctx.strokeStyle = 'rgba(251,191,36,0.85)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(markerX, fy + 3);
      ctx.lineTo(markerX, fy + fh - 3);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(markerX, curveY + 2, 3, 0, Math.PI * 2);
      ctx.fill();
      const scanU = (t * 0.17 + 0.04) % 1;
      const scanX = 24 + scanU * (w - 48);
      const scanMag = filterMag(filterType, scanU, cutoffU, res);
      const scanY = curveY + (1 - Math.min(1, scanMag)) * (fh - 16);
      ctx.strokeStyle = 'rgba(103,232,249,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(scanX, fy + 3);
      ctx.lineTo(scanX, fy + fh - 3);
      ctx.stroke();
      ctx.save();
      ctx.shadowColor = '#f0abfc';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#f5d0fe';
      ctx.beginPath();
      ctx.arc(scanX, scanY, 3.4 + Math.sin(t * 5) * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.font = '700 13px "Space Grotesk", system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f9a8d4';
      ctx.fillText('SERUMWAVE · 3D WAVETABLE', 24, 10);
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(`${labelOf('osc1Wave', 'TABLE').toUpperCase()} ${Math.round(pos1 * 100)}% + ${labelOf('osc2Wave', 'TABLE').toUpperCase()} ${Math.round(pos2 * 100)}%`, w - 24, 12);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`FILTER ${labelOf('filterType', 'LP').toUpperCase()} · ${fmtHz(cutoff)} · RES ${Math.round(res * 100)}%`, 32, fy + 4);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8ee8f5';
      ctx.fillText(`${meterState.active ? '● VOICE ACTIVE' : '○ READY · MIDI IN'}`, w - 32, fy + 4);
    };

    const drawFx = () => {
      const ctx = fxCtx;
      if (!ctx) return;
      const w = fxCanvas.width;
      const h = fxCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0c0718');
      bg.addColorStop(1, '#0d0b1c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const vals = [
        ['HYPER', clamp01(valOf('fxHyper', 0.32)), '#c084fc'],
        ['DIST', clamp01(valOf('fxDist', 0.12)), '#fb923c'],
        ['CHORUS', clamp01(valOf('fxChorus', 0.26)), '#22d3ee'],
        ['REVERB', clamp01(valOf('fxReverb', 0.24)), '#818cf8'],
      ];
      const xs = [74, 198, 322, 446];
      const cy = 58;
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(24, cy);
      ctx.lineTo(w - 24, cy);
      ctx.stroke();
      for (let n = 0; n < vals.length; n++) {
        const [name, value, color] = vals[n];
        const x = xs[n];
        const r = 32;
        if (n > 0) {
          ctx.strokeStyle = 'rgba(244,114,182,0.25)';
          ctx.beginPath();
          ctx.moveTo(xs[n - 1] + 14, cy);
          ctx.lineTo(x - 14, cy);
          ctx.stroke();
        }
        const pul = 0.55 + 0.45 * Math.sin(t * (2 + n * 0.7) + n);
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 10 + value * 18;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2 + value * 2;
        ctx.beginPath();
        ctx.arc(x, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        const inner = ctx.createRadialGradient(x, cy, 0, x, cy, r * 0.85);
        inner.addColorStop(0, `${color}44`);
        inner.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = inner;
        ctx.beginPath();
        ctx.arc(x, cy, r * 0.78 * (0.82 + value * 0.18), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(x + Math.cos(t * 2 + n) * 12, cy + Math.sin(t * 2.4 + n) * 12, 2.2 + value * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = color;
        ctx.fillText(name, x, cy + r + 6);
        ctx.fillStyle = 'rgba(253,242,248,0.8)';
        ctx.fillText(`${Math.round(value * 100)}%`, x, cy + r + 17);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f9a8d4';
      ctx.font = '700 12px "Space Grotesk", system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText('FX CHAIN · LIVE', 16, 8);
    };

    const drawLfo = () => {
      const ctx = lfoCtx;
      if (!ctx) return;
      const w = lfoCanvas.width;
      const h = lfoCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0c0717');
      bg.addColorStop(1, '#0a0a1a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const color = LFO_COLORS[activeLfo];
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        const x = (w / 8) * i;
        ctx.beginPath();
        ctx.moveTo(x, 28);
        ctx.lineTo(x, h - 18);
        ctx.stroke();
      }
      for (let i = 1; i < 4; i++) {
        const y = 28 + ((h - 46) * i) / 4;
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.lineTo(w - 16, y);
        ctx.stroke();
      }
      const midY = 28 + (h - 46) * 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(16, midY);
      ctx.lineTo(w - 16, midY);
      ctx.stroke();
      const shape = lfoState[activeLfo];
      const depth = clamp01(valOf(`lfo${activeLfo + 1}Depth`, 0.25));
      const maxAbs = Math.max(0.08, ...shape.map((v) => Math.abs(v)));
      const amp = (h - 46) * 0.43;
      const pts = shape.map((v, i) => ({
        x: 18 + (i / 15) * (w - 36),
        y: midY - (v / maxAbs) * depth * amp,
      }));
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.lineTo(pts[pts.length - 1].x, midY);
      ctx.lineTo(pts[0].x, midY);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, midY - amp, 0, midY + amp);
      fill.addColorStop(0, `${color}40`);
      fill.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
      pts.forEach((p, i) => {
        const hot = i === 0 || i === pts.length - 1;
        ctx.fillStyle = hot ? '#fff7fb' : color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      });
      const playX = 18 + ((t * 0.22) % 1) * (w - 36);
      const playU = (playX - 18) / (w - 36);
      const fIdx = playU * 15;
      const i0 = Math.floor(fIdx);
      const i1 = Math.min(15, i0 + 1);
      const frac = fIdx - i0;
      const playY = pts[i0].y + (pts[i1].y - pts[i0].y) * frac;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(playX, playY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 13px "Space Grotesk", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = color;
      ctx.fillText(`LFO ${activeLfo + 1} SHAPE · DRAG POINTS`, 18, 9);
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fce7f3';
      ctx.fillText(`RATE ${labelOf(`lfo${activeLfo + 1}Rate`, '—')} · TARGET ${labelOf(`lfo${activeLfo + 1}Target`, '—').toUpperCase()} · DEPTH ${Math.round(depth * 100)}%`, w - 18, 10);
    };

    // Draggable LFO shape editor.
    let lfoDragId = null;
    const lfoPointFromEvent = (ev) => {
      const rect = lfoCanvas.getBoundingClientRect();
      const u = clamp01((ev.clientX - rect.left) / Math.max(1, rect.width));
      const v = clamp01((ev.clientY - rect.top) / Math.max(1, rect.height));
      return { idx: Math.round(u * 15), val: clampNum(1 - v * 2.15, -1, 1) };
    };
    const lfoWrite = (ev) => {
      const pt = lfoPointFromEvent(ev);
      const shape = lfoState[activeLfo];
      shape[pt.idx] = pt.val;
      const maxAbs = Math.max(0.08, ...shape.map((v) => Math.abs(v)));
      const depthKnob = knobs.get(`lfo${activeLfo + 1}Depth`);
      if (depthKnob) depthKnob.setValue(clamp01(maxAbs), true);
      refreshStrip();
    };
    lfoCanvas.addEventListener('pointerdown', (ev) => {
      lfoDragId = ev.pointerId;
      try { lfoCanvas.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
      lfoWrite(ev);
      ev.preventDefault();
    });
    lfoCanvas.addEventListener('pointermove', (ev) => {
      if (lfoDragId !== ev.pointerId) return;
      lfoWrite(ev);
      ev.preventDefault();
    });
    const endLfoDrag = (ev) => {
      if (lfoDragId === ev.pointerId) lfoDragId = null;
    };
    lfoCanvas.addEventListener('pointerup', endLfoDrag);
    lfoCanvas.addEventListener('pointercancel', endLfoDrag);

    refreshStrip();
    const tick = () => {
      if (!alive) return;
      t += 0.016;
      try {
        const m = typeof node.getMeterState === 'function' ? node.getMeterState() : null;
        if (m && typeof m === 'object') meterState = m;
      } catch { /* meter unavailable */ }
      if (activeTab === 0) drawWavetable();
      else if (activeTab === 1) drawFx();
      else drawLfo();
      if (frameNo++ % 12 === 0) refreshStrip();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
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
