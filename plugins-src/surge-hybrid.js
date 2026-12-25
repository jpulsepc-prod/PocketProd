/**
 * PocketProd SurgeHybrid - local WAM 2.0 dual-scene hybrid polyphonic instrument.
 * Classic, FM2, FM3 and Wavetable oscillator algorithms, dual state-variable filters
 * and Waveshaper drive with Amp/Mod envelopes and tempo-synced LFO.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#818cf8';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.surge-hybrid',
  name: 'PocketProd SurgeHybrid',
  vendor: 'PocketProd.',
  description: 'Dual-scene hybrid polyphonic synth with Classic, FM2, FM3 and Wavetable oscillator algorithms, dual state-variable filters and Waveshaper drive.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['instrument', 'synth', 'hybrid', 'fm', 'wavetable', 'surge'],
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
const getSurgeHybridProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = Math.PI * 2;
  const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const VOICES = 10;
  const ALGOS = ['Classic', 'FM 2', 'FM 3', 'Wavetable'];
  const WAVES = ['Saw', 'Square', 'Pulse', 'Triangle', 'Sine'];
  const LFO_BEATS = [4, 2, 1, 0.5, 0.25, 1 / 3, 1 / 6];

  const basicWave = (kind, p, shape) => {
    if (kind === 0) return 2 * p - 1;
    if (kind === 1) return p < 0.5 ? 0.85 : -0.85;
    if (kind === 2) {
      const w = 0.15 + shape * 0.7;
      return p < w ? 0.9 : -0.6;
    }
    if (kind === 3) return 1 - 4 * Math.abs(p - 0.5);
    return Math.sin(TAU * p);
  };
  const wtMorph = (kind, pos, p) => {
    const a = basicWave(kind, p, pos);
    const b = basicWave((kind + 1) % 5, p, 1 - pos);
    const c = Math.sin(TAU * p * (1 + Math.floor(pos * 4)));
    return (a * (1 - pos) + b * pos * 0.8 + c * 0.25 * pos) * 0.8;
  };
  const sceneSample = (algo, wave, shape, ratio, ph) => {
    const p = ph - Math.floor(ph);
    if (algo === 0) return basicWave(wave, p, shape) * 0.9;
    if (algo === 1) {
      const idx = shape * 7.5;
      return Math.sin(TAU * p + idx * Math.sin(TAU * p * ratio)) * 0.85;
    }
    if (algo === 2) {
      const idx = shape * 6;
      const m1 = Math.sin(TAU * p * ratio * 0.5) * idx * 0.55;
      const m2 = Math.sin(TAU * p * ratio + m1) * idx;
      return Math.sin(TAU * p + m2) * 0.8;
    }
    return wtMorph(wave, shape, p);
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

  class PocketProdSurgeHybridProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      const scene = (pre, algoDef, waveDef) => {
        const out = {};
        out[`${pre}Algo`] = C(`${pre}Algo`, 'Osc Algorithm', algoDef, ALGOS);
        out[`${pre}Wave`] = C(`${pre}Wave`, 'Wave / Source', waveDef, WAVES);
        out[`${pre}Shape`] = P(`${pre}Shape`, 'Shape / FM Index / WT Pos', 0.35, 0, 1);
        out[`${pre}Ratio`] = P(`${pre}Ratio`, 'FM Ratio', 2, 0.25, 8);
        out[`${pre}Level`] = P(`${pre}Level`, 'Scene Level', 0.75, 0, 1);
        out[`${pre}Oct`] = C(`${pre}Oct`, 'Scene Octave', 2, ['-2', '-1', '0', '+1', '+2']);
        out[`${pre}Detune`] = P(`${pre}Detune`, 'Scene Detune', 0, -50, 50, { units: 'ct' });
        out[`${pre}Pan`] = P(`${pre}Pan`, 'Scene Pan', pre === 'a' ? -0.2 : 0.2, -1, 1);
        return out;
      };
      return Object.assign(
        {
          bpm: P('bpm', 'Tempo', 120, 60, 180, { units: 'BPM' }),
          sceneMix: P('sceneMix', 'Scene A / B Blend', 0.5, 0, 1),
          f1Type: C('f1Type', 'Filter 1 Type', 0, ['Low Pass', 'Band Pass', 'High Pass', 'Notch']),
          f1Cutoff: P('f1Cutoff', 'Filter 1 Cutoff', 2400, 30, 18000, { units: 'Hz', exponent: 0.6 }),
          f1Res: P('f1Res', 'Filter 1 Resonance', 0.3, 0, 1),
          f2Type: C('f2Type', 'Filter 2 Type', 2, ['Low Pass', 'Band Pass', 'High Pass', 'Notch']),
          f2Cutoff: P('f2Cutoff', 'Filter 2 Cutoff', 6800, 30, 18000, { units: 'Hz', exponent: 0.6 }),
          f2Res: P('f2Res', 'Filter 2 Resonance', 0.2, 0, 1),
          filterRoute: C('filterRoute', 'Filter Routing', 1, ['Serial', 'Parallel']),
          filterMix: P('filterMix', 'Parallel Mix', 0.45, 0, 1),
          ampA: P('ampA', 'Amp Attack', 0.006, 0, 1),
          ampD: P('ampD', 'Amp Decay', 0.28, 0, 1),
          ampS: P('ampS', 'Amp Sustain', 0.72, 0, 1),
          ampR: P('ampR', 'Amp Release', 0.24, 0, 1),
          modA: P('modA', 'Mod Attack', 0.005, 0, 1),
          modD: P('modD', 'Mod Decay', 0.24, 0, 1),
          modS: P('modS', 'Mod Sustain', 0.3, 0, 1),
          modR: P('modR', 'Mod Release', 0.3, 0, 1),
          modFilterAmt: P('modFilterAmt', 'Filter Env Amount', 0.55, 0, 1),
          lfoRate: C('lfoRate', 'LFO Rate', 3, ['1/1', '1/2', '1/4', '1/8', '1/16', '1/8T', '1/16T']),
          lfoTarget: C('lfoTarget', 'LFO Target', 1, ['Off', 'Cutoff', 'Pitch', 'Shape', 'Volume']),
          lfoDepth: P('lfoDepth', 'LFO Depth', 0.25, 0, 1),
          drive: P('drive', 'Waveshaper Drive', 0.2, 0, 1),
          driveTone: P('driveTone', 'Post Drive Tone', 0.65, 0, 1),
          master: P('master', 'Master', 0.8, 0, 1),
        },
        scene('a', 0, 0),
        scene('b', 2, 1),
      );
    }

    _initialize() {
      super._initialize();
      this._sr = worklet.sampleRate || 48000;
      this._voices = [];
      for (let i = 0; i < VOICES; i++) {
        this._voices.push({
          active: false,
          pitch: 60,
          freq: 261.6,
          vel: 0.8,
          gate: false,
          age: 0,
          phA: 0,
          phB: 0,
          ic1: new Float32Array(4),
          ic2: new Float32Array(4),
          amp: { stage: 0, level: 0 },
          mod: { stage: 0, level: 0 },
        });
      }
      this._age = 0;
      this._lfoPhase = 0;
      this._toneL = 0;
      this._toneR = 0;
      this._drivePh = 0;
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
      target.phA = 0;
      target.phB = 0;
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
      const sceneMix = clamp(at('sceneMix'), 0, 1);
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
      const modFilterAmt = clamp(at('modFilterAmt'), 0, 1);
      const lfoDiv = clamp(Math.round(at('lfoRate')), 0, LFO_BEATS.length - 1);
      const lfoInc = ((bpm / 60) / LFO_BEATS[lfoDiv]) / sr;
      const lfoTarget = clamp(Math.round(at('lfoTarget')), 0, 4);
      const lfoDepth = clamp(at('lfoDepth'), 0, 1);
      const drive = clamp(at('drive'), 0, 1);
      const driveTone = clamp(at('driveTone'), 0, 1);
      const master = clamp(at('master'), 0, 1) * 0.62;
      const scenes = [];
      for (const pre of ['a', 'b']) {
        scenes.push({
          algo: clamp(Math.round(at(`${pre}Algo`)), 0, 3),
          wave: clamp(Math.round(at(`${pre}Wave`)), 0, 4),
          shape: clamp(at(`${pre}Shape`), 0, 1),
          ratio: clamp(at(`${pre}Ratio`), 0.25, 8),
          level: clamp(at(`${pre}Level`), 0, 1),
          oct: Math.round(at(`${pre}Oct`)) - 2,
          det: clamp(at(`${pre}Detune`), -50, 50),
          pan: clamp(at(`${pre}Pan`), -1, 1),
        });
      }
      const gA = scenes[0].level * Math.sqrt(Math.max(0.0001, 1 - sceneMix * 0.75));
      const gB = scenes[1].level * Math.sqrt(Math.max(0.0001, 0.25 + sceneMix * 0.75)) * 0.85;
      const q1 = 0.35 + f1Res * 12;
      const q2 = 0.35 + f2Res * 12;
      const voices = this._voices;
      let lfoPhase = this._lfoPhase;
      let toneL = this._toneL;
      let toneR = this._toneR;
      let drivePh = this._drivePh;
      const toneC = 0.02 + driveTone * driveTone * 0.45;
      const driveGain = 1 + drive * 10;

      for (let n = startSample; n < endSample; n++) {
        lfoPhase += lfoInc;
        if (lfoPhase >= 1) lfoPhase -= 1;
        drivePh += 0.25 / sr;
        if (drivePh >= 1) drivePh -= 1;
        const lfo = Math.sin(TAU * lfoPhase) * lfoDepth;
        let sumL = 0;
        let sumR = 0;
        for (let vi = 0; vi < VOICES; vi++) {
          const v = voices[vi];
          if (!v.active) continue;
          const ampEnv = envStep(v.amp, ampP[0], ampP[1], ampP[2], ampP[3], sr, v.gate);
          const modEnv = envStep(v.mod, modP[0], modP[1], modP[2], modP[3], sr, v.gate);
          if (v.amp.stage === 0) {
            v.active = false;
            continue;
          }
          let cutMod = modEnv * modFilterAmt * 5;
          let pitchMod = 0;
          let shapeMod = 0;
          let volMod = 1;
          if (lfoTarget === 1) cutMod += lfo * 4;
          else if (lfoTarget === 2) pitchMod = lfo * 12;
          else if (lfoTarget === 3) shapeMod = lfo * 0.45;
          else if (lfoTarget === 4) volMod = 1 - Math.max(0, lfo) * 0.8;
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
          const baseFreq = v.freq * Math.pow(2, pitchMod / 12);
          // Scene A.
          const sa = scenes[0];
          const fA = baseFreq * Math.pow(2, sa.oct + sa.det / 1200);
          v.phA += fA / sr;
          if (v.phA >= 1) v.phA -= Math.floor(v.phA);
          const sampleA = sceneSample(sa.algo, sa.wave, clamp(sa.shape + shapeMod, 0, 1), sa.ratio, v.phA) * gA;
          // Scene B.
          const sb = scenes[1];
          const fB = baseFreq * Math.pow(2, sb.oct + sb.det / 1200);
          v.phB += fB / sr;
          if (v.phB >= 1) v.phB -= Math.floor(v.phB);
          const sampleB = sceneSample(sb.algo, sb.wave, clamp(sb.shape - shapeMod, 0, 1), sb.ratio, v.phB) * gB;
          const panA = Math.cos((sa.pan + 1) * Math.PI * 0.25);
          const panAr = Math.sin((sa.pan + 1) * Math.PI * 0.25);
          const panB = Math.cos((sb.pan + 1) * Math.PI * 0.25);
          const panBr = Math.sin((sb.pan + 1) * Math.PI * 0.25);
          let xL = (sampleA * panA + sampleB * panB) * 0.62;
          let xR = (sampleA * panAr + sampleB * panBr) * 0.62;
          // Filter 1 (stereo SVF).
          let ic1L = v.ic1[0];
          let ic2L = v.ic1[1];
          let ic1R = v.ic1[2];
          let ic2R = v.ic1[3];
          let v3 = xL - ic2L;
          let y1 = a11 * ic1L + a21 * v3;
          let y2 = ic2L + a21 * ic1L + a31 * v3;
          ic1L = 2 * y1 - ic1L;
          ic2L = 2 * y2 - ic2L;
          const f1L = f1Type === 0 ? y2 : f1Type === 1 ? y1 : f1Type === 2 ? xL - kQ1 * y1 - y2 : xL - kQ1 * y1;
          v3 = xR - ic2R;
          y1 = a11 * ic1R + a21 * v3;
          y2 = ic2R + a21 * ic1R + a31 * v3;
          ic1R = 2 * y1 - ic1R;
          ic2R = 2 * y2 - ic2R;
          const f1R = f1Type === 0 ? y2 : f1Type === 1 ? y1 : f1Type === 2 ? xR - kQ1 * y1 - y2 : xR - kQ1 * y1;
          v.ic1[0] = ic1L;
          v.ic1[1] = ic2L;
          v.ic1[2] = ic1R;
          v.ic1[3] = ic2R;
          // Filter 2.
          const x2L = parallel ? xL : f1L;
          const x2R = parallel ? xR : f1R;
          ic1L = v.ic2[0];
          ic2L = v.ic2[1];
          ic1R = v.ic2[2];
          ic2R = v.ic2[3];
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
          v.ic2[0] = ic1L;
          v.ic2[1] = ic2L;
          v.ic2[2] = ic1R;
          v.ic2[3] = ic2R;
          const oL = parallel ? f1L * (1 - filterMix) + f2L * filterMix : f2L;
          const oR = parallel ? f1R * (1 - filterMix) + f2R * filterMix : f2R;
          const amp = ampEnv * v.vel * volMod;
          sumL += oL * amp;
          sumR += oR * amp;
        }
        // Waveshaper drive plus tone filter.
        const shL = drive > 0.001 ? Math.tanh(sumL * driveGain) / Math.tanh(driveGain) : sumL;
        const shR = drive > 0.001 ? Math.tanh(sumR * driveGain) / Math.tanh(driveGain) : sumR;
        toneL += toneC * (shL - toneL);
        toneR += toneC * (shR - toneR);
        let yL = toneL * master * 1.3;
        let yR = toneR * master * 1.3;
        yL = Math.tanh(yL * 1.15) * 0.92;
        yR = Math.tanh(yR * 1.15) * 0.92;
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }
      this._lfoPhase = lfoPhase;
      this._toneL = toneL;
      this._toneR = toneR;
      this._drivePh = drivePh;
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

  if (!ModuleScope.PocketProdSurgeHybridProcessor) {
    ModuleScope.PocketProdSurgeHybridProcessor = PocketProdSurgeHybridProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdSurgeHybridProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdSurgeHybridProcessor;
};

class PocketProdSurgeHybridNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getSurgeHybridProcessor, moduleId);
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

export default class PocketProdSurgeHybridPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdSurgeHybridNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdSurgeHybridNode(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    const ORANGE = '#fb923c';
    const CYAN = '#22d3ee';
    const TAU = Math.PI * 2;
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('SurgeHybrid GUI could not read parameters', err);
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
    const fmtRatio = (v) => `${v.toFixed(2)}×`;
    const fmtDrive = (v) => `${(v * 24).toFixed(1)} dB`;
    const fmtBpm = (v) => `${Math.round(v)} BPM`;

    const plate = createFaceplate({
      title: 'SurgeHybrid',
      subtitle: 'DUAL SCENE HYBRID',
      tagline: 'Orange and charcoal modular synth with two blendable scenes, classic / FM / wavetable oscillators, dual SVF and waveshaper drive.',
      accent: ORANGE,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Granular Cloud', values: { bpm: 120, sceneMix: 0.5, f1Type: 0, f1Cutoff: 3600, f1Res: 0.22, f2Type: 2, f2Cutoff: 5200, f2Res: 0.1, filterRoute: 1, filterMix: 0.5, ampA: 0.28, ampD: 0.5, ampS: 0.72, ampR: 0.72, modA: 0.2, modD: 0.45, modS: 0.4, modR: 0.45, modFilterAmt: 0.35, lfoRate: 4, lfoTarget: 3, lfoDepth: 0.55, drive: 0.12, driveTone: 0.62, aAlgo: 3, aWave: 3, aShape: 0.72, aRatio: 1, aLevel: 0.7, aOct: 2, aDetune: -14, aPan: -0.45, bAlgo: 1, bWave: 4, bShape: 0.6, bRatio: 3.5, bLevel: 0.62, bOct: 3, bDetune: 12, bPan: 0.45, master: 0.76 } },
        { name: 'FM Glass Keys', values: { bpm: 120, sceneMix: 0.72, f1Type: 0, f1Cutoff: 5200, f1Res: 0.18, f2Type: 2, f2Cutoff: 8200, f2Res: 0.1, filterRoute: 1, filterMix: 0.45, ampA: 0.004, ampD: 0.36, ampS: 0.1, ampR: 0.48, modA: 0.004, modD: 0.26, modS: 0.08, modR: 0.35, modFilterAmt: 0.5, lfoRate: 3, lfoTarget: 0, lfoDepth: 0, drive: 0.08, driveTone: 0.72, aAlgo: 1, aWave: 4, aShape: 0.3, aRatio: 3.5, aLevel: 0.8, aOct: 3, aDetune: 0, aPan: -0.15, bAlgo: 2, bWave: 4, bShape: 0.22, bRatio: 2, bLevel: 0.62, bOct: 3, bDetune: 6, bPan: 0.2, master: 0.8 } },
        { name: 'Ambient Tape Pad', values: { bpm: 120, sceneMix: 0.48, f1Type: 0, f1Cutoff: 1500, f1Res: 0.2, f2Type: 1, f2Cutoff: 2800, f2Res: 0.15, filterRoute: 1, filterMix: 0.4, ampA: 0.42, ampD: 0.5, ampS: 0.84, ampR: 0.68, modA: 0.32, modD: 0.45, modS: 0.45, modR: 0.45, modFilterAmt: 0.28, lfoRate: 0, lfoTarget: 1, lfoDepth: 0.2, drive: 0.22, driveTone: 0.48, aAlgo: 0, aWave: 0, aShape: 0.36, aRatio: 1, aLevel: 0.68, aOct: 2, aDetune: -10, aPan: -0.35, bAlgo: 3, bWave: 3, bShape: 0.45, bRatio: 1, bLevel: 0.66, bOct: 2, bDetune: 10, bPan: 0.35, master: 0.78 } },
        { name: 'Evolving Texture', values: { bpm: 120, sceneMix: 0.55, f1Type: 0, f1Cutoff: 1800, f1Res: 0.34, f2Type: 3, f2Cutoff: 4200, f2Res: 0.2, filterRoute: 0, filterMix: 0.35, ampA: 0.3, ampD: 0.5, ampS: 0.8, ampR: 0.65, modA: 0.25, modD: 0.5, modS: 0.35, modR: 0.4, modFilterAmt: 0.58, lfoRate: 2, lfoTarget: 1, lfoDepth: 0.5, drive: 0.16, driveTone: 0.58, aAlgo: 3, aWave: 1, aShape: 0.55, aRatio: 1, aLevel: 0.72, aOct: 2, aDetune: -16, aPan: -0.4, bAlgo: 1, bWave: 2, bShape: 0.48, bRatio: 1.5, bLevel: 0.62, bOct: 3, bDetune: 16, bPan: 0.4, master: 0.78 } },
        { name: 'Hybrid Pad', values: { bpm: 120, sceneMix: 0.45, f1Type: 0, f1Cutoff: 1400, f1Res: 0.22, f2Type: 2, f2Cutoff: 6200, f2Res: 0.15, filterRoute: 1, filterMix: 0.5, ampA: 0.4, ampD: 0.5, ampS: 0.82, ampR: 0.55, modA: 0.35, modD: 0.45, modS: 0.45, modR: 0.4, modFilterAmt: 0.3, lfoRate: 3, lfoTarget: 1, lfoDepth: 0.18, drive: 0.12, driveTone: 0.6, aAlgo: 0, aWave: 0, aShape: 0.4, aRatio: 1, aLevel: 0.72, aOct: 2, aDetune: -8, aPan: -0.3, bAlgo: 3, bWave: 3, bShape: 0.42, bRatio: 1, bLevel: 0.68, bOct: 2, bDetune: 8, bPan: 0.3, master: 0.78 } },
        { name: 'FM Bell', values: { bpm: 120, sceneMix: 0.68, f1Type: 0, f1Cutoff: 4200, f1Res: 0.2, f2Type: 0, f2Cutoff: 7600, f2Res: 0.12, filterRoute: 1, filterMix: 0.45, ampA: 0.005, ampD: 0.3, ampS: 0.15, ampR: 0.4, modA: 0.005, modD: 0.22, modS: 0.1, modR: 0.3, modFilterAmt: 0.55, lfoRate: 3, lfoTarget: 0, lfoDepth: 0.1, drive: 0.1, driveTone: 0.7, aAlgo: 1, aWave: 4, aShape: 0.28, aRatio: 3.5, aLevel: 0.78, aOct: 2, aDetune: 0, aPan: -0.15, bAlgo: 2, bWave: 4, bShape: 0.22, bRatio: 2, bLevel: 0.6, bOct: 3, bDetune: 6, bPan: 0.2, master: 0.8 } },
        { name: 'Wavetable Bass', values: { bpm: 120, sceneMix: 0.25, f1Type: 0, f1Cutoff: 520, f1Res: 0.26, f2Type: 2, f2Cutoff: 3200, f2Res: 0.1, filterRoute: 0, filterMix: 0.35, ampA: 0.005, ampD: 0.28, ampS: 0.84, ampR: 0.16, modA: 0.005, modD: 0.18, modS: 0.25, modR: 0.2, modFilterAmt: 0.45, lfoRate: 3, lfoTarget: 0, lfoDepth: 0, drive: 0.22, driveTone: 0.55, aAlgo: 3, aWave: 3, aShape: 0.24, aRatio: 1, aLevel: 0.86, aOct: 1, aDetune: 0, aPan: 0, bAlgo: 1, bWave: 0, bShape: 0.3, bRatio: 2, bLevel: 0.55, bOct: 2, bDetune: 0, bPan: 0, master: 0.82 } },
        { name: 'Wide Lead', values: { bpm: 120, sceneMix: 0.5, f1Type: 0, f1Cutoff: 4600, f1Res: 0.32, f2Type: 1, f2Cutoff: 3600, f2Res: 0.25, filterRoute: 0, filterMix: 0.4, ampA: 0.01, ampD: 0.24, ampS: 0.72, ampR: 0.28, modA: 0.008, modD: 0.24, modS: 0.35, modR: 0.3, modFilterAmt: 0.42, lfoRate: 3, lfoTarget: 2, lfoDepth: 0.12, drive: 0.25, driveTone: 0.65, aAlgo: 0, aWave: 0, aShape: 0.38, aRatio: 1, aLevel: 0.76, aOct: 3, aDetune: -10, aPan: -0.35, bAlgo: 0, bWave: 2, bShape: 0.42, bRatio: 1, bLevel: 0.68, bOct: 3, bDetune: 10, bPan: 0.35, master: 0.8 } },
        { name: 'Dirty Stab', values: { bpm: 120, sceneMix: 0.35, f1Type: 0, f1Cutoff: 1800, f1Res: 0.38, f2Type: 2, f2Cutoff: 4200, f2Res: 0.2, filterRoute: 1, filterMix: 0.4, ampA: 0.005, ampD: 0.16, ampS: 0.12, ampR: 0.22, modA: 0.005, modD: 0.15, modS: 0.08, modR: 0.2, modFilterAmt: 0.62, lfoRate: 3, lfoTarget: 0, lfoDepth: 0, drive: 0.62, driveTone: 0.52, aAlgo: 1, aWave: 2, aShape: 0.55, aRatio: 4, aLevel: 0.82, aOct: 2, aDetune: 0, aPan: -0.1, bAlgo: 3, bWave: 3, bShape: 0.5, bRatio: 1, bLevel: 0.6, bOct: 3, bDetune: 0, bPan: 0.1, master: 0.76 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-sh');
    root.style.background = 'repeating-linear-gradient(0deg, rgba(255,255,255,0.022) 0 1px, rgba(0,0,0,0.1) 1px 3px), radial-gradient(120% 80% at 16% 0%, rgba(249,115,22,0.27), transparent 56%), radial-gradient(100% 70% at 92% 6%, rgba(34,211,238,0.14), transparent 58%), linear-gradient(160deg, #261c15 0%, #0d0a08 55%, #18120e 100%)';
    root.style.setProperty('--wgk-line', 'rgba(251,146,60,0.18)');
    root.style.setProperty('--wgk-ink-soft', '#b9a999');
    root.style.setProperty('--wgk-inset', 'rgba(0,0,0,0.28)');
    root.style.setProperty('--wgk-value-bg', 'rgba(0,0,0,0.5)');

    ensureGuiStyles(
      'pp-sh-style',
      `.pp-sh .pp-wgk-tagline{color:#c7b6a6;}
.pp-sh-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(251,146,60,0.3);background:#080706;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.45);}
.pp-sh-card{display:flex;flex-direction:column;gap:7px;min-width:0;padding:8px;border-radius:11px;border:1px solid rgba(251,146,60,0.26);background:repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.1) 1px 3px), linear-gradient(160deg, #2c211a 0%, #14100d 54%, #1d1611 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 5px rgba(0,0,0,0.45), 0 3px 8px rgba(0,0,0,0.3);}
.pp-sh-card--b{border-color:rgba(34,211,238,0.28);background:repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.1) 1px 3px), linear-gradient(160deg, #142127 0%, #0b1114 54%, #121b1f 100%);}
.pp-sh-card-head{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#fdba74;}
.pp-sh-card--b .pp-sh-card-head{color:#67e8f9;}
.pp-sh-card-head span:first-child{display:inline-flex;align-items:center;gap:5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-sh-card-head span:first-child::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;flex:none;}
.pp-sh-card-head span:last-child{flex:none;font-size:7px;font-weight:600;letter-spacing:0.06em;color:#a8a29e;}
.pp-sh-sub{display:flex;align-items:center;gap:5px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#fdba74;}
.pp-sh-card--b .pp-sh-sub{color:#7dd3fc;}
.pp-sh-sub::after{content:"";flex:1 1 auto;height:1px;background:linear-gradient(90deg, rgba(251,146,60,0.36), transparent);}
.pp-sh-field{display:flex;flex-direction:column;gap:3px;min-width:0;}
.pp-sh-field-label{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#b8a99a;}
.pp-sh .pp-wgk-btn{min-height:31px;padding:0 1px;border-radius:6px;font-size:8px;letter-spacing:0;border-color:rgba(255,255,255,0.13);background:linear-gradient(180deg, rgba(255,255,255,0.09), rgba(0,0,0,0.28));color:#d6c8bc;}
.pp-sh .pp-wgk-btn[aria-pressed="true"]{color:#fff7ed;}
.pp-sh-card--b .pp-wgk-btn{color:#cbd5e1;}
.pp-sh .pp-wgk-section{color:#fdba74;}
.pp-sh .pp-wgk-section::after{background:linear-gradient(90deg, rgba(251,146,60,0.45), transparent);}
.pp-sh-knob-single{display:flex;justify-content:center;min-width:0;}
@media (max-width:350px){
  .pp-sh .pp-wgk-title-wrap{flex-basis:100%;}
  .pp-sh .pp-wgk-subtitle{text-align:left;}
}`,
    );

    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 200;
    canvas.className = 'pp-sh-canvas';
    canvas.setAttribute('aria-label', 'SurgeHybrid dual-scene waveform and filter visualizer');
    body.appendChild(canvas);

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
      const accent = opts.accent || ORANGE;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size: opts.size || 48,
        cap: opts.cap || 'obsidian',
        label: opts.label || info.label,
        format: opts.format,
        pointerColor: opts.pointerColor,
        onInput: (v) => send(id, v),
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
      const accent = opts.accent || ORANGE;
      const row = createButtonRow(choices, Math.round(initial(id)), {
        accent,
        columns,
        variant: opts.variant || 'segment',
        ariaLabel: opts.label || info.label || id,
        node,
        paramId: id,
        defaultIndex: Math.round(info.defaultValue ?? 0),
        onChange: (index) => send(id, index),
      });
      rowById.set(id, row);
      setterById.set(id, (v) => row.setIndex(Math.round(v)));
      const wrap = document.createElement('div');
      wrap.className = 'pp-sh-field';
      const lab = document.createElement('span');
      lab.className = 'pp-sh-field-label';
      lab.textContent = opts.labelText || info.label || id;
      wrap.append(lab, row.el);
      parent.appendChild(wrap);
      return row;
    };

    const buildScene = (pre, letter, accent, isB) => {
      const card = createPanel(`pp-sh-card${isB ? ' pp-sh-card--b' : ''}`);
      const head = document.createElement('div');
      head.className = 'pp-sh-card-head';
      const left = document.createElement('span');
      left.textContent = `Scene ${letter}`;
      const right = document.createElement('span');
      right.textContent = isB ? 'FM / WT VOICE' : 'CLASSIC / FM VOICE';
      head.append(left, right);
      card.appendChild(head);
      addChoice(card, `${pre}Algo`, { labelText: 'Algorithm', columns: 4, accent });
      addChoice(card, `${pre}Wave`, { labelText: 'Wave / Source', columns: 3, accent });
      addChoice(card, `${pre}Oct`, { labelText: 'Octave', columns: 5, accent });
      const grid = createGrid(3, { gap: '8px 4px', narrowCols: 2 });
      addKnob(grid, `${pre}Shape`, { accent, size: 48, label: 'Shape / FM / WT', format: fmtPct });
      addKnob(grid, `${pre}Ratio`, { accent, size: 48, label: 'FM Ratio', format: fmtRatio });
      addKnob(grid, `${pre}Level`, { accent, size: 48, label: 'Level', format: fmtPct });
      addKnob(grid, `${pre}Detune`, { accent, size: 48, label: 'Detune', format: fmtCt });
      addKnob(grid, `${pre}Pan`, { accent, size: 48, label: 'Pan', format: fmtPan });
      card.appendChild(grid);
      return card;
    };

    body.appendChild(buildScene('a', 'A', ORANGE, false));
    body.appendChild(buildScene('b', 'B', CYAN, true));

    // Dual SVF filter card.
    const filterCard = createPanel('pp-sh-card');
    const filterHead = document.createElement('div');
    filterHead.className = 'pp-sh-card-head';
    const filterHeadL = document.createElement('span');
    filterHeadL.textContent = 'Dual SVF Filter';
    const filterHeadR = document.createElement('span');
    filterHeadR.textContent = 'ROUTABLE';
    filterHead.append(filterHeadL, filterHeadR);
    filterCard.appendChild(filterHead);
    const f1Title = document.createElement('div');
    f1Title.className = 'pp-sh-sub';
    f1Title.textContent = 'Filter 1 · Orange Channel';
    filterCard.appendChild(f1Title);
    addChoice(filterCard, 'f1Type', { labelText: 'Filter 1 Type', columns: 4, accent: ORANGE });
    const f1Grid = createGrid(2, { gap: '7px 6px', narrowCols: 2 });
    addKnob(f1Grid, 'f1Cutoff', { accent: ORANGE, size: 50, label: 'F1 Cutoff', format: fmtHz });
    addKnob(f1Grid, 'f1Res', { accent: ORANGE, size: 50, label: 'F1 Resonance', format: fmtPct });
    filterCard.appendChild(f1Grid);
    const f2Title = document.createElement('div');
    f2Title.className = 'pp-sh-sub';
    f2Title.textContent = 'Filter 2 · Cyan Channel';
    filterCard.appendChild(f2Title);
    addChoice(filterCard, 'f2Type', { labelText: 'Filter 2 Type', columns: 4, accent: CYAN });
    const f2Grid = createGrid(2, { gap: '7px 6px', narrowCols: 2 });
    addKnob(f2Grid, 'f2Cutoff', { accent: CYAN, size: 50, label: 'F2 Cutoff', format: fmtHz });
    addKnob(f2Grid, 'f2Res', { accent: CYAN, size: 50, label: 'F2 Resonance', format: fmtPct });
    filterCard.appendChild(f2Grid);
    const routeGrid = createGrid(2, { gap: '7px 6px', narrowCols: 2 });
    addChoice(routeGrid, 'filterRoute', { labelText: 'Routing', columns: 2, accent: '#f8fafc' });
    const mixWrap = document.createElement('div');
    addKnob(mixWrap, 'filterMix', { accent: '#f8fafc', size: 50, label: 'Parallel Mix', format: fmtPct });
    routeGrid.appendChild(mixWrap);
    filterCard.appendChild(routeGrid);
    body.appendChild(filterCard);

    // Modulation and envelopes card.
    const modCard = createPanel('pp-sh-card');
    const modHead = document.createElement('div');
    modHead.className = 'pp-sh-card-head';
    const modHeadL = document.createElement('span');
    modHeadL.textContent = 'Modulation Matrix';
    const modHeadR = document.createElement('span');
    modHeadR.textContent = 'LFO · ADSR';
    modHead.append(modHeadL, modHeadR);
    modCard.appendChild(modHead);
    addChoice(modCard, 'lfoRate', { labelText: 'LFO Rate', columns: 4, accent: '#fdba74' });
    addChoice(modCard, 'lfoTarget', { labelText: 'LFO Target', columns: 3, accent: '#fdba74' });
    const lfoGrid = createGrid(2, { gap: '7px 6px', narrowCols: 2 });
    addKnob(lfoGrid, 'lfoDepth', { accent: '#fdba74', size: 48, label: 'LFO Depth', format: fmtPct });
    addKnob(lfoGrid, 'bpm', { accent: '#fdba74', size: 48, label: 'Tempo', format: fmtBpm });
    modCard.appendChild(lfoGrid);
    const ampTitle = document.createElement('div');
    ampTitle.className = 'pp-sh-sub';
    ampTitle.textContent = 'Amp Envelope';
    modCard.appendChild(ampTitle);
    const ampGrid = createGrid(4, { gap: '7px 4px', narrowCols: 2 });
    ['A', 'D', 'S', 'R'].forEach((suffix, idx) => {
      addKnob(ampGrid, `amp${suffix}`, {
        accent: '#fb923c',
        size: 46,
        label: ['Attack', 'Decay', 'Sustain', 'Release'][idx],
        format: idx === 2 ? fmtPct : fmtMs,
      });
    });
    modCard.appendChild(ampGrid);
    const envTitle = document.createElement('div');
    envTitle.className = 'pp-sh-sub';
    envTitle.textContent = 'Mod Envelope & Filter Amount';
    modCard.appendChild(envTitle);
    const envGrid = createGrid(3, { gap: '7px 4px', narrowCols: 2 });
    ['A', 'D', 'S', 'R'].forEach((suffix, idx) => {
      addKnob(envGrid, `mod${suffix}`, {
        accent: '#fbbf24',
        size: 46,
        label: ['Attack', 'Decay', 'Sustain', 'Release'][idx],
        format: idx === 2 ? fmtPct : fmtMs,
      });
    });
    addKnob(envGrid, 'modFilterAmt', { accent: '#fbbf24', size: 46, label: 'Filter Env Amt', format: fmtPct });
    modCard.appendChild(envGrid);
    body.appendChild(modCard);

    // Waveshaper drive and output card.
    const outCard = createPanel('pp-sh-card');
    const outHead = document.createElement('div');
    outHead.className = 'pp-sh-card-head';
    const outHeadL = document.createElement('span');
    outHeadL.textContent = 'Waveshaper Drive & Output';
    const outHeadR = document.createElement('span');
    outHeadR.textContent = 'SATURATION';
    outHead.append(outHeadL, outHeadR);
    outCard.appendChild(outHead);
    const outGrid = createGrid(2, { gap: '8px 6px', narrowCols: 2 });
    addKnob(outGrid, 'drive', { accent: ORANGE, size: 54, label: 'Drive', format: fmtDrive });
    addKnob(outGrid, 'driveTone', { accent: ORANGE, size: 54, label: 'Post Drive Tone', format: fmtPct });
    addKnob(outGrid, 'sceneMix', { accent: '#f8fafc', size: 54, label: 'Scene A / B Blend', format: fmtPct });
    addKnob(outGrid, 'master', { accent: '#f8fafc', size: 54, label: 'Master', format: fmtPct });
    outCard.appendChild(outGrid);
    body.appendChild(outCard);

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
    };
    node.addEventListener('wam-automation', onAutomation);

    const waveAt = (kind, phase) => {
      const p = phase - Math.floor(phase);
      if (kind === 0) return 2 * p - 1;
      if (kind === 1) return p < 0.5 ? 1 : -1;
      if (kind === 2) return p < 0.25 ? 1 : -1;
      if (kind === 3) return 1 - 4 * Math.abs(p - 0.5);
      return Math.sin(p * TAU);
    };
    const sceneSample = (pre, phase) => {
      const algo = cur(`${pre}Algo`);
      const wave = cur(`${pre}Wave`);
      const shape = val(`${pre}Shape`, 0.35);
      const ratio = val(`${pre}Ratio`, 2);
      const det = val(`${pre}Detune`, 0) / 50;
      const ph = phase * (1 + det * 0.025) + (pre === 'b' ? 0.19 : 0);
      const base = waveAt(wave, ph);
      if (algo === 0) return base * (0.72 + 0.28 * shape);
      if (algo === 1) {
        return Math.sin(ph * TAU + Math.sin(ph * TAU * ratio) * shape * ratio * 0.9) * 0.9;
      }
      if (algo === 2) {
        const m = Math.sin(ph * TAU + Math.sin(ph * TAU * (ratio + 0.5) * shape * 2.2) * 1.8);
        return Math.tanh(m * (1 + shape * 1.6)) * 0.86;
      }
      const folds = 1 + Math.floor(shape * 3.99);
      const wt = waveAt(wave, ph * folds + shape * 0.3);
      return wt * 0.82 + Math.sin(ph * TAU * 2.01) * 0.18;
    };
    const filterMag = (type, f, cutoff, res) => {
      const r = f / Math.max(20, cutoff);
      if (type === 0) return 1 / Math.sqrt(1 + Math.pow(r, 2.6 + res * 2.2));
      if (type === 1) return Math.exp(-Math.pow(Math.log2(r) * (1.7 + res * 1.3), 2));
      if (type === 2) return r / Math.sqrt(1 + Math.pow(r, 2.4 + res * 1.8));
      return 1 - Math.exp(-Math.pow(Math.log2(r) * (1.8 + res), 2)) * 0.92;
    };

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    const draw = () => {
      if (!alive) return;
      t += 0.016;
      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#17110d');
        bg.addColorStop(0.52, '#090807');
        bg.addColorStop(1, '#14100e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(w * 0.24, 12, 4, w * 0.24, 12, w * 0.65);
        glow.addColorStop(0, 'rgba(251,146,60,0.16)');
        glow.addColorStop(0.55, 'rgba(34,211,238,0.05)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { active: false };
        const active = Boolean(meter && meter.active);
        const mix = Math.max(0, Math.min(1, val('sceneMix', 0.5)));
        const bpm = val('bpm', 120);
        const rateIdx = cur('lfoRate');
        const rateBeats = [4, 2, 1, 0.5, 0.25, 1 / 3, 1 / 6][Math.max(0, Math.min(6, rateIdx))] || 1;
        const lfoCycles = (bpm / 60) * (1 / rateBeats);
        const lfoDepth = val('lfoDepth', 0.25);
        const lfoTarget = cur('lfoTarget');
        const lfoWob = Math.sin(t * lfoCycles * TAU) * lfoDepth;

        const topY = 28;
        const waveH = 110;
        const centerY = topY + waveH * 0.5;
        ctx.strokeStyle = 'rgba(255,255,255,0.055)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const y = topY + (waveH / 4) * i;
          ctx.beginPath();
          ctx.moveTo(12, y + 0.5);
          ctx.lineTo(w - 12, y + 0.5);
          ctx.stroke();
        }
        for (let x = 12; x <= w - 12; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x + 0.5, topY);
          ctx.lineTo(x + 0.5, topY + waveH);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath();
        ctx.moveTo(12, centerY);
        ctx.lineTo(w - 12, centerY);
        ctx.stroke();

        const drawScene = (pre, color, weight, isB) => {
          const level = val(`${pre}Level`, 0.75);
          const oct = cur(`${pre}Oct`) - 2;
          const pan = val(`${pre}Pan`, isB ? 0.2 : -0.2);
          let amp = (waveH * 0.42) * (0.28 + 0.72 * level) * (0.32 + 0.68 * weight);
          if (pre === 'a' && lfoTarget === 4) amp *= 1 + lfoWob * 0.5;
          if (pre === 'b' && lfoTarget === 4) amp *= 1 - lfoWob * 0.5;
          const phaseShift = lfoTarget === 2 ? lfoWob * 0.8 : 0;
          const freq = 1.8 * Math.pow(2, oct * 0.42) * (pre === 'b' ? 1.16 : 1);
          const xPad = 16 + pan * 8;
          const baseCycles = freq * (0.9 + 0.1 * Math.sin(t * 0.35 + (isB ? 1.4 : 0)));
          ctx.save();
          ctx.globalAlpha = 0.28 + 0.72 * weight;
          ctx.strokeStyle = color;
          ctx.lineJoin = 'round';
          if (active || weight > 0.6) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 8 + weight * 6;
          }
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let x = 0; x <= 220; x++) {
            const u = x / 220;
            const px = xPad + u * (w - 32 - Math.abs(pan) * 8);
            const phase = u * baseCycles * 2.2 + t * (0.42 + freq * 0.12) + phaseShift;
            const y = centerY - clampSh(sceneSample(pre, phase), -1.2, 1.2) * amp;
            if (x === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
          ctx.globalAlpha *= 0.42;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          for (let x = 0; x <= 170; x++) {
            const u = x / 170;
            const px = xPad + u * (w - 32 - Math.abs(pan) * 8);
            const phase = u * baseCycles * 2.2 + t * (0.42 + freq * 0.12) + phaseShift + 0.045;
            const y = centerY - clampSh(sceneSample(pre, phase), -1.2, 1.2) * amp * 0.82;
            if (x === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
          ctx.restore();
        };

        drawScene('a', '#fb923c', 1 - mix, false);
        drawScene('b', '#22d3ee', mix, true);

        // Scene blend bar.
        const barX = 16;
        const barW = 136;
        const barY = h - 18;
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(barX, barY, barW, 4);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(barX, barY, barW * (1 - mix), 4);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(barX + barW * (1 - mix), barY, barW * mix, 4);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(barX + barW * (1 - mix), barY - 3);
        ctx.lineTo(barX + barW * (1 - mix), barY + 7);
        ctx.stroke();

        // Filter response strip.
        const fsX = 168;
        const fsW = w - fsX - 14;
        const fsY = h - 34;
        const fsH = 25;
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(fsX, fsY, fsW, fsH);
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.strokeRect(fsX + 0.5, fsY + 0.5, fsW - 1, fsH - 1);
        const drawFilterCurve = (type, cutoff, res, color) => {
          ctx.beginPath();
          for (let x = 0; x <= fsW; x += 3) {
            const u = x / fsW;
            const f = 30 * Math.pow(600, u);
            const mag = filterMag(type, f, cutoff, res);
            const y = fsY + fsH - 2 - Math.max(0, Math.min(1, mag)) * (fsH - 4);
            if (x === 0) ctx.moveTo(fsX + x, y);
            else ctx.lineTo(fsX + x, y);
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        };
        drawFilterCurve(cur('f1Type'), val('f1Cutoff', 2400), val('f1Res', 0.3), 'rgba(251,146,60,0.8)');
        drawFilterCurve(cur('f2Type'), val('f2Cutoff', 6800), val('f2Res', 0.2), 'rgba(34,211,238,0.75)');
        const cutMark = (cutoff, color) => {
          const u = Math.log(Math.max(30, Math.min(18000, cutoff)) / 30) / Math.log(600);
          const x = fsX + u * fsW;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, fsY);
          ctx.lineTo(x, fsY + fsH);
          ctx.stroke();
        };
        cutMark(val('f1Cutoff', 2400), 'rgba(251,146,60,0.55)');
        cutMark(val('f2Cutoff', 6800), 'rgba(34,211,238,0.55)');

        ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fdba74';
        ctx.fillText('DUAL SCENE · LIVE WAVEFORM', 14, 8);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#9ddbe8';
        ctx.fillText(`A ${Math.round((1 - mix) * 100)}% / B ${Math.round(mix * 100)}%`, w - 14, 8);
        ctx.font = '700 7.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'bottom';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(253,186,116,0.8)';
        ctx.fillText(`A · ${['CLASSIC', 'FM 2', 'FM 3', 'WT'][Math.max(0, Math.min(3, cur('aAlgo')))]}`, 16, h - 2);
        ctx.fillStyle = 'rgba(103,232,249,0.75)';
        ctx.textAlign = 'right';
        ctx.fillText(`B · ${['CLASSIC', 'FM 2', 'FM 3', 'WT'][Math.max(0, Math.min(3, cur('bAlgo')))]} · SVF`, w - 14, h - 2);
      }
      raf = requestAnimationFrame(draw);
    };
    const clampSh = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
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
