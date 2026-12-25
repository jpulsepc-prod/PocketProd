/**
 * PocketProd PigmentGrain - local WAM 2.0 hybrid wavetable + granular polyphonic instrument.
 * Loads stock or custom samples into a real-time grain cloud alongside a wavetable
 * oscillator and analog sub-oscillator, through dual resonant filters.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#38bdf8';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.pigment-grain',
  name: 'PocketProd PigmentGrain',
  vendor: 'PocketProd.',
  description: 'Hybrid wavetable and granular polyphonic synth with stock or custom sample loading, real-time grain cloud, analog sub-oscillator and dual filters.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['instrument', 'synth', 'granular', 'wavetable', 'sample', 'pigments'],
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
const getPigmentGrainProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = Math.PI * 2;
  const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const VOICES = 10;
  const MAX_GRAINS = 6;
  const STOCK_NAMES = ['Vox Pad', 'Glass Bell', 'Tape Choir', 'Noise Sweep'];
  const BASIC_NAMES = ['Saw', 'Square', 'Pulse', 'Triangle', 'Sine'];

  const rnd = (seedRef) => {
    let s = seedRef.value;
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    seedRef.value = s | 0;
    return (seedRef.value >>> 0) / 4294967296;
  };
  const makeStock = (bank, sr) => {
    const len = Math.floor(sr * 2);
    const data = new Float32Array(len);
    const seed = { value: 0x9e3779b9 ^ (bank * 7919 + 17) };
    let maxAbs = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const x = t / 2;
      let s = 0;
      if (bank === 0) {
        const vib = 1 + 0.004 * Math.sin(TAU * 4.7 * t);
        for (let k = 1; k <= 7; k++) {
          const form = 0.25 + Math.exp(-Math.pow(k - 3 - 2 * Math.sin(TAU * 0.3 * t), 2) / 6);
          s += Math.sin(TAU * 110 * k * vib * t) * form / k;
        }
        s *= 0.45 + 0.35 * Math.sin(Math.PI * Math.min(1, x));
      } else if (bank === 1) {
        const partials = [1, 2.01, 2.98, 4.07, 5.42, 6.81, 8.53];
        for (let k = 0; k < partials.length; k++) {
          s += Math.sin(TAU * 220 * partials[k] * t) * Math.exp(-t * (1.2 + k * 0.85)) / (1 + k * 0.7);
        }
        s *= 0.85;
      } else if (bank === 2) {
        for (let k = 1; k <= 9; k++) {
          const det = 1 + 0.003 * Math.sin(TAU * (0.35 + k * 0.07) * t + k);
          const boom = 0.5 + 0.5 * Math.sin(TAU * 0.22 * t + k * 0.4);
          s += Math.sin(TAU * 98 * k * det * t + Math.sin(TAU * 3 * t)) * boom / (k + 1);
        }
        s += (rnd(seed) - 0.5) * 0.08 * (0.5 + 0.5 * Math.sin(TAU * 0.4 * t));
      } else {
        let lp = 0;
        const sweep = 400 + 6000 * (0.5 + 0.5 * Math.sin(TAU * 0.62 * t - 1.2));
        const c = 1 - Math.exp((-TAU * sweep) / sr);
        for (let j = 0; j < 1; j++) {
          lp += c * (rnd(seed) * 2 - 1 - lp);
          s += lp * 0.8;
        }
        s += Math.sin(TAU * 70 * t) * 0.2;
      }
      const fade = Math.min(1, i / 480) * Math.min(1, (len - 1 - i) / 480);
      s *= fade;
      data[i] = s;
      const a = Math.abs(s);
      if (a > maxAbs) maxAbs = a;
    }
    const norm = maxAbs > 0.001 ? 0.9 / maxAbs : 1;
    for (let i = 0; i < len; i++) data[i] *= norm;
    return data;
  };
  const basicWave = (kind, p, morph) => {
    const saw = 2 * p - 1;
    const sq = p < 0.5 ? 0.85 : -0.85;
    const w = 0.2 + morph * 0.6;
    const pulse = p < w ? 0.9 : -0.6;
    const tri = 1 - 4 * Math.abs(p - 0.5);
    const sine = Math.sin(TAU * p);
    const waves = [saw, sq, pulse, tri, sine];
    const i0 = kind % 5;
    const i1 = (kind + 1) % 5;
    const a = waves[i0];
    const b = waves[i1];
    return (a * (1 - morph) + b * morph) * 0.9;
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

  class PocketProdPigmentGrainProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
      this._noiseSeed = { value: 0x71c3a5 };
      this._custom = null;
      this._stock = [null, null, null, null];
      this.port.addEventListener('message', (event) => {
        const d = event.data;
        if (d && d.ppSample && d.ppSample.data && d.ppSample.data.length > 8) {
          this._custom = {
            data: d.ppSample.data,
            sr: Number.isFinite(d.ppSample.sampleRate) ? d.ppSample.sampleRate : worklet.sampleRate || 48000,
            name: typeof d.ppSample.name === 'string' ? d.ppSample.name.slice(0, 48) : 'Custom',
          };
        }
      });
    }

    _generateWamParameterInfo() {
      return {
        engine: C('engine', 'Engine', 2, ['Wavetable', 'Granular', 'Hybrid']),
        sampleSource: C('sampleSource', 'Sample Source', 0, ['Stock', 'Custom']),
        stockBank: C('stockBank', 'Stock Sample', 0, STOCK_NAMES),
        wtWave: C('wtWave', 'Wavetable Wave', 0, BASIC_NAMES),
        wtPos: P('wtPos', 'Wavetable Position', 0.35, 0, 1),
        wtLevel: P('wtLevel', 'Wavetable Level', 0.58, 0, 1),
        wtDetune: P('wtDetune', 'Wavetable Detune', 8, 0, 40, { units: 'ct' }),
        grainLevel: P('grainLevel', 'Granular Level', 0.72, 0, 1),
        grainSize: P('grainSize', 'Grain Size', 110, 15, 500, { units: 'ms' }),
        density: P('density', 'Grain Density', 16, 2, 48, { units: 'gr/s' }),
        position: P('position', 'Sample Position', 0.2, 0, 1),
        spray: P('spray', 'Position Spray', 0.35, 0, 1),
        grainPitch: P('grainPitch', 'Grain Pitch', 0, -24, 24, { units: 'st', discreteStep: 1 }),
        grainSpread: P('grainSpread', 'Grain Stereo Spread', 0.7, 0, 1),
        subLevel: P('subLevel', 'Sub Level', 0.42, 0, 1),
        subWave: C('subWave', 'Sub Wave', 0, ['Sine', 'Triangle', 'Saw']),
        subOct: C('subOct', 'Sub Octave', 0, ['-1 Oct', '-2 Oct']),
        f1Type: C('f1Type', 'Filter 1 Type', 0, ['Low Pass', 'Band Pass', 'High Pass', 'Notch']),
        f1Cutoff: P('f1Cutoff', 'Filter 1 Cutoff', 2600, 30, 18000, { units: 'Hz', exponent: 0.6 }),
        f1Res: P('f1Res', 'Filter 1 Resonance', 0.25, 0, 1),
        f2Type: C('f2Type', 'Filter 2 Type', 2, ['Low Pass', 'Band Pass', 'High Pass', 'Notch']),
        f2Cutoff: P('f2Cutoff', 'Filter 2 Cutoff', 7000, 30, 18000, { units: 'Hz', exponent: 0.6 }),
        f2Res: P('f2Res', 'Filter 2 Resonance', 0.15, 0, 1),
        filterRoute: C('filterRoute', 'Filter Routing', 1, ['Serial', 'Parallel']),
        filterMix: P('filterMix', 'Parallel Mix', 0.5, 0, 1),
        ampA: P('ampA', 'Amp Attack', 0.01, 0, 1),
        ampD: P('ampD', 'Amp Decay', 0.3, 0, 1),
        ampS: P('ampS', 'Amp Sustain', 0.75, 0, 1),
        ampR: P('ampR', 'Amp Release', 0.35, 0, 1),
        modA: P('modA', 'Filter Env Attack', 0.008, 0, 1),
        modD: P('modD', 'Filter Env Decay', 0.28, 0, 1),
        modS: P('modS', 'Filter Env Sustain', 0.25, 0, 1),
        modR: P('modR', 'Filter Env Release', 0.3, 0, 1),
        envAmt: P('envAmt', 'Filter Env Amount', 0.45, 0, 1),
        master: P('master', 'Master', 0.8, 0, 1),
      };
    }

    _initialize() {
      super._initialize();
      this._sr = worklet.sampleRate || 48000;
      this._voices = [];
      for (let i = 0; i < VOICES; i++) {
        const grains = [];
        for (let g = 0; g < MAX_GRAINS; g++) grains.push({ on: false, pos: 0, inc: 0, age: 0, len: 1, panL: 0.7, panR: 0.7, total: 1 });
        this._voices.push({
          active: false,
          pitch: 60,
          freq: 261.6,
          vel: 0.8,
          gate: false,
          age: 0,
          ph1: 0,
          ph2: 0,
          sub: 0,
          spawn: 0,
          grains,
          grainNext: 0,
          ic1: new Float32Array(4),
          ic2: new Float32Array(4),
          amp: { stage: 0, level: 0 },
          mod: { stage: 0, level: 0 },
        });
      }
      this._age = 0;
      this._seed = { value: 0x2545f491 };
      this._sampleRef = null;
      this._sampleLen = 0;
      this._stockKey = -1;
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
      target.active = true;
      target.pitch = pitch;
      target.freq = 440 * Math.pow(2, (pitch - 69) / 12);
      target.vel = clamp(vel, 0.05, 1);
      target.gate = true;
      target.age = ++this._age;
      target.ph1 = 0;
      target.ph2 = 0;
      target.sub = 0;
      target.spawn = 0;
      target.grainNext = 0;
      for (const g of target.grains) g.on = false;
      target.ic1.fill(0);
      target.ic2.fill(0);
      target.amp.stage = 1;
      target.amp.level = 0;
      target.mod.stage = 1;
      target.mod.level = 0;
    }

    _noteOff(pitch) {
      for (let i = 0; i < VOICES; i++) {
        const v = this._voices[i];
        if (v.active && v.gate && v.pitch === pitch) {
          v.gate = false;
          if (v.amp.stage !== 0) v.amp.stage = 4;
          if (v.mod.stage !== 0) v.mod.stage = 4;
        }
      }
    }

    _allOff() {
      for (let i = 0; i < VOICES; i++) {
        const v = this._voices[i];
        v.active = false;
        v.gate = false;
        v.amp.stage = 0;
        v.amp.level = 0;
        v.mod.stage = 0;
        v.mod.level = 0;
        for (const g of v.grains) g.on = false;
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

    _selectSample(source, bank) {
      if (source === 1 && this._custom && this._custom.data.length > 8) {
        this._sampleRef = this._custom.data;
        this._sampleLen = this._custom.data.length;
        this._sampleRate = this._custom.sr;
        return;
      }
      if (this._stockKey !== bank || !this._stock[bank]) {
        this._stock[bank] = makeStock(bank, this._sr);
        this._stockKey = bank;
      }
      this._sampleRef = this._stock[bank];
      this._sampleLen = this._sampleRef.length;
      this._sampleRate = this._sr;
    }

    _process(startSample, endSample, inputs, outputs) {
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const sr = this._sr;
      const p = this._parameterInterpolators;
      const at = (id) => (p[id] ? p[id].values[startSample] : 0);
      const mode = clamp(Math.round(at('engine')), 0, 2);
      const source = clamp(Math.round(at('sampleSource')), 0, 1);
      const bank = clamp(Math.round(at('stockBank')), 0, 3);
      this._selectSample(source, bank);
      const sample = this._sampleRef;
      const sampleLen = this._sampleLen;
      const sampleSr = this._sampleRate || sr;
      const wtWave = clamp(Math.round(at('wtWave')), 0, 4);
      const wtPos = clamp(at('wtPos'), 0, 1);
      const wtLevel = clamp(at('wtLevel'), 0, 1) * (mode === 1 ? 0.08 : 1);
      const wtDetune = clamp(at('wtDetune'), 0, 40);
      const grainLevel = clamp(at('grainLevel'), 0, 1) * (mode === 0 ? 0.0001 : 1.2);
      const grainSizeMs = clamp(at('grainSize'), 15, 500);
      const density = clamp(at('density'), 2, 48);
      const posBase = clamp(at('position'), 0, 1);
      const spray = clamp(at('spray'), 0, 1);
      const grainPitch = clamp(at('grainPitch'), -24, 24);
      const grainSpread = clamp(at('grainSpread'), 0, 1);
      const subLevel = clamp(at('subLevel'), 0, 1);
      const subWave = clamp(Math.round(at('subWave')), 0, 2);
      const subOct = Math.round(at('subOct')) === 0 ? 0.5 : 0.25;
      const f1Type = clamp(Math.round(at('f1Type')), 0, 3);
      const f1CutBase = clamp(at('f1Cutoff'), 30, sr * 0.42);
      const f1Res = clamp(at('f1Res'), 0, 1);
      const f2Type = clamp(Math.round(at('f2Type')), 0, 3);
      const f2CutBase = clamp(at('f2Cutoff'), 30, sr * 0.42);
      const f2Res = clamp(at('f2Res'), 0, 1);
      const parallel = Math.round(at('filterRoute')) === 1;
      const filterMix = clamp(at('filterMix'), 0, 1);
      const ampP = [0.002 + Math.pow(clamp(at('ampA'), 0, 1), 2) * 3, 0.004 + Math.pow(clamp(at('ampD'), 0, 1), 2) * 3, clamp(at('ampS'), 0, 1), 0.005 + Math.pow(clamp(at('ampR'), 0, 1), 2) * 4];
      const modP = [0.002 + Math.pow(clamp(at('modA'), 0, 1), 2) * 3, 0.004 + Math.pow(clamp(at('modD'), 0, 1), 2) * 3, clamp(at('modS'), 0, 1), 0.005 + Math.pow(clamp(at('modR'), 0, 1), 2) * 4];
      const envAmt = clamp(at('envAmt'), 0, 1);
      const master = clamp(at('master'), 0, 1) * 0.65;
      const q1 = 0.35 + f1Res * 12;
      const q2 = 0.35 + f2Res * 12;
      const grainSpawnProb = density / sr;
      const grainLenSamples = Math.max(32, grainSizeMs * 0.001 * sr);
      const grainIncBase = Math.pow(2, (grainPitch + 0) / 12 + 0) * (sampleSr / sr);
      const voices = this._voices;
      const seedRef = this._seed;

      for (let n = startSample; n < endSample; n++) {
        let sumL = 0;
        let sumR = 0;
        for (let vi = 0; vi < VOICES; vi++) {
          const v = voices[vi];
          if (!v.active) continue;
          const ampEnv = envStep(v.amp, ampP[0], ampP[1], ampP[2], ampP[3], sr, v.gate);
          const modEnv = envStep(v.mod, modP[0], modP[1], modP[2], modP[3], sr, v.gate);
          if (v.amp.stage === 0) {
            v.active = false;
            for (const g of v.grains) g.on = false;
            continue;
          }
          let cutMod = modEnv * envAmt * 5;
          const cut1 = clamp(f1CutBase * Math.pow(2, cutMod), 25, sr * 0.44);
          const cut2 = clamp(f2CutBase * Math.pow(2, cutMod), 25, sr * 0.44);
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
          // Wavetable oscillator (two detuned stereo-ish oscillators).
          const f1 = v.freq * Math.pow(2, wtDetune / 1200);
          const f2 = v.freq / Math.pow(2, wtDetune / 1200);
          v.ph1 += f1 / sr;
          if (v.ph1 >= 1) v.ph1 -= Math.floor(v.ph1);
          v.ph2 += f2 / sr;
          if (v.ph2 >= 1) v.ph2 -= Math.floor(v.ph2);
          const wtSample = (basicWave(wtWave, v.ph1, wtPos) + basicWave(wtWave, v.ph2, wtPos) * 0.65) * 0.55 * wtLevel;
          let xL = wtSample * 0.82;
          let xR = wtSample * 0.72;
          // Granular cloud: spawn grains per voice.
          v.spawn += grainSpawnProb * (vi % 2 === 0 ? 1 : 1.0);
          while (v.spawn >= 1) {
            v.spawn -= 1;
            let grain = null;
            for (let g = 0; g < MAX_GRAINS; g++) {
              if (!v.grains[g].on) {
                grain = v.grains[g];
                break;
              }
            }
            if (!grain) {
              grain = v.grains[v.grainNext % MAX_GRAINS];
              v.grainNext++;
            }
            const ratio = Math.pow(2, (v.pitch - 60) / 12 + grainPitch / 12);
            const p0 = clamp((posBase + (rnd(seedRef) - 0.5) * spray * 0.9) * sampleLen, 0, Math.max(0, sampleLen - 2));
            const pan = (rnd(seedRef) * 2 - 1) * grainSpread;
            grain.on = true;
            grain.pos = p0;
            grain.inc = Math.max(0.01, ratio * (sampleSr / sr) * (1 + (rnd(seedRef) - 0.5) * 0.004));
            grain.age = 0;
            grain.len = grainLenSamples * (0.75 + rnd(seedRef) * 0.5);
            grain.total = grain.len;
            grain.panL = Math.cos((pan + 1) * Math.PI * 0.25);
            grain.panR = Math.sin((pan + 1) * Math.PI * 0.25);
          }
          let gL = 0;
          let gR = 0;
          const gn = v.grains.length;
          for (let gi = 0; gi < gn; gi++) {
            const gr = v.grains[gi];
            if (!gr.on) continue;
            const idx = gr.pos | 0;
            if (idx < 0 || idx + 1 >= sampleLen) {
              gr.on = false;
              continue;
            }
            const fr = gr.pos - idx;
            const s0 = sample[idx] + (sample[idx + 1] - sample[idx]) * fr;
            const win = Math.sin(Math.PI * (gr.age / gr.total));
            const s = s0 * win;
            gL += s * gr.panL;
            gR += s * gr.panR;
            gr.pos += gr.inc;
            gr.age += 1;
            if (gr.age >= gr.total) gr.on = false;
          }
          xL += gL * grainLevel * 0.75;
          xR += gR * grainLevel * 0.75;
          // Analog sub oscillator.
          v.sub += (v.freq * subOct) / sr;
          if (v.sub >= 1) v.sub -= Math.floor(v.sub);
          let subS = Math.sin(TAU * v.sub);
          if (subWave === 1) subS = 1 - 4 * Math.abs(v.sub - 0.5);
          else if (subWave === 2) subS = 2 * v.sub - 1;
          xL += subS * subLevel * 0.55;
          xR += subS * subLevel * 0.55;
          // Dual filters per voice (stereo).
          let ic1L = v.ic1[0];
          let ic2L = v.ic1[1];
          let ic1R = v.ic1[2];
          let ic2R = v.ic1[3];
          let v3 = xL - ic2L;
          let y1 = a11 * ic1L + a21 * v3;
          let y2 = ic2L + a21 * ic1L + a31 * v3;
          ic1L = 2 * y1 - ic1L;
          ic2L = 2 * y2 - ic2L;
          const fl1 = f1Type === 0 ? y2 : f1Type === 1 ? y1 : f1Type === 2 ? xL - kQ1 * y1 - y2 : xL - kQ1 * y1;
          v3 = xR - ic2R;
          y1 = a11 * ic1R + a21 * v3;
          y2 = ic2R + a21 * ic1R + a31 * v3;
          ic1R = 2 * y1 - ic1R;
          ic2R = 2 * y2 - ic2R;
          const fr1 = f1Type === 0 ? y2 : f1Type === 1 ? y1 : f1Type === 2 ? xR - kQ1 * y1 - y2 : xR - kQ1 * y1;
          v.ic1[0] = ic1L;
          v.ic1[1] = ic2L;
          v.ic1[2] = ic1R;
          v.ic1[3] = ic2R;
          const x2L = parallel ? xL : fl1;
          const x2R = parallel ? xR : fr1;
          ic1L = v.ic2[0];
          ic2L = v.ic2[1];
          ic1R = v.ic2[2];
          ic2R = v.ic2[3];
          v3 = x2L - ic2L;
          y1 = a12 * ic1L + a22 * v3;
          y2 = ic2L + a22 * ic1L + a32 * v3;
          ic1L = 2 * y1 - ic1L;
          ic2L = 2 * y2 - ic2L;
          const fl2 = f2Type === 0 ? y2 : f2Type === 1 ? y1 : f2Type === 2 ? x2L - kQ2 * y1 - y2 : x2L - kQ2 * y1;
          v3 = x2R - ic2R;
          y1 = a12 * ic1R + a22 * v3;
          y2 = ic2R + a22 * ic1R + a32 * v3;
          ic1R = 2 * y1 - ic1R;
          ic2R = 2 * y2 - ic2R;
          const fr2 = f2Type === 0 ? y2 : f2Type === 1 ? y1 : f2Type === 2 ? x2R - kQ2 * y1 - y2 : x2R - kQ2 * y1;
          v.ic2[0] = ic1L;
          v.ic2[1] = ic2L;
          v.ic2[2] = ic1R;
          v.ic2[3] = ic2R;
          const oL = parallel ? fl1 * (1 - filterMix) + fl2 * filterMix : fl2;
          const oR = parallel ? fr1 * (1 - filterMix) + fr2 * filterMix : fr2;
          const amp = ampEnv * v.vel;
          sumL += oL * amp;
          sumR += oR * amp;
        }
        let yL = Math.tanh(sumL * master * 1.3) * 0.9;
        let yR = Math.tanh(sumR * master * 1.3) * 0.9;
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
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

  if (!ModuleScope.PocketProdPigmentGrainProcessor) {
    ModuleScope.PocketProdPigmentGrainProcessor = PocketProdPigmentGrainProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdPigmentGrainProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdPigmentGrainProcessor;
};

class PocketProdPigmentGrainNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getPigmentGrainProcessor, moduleId);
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

export default class PocketProdPigmentGrainPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdPigmentGrainNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdPigmentGrainNode(this);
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
      console.warn('PigmentGrain GUI could not read parameters', err);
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
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
    const send = (id, value) => {
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };
    const ACCENT = '#f472b6';
    const INDIGO = '#818cf8';

    const plate = createFaceplate({
      title: 'PigmentGrain',
      subtitle: 'GRANULAR SYNTHESIS',
      tagline: 'Wavetable + granular sample cloud · dual filters · sub oscillator · granular particle engine.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Granular Cloud', values: { engine: 1, sampleSource: 0, stockBank: 2, wtWave: 0, wtPos: 0.35, wtLevel: 0.5, wtDetune: 8, grainLevel: 0.86, grainSize: 150, density: 24, position: 0.3, spray: 0.55, grainPitch: 0, grainSpread: 0.9, subLevel: 0.22, subWave: 0, subOct: 0, f1Type: 0, f1Cutoff: 3200, f1Res: 0.22, f2Type: 2, f2Cutoff: 7200, f2Res: 0.12, filterRoute: 1, filterMix: 0.5, ampA: 0.22, ampD: 0.5, ampS: 0.75, ampR: 0.68, modA: 0.2, modD: 0.45, modS: 0.4, modR: 0.45, envAmt: 0.38, master: 0.78 } },
        { name: 'FM Glass Keys', values: { engine: 2, sampleSource: 0, stockBank: 1, wtWave: 4, wtPos: 0.62, wtLevel: 0.55, wtDetune: 6, grainLevel: 0.7, grainSize: 70, density: 32, position: 0.08, spray: 0.15, grainPitch: 12, grainSpread: 0.65, subLevel: 0.12, subWave: 0, subOct: 0, f1Type: 0, f1Cutoff: 4800, f1Res: 0.28, f2Type: 2, f2Cutoff: 8200, f2Res: 0.15, filterRoute: 1, filterMix: 0.45, ampA: 0.004, ampD: 0.24, ampS: 0.06, ampR: 0.42, modA: 0.004, modD: 0.2, modS: 0.08, modR: 0.3, envAmt: 0.58, master: 0.8 } },
        { name: 'Ambient Tape Pad', values: { engine: 2, sampleSource: 0, stockBank: 0, wtWave: 0, wtPos: 0.3, wtLevel: 0.48, wtDetune: 14, grainLevel: 0.76, grainSize: 200, density: 14, position: 0.22, spray: 0.42, grainPitch: 0, grainSpread: 0.88, subLevel: 0.28, subWave: 1, subOct: 0, f1Type: 0, f1Cutoff: 1500, f1Res: 0.2, f2Type: 2, f2Cutoff: 6200, f2Res: 0.12, filterRoute: 1, filterMix: 0.5, ampA: 0.42, ampD: 0.5, ampS: 0.84, ampR: 0.72, modA: 0.32, modD: 0.45, modS: 0.45, modR: 0.45, envAmt: 0.28, master: 0.78 } },
        { name: 'Evolving Texture', values: { engine: 2, sampleSource: 0, stockBank: 3, wtWave: 1, wtPos: 0.5, wtLevel: 0.5, wtDetune: 18, grainLevel: 0.82, grainSize: 110, density: 20, position: 0.35, spray: 0.68, grainPitch: 0, grainSpread: 0.92, subLevel: 0.18, subWave: 0, subOct: 0, f1Type: 0, f1Cutoff: 2100, f1Res: 0.36, f2Type: 1, f2Cutoff: 3600, f2Res: 0.25, filterRoute: 0, filterMix: 0.35, ampA: 0.3, ampD: 0.5, ampS: 0.8, ampR: 0.62, modA: 0.26, modD: 0.5, modS: 0.35, modR: 0.4, envAmt: 0.6, master: 0.78 } },
        { name: 'Wavetable Pad', values: { engine: 0, sampleSource: 0, stockBank: 0, wtWave: 0, wtPos: 0.35, wtLevel: 0.74, wtDetune: 14, grainLevel: 0.1, grainSize: 110, density: 16, position: 0.2, spray: 0.35, grainPitch: 0, grainSpread: 0.7, subLevel: 0.35, subWave: 1, subOct: 0, f1Type: 0, f1Cutoff: 1500, f1Res: 0.22, f2Type: 2, f2Cutoff: 6800, f2Res: 0.12, filterRoute: 1, filterMix: 0.5, ampA: 0.38, ampD: 0.45, ampS: 0.82, ampR: 0.55, modA: 0.35, modD: 0.4, modS: 0.45, modR: 0.4, envAmt: 0.3, master: 0.78 } },
        { name: 'Deep Sub Bass', values: { engine: 0, sampleSource: 0, stockBank: 0, wtWave: 1, wtPos: 0.4, wtLevel: 0.7, wtDetune: 4, grainLevel: 0.1, grainSize: 110, density: 16, position: 0.2, spray: 0.3, grainPitch: 0, grainSpread: 0.6, subLevel: 0.82, subWave: 0, subOct: 1, f1Type: 0, f1Cutoff: 520, f1Res: 0.2, f2Type: 2, f2Cutoff: 3200, f2Res: 0.08, filterRoute: 0, filterMix: 0.35, ampA: 0.005, ampD: 0.3, ampS: 0.85, ampR: 0.16, modA: 0.005, modD: 0.2, modS: 0.25, modR: 0.2, envAmt: 0.35, master: 0.82 } },
        { name: 'Choir Grain Pad', values: { engine: 2, sampleSource: 0, stockBank: 2, wtWave: 0, wtPos: 0.3, wtLevel: 0.35, wtDetune: 9, grainLevel: 0.78, grainSize: 180, density: 18, position: 0.25, spray: 0.4, grainPitch: 0, grainSpread: 0.9, subLevel: 0.25, subWave: 0, subOct: 0, f1Type: 0, f1Cutoff: 2200, f1Res: 0.2, f2Type: 2, f2Cutoff: 6800, f2Res: 0.12, filterRoute: 1, filterMix: 0.5, ampA: 0.25, ampD: 0.5, ampS: 0.8, ampR: 0.6, modA: 0.2, modD: 0.4, modS: 0.45, modR: 0.4, envAmt: 0.35, master: 0.78 } },
        { name: 'Granular Pluck', values: { engine: 1, sampleSource: 0, stockBank: 1, wtWave: 0, wtPos: 0.3, wtLevel: 0.45, wtDetune: 6, grainLevel: 0.85, grainSize: 55, density: 34, position: 0.06, spray: 0.12, grainPitch: 12, grainSpread: 0.55, subLevel: 0.15, subWave: 0, subOct: 0, f1Type: 0, f1Cutoff: 3800, f1Res: 0.3, f2Type: 2, f2Cutoff: 7600, f2Res: 0.15, filterRoute: 1, filterMix: 0.45, ampA: 0.004, ampD: 0.2, ampS: 0.05, ampR: 0.32, modA: 0.004, modD: 0.16, modS: 0.06, modR: 0.24, envAmt: 0.55, master: 0.8 } },
        { name: 'Hollow Drone', values: { engine: 2, sampleSource: 0, stockBank: 3, wtWave: 3, wtPos: 0.42, wtLevel: 0.42, wtDetune: 11, grainLevel: 0.72, grainSize: 240, density: 10, position: 0.45, spray: 0.5, grainPitch: -12, grainSpread: 0.85, subLevel: 0.4, subWave: 0, subOct: 0, f1Type: 0, f1Cutoff: 900, f1Res: 0.3, f2Type: 3, f2Cutoff: 2400, f2Res: 0.2, filterRoute: 0, filterMix: 0.3, ampA: 0.35, ampD: 0.5, ampS: 0.85, ampR: 0.7, modA: 0.3, modD: 0.45, modS: 0.5, modR: 0.4, envAmt: 0.3, master: 0.76 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-pg');
    root.style.background =
      'radial-gradient(120% 90% at 14% 0%, rgba(217,70,239,0.30), transparent 58%), radial-gradient(100% 85% at 88% 4%, rgba(99,102,241,0.28), transparent 60%), linear-gradient(165deg, #180b2d 0%, #090516 52%, #150823 100%)';
    root.style.borderColor = 'rgba(192,132,252,0.30)';
    root.style.boxShadow = '0 12px 28px rgba(4,0,18,0.5)';
    root.style.setProperty('--wgk-ink', '#fbeaff');
    root.style.setProperty('--wgk-ink-soft', '#b9a4d9');
    root.style.setProperty('--wgk-line', 'rgba(192,132,252,0.24)');
    root.style.setProperty('--wgk-inset', 'rgba(10,4,24,0.5)');
    root.style.setProperty('--wgk-value-bg', 'rgba(12,5,28,0.9)');

    ensureGuiStyles(
      'pp-pg-style',
      `.pp-pg .pp-wgk-tagline{color:#c4b5e8;}
.pp-pg-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(244,114,182,0.30);background:#070312;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(2,0,12,0.5);}
.pp-pg-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.26);background:linear-gradient(180deg, rgba(54,20,84,0.5), rgba(18,8,34,0.62));font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;color:#f5d0fe;letter-spacing:0.03em;}
.pp-pg-meta span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-pg-meta span:last-child{flex:none;white-space:nowrap;color:#f0abfc;}
.pp-pg-field{display:flex;flex-direction:column;gap:4px;min-width:0;}
.pp-pg-fieldlabel{font-size:8px;font-weight:700;letter-spacing:0.11em;text-transform:uppercase;color:#b9a4d9;line-height:1.2;}
.pp-pg-card{display:flex;flex-direction:column;gap:7px;min-width:0;padding:9px;border-radius:12px;border:1px solid rgba(192,132,252,0.20);background:linear-gradient(180deg, rgba(40,18,64,0.42), rgba(11,5,24,0.46));}
.pp-pg-cardtitle{display:flex;align-items:center;gap:6px;font-size:8.5px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;color:#f0abfc;}
.pp-pg-cardtitle::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;flex:none;}
.pp-pg-readout{display:flex;flex-direction:column;gap:3px;min-width:0;padding:7px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.22);background:rgba(8,3,20,0.48);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;line-height:1.35;color:#e9d5ff;overflow-wrap:anywhere;}
.pp-pg-readoutsmall{font-size:8px;color:#a78bfa;}
.pp-pg-loadbtn{min-height:42px;padding:0 12px;border-radius:10px;border:1px solid rgba(244,114,182,0.55);background:linear-gradient(180deg, rgba(244,114,182,0.22), rgba(126,34,206,0.18));color:#fff0fb;font-family:inherit;font-size:11px;font-weight:700;letter-spacing:0.03em;cursor:pointer;touch-action:manipulation;box-shadow:0 0 14px rgba(244,114,182,0.18), inset 0 1px 0 rgba(255,255,255,0.2);}
.pp-pg-loadbtn:active{transform:translateY(1px);}
.pp-pg-hint{font-size:9px;line-height:1.4;color:#a99bc4;}
.pp-pg .pp-wgk-btns .pp-wgk-btn{font-weight:700;}
@media (max-width:350px){.pp-pg .pp-wgk-title-wrap{flex-basis:100%;}.pp-pg .pp-wgk-subtitle{text-align:left;}.pp-pg .pp-wgk-tagline{font-size:8.5px;}.pp-pg .pp-wgk-btns--segment .pp-wgk-btn{padding-left:1px;padding-right:1px;font-size:8px;letter-spacing:0;}}`,
    );

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 240;
    canvas.className = 'pp-pg-canvas';
    canvas.setAttribute('aria-label', 'PigmentGrain live granular particle cloud visualizer');
    body.appendChild(canvas);

    const meta = document.createElement('div');
    meta.className = 'pp-pg-meta';
    const metaMain = document.createElement('span');
    metaMain.textContent = 'ENGINE HYBRID · PARTICLE CLOUD';
    const metaTag = document.createElement('span');
    metaTag.textContent = 'GRAIN 110 ms · 16 /s';
    meta.append(metaMain, metaTag);
    body.appendChild(meta);

    const controls = new Map();
    const choiceRows = new Map();
    const choiceUpdaters = new Map();

    const fmtPct = (v) => `${Math.round(v * 100)}%`;
    const fmtHz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)} kHz` : `${Math.round(v)} Hz`);
    const fmtMs = (v) => `${Math.round(v)} ms`;
    const fmtTime = (v) => `${Math.round(v * 1000)} ms`;
    const fmtCt = (v) => `${Math.round(v)} ct`;
    const fmtDensity = (v) => `${v.toFixed(1)} /s`;
    const fmtSt = (v) => `${v >= 0 ? '+' : ''}${Math.round(v)} st`;

    const addKnob = (parent, id, accent, format, size = 56, cap = 'obsidian', label) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), { accent, format, size, cap, label });
      controls.set(id, knob);
      parent.appendChild(knob.el);
      return knob;
    };

    const addRow = (parent, id, fallback, { accent = ACCENT, columns = 0, label = true, variant = 'segment', noLabel = false } = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      const labels = Array.isArray(info.choices) && info.choices.length ? info.choices : fallback;
      if (!labels || !labels.length) return null;
      const cols = columns || Math.min(labels.length, 4);
      const row = createButtonRow(labels, Math.max(0, Math.min(labels.length - 1, Math.round(initial(id)))), {
        accent,
        variant,
        columns: cols,
        ariaLabel: info.label || label || id,
        node,
        paramId: id,
        defaultIndex: Math.round(info.defaultValue ?? 0),
        onChange: (index) => send(id, index),
      });
      choiceRows.set(id, row);
      choiceUpdaters.set(id, (v) => row.setIndex(Math.round(v)));
      if (noLabel) {
        parent.appendChild(row.el);
      } else {
        const field = document.createElement('div');
        field.className = 'pp-pg-field';
        const capEl = document.createElement('span');
        capEl.className = 'pp-pg-fieldlabel';
        capEl.textContent = info.label || id;
        field.append(capEl, row.el);
        parent.appendChild(field);
      }
      return row;
    };

    // Section tabs.
    const tabLabels = ['ENGINE', 'GRAIN', 'SAMPLE', 'FILTER', 'ENV'];
    const panels = [];
    const tabRow = createButtonRow(tabLabels, 0, {
      accent: ACCENT,
      variant: 'segment',
      columns: 5,
      ariaLabel: 'PigmentGrain editor sections',
      onChange: (index) => {
        panels.forEach((panel, i) => {
          panel.style.display = i === index ? '' : 'none';
        });
      },
    });
    body.appendChild(tabRow.el);
    const makePanel = () => {
      const panel = document.createElement('div');
      panel.style.cssText = 'display:none;flex-direction:column;gap:8px;min-width:0;';
      panels.push(panel);
      body.appendChild(panel);
      return panel;
    };

    // ENGINE tab.
    const enginePanel = makePanel();
    addRow(enginePanel, 'engine', ['Wavetable', 'Granular', 'Hybrid'], { columns: 3, noLabel: true });
    addRow(enginePanel, 'wtWave', ['Sine', 'Saw', 'Square', 'Triangle'], { accent: INDIGO, columns: 4 });
    const wtGrid = createGrid(3, { gap: '8px 6px', narrowCols: 3 });
    addKnob(wtGrid, 'wtPos', INDIGO, fmtPct, 54, 'obsidian', 'Position');
    addKnob(wtGrid, 'wtLevel', INDIGO, fmtPct, 54, 'obsidian', 'Level');
    addKnob(wtGrid, 'wtDetune', '#a78bfa', fmtCt, 54, 'obsidian', 'Detune');
    enginePanel.appendChild(wtGrid);
    const subCard = document.createElement('div');
    subCard.className = 'pp-pg-card';
    const subTitle = document.createElement('div');
    subTitle.className = 'pp-pg-cardtitle';
    subTitle.textContent = 'Sub Oscillator & Output';
    subCard.appendChild(subTitle);
    const subGrid = createGrid(2, { gap: '8px 8px', narrowCols: 2 });
    addKnob(subGrid, 'subLevel', '#a78bfa', fmtPct, 54);
    addKnob(subGrid, 'master', '#f2ede2', fmtPct, 54);
    subCard.appendChild(subGrid);
    addRow(subCard, 'subWave', ['Sine', 'Triangle', 'Saw'], { accent: '#a78bfa', columns: 3 });
    addRow(subCard, 'subOct', ['-1 Oct', '-2 Oct'], { accent: '#a78bfa', columns: 2 });
    enginePanel.appendChild(subCard);

    // GRAIN tab.
    const grainPanel = makePanel();
    const grainGrid = createGrid(3, { gap: '9px 6px', narrowCols: 2 });
    addKnob(grainGrid, 'grainLevel', ACCENT, fmtPct, 58);
    addKnob(grainGrid, 'grainSize', '#f0abfc', fmtMs, 58);
    addKnob(grainGrid, 'density', '#c084fc', fmtDensity, 58);
    addKnob(grainGrid, 'position', '#a78bfa', fmtPct, 58);
    addKnob(grainGrid, 'spray', '#22d3ee', fmtPct, 58);
    addKnob(grainGrid, 'grainPitch', '#f472b6', fmtSt, 58);
    addKnob(grainGrid, 'grainSpread', '#818cf8', fmtPct, 58, 'obsidian', 'Spread');
    grainPanel.appendChild(grainGrid);
    const grainHint = document.createElement('div');
    grainHint.className = 'pp-pg-hint';
    grainHint.textContent = 'Drag particles in the cloud above or turn the knobs to move the sample window, scatter and pitch the grains.';
    grainPanel.appendChild(grainHint);

    // SAMPLE tab.
    const samplePanel = makePanel();
    let sampleChoice = null;
    sampleChoice = addRow(samplePanel, 'sampleSource', ['Stock', 'Custom'], { columns: 2, noLabel: true });
    addRow(samplePanel, 'stockBank', ['Soft Pad', 'Glass Bell', 'Vocal Ah', 'Choir', 'Metallic', 'Tape Choir'], { accent: INDIGO, columns: 3 });
    const sampleReadout = document.createElement('div');
    sampleReadout.className = 'pp-pg-readout';
    const sampleReadoutMain = document.createElement('span');
    sampleReadoutMain.textContent = `Loaded: ${initial('sampleSource') === 1 ? 'Custom sample' : 'Stock'} · press a key in the Piano Roll to audition`;
    const sampleReadoutSub = document.createElement('span');
    sampleReadoutSub.className = 'pp-pg-readoutsmall';
    sampleReadoutSub.textContent = 'WAV / AIFF / MP3 up to 4 seconds is trimmed, normalised and sent to the grain engine.';
    sampleReadout.append(sampleReadoutMain, sampleReadoutSub);
    samplePanel.appendChild(sampleReadout);
    const sampleFile = document.createElement('input');
    sampleFile.type = 'file';
    sampleFile.accept = 'audio/*';
    sampleFile.style.display = 'none';
    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'pp-pg-loadbtn';
    loadBtn.textContent = 'Load Custom Sample';
    loadBtn.addEventListener('click', () => sampleFile.click());
    sampleFile.addEventListener('change', async () => {
      const file = sampleFile.files && sampleFile.files[0];
      sampleFile.value = '';
      if (!file) return;
      try {
        const buffer = await this.audioContext.decodeAudioData(await file.arrayBuffer());
        const maxLen = Math.min(buffer.length, Math.floor(buffer.sampleRate * 4));
        const mono = new Float32Array(maxLen);
        for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
          const src = buffer.getChannelData(ch);
          for (let i = 0; i < maxLen; i++) mono[i] += src[i] / buffer.numberOfChannels;
        }
        let peak = 0;
        for (let i = 0; i < maxLen; i++) peak = Math.max(peak, Math.abs(mono[i]));
        const gain = peak > 0.0001 ? 0.9 / peak : 1;
        for (let i = 0; i < maxLen; i++) mono[i] *= gain;
        node.port.postMessage({ ppSample: { data: mono, sampleRate: buffer.sampleRate, name: file.name.slice(0, 48) } });
        send('sampleSource', 1);
        if (sampleChoice) sampleChoice.setIndex(1);
        if (choiceUpdaters.has('sampleSource')) choiceUpdaters.get('sampleSource')(1);
        sampleReadoutMain.textContent = `Loaded: ${file.name} · ${(maxLen / buffer.sampleRate).toFixed(1)} s`;
      } catch (err) {
        console.warn('PigmentGrain sample decode failed', err);
        sampleReadoutMain.textContent = 'Could not decode that audio file.';
      }
    });
    samplePanel.append(loadBtn, sampleFile);

    // FILTER tab.
    const filterPanel = makePanel();
    const f1Card = document.createElement('div');
    f1Card.className = 'pp-pg-card';
    const f1Title = document.createElement('div');
    f1Title.className = 'pp-pg-cardtitle';
    f1Title.textContent = 'Filter 1';
    f1Title.style.color = '#22d3ee';
    f1Card.appendChild(f1Title);
    addRow(f1Card, 'f1Type', ['Low Pass', 'Band Pass', 'High Pass', 'Notch'], { accent: '#22d3ee', columns: 4 });
    const f1Grid = createGrid(2, { gap: '8px 8px', narrowCols: 2 });
    addKnob(f1Grid, 'f1Cutoff', '#22d3ee', fmtHz, 58);
    addKnob(f1Grid, 'f1Res', '#22d3ee', fmtPct, 58);
    f1Card.appendChild(f1Grid);
    filterPanel.appendChild(f1Card);
    const f2Card = document.createElement('div');
    f2Card.className = 'pp-pg-card';
    const f2Title = document.createElement('div');
    f2Title.className = 'pp-pg-cardtitle';
    f2Title.textContent = 'Filter 2';
    f2Title.style.color = '#fbbf24';
    f2Card.appendChild(f2Title);
    addRow(f2Card, 'f2Type', ['Low Pass', 'Band Pass', 'High Pass', 'Notch'], { accent: '#fbbf24', columns: 4 });
    const f2Grid = createGrid(2, { gap: '8px 8px', narrowCols: 2 });
    addKnob(f2Grid, 'f2Cutoff', '#fbbf24', fmtHz, 58);
    addKnob(f2Grid, 'f2Res', '#fbbf24', fmtPct, 58);
    f2Card.appendChild(f2Grid);
    filterPanel.appendChild(f2Card);
    addRow(filterPanel, 'filterRoute', ['Serial', 'Parallel'], { accent: '#f2ede2', columns: 2, noLabel: true });
    const mixGrid = createGrid(1, { gap: '8px', narrowCols: 1 });
    addKnob(mixGrid, 'filterMix', '#f2ede2', fmtPct, 56);
    filterPanel.appendChild(mixGrid);

    // ENV tab.
    const envPanel = makePanel();
    const envCard = document.createElement('div');
    envCard.className = 'pp-pg-card';
    const envTitle = document.createElement('div');
    envTitle.className = 'pp-pg-cardtitle';
    envTitle.textContent = 'Amp Envelope';
    envTitle.style.color = ACCENT;
    envCard.appendChild(envTitle);
    const envGrid = createGrid(4, { gap: '7px 5px', narrowCols: 2 });
    addKnob(envGrid, 'ampA', ACCENT, fmtTime, 48, 'obsidian', 'Attack');
    addKnob(envGrid, 'ampD', ACCENT, fmtTime, 48, 'obsidian', 'Decay');
    addKnob(envGrid, 'ampS', ACCENT, fmtPct, 48, 'obsidian', 'Sustain');
    addKnob(envGrid, 'ampR', ACCENT, fmtTime, 48, 'obsidian', 'Release');
    envCard.appendChild(envGrid);
    envPanel.appendChild(envCard);
    const modCard = document.createElement('div');
    modCard.className = 'pp-pg-card';
    const modTitle = document.createElement('div');
    modTitle.className = 'pp-pg-cardtitle';
    modTitle.textContent = 'Filter Envelope';
    modTitle.style.color = '#22d3ee';
    modCard.appendChild(modTitle);
    const modGrid = createGrid(4, { gap: '7px 5px', narrowCols: 2 });
    addKnob(modGrid, 'modA', '#22d3ee', fmtTime, 48, 'obsidian', 'Attack');
    addKnob(modGrid, 'modD', '#22d3ee', fmtTime, 48, 'obsidian', 'Decay');
    addKnob(modGrid, 'modS', '#22d3ee', fmtPct, 48, 'obsidian', 'Sustain');
    addKnob(modGrid, 'modR', '#22d3ee', fmtTime, 48, 'obsidian', 'Release');
    modCard.appendChild(modGrid);
    const envAmtGrid = createGrid(2, { gap: '8px 8px', narrowCols: 2 });
    addKnob(envAmtGrid, 'envAmt', '#22d3ee', fmtPct, 56);
    addKnob(envAmtGrid, 'master', '#f2ede2', fmtPct, 56);
    modCard.appendChild(envAmtGrid);
    envPanel.appendChild(modCard);

    // Show the first panel.
    panels[0].style.display = '';

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const knob = controls.get(data.id);
      if (knob) knob.setFromCode(value);
      const updater = choiceUpdaters.get(data.id);
      if (updater) updater(value);
    };
    node.addEventListener('wam-automation', onAutomation);

    const valueOf = (id, fallback) => {
      const knob = controls.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };
    const choiceOf = (id, fallback) => {
      const row = choiceRows.get(id);
      return row ? row.getIndex() : Math.round(initial(id) || fallback);
    };

    // Particle cloud visualizer.
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let activePulse = 0;

    const frac = (x) => x - Math.floor(x);
    const waveAt = (kind, pos, ph) => {
      const p = ph - Math.floor(ph);
      if (kind === 0) return Math.sin(p * Math.PI * 2);
      if (kind === 1) return 2 * p - 1;
      if (kind === 2) return p < 0.5 ? 1 : -1;
      if (kind === 3) return 1 - 4 * Math.abs(p - 0.5);
      const ratio = 1 + pos * 2.4;
      return Math.sin(p * Math.PI * 2 + Math.sin(p * Math.PI * 2 * ratio) * pos * 1.8);
    };

    const drawReadout = (engine, grainSize, density, grainPitch, spray) => {
      const name = ['WAVETABLE', 'GRANULAR', 'HYBRID'][Math.max(0, Math.min(2, engine))] || 'HYBRID';
      const nextMain = `ENGINE ${name} · PARTICLE CLOUD`;
      if (metaMain.textContent !== nextMain) metaMain.textContent = nextMain;
      const nextTag = `GRAIN ${Math.round(grainSize)} ms · ${Math.round(density)} /s · ${grainPitch >= 0 ? '+' : ''}${Math.round(grainPitch)} st`;
      if (metaTag.textContent !== nextTag) metaTag.textContent = nextTag;
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() || {} : {};
      const active = meter.active ? 1 : 0;
      activePulse += (active - activePulse) * 0.12;

      const engine = choiceOf('engine', 2);
      const wtWave = choiceOf('wtWave', 0);
      const wtPos = clamp01(valueOf('wtPos', 0.35));
      const wtLevel = clamp01(valueOf('wtLevel', 0.58));
      const wtDetune = valueOf('wtDetune', 8);
      const grainLevel = clamp01(valueOf('grainLevel', 0.72));
      const grainSize = Math.max(15, valueOf('grainSize', 110));
      const density = Math.max(2, valueOf('density', 16));
      const position = clamp01(valueOf('position', 0.2));
      const spray = clamp01(valueOf('spray', 0.35));
      const grainPitch = valueOf('grainPitch', 0);
      const spread = clamp01(valueOf('grainSpread', 0.7));
      drawReadout(engine, grainSize, density, grainPitch, spray);

      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.48, w * 0.72);
        bg.addColorStop(0, '#24103e');
        bg.addColorStop(0.55, '#0d0620');
        bg.addColorStop(1, '#05020e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Fine indigo/magenta grid.
        ctx.strokeStyle = 'rgba(167,139,250,0.09)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 6; i++) {
          const y = (h / 6) * i;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        for (let i = 1; i < 8; i++) {
          const x = (w / 8) * i;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }

        const padL = 26;
        const padR = 26;
        const plotW = w - padL - padR;
        const plotH = h - 42;
        const cx = padL + position * plotW;
        const cy = 26 + plotH * 0.5;

        // Wavetable waveform backdrop.
        const waveLayers = [
          { offset: -0.34, amp: 0.26, color: 'rgba(129,140,248,0.22)', lw: 1.4, shift: 0 },
          { offset: 0.0, amp: 0.38, color: 'rgba(244,114,182,0.32)', lw: 1.8, shift: 0.25 },
          { offset: 0.34, amp: 0.24, color: 'rgba(103,232,249,0.16)', lw: 1.2, shift: -0.3 },
        ];
        waveLayers.forEach((layer, li) => {
          const lu = li % 2;
          ctx.beginPath();
          for (let i = 0; i <= 180; i++) {
            const u = i / 180;
            const ph = u * (1.4 + wtDetune / 32) * (1 + lu * 0.35) + t * (0.18 + lu * 0.07) + layer.shift + wtPos * 0.6;
            const env = Math.sin(u * Math.PI) ** 0.7;
            const y = cy + (layer.offset + waveAt(wtWave, wtPos, ph) * 0.18 * env) * plotH + Math.sin(ph * Math.PI * 2) * 3;
            const x = padL + u * plotW;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = layer.color;
          ctx.lineWidth = layer.lw;
          ctx.stroke();
        });

        // Soft sample window strip.
        const stripY = h - 30;
        ctx.fillStyle = 'rgba(8,3,22,0.55)';
        ctx.fillRect(padL, stripY - 7, plotW, 18);
        ctx.strokeStyle = 'rgba(192,132,252,0.22)';
        ctx.strokeRect(padL + 0.5, stripY - 6.5, plotW - 1, 17);
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const u = i / 120;
          const env = Math.sin(u * Math.PI) ** 0.4;
          const y = stripY + 2 + Math.sin(u * Math.PI * 18 + t * 2.2) * 4 * env * (0.45 + wtLevel * 0.55);
          if (i === 0) ctx.moveTo(padL + u * plotW, y);
          else ctx.lineTo(padL + u * plotW, y);
        }
        ctx.strokeStyle = 'rgba(216,180,254,0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Nebula glow around the grain centre.
        const nebR = 46 + (grainSize / 500) * 68 + activePulse * 12;
        const neb = ctx.createRadialGradient(cx, cy, 2, cx, cy, nebR);
        neb.addColorStop(0, `rgba(244,114,182,${0.32 + grainLevel * 0.22 + activePulse * 0.16})`);
        neb.addColorStop(0.45, `rgba(168,85,247,${0.16 + grainLevel * 0.12})`);
        neb.addColorStop(1, 'rgba(30,10,60,0)');
        ctx.fillStyle = neb;
        ctx.beginPath();
        ctx.arc(cx, cy, nebR, 0, Math.PI * 2);
        ctx.fill();

        // Portal rings from the grain centre.
        for (let r = 0; r < 3; r++) {
          const rr = (28 + r * 22 + ((t * 16 + r * 17) % 22) + grainSize * 0.08) * (0.75 + activePulse * 0.14);
          ctx.strokeStyle = `rgba(192,132,252,${0.18 - r * 0.04 + activePulse * 0.08})`;
          ctx.lineWidth = 1;
          ctx.setLineDash(r === 1 ? [3, 5] : []);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rr * (1 + spread * 0.35), rr * (0.62 + spread * 0.18), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Particle cloud.
        const count = Math.min(150, Math.max(34, Math.round(30 + density * 2.4 + grainLevel * 28)));
        const spreadY = (34 + spread * 70) * (0.65 + grainSize / 520);
        const spreadX = (16 + spray * 100) * (0.55 + grainSize / 650);
        const pitchNorm = (grainPitch + 24) / 48;
        const palette = ['#f472b6', '#f0abfc', '#c084fc', '#a78bfa', '#818cf8', '#67e8f9'];
        const energy = 0.38 + grainLevel * 0.52 + activePulse * 0.22;

        for (let i = 0; i < count; i++) {
          const s1 = frac(Math.sin(i * 12.9898 + 4.1414) * 43758.5453);
          const s2 = frac(Math.sin(i * 78.233 + 1.2345) * 24634.6345);
          const s3 = frac(Math.sin(i * 39.425 + 2.718) * 12345.678);
          const s4 = frac(Math.sin(i * 7.197 + 9.123) * 54321.987);
          const orbit = s2 * Math.PI * 2 + t * (0.14 + density * 0.004) * (i % 2 === 0 ? 1 : -1) * (0.7 + pitchNorm * 0.8);
          const orbitR = Math.sqrt(s3) * 0.92;
          const x = cx + Math.cos(orbit) * orbitR * spreadX + (s1 - 0.5) * spray * plotW * 0.24;
          const y = cy + Math.sin(orbit) * orbitR * spreadY + Math.sin(t * (0.8 + s4) + i * 1.7) * 4;
          const size = 1.1 + (grainSize / 500) * 4.6 + s4 * 1.6;
          const alpha = Math.max(0.1, Math.min(1, energy * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.3 + t * 0.9)))));
          const color = palette[(i + Math.round(pitchNorm * 2)) % palette.length];
          const px = Math.max(padL - 8, Math.min(w - padR + 8, x));
          const py = Math.max(18, Math.min(stripY - 12, y));
          ctx.globalAlpha = alpha;
          if (i % 5 === 0) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 9;
          }
          ctx.fillStyle = color;
          if (i % 3 === 0) {
            ctx.beginPath();
            ctx.ellipse(px, py, size * 1.7, size * 0.65, orbit + t * 0.25, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;

        // Bright centre grain / sample head.
        ctx.save();
        ctx.shadowColor = '#f472b6';
        ctx.shadowBlur = 16 + activePulse * 10;
        ctx.fillStyle = '#fff0fb';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.2 + activePulse * 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(244,114,182,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, 22);
        ctx.lineTo(cx, stripY - 10);
        ctx.stroke();

        // Labels.
        ctx.font = '700 13px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f5d0fe';
        ctx.fillText('GRANULAR PARTICLE CLOUD', 12, 8);
        ctx.textAlign = 'right';
        ctx.fillStyle = activePulse > 0.2 ? '#f9a8d4' : 'rgba(216,180,254,0.7)';
        ctx.fillText(`${activePulse > 0.2 ? '● VOICE ACTIVE' : '○ READY'} · ${['WAVETABLE', 'GRANULAR', 'HYBRID'][engine] || 'HYBRID'}`, w - 12, 8);
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'bottom';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(233,213,255,0.78)';
        ctx.fillText(`GRAIN ${Math.round(grainSize)} ms · DENSITY ${Math.round(density)} /s`, 12, h - 6);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(240,171,252,0.85)';
        ctx.fillText(`PITCH ${grainPitch >= 0 ? '+' : ''}${Math.round(grainPitch)} st · SPREAD ${Math.round(spread * 100)}%`, w - 12, h - 6);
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
