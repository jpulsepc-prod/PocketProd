/**
 * PocketProd VitalSpectral - local WAM 2.0 polyphonic spectral wavetable instrument.
 * Dual wavetable oscillators with spectral harmonic warp (Harmonic Stretch, Smear,
 * Formant Scale, Phase Disperse), 5-voice unison spread, dual filters and modulation routing.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#5ce1b9';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.vital-spectral',
  name: 'PocketProd VitalSpectral',
  vendor: 'PocketProd.',
  description: 'Dual wavetable polyphonic synth with spectral harmonic warp modes (Harmonic Stretch, Smear, Formant Scale, Phase Disperse), unison spread, dual filters and modulation routing.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['instrument', 'synth', 'wavetable', 'spectral', 'vital', 'polyphonic'],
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
const getVitalSpectralProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = Math.PI * 2;
  const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const VOICES = 10;
  const UNI = 5;
  const TABLE = 512;
  const HARM = 20;
  const WARP_NAMES = ['Off', 'Harmonic Stretch', 'Smear', 'Formant Scale', 'Phase Disperse'];
  const LFO_BEATS = [4, 2, 1, 0.5, 0.25, 1 / 3, 1 / 6];

  const baseAmp = (k, pos) => {
    const odd = k % 2 === 1;
    const saw = 1 / k;
    const sq = odd ? 1 / k : 0;
    const tri = odd ? 1 / (k * k) : 0;
    const sine = k === 1 ? 1 : 0;
    if (pos < 0.333) return saw + (sq - saw) * (pos / 0.333);
    if (pos < 0.666) return sq + (tri - sq) * ((pos - 0.333) / 0.333);
    return tri + (sine - tri) * ((pos - 0.666) / 0.334);
  };
  const seedNoise = (k, seed) => {
    const x = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const buildTable = (mode, amt, pos, seed) => {
    const table = new Float32Array(TABLE);
    const scale = Math.pow(2, amt * 1.8);
    const smearDepth = amt * 3.5;
    let maxAbs = 0;
    for (let i = 0; i < TABLE; i++) {
      const x = i / TABLE;
      let s = 0;
      for (let k = 1; k <= HARM; k++) {
        let amp = baseAmp(k, pos);
        let hk = k;
        let ph = 0;
        if (mode === 1) {
          hk = Math.pow(k, 1 + amt * 0.85);
          amp = amp / Math.pow(k, 0.35);
        } else if (mode === 2) {
          hk = k + (seedNoise(k, seed) - 0.5) * smearDepth;
          if (k > 1) amp *= 1 + (seedNoise(k + 7, seed) - 0.5) * amt * 0.9;
          ph = seedNoise(k + 3, seed) * amt * TAU;
        } else if (mode === 3) {
          const f1 = 4 * scale;
          const f2 = 11 * scale;
          const g1 = Math.exp(-((k - f1) * (k - f1)) / 6);
          const g2 = Math.exp(-((k - f2) * (k - f2)) / 12) * 0.7;
          amp *= 0.3 + 1.75 * g1 + 1.15 * g2;
        } else if (mode === 4) {
          ph = k * k * amt * 0.075 + seedNoise(k, seed) * amt * 0.8;
        }
        s += amp * Math.sin(TAU * hk * x + ph);
      }
      table[i] = s;
      const a = Math.abs(s);
      if (a > maxAbs) maxAbs = a;
    }
    const norm = maxAbs > 0.0001 ? 0.92 / maxAbs : 1;
    for (let i = 0; i < TABLE; i++) table[i] *= norm;
    return table;
  };
  const tableRead = (table, phase) => {
    const p = phase - Math.floor(phase);
    const idx = p * TABLE;
    const i0 = idx | 0;
    const fr = idx - i0;
    const a = table[i0 % TABLE];
    const b = table[(i0 + 1) % TABLE];
    return a + (b - a) * fr;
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

  class PocketProdVitalSpectralProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      const modRow = (n, srcDef, tgtDef, amtDef) => {
        const out = {};
        out[`mod${n}Source`] = C(`mod${n}Source`, `Route ${n} Source`, srcDef, ['Off', 'LFO 1', 'LFO 2', 'Env 2', 'Env 3']);
        out[`mod${n}Target`] = C(`mod${n}Target`, `Route ${n} Target`, tgtDef, ['Off', 'Cutoff 1', 'Cutoff 2', 'Pitch', 'WT Pos', 'Warp', 'Volume', 'Pan']);
        out[`mod${n}Amount`] = P(`mod${n}Amount`, `Route ${n} Amount`, amtDef, -1, 1);
        return out;
      };
      return Object.assign(
        {
          bpm: P('bpm', 'Tempo', 120, 60, 180, { units: 'BPM' }),
          osc1Pos: P('osc1Pos', 'Osc 1 Position', 0.35, 0, 1),
          osc1Warp: C('osc1Warp', 'Osc 1 Warp Mode', 1, WARP_NAMES),
          osc1WarpAmt: P('osc1WarpAmt', 'Osc 1 Warp Amount', 0.3, 0, 1),
          osc1Level: P('osc1Level', 'Osc 1 Level', 0.7, 0, 1),
          osc1Oct: C('osc1Oct', 'Osc 1 Octave', 2, ['-2', '-1', '0', '+1', '+2']),
          osc2Pos: P('osc2Pos', 'Osc 2 Position', 0.55, 0, 1),
          osc2Warp: C('osc2Warp', 'Osc 2 Warp Mode', 2, WARP_NAMES),
          osc2WarpAmt: P('osc2WarpAmt', 'Osc 2 Warp Amount', 0.35, 0, 1),
          osc2Level: P('osc2Level', 'Osc 2 Level', 0.55, 0, 1),
          osc2Oct: C('osc2Oct', 'Osc 2 Octave', 1, ['-2', '-1', '0', '+1', '+2']),
          uniDetune: P('uniDetune', 'Unison Detune', 0.3, 0, 1),
          uniSpread: P('uniSpread', 'Unison Spread', 0.7, 0, 1),
          f1Type: C('f1Type', 'Filter 1 Type', 0, ['Low Pass', 'Band Pass', 'High Pass', 'Notch']),
          f1Cutoff: P('f1Cutoff', 'Filter 1 Cutoff', 1800, 30, 18000, { units: 'Hz', exponent: 0.6 }),
          f1Res: P('f1Res', 'Filter 1 Resonance', 0.3, 0, 1),
          f2Type: C('f2Type', 'Filter 2 Type', 2, ['Low Pass', 'Band Pass', 'High Pass', 'Notch']),
          f2Cutoff: P('f2Cutoff', 'Filter 2 Cutoff', 5200, 30, 18000, { units: 'Hz', exponent: 0.6 }),
          f2Res: P('f2Res', 'Filter 2 Resonance', 0.2, 0, 1),
          filterRoute: C('filterRoute', 'Filter Routing', 1, ['Serial', 'Parallel']),
          filterMix: P('filterMix', 'Parallel Mix', 0.5, 0, 1),
          ampA: P('ampA', 'Amp Attack', 0.006, 0, 1),
          ampD: P('ampD', 'Amp Decay', 0.25, 0, 1),
          ampS: P('ampS', 'Amp Sustain', 0.75, 0, 1),
          ampR: P('ampR', 'Amp Release', 0.22, 0, 1),
          env2A: P('env2A', 'Mod Env 2 Attack', 0.005, 0, 1),
          env2D: P('env2D', 'Mod Env 2 Decay', 0.2, 0, 1),
          env2S: P('env2S', 'Mod Env 2 Sustain', 0.4, 0, 1),
          env2R: P('env2R', 'Mod Env 2 Release', 0.25, 0, 1),
          env3A: P('env3A', 'Mod Env 3 Attack', 0.02, 0, 1),
          env3D: P('env3D', 'Mod Env 3 Decay', 0.35, 0, 1),
          env3S: P('env3S', 'Mod Env 3 Sustain', 0.3, 0, 1),
          env3R: P('env3R', 'Mod Env 3 Release', 0.35, 0, 1),
          lfo1Rate: C('lfo1Rate', 'LFO 1 Rate', 2, ['1/1', '1/2', '1/4', '1/8', '1/16', '1/8T', '1/16T']),
          lfo1Shape: C('lfo1Shape', 'LFO 1 Shape', 0, ['Sine', 'Triangle', 'Saw Up', 'Square']),
          lfo2Rate: C('lfo2Rate', 'LFO 2 Rate', 3, ['1/1', '1/2', '1/4', '1/8', '1/16', '1/8T', '1/16T']),
          lfo2Shape: C('lfo2Shape', 'LFO 2 Shape', 1, ['Sine', 'Triangle', 'Saw Up', 'Square']),
          master: P('master', 'Master', 0.8, 0, 1),
        },
        modRow(1, 1, 1, 0.45),
        modRow(2, 2, 5, 0.25),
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
          env: [
            { stage: 0, level: 0 },
            { stage: 0, level: 0 },
            { stage: 0, level: 0 },
          ],
          f1: new Float32Array(4),
          f2: new Float32Array(4),
        });
      }
      this._age = 0;
      this._lfoPhase = new Float32Array(2);
      this._tables = [null, null, null, null];
      this._tableKey = ['', '', '', ''];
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
      target.f1.fill(0);
      target.f2.fill(0);
      for (let e = 0; e < 3; e++) {
        target.env[e].stage = 1;
        target.env[e].level = 0;
      }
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

    _getTable(slot, mode, amt, pos, seed) {
      const qAmt = Math.round(amt * 60) / 60;
      const qPos = Math.round(pos * 60) / 60;
      const key = `${mode}:${qAmt}:${qPos}:${seed}`;
      if (this._tableKey[slot] === key && this._tables[slot]) return this._tables[slot];
      this._tableKey[slot] = key;
      this._tables[slot] = buildTable(mode, qAmt, qPos, seed);
      return this._tables[slot];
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
      const o1Mode = clamp(Math.round(at('osc1Warp')), 0, 4);
      const o2Mode = clamp(Math.round(at('osc2Warp')), 0, 4);
      const o1Pos = clamp(at('osc1Pos'), 0, 1);
      const o2Pos = clamp(at('osc2Pos'), 0, 1);
      const o1WarpAmt = clamp(at('osc1WarpAmt'), 0, 1);
      const o2WarpAmt = clamp(at('osc2WarpAmt'), 0, 1);
      const o1Level = clamp(at('osc1Level'), 0, 1);
      const o2Level = clamp(at('osc2Level'), 0, 1);
      const o1Oct = Math.round(at('osc1Oct')) - 2;
      const o2Oct = Math.round(at('osc2Oct')) - 2;
      const uniDet = clamp(at('uniDetune'), 0, 1);
      const uniSpread = clamp(at('uniSpread'), 0, 1);
      const f1Type = clamp(Math.round(at('f1Type')), 0, 3);
      const f1CutBase = clamp(at('f1Cutoff'), 30, sr * 0.42);
      const f1Res = clamp(at('f1Res'), 0, 1);
      const f2Type = clamp(Math.round(at('f2Type')), 0, 3);
      const f2CutBase = clamp(at('f2Cutoff'), 30, sr * 0.42);
      const f2Res = clamp(at('f2Res'), 0, 1);
      const parallel = Math.round(at('filterRoute')) === 1;
      const filterMix = clamp(at('filterMix'), 0, 1);
      const envP = [
        [clamp(at('ampA'), 0, 1) * 1.5, clamp(at('ampD'), 0, 1) * 1.5, clamp(at('ampS'), 0, 1), clamp(at('ampR'), 0, 1) * 2],
        [clamp(at('env2A'), 0, 1) * 1.5, clamp(at('env2D'), 0, 1) * 1.5, clamp(at('env2S'), 0, 1), clamp(at('env2R'), 0, 1) * 2],
        [clamp(at('env3A'), 0, 1) * 1.5, clamp(at('env3D'), 0, 1) * 1.5, clamp(at('env3S'), 0, 1), clamp(at('env3R'), 0, 1) * 2],
      ];
      const lfoInc = [0, 0];
      const lfoShape = [clamp(Math.round(at('lfo1Shape')), 0, 3), clamp(Math.round(at('lfo2Shape')), 0, 3)];
      for (let k = 0; k < 2; k++) {
        const div = clamp(Math.round(at(`lfo${k + 1}Rate`)), 0, LFO_BEATS.length - 1);
        lfoInc[k] = ((bpm / 60) / LFO_BEATS[div]) / sr;
      }
      const mods = [];
      for (let m = 1; m <= 2; m++) {
        mods.push({
          src: clamp(Math.round(at(`mod${m}Source`)), 0, 4),
          tgt: clamp(Math.round(at(`mod${m}Target`)), 0, 7),
          amt: clamp(at(`mod${m}Amount`), -1, 1),
        });
      }
      const master = clamp(at('master'), 0, 1) * 0.62;
      const invUni = 1 / Math.sqrt(UNI);
      const detune = uniDet * 45;
      const q1 = 0.35 + f1Res * 12;
      const q2 = 0.35 + f2Res * 12;
      const voices = this._voices;
      const lfoPh = this._lfoPhase;
      const shapeLfo = (ph, shape) => {
        const x = ph - Math.floor(ph);
        if (shape === 1) return x < 0.5 ? 4 * x - 1 : 3 - 4 * x;
        if (shape === 2) return 2 * x - 1;
        if (shape === 3) return x < 0.5 ? 1 : -1;
        return Math.sin(TAU * x);
      };

      for (let n = startSample; n < endSample; n++) {
        for (let k = 0; k < 2; k++) {
          lfoPh[k] += lfoInc[k];
          if (lfoPh[k] >= 1) lfoPh[k] -= 1;
        }
        const lfo1 = shapeLfo(lfoPh[0], lfoShape[0]);
        const lfo2 = shapeLfo(lfoPh[1], lfoShape[1]);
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
          const srcVal = [0, lfo1, lfo2, e1, e2];
          const targetMod = [0, 0, 0, 0, 0, 0, 0, 0];
          for (let m = 0; m < 2; m++) {
            const md = mods[m];
            if (md.src === 0 || md.tgt === 0) continue;
            targetMod[md.tgt] += srcVal[md.src] * md.amt;
          }
          const cut1 = clamp(f1CutBase * Math.pow(2, targetMod[1] * 5), 25, sr * 0.44);
          const cut2 = clamp(f2CutBase * Math.pow(2, targetMod[2] * 5), 25, sr * 0.44);
          const g1 = Math.tan(Math.PI * cut1 / sr);
          const kQ1 = 1 / q1;
          const a11 = 1 / (1 + g1 * (g1 + kQ1));
          const a21 = g1 * a11;
          const a31 = g1 * a21;
          const g2 = Math.tan(Math.PI * cut2 / sr);
          const kQ2 = 1 / q2;
          const a12 = 1 / (1 + g2 * (g2 + kQ2));
          const a22 = g2 * a12;
          const a32 = g2 * a22;
          const pitchSemis = targetMod[3] * 12;
          const freq = v.freq * Math.pow(2, pitchSemis / 12);
          const wtPos1 = ((o1Pos + targetMod[4]) % 1 + 1) % 1;
          const wtPos2 = ((o2Pos + targetMod[4]) % 1 + 1) % 1;
          const wAmt1 = clamp(o1WarpAmt + targetMod[5], 0, 1);
          const wAmt2 = clamp(o2WarpAmt + targetMod[5], 0, 1);
          const tab1 = this._getTable(0, o1Mode, wAmt1, wtPos1, 1);
          const tab2 = this._getTable(1, o2Mode, wAmt2, wtPos2, 2);
          const base1 = freq * Math.pow(2, o1Oct);
          const base2 = freq * Math.pow(2, o2Oct);
          let vL = 0;
          let vR = 0;
          const panMod = targetMod[7];
          for (let u = 0; u < UNI; u++) {
            const spread = UNI > 1 ? (u / (UNI - 1)) * 2 - 1 : 0;
            const pan = clamp(spread * uniSpread * 0.95 + panMod, -1, 1);
            const gl = Math.cos((pan + 1) * Math.PI * 0.25);
            const gr = Math.sin((pan + 1) * Math.PI * 0.25);
            const det = Math.pow(2, (spread * detune) / 1200);
            v.ph1[u] += (base1 * det) / sr;
            if (v.ph1[u] >= 1) v.ph1[u] -= Math.floor(v.ph1[u]);
            v.ph2[u] += (base2 / det) / sr;
            if (v.ph2[u] >= 1) v.ph2[u] -= Math.floor(v.ph2[u]);
            const s = tableRead(tab1, v.ph1[u]) * o1Level + tableRead(tab2, v.ph2[u]) * o2Level * 0.8;
            vL += s * gl;
            vR += s * gr;
          }
          vL *= invUni;
          vR *= invUni;
          // Filter 1 (stereo SVF).
          let x1L = vL;
          let x1R = vR;
          let ic1L = v.f1[0];
          let ic2L = v.f1[1];
          let ic1R = v.f1[2];
          let ic2R = v.f1[3];
          let v3 = x1L - ic2L;
          let y1 = a11 * ic1L + a21 * v3;
          let y2 = ic2L + a21 * ic1L + a31 * v3;
          ic1L = 2 * y1 - ic1L;
          ic2L = 2 * y2 - ic2L;
          const f1L = f1Type === 0 ? y2 : f1Type === 1 ? y1 : f1Type === 2 ? x1L - kQ1 * y1 - y2 : x1L - kQ1 * y1;
          v3 = x1R - ic2R;
          y1 = a11 * ic1R + a21 * v3;
          y2 = ic2R + a21 * ic1R + a31 * v3;
          ic1R = 2 * y1 - ic1R;
          ic2R = 2 * y2 - ic2R;
          const f1R = f1Type === 0 ? y2 : f1Type === 1 ? y1 : f1Type === 2 ? x1R - kQ1 * y1 - y2 : x1R - kQ1 * y1;
          v.f1[0] = ic1L;
          v.f1[1] = ic2L;
          v.f1[2] = ic1R;
          v.f1[3] = ic2R;
          // Filter 2, fed by series signal or raw signal in parallel.
          const x2L = parallel ? vL : f1L;
          const x2R = parallel ? vR : f1R;
          ic1L = v.f2[0];
          ic2L = v.f2[1];
          ic1R = v.f2[2];
          ic2R = v.f2[3];
          v3 = x2L - ic2L;
          y1 = a12 * ic1L + a22 * v3;
          y2 = ic2L + a22 * ic1L + a32 * v3;
          ic1L = 2 * y1 - ic1L;
          ic2L = 2 * y2 - ic2L;
          const f2L = f2Type === 0 ? y2 : f2Type === 1 ? y1 : f2Type === 2 ? x2L - kQ2 * y1 - y2 : x2L - kQ2 * y1;
          v3 = x2R - ic2R;
          y1 = a12 * ic1R + a22 * v3;
          y2 = ic2R + a22 * ic1R + a32 * v3;
          ic1R = 2 * y1 - ic1R;
          ic2R = 2 * y2 - ic2R;
          const f2R = f2Type === 0 ? y2 : f2Type === 1 ? y1 : f2Type === 2 ? x2R - kQ2 * y1 - y2 : x2R - kQ2 * y1;
          v.f2[0] = ic1L;
          v.f2[1] = ic2L;
          v.f2[2] = ic1R;
          v.f2[3] = ic2R;
          const outVL = parallel ? f1L * (1 - filterMix) + f2L * filterMix : f2L;
          const outVR = parallel ? f1R * (1 - filterMix) + f2R * filterMix : f2R;
          const amp = e0 * v.vel * Math.max(0.05, 1 - Math.max(0, targetMod[6]) * 0.85);
          sumL += outVL * amp;
          sumR += outVR * amp;
        }
        let yl = Math.tanh(sumL * master * 1.3) * 0.9;
        let yr = Math.tanh(sumR * master * 1.3) * 0.9;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
      }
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

  if (!ModuleScope.PocketProdVitalSpectralProcessor) {
    ModuleScope.PocketProdVitalSpectralProcessor = PocketProdVitalSpectralProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdVitalSpectralProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdVitalSpectralProcessor;
};

class PocketProdVitalSpectralNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getVitalSpectralProcessor, moduleId);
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

export default class PocketProdVitalSpectralPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdVitalSpectralNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdVitalSpectralNode(this);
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
      console.warn('VitalSpectral GUI could not read parameters', err);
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
    const fmtAmt = (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`;
    const ACCENT = '#22d3ee';
    const LFO_COLORS = ['#22d3ee', '#fbbf24'];

    const plate = createFaceplate({
      title: 'VitalSpectral',
      subtitle: 'SPECTRAL WAVETABLE',
      tagline: 'Dark-neon spectral synth with animated 2D wavetable, dual filter response and draggable LFO shapes.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Init Saw', values: { bpm: 120, osc1Pos: 0, osc1Warp: 0, osc1WarpAmt: 0, osc1Level: 0.8, osc1Oct: 2, osc2Pos: 0.5, osc2Warp: 0, osc2WarpAmt: 0, osc2Level: 0, osc2Oct: 2, uniDetune: 0.08, uniSpread: 0.4, f1Type: 0, f1Cutoff: 12000, f1Res: 0.06, f2Type: 2, f2Cutoff: 14000, f2Res: 0.05, filterRoute: 0, filterMix: 0.5, ampA: 0.005, ampD: 0.3, ampS: 0.85, ampR: 0.18, env2A: 0.005, env2D: 0.2, env2S: 0.5, env2R: 0.25, env3A: 0.02, env3D: 0.35, env3S: 0.3, env3R: 0.35, lfo1Rate: 2, lfo1Shape: 0, lfo2Rate: 3, lfo2Shape: 1, mod1Source: 0, mod1Target: 0, mod1Amount: 0, mod2Source: 0, mod2Target: 0, mod2Amount: 0, master: 0.8 } },
        { name: 'Rage SuperLead', values: { bpm: 120, osc1Pos: 0.25, osc1Warp: 2, osc1WarpAmt: 0.45, osc1Level: 0.9, osc1Oct: 3, osc2Pos: 0.7, osc2Warp: 1, osc2WarpAmt: 0.5, osc2Level: 0.62, osc2Oct: 3, uniDetune: 0.4, uniSpread: 0.8, f1Type: 0, f1Cutoff: 6200, f1Res: 0.3, f2Type: 2, f2Cutoff: 7200, f2Res: 0.2, filterRoute: 1, filterMix: 0.5, ampA: 0.004, ampD: 0.2, ampS: 0.78, ampR: 0.22, env2A: 0.004, env2D: 0.2, env2S: 0.4, env2R: 0.25, env3A: 0.005, env3D: 0.25, env3S: 0.3, env3R: 0.3, lfo1Rate: 3, lfo1Shape: 0, lfo2Rate: 2, lfo2Shape: 1, mod1Source: 1, mod1Target: 1, mod1Amount: 0.22, mod2Source: 3, mod2Target: 6, mod2Amount: 0.15, master: 0.82 } },
        { name: 'Pluggnb Sine Bell', values: { bpm: 120, osc1Pos: 0.88, osc1Warp: 3, osc1WarpAmt: 0.35, osc1Level: 0.85, osc1Oct: 3, osc2Pos: 0.78, osc2Warp: 1, osc2WarpAmt: 0.3, osc2Level: 0.5, osc2Oct: 4, uniDetune: 0.14, uniSpread: 0.6, f1Type: 0, f1Cutoff: 9000, f1Res: 0.12, f2Type: 2, f2Cutoff: 11000, f2Res: 0.1, filterRoute: 1, filterMix: 0.45, ampA: 0.002, ampD: 0.24, ampS: 0.05, ampR: 0.32, env2A: 0.002, env2D: 0.18, env2S: 0.06, env2R: 0.3, env3A: 0.02, env3D: 0.25, env3S: 0.2, env3R: 0.3, lfo1Rate: 3, lfo1Shape: 0, lfo2Rate: 3, lfo2Shape: 1, mod1Source: 3, mod1Target: 4, mod1Amount: 0.4, mod2Source: 2, mod2Target: 5, mod2Amount: 0.18, master: 0.8 } },
        { name: 'Hyperpop Detune', values: { bpm: 120, osc1Pos: 0.5, osc1Warp: 4, osc1WarpAmt: 0.7, osc1Level: 0.85, osc1Oct: 3, osc2Pos: 0.3, osc2Warp: 2, osc2WarpAmt: 0.65, osc2Level: 0.72, osc2Oct: 3, uniDetune: 0.88, uniSpread: 0.95, f1Type: 0, f1Cutoff: 11500, f1Res: 0.22, f2Type: 2, f2Cutoff: 12500, f2Res: 0.15, filterRoute: 1, filterMix: 0.55, ampA: 0.003, ampD: 0.25, ampS: 0.8, ampR: 0.28, env2A: 0.005, env2D: 0.25, env2S: 0.45, env2R: 0.3, env3A: 0.02, env3D: 0.3, env3S: 0.3, env3R: 0.35, lfo1Rate: 4, lfo1Shape: 1, lfo2Rate: 2, lfo2Shape: 0, mod1Source: 1, mod1Target: 4, mod1Amount: 0.3, mod2Source: 2, mod2Target: 5, mod2Amount: 0.45, master: 0.82 } },
        { name: 'Sub Zero 808', values: { bpm: 120, osc1Pos: 0.02, osc1Warp: 0, osc1WarpAmt: 0.05, osc1Level: 0.9, osc1Oct: 1, osc2Pos: 0.05, osc2Warp: 1, osc2WarpAmt: 0.1, osc2Level: 0.35, osc2Oct: 1, uniDetune: 0.05, uniSpread: 0.2, f1Type: 0, f1Cutoff: 380, f1Res: 0.14, f2Type: 2, f2Cutoff: 2400, f2Res: 0.08, filterRoute: 0, filterMix: 0.45, ampA: 0.002, ampD: 0.3, ampS: 0.9, ampR: 0.06, env2A: 0.002, env2D: 0.22, env2S: 0.4, env2R: 0.15, env3A: 0.002, env3D: 0.2, env3S: 0.1, env3R: 0.2, lfo1Rate: 2, lfo1Shape: 0, lfo2Rate: 3, lfo2Shape: 1, mod1Source: 3, mod1Target: 1, mod1Amount: 0.28, mod2Source: 0, mod2Target: 0, mod2Amount: 0, master: 0.88 } },
        { name: 'Dark Pad Choir', values: { bpm: 120, osc1Pos: 0.7, osc1Warp: 3, osc1WarpAmt: 0.45, osc1Level: 0.7, osc1Oct: 2, osc2Pos: 0.8, osc2Warp: 2, osc2WarpAmt: 0.45, osc2Level: 0.62, osc2Oct: 2, uniDetune: 0.52, uniSpread: 0.9, f1Type: 0, f1Cutoff: 1050, f1Res: 0.18, f2Type: 2, f2Cutoff: 4800, f2Res: 0.12, filterRoute: 1, filterMix: 0.5, ampA: 0.55, ampD: 0.55, ampS: 0.86, ampR: 0.75, env2A: 0.5, env2D: 0.55, env2S: 0.55, env2R: 0.6, env3A: 0.45, env3D: 0.6, env3S: 0.5, env3R: 0.6, lfo1Rate: 0, lfo1Shape: 0, lfo2Rate: 2, lfo2Shape: 1, mod1Source: 1, mod1Target: 1, mod1Amount: 0.25, mod2Source: 4, mod2Target: 5, mod2Amount: 0.3, master: 0.78 } },
        { name: 'Acid Squelch', values: { bpm: 120, osc1Pos: 0.12, osc1Warp: 1, osc1WarpAmt: 0.65, osc1Level: 0.92, osc1Oct: 2, osc2Pos: 0.15, osc2Warp: 0, osc2WarpAmt: 0.2, osc2Level: 0.15, osc2Oct: 2, uniDetune: 0.05, uniSpread: 0.25, f1Type: 0, f1Cutoff: 300, f1Res: 0.88, f2Type: 1, f2Cutoff: 1800, f2Res: 0.2, filterRoute: 0, filterMix: 0.3, ampA: 0.002, ampD: 0.22, ampS: 0.62, ampR: 0.1, env2A: 0.002, env2D: 0.1, env2S: 0.04, env2R: 0.15, env3A: 0.02, env3D: 0.2, env3S: 0.2, env3R: 0.3, lfo1Rate: 5, lfo1Shape: 0, lfo2Rate: 3, lfo2Shape: 2, mod1Source: 3, mod1Target: 1, mod1Amount: 0.9, mod2Source: 2, mod2Target: 5, mod2Amount: 0.3, master: 0.78 } },
        { name: 'Lush Pad', values: { bpm: 120, osc1Pos: 0.3, osc1Warp: 1, osc1WarpAmt: 0.4, osc1Level: 0.72, osc1Oct: 2, osc2Pos: 0.6, osc2Warp: 2, osc2WarpAmt: 0.4, osc2Level: 0.6, osc2Oct: 2, uniDetune: 0.55, uniSpread: 0.9, f1Type: 0, f1Cutoff: 1400, f1Res: 0.25, f2Type: 2, f2Cutoff: 6000, f2Res: 0.15, filterRoute: 1, filterMix: 0.5, ampA: 0.4, ampD: 0.5, ampS: 0.82, ampR: 0.55, env2A: 0.35, env2D: 0.5, env2S: 0.45, env2R: 0.25, env3A: 0.02, env3D: 0.35, env3S: 0.3, env3R: 0.35, lfo1Rate: 2, lfo1Shape: 0, lfo2Rate: 3, lfo2Shape: 1, mod1Source: 1, mod1Target: 1, mod1Amount: 0.25, mod2Source: 2, mod2Target: 5, mod2Amount: 0.3, master: 0.78 } },
        { name: 'Morph Motion', values: { bpm: 120, osc1Pos: 0.4, osc1Warp: 4, osc1WarpAmt: 0.7, osc1Level: 0.75, osc1Oct: 2, osc2Pos: 0.5, osc2Warp: 3, osc2WarpAmt: 0.55, osc2Level: 0.6, osc2Oct: 3, uniDetune: 0.42, uniSpread: 0.85, f1Type: 0, f1Cutoff: 1900, f1Res: 0.45, f2Type: 1, f2Cutoff: 4200, f2Res: 0.3, filterRoute: 1, filterMix: 0.55, ampA: 0.12, ampD: 0.35, ampS: 0.75, ampR: 0.45, env2A: 0.005, env2D: 0.2, env2S: 0.4, env2R: 0.25, env3A: 0.02, env3D: 0.35, env3S: 0.3, env3R: 0.35, lfo1Rate: 2, lfo1Shape: 0, lfo2Rate: 3, lfo2Shape: 1, mod1Source: 1, mod1Target: 4, mod1Amount: 0.5, mod2Source: 2, mod2Target: 6, mod2Amount: -0.25, master: 0.78 } },
        { name: 'Glass Pluck', values: { bpm: 120, osc1Pos: 0.65, osc1Warp: 3, osc1WarpAmt: 0.5, osc1Level: 0.78, osc1Oct: 3, osc2Pos: 0.25, osc2Warp: 1, osc2WarpAmt: 0.3, osc2Level: 0.4, osc2Oct: 2, uniDetune: 0.22, uniSpread: 0.75, f1Type: 0, f1Cutoff: 3400, f1Res: 0.36, f2Type: 2, f2Cutoff: 7200, f2Res: 0.2, filterRoute: 1, filterMix: 0.5, ampA: 0.005, ampD: 0.16, ampS: 0.06, ampR: 0.3, env2A: 0.005, env2D: 0.18, env2S: 0.1, env2R: 0.25, env3A: 0.02, env3D: 0.35, env3S: 0.3, env3R: 0.35, lfo1Rate: 2, lfo1Shape: 0, lfo2Rate: 3, lfo2Shape: 1, mod1Source: 3, mod1Target: 1, mod1Amount: 0.65, mod2Source: 2, mod2Target: 5, mod2Amount: 0.35, master: 0.8 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-vt');
    root.style.background = 'radial-gradient(120% 95% at 82% 0%, rgba(34,211,238,0.26), transparent 56%), radial-gradient(95% 70% at 12% 4%, rgba(124,58,237,0.3), transparent 60%), linear-gradient(160deg, #07131c 0%, #060912 52%, #0a1020 100%)';
    root.style.borderColor = 'rgba(34,211,238,0.28)';
    root.style.setProperty('--wgk-ink', '#ecfeff');
    root.style.setProperty('--wgk-ink-soft', '#9db9c9');
    root.style.setProperty('--wgk-line', 'rgba(34,211,238,0.2)');
    root.style.setProperty('--wgk-inset', 'rgba(4,9,17,0.55)');
    root.style.setProperty('--wgk-value-bg', 'rgba(4,8,15,0.88)');

    ensureGuiStyles(
      'pp-vt-style',
      `.pp-vt .pp-wgk-title{letter-spacing:0.08em;text-shadow:0 0 16px rgba(34,211,238,0.48);}
.pp-vt .pp-wgk-kicker{color:#a78bfa;}
.pp-vt .pp-wgk-subtitle{color:#fbbf24;text-shadow:0 0 10px rgba(251,191,36,0.32);}
.pp-vt .pp-wgk-tagline{color:#a8c1d2;}
.pp-vt-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(34,211,238,0.26);background:linear-gradient(90deg, rgba(34,211,238,0.08), rgba(167,139,250,0.08));font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-vt-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#cffafe;letter-spacing:0.02em;}
.pp-vt-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.06em;}
.pp-vt-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(34,211,238,0.24);background:#050b13;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 22px rgba(0,0,0,0.46);}
.pp-vt-lfo-canvas{touch-action:none;cursor:crosshair;}
.pp-vt-tabs .pp-wgk-btn{min-height:38px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;background:linear-gradient(180deg, rgba(34,211,238,0.08), rgba(0,0,0,0.24));}
.pp-vt-card{display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px;border-radius:11px;border:1px solid rgba(34,211,238,0.18);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.2));box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);box-sizing:border-box;}
.pp-vt-cardtitle{display:flex;align-items:center;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;letter-spacing:0.11em;text-transform:uppercase;line-height:1.3;min-width:0;}
.pp-vt-cardtitle::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;}
.pp-vt-hint{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;letter-spacing:0.05em;color:#7193a6;line-height:1.45;}
@media (max-width:460px){.pp-vt .pp-vt-oscgrid{grid-template-columns:minmax(0,1fr) !important;}}.pp-vt .pp-vt-oscgrid>*{min-width:0;}
@media (max-width:350px){.pp-vt .pp-wgk-title-wrap{flex-basis:100%;}.pp-vt .pp-wgk-subtitle{text-align:left;}}`,
    );

    const knobs = new Map();
    const rows = new Map();
    const addKnob = (parent, id, opts = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      if (opts.format) info.format = opts.format;
      const knob = createKnob(node, info, initial(id), {
        accent: opts.accent || ACCENT,
        size: opts.size || 56,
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
          if (opts.after) opts.after(index);
          refreshStrip();
        },
      });
      rows.set(id, row);
      if (opts.className) row.el.classList.add(opts.className);
      parent.appendChild(row.el);
      return row;
    };
    const valOf = (id) => {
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
    strip.className = 'pp-vt-strip';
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
    waveCanvas.height = 224;
    waveCanvas.className = 'pp-vt-canvas';
    waveCanvas.setAttribute('aria-label', 'VitalSpectral animated 2D wavetable visualizer');
    oscPanel.appendChild(waveCanvas);

    oscPanel.appendChild(createSectionTitle('Wavetable Oscillators'));
    const oscGrid = createGrid(2, { gap: '7px', narrowCols: 1 });
    oscGrid.classList.add('pp-vt-oscgrid');
    const makeOscCard = (n, color) => {
      const card = document.createElement('div');
      card.className = 'pp-vt-card';
      const title = document.createElement('div');
      title.className = 'pp-vt-cardtitle';
      title.style.color = color;
      title.textContent = `OSC ${n} · SPECTRAL`;
      card.appendChild(title);
      addRow(card, `osc${n}Warp`, { accent: color, columns: 2, label: `Osc ${n} Warp Mode` });
      const kg = createGrid(3, { gap: '5px 4px', narrowCols: 2 });
      addKnob(kg, `osc${n}Pos`, { accent: color, format: fmtPct, size: 52, label: 'Position' });
      addKnob(kg, `osc${n}WarpAmt`, { accent: color, format: fmtPct, size: 52, label: 'Warp' });
      addKnob(kg, `osc${n}Level`, { accent: color, format: fmtPct, size: 52, label: 'Level' });
      card.appendChild(kg);
      addRow(card, `osc${n}Oct`, { accent: color, columns: 5, variant: 'segment', label: `Osc ${n} Octave` });
      oscGrid.appendChild(card);
    };
    makeOscCard(1, '#22d3ee');
    makeOscCard(2, '#a78bfa');
    oscPanel.appendChild(oscGrid);

    const uniCard = document.createElement('div');
    uniCard.className = 'pp-vt-card';
    const uniTitle = document.createElement('div');
    uniTitle.className = 'pp-vt-cardtitle';
    uniTitle.style.color = '#f472b6';
    uniTitle.textContent = 'SPECTRAL UNISON + OUTPUT';
    uniCard.appendChild(uniTitle);
    const uniGrid = createGrid(3, { gap: '6px 4px', narrowCols: 2 });
    addKnob(uniGrid, 'uniDetune', { accent: '#f472b6', format: fmtCt, size: 56 });
    addKnob(uniGrid, 'uniSpread', { accent: '#f472b6', format: fmtPct, size: 56 });
    addKnob(uniGrid, 'master', { accent: '#fef3c7', format: fmtPct, size: 56 });
    uniCard.appendChild(uniGrid);
    oscPanel.appendChild(uniCard);

    // ---------------- FX tab ----------------
    const filterCanvas = document.createElement('canvas');
    filterCanvas.width = 520;
    filterCanvas.height = 190;
    filterCanvas.className = 'pp-vt-canvas';
    filterCanvas.setAttribute('aria-label', 'VitalSpectral dual filter response visualizer');
    fxPanel.appendChild(filterCanvas);
    fxPanel.appendChild(createSectionTitle('Dual Filters'));
    const filtGrid = createGrid(2, { gap: '7px', narrowCols: 1 });
    const makeFilterCard = (n, color) => {
      const card = document.createElement('div');
      card.className = 'pp-vt-card';
      const title = document.createElement('div');
      title.className = 'pp-vt-cardtitle';
      title.style.color = color;
      title.textContent = `FILTER ${n}`;
      card.appendChild(title);
      addRow(card, `f${n}Type`, { accent: color, columns: 2, label: `Filter ${n} Type` });
      const kg = createGrid(2, { gap: '5px' });
      addKnob(kg, `f${n}Cutoff`, { accent: color, format: fmtHz, size: 56, label: 'Cutoff' });
      addKnob(kg, `f${n}Res`, { accent: color, format: fmtPct, size: 56, label: 'Res' });
      card.appendChild(kg);
      filtGrid.appendChild(card);
    };
    makeFilterCard(1, '#22d3ee');
    makeFilterCard(2, '#fbbf24');
    fxPanel.appendChild(filtGrid);

    const routeCard = document.createElement('div');
    routeCard.className = 'pp-vt-card';
    const routeTitle = document.createElement('div');
    routeTitle.className = 'pp-vt-cardtitle';
    routeTitle.style.color = '#e2e8f0';
    routeTitle.textContent = 'FILTER ROUTING';
    routeCard.appendChild(routeTitle);
    addRow(routeCard, 'filterRoute', { accent: '#e2e8f0', columns: 2 });
    const routeGrid = createGrid(3, { gap: '6px' });
    addKnob(routeGrid, 'filterMix', { accent: '#e2e8f0', format: fmtPct, size: 54, label: 'Mix' });
    routeCard.appendChild(routeGrid);
    fxPanel.appendChild(routeCard);

    fxPanel.appendChild(createSectionTitle('Envelopes'));
    const envDefs = [
      ['AMP ENVELOPE', 'amp', '#22d3ee'],
      ['MOD ENVELOPE 2', 'env2', '#a78bfa'],
      ['MOD ENVELOPE 3', 'env3', '#fbbf24'],
    ];
    envDefs.forEach(([label, pre, color]) => {
      const card = document.createElement('div');
      card.className = 'pp-vt-card';
      const title = document.createElement('div');
      title.className = 'pp-vt-cardtitle';
      title.style.color = color;
      title.textContent = label;
      card.appendChild(title);
      const eg = createGrid(4, { gap: '5px 4px', narrowCols: 2 });
      const rows4 = [['Attack', 'A', fmtTime], ['Decay', 'D', fmtTime], ['Sustain', 'S', fmtPct], ['Release', 'R', fmtTime]];
      rows4.forEach(([name, suffix, fmt]) => addKnob(eg, `${pre}${suffix}`, { accent: color, format: fmt, size: 50, label: name }));
      card.appendChild(eg);
      fxPanel.appendChild(card);
    });

    // ---------------- MATRIX tab ----------------
    const lfoCustom = [null, null];
    let activeLfo = 0;
    const lfoPanels = [];
    const lfoSelector = createButtonRow(['LFO 1', 'LFO 2'], 0, {
      accent: '#f472b6',
      variant: 'pill',
      columns: 2,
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
    lfoCanvas.className = 'pp-vt-canvas pp-vt-lfo-canvas';
    lfoCanvas.setAttribute('aria-label', 'Draggable vital LFO shape editor');
    matPanel.appendChild(lfoCanvas);
    const lfoHint = document.createElement('div');
    lfoHint.className = 'pp-vt-hint';
    lfoHint.textContent = 'DRAG THE SHAPE POINTS · RELEASE TO SNAP TO THE NEAREST LFO SHAPE · SELECT LFO 1 / 2 ABOVE';
    matPanel.appendChild(lfoHint);
    for (let n = 1; n <= 2; n++) {
      const card = document.createElement('div');
      card.className = 'pp-vt-card';
      card.style.display = n === 1 ? '' : 'none';
      const color = LFO_COLORS[n - 1];
      const title = document.createElement('div');
      title.className = 'pp-vt-cardtitle';
      title.style.color = color;
      title.textContent = `LFO ${n} · TEMPO SYNC`;
      card.appendChild(title);
      addRow(card, `lfo${n}Shape`, { accent: color, columns: 4, label: `LFO ${n} Shape`, after: () => { lfoCustom[n - 1] = null; } });
      addRow(card, `lfo${n}Rate`, { accent: color, columns: 4, label: `LFO ${n} Rate` });
      lfoPanels.push(card);
      matPanel.appendChild(card);
    }
    const bpmCard = document.createElement('div');
    bpmCard.className = 'pp-vt-card';
    const bpmTitle = document.createElement('div');
    bpmTitle.className = 'pp-vt-cardtitle';
    bpmTitle.style.color = '#5ce1b9';
    bpmTitle.textContent = 'GLOBAL TEMPO / MATRIX';
    bpmCard.appendChild(bpmTitle);
    const bpmGrid = createGrid(2, { gap: '6px' });
    addKnob(bpmGrid, 'bpm', { accent: '#5ce1b9', format: (v) => `${Math.round(v)} BPM`, size: 56 });
    bpmCard.appendChild(bpmGrid);
    matPanel.appendChild(bpmCard);

    matPanel.appendChild(createSectionTitle('Modulation Routes'));
    const routeDefs = [1, 2];
    routeDefs.forEach((n) => {
      const card = document.createElement('div');
      card.className = 'pp-vt-card';
      const color = n === 1 ? '#22d3ee' : '#a78bfa';
      const title = document.createElement('div');
      title.className = 'pp-vt-cardtitle';
      title.style.color = color;
      title.textContent = `ROUTE ${n}`;
      card.appendChild(title);
      addRow(card, `mod${n}Source`, { accent: color, columns: 3, label: `Route ${n} Source` });
      addRow(card, `mod${n}Target`, { accent: color, columns: 4, label: `Route ${n} Target` });
      const kg = createGrid(2, { gap: '6px' });
      addKnob(kg, `mod${n}Amount`, { accent: color, format: fmtAmt, size: 56, label: 'Amount' });
      card.appendChild(kg);
      matPanel.appendChild(card);
    });

    const panels = [oscPanel, fxPanel, matPanel];
    body.appendChild(oscPanel);
    body.appendChild(fxPanel);
    body.appendChild(matPanel);
    let activeTab = 0;
    const tabRow = createButtonRow(['OSC', 'FX', 'MATRIX'], 0, {
      accent: '#22d3ee',
      variant: 'segment',
      columns: 3,
      ariaLabel: 'VitalSpectral tabs',
      onChange: (index) => setTab(index),
    });
    tabRow.el.classList.add('pp-vt-tabs');
    body.insertBefore(tabRow.el, oscPanel);
    function setTab(index) {
      activeTab = index;
      panels.forEach((panel, i) => {
        panel.style.display = i === activeTab ? 'flex' : 'none';
      });
      refreshStrip();
    }

    function refreshStrip() {
      const w1 = labelOf('osc1Warp', 'Harmonic Stretch');
      const w2 = labelOf('osc2Warp', 'Smear');
      const route = labelOf('filterRoute', 'Parallel');
      const lfoN = activeLfo + 1;
      const shape = labelOf(`lfo${lfoN}Shape`, 'Sine');
      const rate = labelOf(`lfo${lfoN}Rate`, '1/4');
      stripMain.textContent = `OSC1 ${w1.toUpperCase()} ${fmtPct(valOf('osc1WarpAmt'))} · OSC2 ${w2.toUpperCase()} ${fmtPct(valOf('osc2WarpAmt'))} · ${route.toUpperCase()}`;
      stripTag.textContent = `LFO ${lfoN} ${shape.toUpperCase()} · ${rate} · ${Math.round(valOf('bpm'))} BPM`;
    }

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id || !infos.has(data.id)) return;
      const info = infos.get(data.id);
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      if (knobs.has(data.id)) knobs.get(data.id).setFromCode(value);
      if (rows.has(data.id)) {
        rows.get(data.id).setIndex(Math.round(value));
        const m = /^lfo([12])Shape$/.exec(data.id);
        if (m) lfoCustom[Number(m[1]) - 1] = null;
      }
      refreshStrip();
    };
    node.addEventListener('wam-automation', onAutomation);

    const warpSample = (pos, warp, amt, ph) => {
      const p = ph - Math.floor(ph);
      const base = Math.sin(Math.PI * 2 * p) * 0.68 + Math.sin(Math.PI * 2 * p * 2 + pos * 3.2) * 0.2 + Math.sin(Math.PI * 2 * p * 3 + pos * 5.1) * 0.1;
      let s = base;
      if (warp === 1) s = Math.sin(Math.PI * 2 * p + amt * Math.sin(Math.PI * 2 * p * 3 + pos * 2.2) * 1.3);
      else if (warp === 2) s = Math.tanh(base * (1 + amt * 4.2) * (0.65 + pos * 1.1));
      else if (warp === 3) s = Math.sin(Math.PI * 2 * p + Math.sin(Math.PI * 2 * p * 5 + pos * 4) * amt * 2.1);
      else if (warp === 4) s = Math.sin(Math.PI * 2 * p + Math.sin(Math.PI * 2 * p * 2 + Math.sin(Math.PI * 2 * p * 3) * amt * 2) * amt * 2);
      return clampNum(s * 0.92, -1, 1);
    };

    const filterShape = (type, u, cutoffU, res) => {
      const rel = u - cutoffU;
      let mag;
      if (type === 0) mag = 1 / (1 + Math.pow(Math.max(0, rel + 0.62) / 0.24, 5.2));
      else if (type === 1) mag = Math.exp(-Math.pow(rel / 0.16, 2));
      else if (type === 2) mag = 1 - 1 / (1 + Math.pow(Math.max(0, rel + 0.62) / 0.24, 5.2));
      else mag = 1 - 0.86 * Math.exp(-Math.pow(rel / 0.14, 2));
      const peak = Math.exp(-Math.pow(rel / 0.11, 2)) * (0.3 + res * 1.05);
      return clampNum(mag * 0.8 + peak, 0, 1.32);
    };

    const waveCtx = waveCanvas.getContext('2d');
    const filterCtx = filterCanvas.getContext('2d');
    const lfoCtx = lfoCanvas.getContext('2d');
    let alive = true;
    let raf = 0;
    let t = 0;
    let frameNo = 0;
    let meterState = { active: false };

    const drawWaves = () => {
      const ctx = waveCtx;
      if (!ctx) return;
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#081420');
      bg.addColorStop(0.52, '#050a12');
      bg.addColorStop(1, '#080d1c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w * 0.42, h * 0.5, 20, w * 0.42, h * 0.5, w * 0.6);
      const pulse = meterState.active ? 0.19 + Math.sin(t * 6) * 0.05 : 0.11;
      glow.addColorStop(0, `rgba(34,211,238,${pulse})`);
      glow.addColorStop(0.55, 'rgba(124,58,237,0.1)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const pos1 = clamp01(valOf('osc1Pos'));
      const pos2 = clamp01(valOf('osc2Pos'));
      const warp1 = idxOf('osc1Warp');
      const warp2 = idxOf('osc2Warp');
      const amt1 = clamp01(valOf('osc1WarpAmt'));
      const amt2 = clamp01(valOf('osc2WarpAmt'));
      const level1 = clamp01(valOf('osc1Level'));
      const level2 = clamp01(valOf('osc2Level'));
      const midY = 108;
      const amp = 56;

      // Spectral harmonic bars backdrop.
      const bars = 34;
      for (let i = 0; i < bars; i++) {
        const u = i / (bars - 1);
        const bump = Math.exp(-Math.pow((u - (0.2 + pos1 * 0.5)) / 0.22, 2));
        const wobble = 0.55 + 0.45 * Math.sin(t * (1.7 + i * 0.11) + i * 0.6 + pos2 * 4);
        const bh = 14 + (bump * 64 + 22 * Math.pow(1 - u, 1.8)) * (0.55 + 0.45 * wobble) * (0.5 + (amt1 + amt2) * 0.35);
        const x = 28 + u * (w - 56);
        const grad = ctx.createLinearGradient(0, midY - bh, 0, midY + bh);
        grad.addColorStop(0, 'rgba(34,211,238,0.22)');
        grad.addColorStop(0.5, 'rgba(167,139,250,0.12)');
        grad.addColorStop(1, 'rgba(251,191,36,0.04)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - 3, midY - bh, 6, bh * 2);
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.055)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        const x = (w / 8) * i;
        ctx.beginPath();
        ctx.moveTo(x, 30);
        ctx.lineTo(x, h - 24);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(18, midY);
      ctx.lineTo(w - 18, midY);
      ctx.stroke();

      // Ghost morph frames for the wavetable.
      for (let g = 3; g >= 0; g--) {
        const gPos = clamp01(pos1 + (g - 1.5) * 0.09);
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const u = i / 100;
          const sample = warpSample(gPos, warp1, amt1, u * 2 + t * 0.35);
          const x = 24 + u * (w - 48);
          const y = midY - sample * amp * (0.38 + level1 * 0.36) * (0.8 + g * 0.07);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(34,211,238,${0.13 - g * 0.025})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      const drawTrace = (pos, warp, amt, level, color, phaseBoost, glowColor) => {
        const pts = [];
        for (let i = 0; i <= 150; i++) {
          const u = i / 150;
          const sample = warpSample(pos, warp, amt, u * 2 + t * (0.4 + phaseBoost));
          pts.push({ x: 24 + u * (w - 48), y: midY - sample * amp * (0.45 + level * 0.55) });
        }
        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.lineTo(w - 24, midY);
        ctx.lineTo(24, midY);
        ctx.closePath();
        const fill = ctx.createLinearGradient(0, midY - amp, 0, midY + amp);
        fill.addColorStop(0, `${color}2e`);
        fill.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.save();
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 12;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
      };
      drawTrace(clamp01(pos2 + Math.sin(t * 0.6) * 0.02), warp2, amt2, level2, '#a78bfa', 0.16, '#a78bfa');
      drawTrace(clamp01(pos1 + Math.sin(t * 0.45) * 0.015), warp1, amt1, level1, '#22d3ee', 0.28, '#22d3ee');

      ctx.font = '700 13px "Space Grotesk", system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#67e8f9';
      ctx.fillText('VITALSPECTRAL · 2D WAVETABLE', 24, 10);
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#c4b5fd';
      ctx.fillText(`OSC1 ${labelOf('osc1Warp', 'WARP').toUpperCase()} · OSC2 ${labelOf('osc2Warp', 'WARP').toUpperCase()}`, w - 24, 12);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`UNISON ${Math.round(valOf('uniDetune') * 50)} ct · SPREAD ${fmtPct(valOf('uniSpread'))} · MASTER ${fmtPct(valOf('master'))}`, 24, h - 20);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8ee8f5';
      ctx.fillText(meterState.active ? '● VOICE ACTIVE' : '○ READY · SPECTRAL', w - 24, h - 20);
    };

    const drawFilters = () => {
      const ctx = filterCtx;
      if (!ctx) return;
      const w = filterCanvas.width;
      const h = filterCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#07131f');
      bg.addColorStop(0.55, '#050a12');
      bg.addColorStop(1, '#0b0d1d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const plot = { x: 26, y: 34, w: w - 52, h: h - 68 };
      ctx.fillStyle = 'rgba(255,255,255,0.022)';
      ctx.fillRect(plot.x, plot.y, plot.w, plot.h);
      ctx.strokeStyle = 'rgba(34,211,238,0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const x = plot.x + (plot.w * i) / 4;
        ctx.beginPath();
        ctx.moveTo(x, plot.y);
        ctx.lineTo(x, plot.y + plot.h);
        ctx.stroke();
      }
      for (let i = 0; i <= 4; i++) {
        const y = plot.y + (plot.h * i) / 4;
        ctx.beginPath();
        ctx.moveTo(plot.x, y);
        ctx.lineTo(plot.x + plot.w, y);
        ctx.stroke();
      }
      const t1 = idxOf('f1Type');
      const t2 = idxOf('f2Type');
      const c1 = valOf('f1Cutoff');
      const c2 = valOf('f2Cutoff');
      const r1 = clamp01(valOf('f1Res'));
      const r2 = clamp01(valOf('f2Res'));
      const u1 = clamp01(Math.log(Math.max(30, c1) / 30) / Math.log(18000 / 30));
      const u2 = clamp01(Math.log(Math.max(30, c2) / 30) / Math.log(18000 / 30));
      const route = idxOf('filterRoute');
      const mix = clamp01(valOf('filterMix'));

      const samples = 120;
      const m1s = [];
      const m2s = [];
      const comb = [];
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const m1 = filterShape(t1, u, u1, r1);
        const m2 = filterShape(t2, u, u2, r2);
        m1s.push(m1);
        m2s.push(m2);
        comb.push(route === 0 ? clampNum(m1 * m2 * 1.15, 0, 1.32) : clampNum(m1 * (1 - mix) + m2 * mix, 0, 1.32));
      }
      const trace = (arr, color, width, glow) => {
        ctx.save();
        ctx.beginPath();
        arr.forEach((v, i) => {
          const x = plot.x + (i / samples) * plot.w;
          const y = plot.y + plot.h - Math.min(1.25, v) * plot.h * 0.78 - 4;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        if (glow) {
          ctx.shadowColor = glow;
          ctx.shadowBlur = 10;
        }
        ctx.stroke();
        ctx.restore();
      };
      trace(m1s, 'rgba(34,211,238,0.62)', 1.6, '#22d3ee');
      trace(m2s, 'rgba(251,191,36,0.62)', 1.6, '#fbbf24');
      trace(comb, '#f8fafc', 2.2, '#e2e8f0');

      const scanU = (t * 0.16 + 0.05) % 1;
      const scanX = plot.x + scanU * plot.w;
      const scanIdx = Math.min(samples, Math.round(scanU * samples));
      const scanY = plot.y + plot.h - Math.min(1.25, comb[scanIdx]) * plot.h * 0.78 - 4;
      ctx.fillStyle = 'rgba(248,250,252,0.055)';
      ctx.fillRect(scanX - 14, plot.y, 28, plot.h);
      ctx.strokeStyle = 'rgba(248,250,252,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(scanX, plot.y);
      ctx.lineTo(scanX, plot.y + plot.h);
      ctx.stroke();
      ctx.save();
      ctx.shadowColor = '#f8fafc';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(scanX, scanY, 3.2 + Math.sin(t * 6) * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const marker = (u, color, label) => {
        const x = plot.x + u * plot.w;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, plot.y);
        ctx.lineTo(x, plot.y + plot.h);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, plot.y + 2, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(label, x, plot.y - 2);
      };
      marker(u1, '#22d3ee', 'F1');
      marker(u2, '#fbbf24', 'F2');

      ctx.font = '700 13px "Space Grotesk", system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText('DUAL FILTER RESPONSE', 24, 9);
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = route === 0 ? '#67e8f9' : '#fbbf24';
      ctx.fillText(`${labelOf('filterRoute', 'PARALLEL').toUpperCase()} · MIX ${Math.round(mix * 100)}%`, w - 24, 11);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(148,197,220,0.75)';
      ctx.fillText('30 Hz', plot.x, h - 22);
      ctx.textAlign = 'right';
      ctx.fillText('18 kHz', plot.x + plot.w, h - 22);
    };

    const builtinShape = (shapeIdx, u) => {
      if (shapeIdx === 1) return 4 * Math.abs(((u + 0.25) % 1) - 0.5) - 1;
      if (shapeIdx === 2) return 2 * ((u + 0.5) % 1) - 1;
      if (shapeIdx === 3) return u < 0.5 ? 1 : -1;
      return Math.sin(u * Math.PI * 2);
    };
    const lfoPoints = (idx) => {
      if (lfoCustom[idx]) return lfoCustom[idx].slice();
      const shapeIdx = rows.get(`lfo${idx + 1}Shape`)?.getIndex() ?? Math.round(initial(`lfo${idx + 1}Shape`));
      return Array.from({ length: 16 }, (_, k) => builtinShape(shapeIdx, k / 15));
    };

    const drawLfo = () => {
      const ctx = lfoCtx;
      if (!ctx) return;
      const w = lfoCanvas.width;
      const h = lfoCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#07131f');
      bg.addColorStop(1, '#070b16');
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
      const shape = lfoPoints(activeLfo);
      const amp = (h - 46) * 0.42;
      const pts = shape.map((v, i) => ({
        x: 18 + (i / 15) * (w - 36),
        y: midY - clampNum(v, -1, 1) * amp,
      }));
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.lineTo(pts[pts.length - 1].x, midY);
      ctx.lineTo(pts[0].x, midY);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, midY - amp, 0, midY + amp);
      fill.addColorStop(0, `${color}38`);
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
      pts.forEach((p) => {
        ctx.fillStyle = lfoCustom[activeLfo] ? '#fff7ed' : color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      });
      const playX = 18 + ((t * 0.22) % 1) * (w - 36);
      const fIdx = ((playX - 18) / (w - 36)) * 15;
      const i0 = Math.floor(fIdx);
      const i1 = Math.min(15, i0 + 1);
      const playY = pts[i0].y + (pts[i1].y - pts[i0].y) * (fIdx - i0);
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
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(`SHAPE ${String(labelOf(`lfo${activeLfo + 1}Shape`, 'SINE')).toUpperCase()} · RATE ${String(labelOf(`lfo${activeLfo + 1}Rate`, '—'))}`, w - 18, 10);
    };

    let lfoDragId = null;
    const lfoPointFromEvent = (ev) => {
      const rect = lfoCanvas.getBoundingClientRect();
      const u = clamp01((ev.clientX - rect.left) / Math.max(1, rect.width));
      const v = clamp01((ev.clientY - rect.top) / Math.max(1, rect.height));
      return { idx: Math.round(u * 15), val: clampNum(1 - v * 2.15, -1, 1) };
    };
    const lfoWrite = (ev) => {
      const pt = lfoPointFromEvent(ev);
      const current = lfoPoints(activeLfo);
      current[pt.idx] = pt.val;
      lfoCustom[activeLfo] = current;
    };
    const snapLfo = () => {
      const custom = lfoCustom[activeLfo];
      if (!custom) return;
      let best = 0;
      let bestErr = Infinity;
      for (let s = 0; s < 4; s++) {
        let err = 0;
        for (let k = 0; k < 16; k++) {
          const diff = custom[k] - builtinShape(s, k / 15);
          err += diff * diff;
        }
        if (err < bestErr) {
          bestErr = err;
          best = s;
        }
      }
      lfoCustom[activeLfo] = null;
      const shapeRow = rows.get(`lfo${activeLfo + 1}Shape`);
      if (shapeRow) shapeRow.setIndex(best);
      send(`lfo${activeLfo + 1}Shape`, best);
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
      if (lfoDragId !== ev.pointerId) return;
      lfoDragId = null;
      snapLfo();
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
      if (activeTab === 0) drawWaves();
      else if (activeTab === 1) drawFilters();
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
