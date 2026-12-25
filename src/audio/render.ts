import { INSERT_SLOTS, STEPS_PER_BAR, type InsertSlot, type Project, type Track } from '../types';
import { barSeconds, clamp, isTrackAudible } from '../project';
import { buildMixGraph, gainForVolume, type MixGraph } from './graph';
import { activeAutomationBindings, stepEventsForAudibleTracks, type ActiveAutomationBinding } from './sequencer';
import { automationLaneValueAt } from './automation';
import { createNoiseBuffer, triggerDrum, triggerNote } from './synth';
import { createBufferFromMic, encodeWav } from './wav';
import { instantiateWam, type WamRuntime } from './wam';
import { paramDenormalize, paramNormalize } from './wam-params';

const TAIL_SECONDS = 0.3;
const WAM_OFFLINE_TIMEOUT_MS = 3500;

interface EffectStage {
  input: AudioNode;
  output: AudioNode;
}

interface OfflineWamStage extends EffectStage {
  runtime: WamRuntime;
  slot: InsertSlot;
}

function param(params: Record<string, number>, id: string, fallback: number, min: number, max: number): number {
  const raw = params[id];
  return clamp(typeof raw === 'number' && Number.isFinite(raw) ? raw : fallback, min, max);
}

function onePoleCoefficient(cutoff: number, sampleRate: number): number {
  const safe = clamp(cutoff, 20, sampleRate * 0.45);
  return 1 - Math.exp((-2 * Math.PI * safe) / sampleRate);
}

/* ------------------------------------------------------------------ */
/* Built-in insert effects, rebuilt with Web Audio nodes for offline   */
/* rendering. The curves and targets match the local WAM processors.   */
/* ------------------------------------------------------------------ */

function buildDrive(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const drive = param(params, 'drive', 0.35, 0, 1);
  const tone = param(params, 'tone', 0.65, 0, 1);
  const mix = param(params, 'mix', 1, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const preGain = 1 + drive * 26;
  const postGain = 1 / (1 + drive * 3.4);
  const size = 2049;
  const curve = new Float32Array(new ArrayBuffer(size * 4));
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * preGain) * postGain;
  }
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = 'none';
  const coef = onePoleCoefficient(280 * Math.pow(40, tone), offline.sampleRate);
  const toneFilter = offline.createIIRFilter([coef], [1, -(1 - coef)]);
  const wet = offline.createGain();
  wet.gain.value = mix;
  input.connect(shaper).connect(toneFilter).connect(wet).connect(output);
  return { input, output };
}

function buildEcho(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const time = param(params, 'time', 0.28, 0.02, 0.9);
  const feedback = param(params, 'feedback', 0.38, 0, 0.9);
  const tone = param(params, 'tone', 0.55, 0, 1);
  const mix = param(params, 'mix', 0.32, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const delay = offline.createDelay(1);
  delay.delayTime.value = time;
  const coef = onePoleCoefficient(400 * Math.pow(30, tone), offline.sampleRate);
  const damp = offline.createIIRFilter([coef], [1, -(1 - coef)]);
  const wet = offline.createGain();
  wet.gain.value = mix;
  input.connect(delay);
  delay.connect(damp);
  damp.connect(wet).connect(output);
  if (feedback > 0.0001) {
    const fb = offline.createGain();
    fb.gain.value = feedback;
    damp.connect(fb).connect(delay);
  }
  return { input, output };
}

function buildFilter(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const cutoff = param(params, 'cutoff', 1400, 40, 12000);
  const resonance = param(params, 'resonance', 2.4, 0.5, 16);
  const mix = param(params, 'mix', 1, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const biquad = offline.createBiquadFilter();
  biquad.type = 'lowpass';
  biquad.frequency.value = clamp(cutoff, 20, offline.sampleRate * 0.45);
  // Web Audio reads low-pass Q in dB; convert the plugin's linear resonance value.
  biquad.Q.value = clamp(20 * Math.log10(resonance), -40, 40);
  const wet = offline.createGain();
  wet.gain.value = mix;
  input.connect(biquad).connect(wet).connect(output);
  return { input, output };
}

/** Approximates the Unison Synth insert with a 7-voice modulated delay ensemble and resonant filter. */
function buildUnison(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const detune = param(params, 'detune', 0.35, 0, 1);
  const spread = param(params, 'spread', 0.6, 0, 1);
  const cutoff = param(params, 'cutoff', 2200, 80, 14000);
  const resonance = param(params, 'resonance', 3, 0.5, 16);
  const highpass = param(params, 'filterMode', 0, 0, 1) >= 0.5;
  const lfoRate = param(params, 'lfoRate', 1.1, 0.05, 12);
  const lfoDepth = param(params, 'lfoDepth', 0.25, 0, 1);
  const lfoTarget = param(params, 'lfoTarget', 0, 0, 2);
  const mix = param(params, 'mix', 0.65, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const sum = offline.createGain();
  sum.gain.value = 0.16;
  for (let i = 0; i < 7; i++) {
    const delay = offline.createDelay(0.1);
    const offset = (i - 3) / 3;
    delay.delayTime.value = 0.009 + (i * 0.0021) + Math.abs(offset) * 0.002;
    const lfo = offline.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = lfoRate * (0.55 + i * 0.11);
    const depth = offline.createGain();
    depth.gain.value = 0.0025 + detune * 0.005 * (0.4 + Math.abs(offset));
    lfo.connect(depth).connect(delay.delayTime);
    lfo.start(0);
    const panner = offline.createStereoPanner();
    panner.pan.value = offset * spread;
    input.connect(delay).connect(panner).connect(sum);
  }
  const filter = offline.createBiquadFilter();
  filter.type = highpass ? 'highpass' : 'lowpass';
  filter.frequency.value = clamp(cutoff, 20, offline.sampleRate * 0.45);
  filter.Q.value = clamp(20 * Math.log10(resonance), -40, 40);
  if (lfoTarget < 0.5 && lfoDepth > 0) {
    const lfo = offline.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = lfoRate;
    const depth = offline.createGain();
    depth.gain.value = cutoff * lfoDepth * 0.8;
    lfo.connect(depth).connect(filter.frequency);
    lfo.start(0);
  }
  const wet = offline.createGain();
  wet.gain.value = mix;
  sum.connect(filter).connect(wet).connect(output);
  return { input, output };
}

/** EQ-4 offline stage: high-pass plus four peaking bands built from native biquads. */
function buildEq4(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const input = offline.createGain();
  const output = offline.createGain();
  const maxHz = offline.sampleRate * 0.45;
  const hp = offline.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = clamp(param(params, 'hpFreq', 30, 20, 1000), 10, maxHz);
  hp.Q.value = 0.707;
  input.connect(hp);
  const bands: [string, number, number][] = [
    ['low', 90, 0.9],
    ['lm', 400, 1.2],
    ['hm', 2200, 1.2],
    ['high', 6500, 0.9],
  ];
  let tail: AudioNode = hp;
  for (const [prefix, freqFallback, qFallback] of bands) {
    const biquad = offline.createBiquadFilter();
    biquad.type = 'peaking';
    biquad.frequency.value = clamp(param(params, `${prefix}Freq`, freqFallback, 20, 18000), 10, maxHz);
    biquad.gain.value = param(params, `${prefix}Gain`, 0, -18, 18);
    biquad.Q.value = param(params, `${prefix}Q`, qFallback, 0.2, 8);
    tail.connect(biquad);
    tail = biquad;
  }
  tail.connect(output);
  return { input, output };
}

/** Crush Comp offline stage: 3-band crossover into dynamics compressors with upward makeup. */
function buildCrushComp(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const splitLow = param(params, 'splitLow', 180, 80, 800);
  const splitHigh = Math.max(splitLow * 1.5, param(params, 'splitHigh', 2800, 1000, 9000));
  const upward = param(params, 'upward', 0.5, 0, 1);
  const downward = param(params, 'downward', 0.6, 0, 1);
  const threshold = param(params, 'threshold', -24, -54, 0);
  const inputGainValue = param(params, 'inputGain', 1, 0.25, 4);
  const outputGainValue = param(params, 'outputGain', 1, 0, 4);
  const mix = param(params, 'mix', 1, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const inGain = offline.createGain();
  inGain.gain.value = inputGainValue;
  input.connect(inGain);
  const wetSum = offline.createGain();
  const makeup = offline.createGain();
  const upDb = upward * 12;
  makeup.gain.value = Math.pow(10, upDb / 20) * outputGainValue;
  const wet = offline.createGain();
  wet.gain.value = mix;
  wetSum.connect(makeup).connect(wet).connect(output);
  const maxHz = offline.sampleRate * 0.45;
  const specs: { type: BiquadFilterType; freq: number; q: number }[] = [
    { type: 'lowpass', freq: clamp(splitLow, 20, maxHz), q: 0.707 },
    { type: 'bandpass', freq: clamp(Math.sqrt(splitLow * splitHigh), 20, maxHz), q: 0.75 },
    { type: 'highpass', freq: clamp(splitHigh, 20, maxHz), q: 0.707 },
  ];
  for (const spec of specs) {
    const band = offline.createBiquadFilter();
    band.type = spec.type;
    band.frequency.value = spec.freq;
    band.Q.value = spec.q;
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = threshold;
    comp.knee.value = 6;
    comp.ratio.value = clamp(1 + downward * 11, 1, 20);
    comp.attack.value = 0.004;
    comp.release.value = 0.1;
    inGain.connect(band).connect(comp).connect(wetSum);
  }
  return { input, output };
}

function makeBiquad(
  offline: OfflineAudioContext,
  type: BiquadFilterType,
  freq: number,
  q: number,
  gainDb = 0,
): BiquadFilterNode {
  const node = offline.createBiquadFilter();
  node.type = type;
  node.frequency.value = clamp(freq, 10, offline.sampleRate * 0.45);
  node.Q.value = clamp(q, 0.0001, 40);
  node.gain.value = clamp(gainDb, -40, 40);
  return node;
}

/** Parallel band-pass formant bank summed with a direct path so the level stays stable. */
function addFormantBank(
  offline: OfflineAudioContext,
  source: AudioNode,
  centers: number[],
  scale: number,
  weights: number[],
  direct: number,
): GainNode {
  const sum = offline.createGain();
  sum.gain.value = 1;
  if (direct > 0) {
    const directGain = offline.createGain();
    directGain.gain.value = direct;
    source.connect(directGain).connect(sum);
  }
  centers.forEach((center, index) => {
    const band = makeBiquad(offline, 'bandpass', center * scale, 3.2);
    const gain = offline.createGain();
    gain.gain.value = weights[index] ?? 0.2;
    source.connect(band).connect(gain).connect(sum);
  });
  return sum;
}

/** Moon Tune offline stage: formant colour bank plus a short stereo doubler. Pitch tracking is bypassed offline. */
function buildMoonTune(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const formant = param(params, 'formant', 0, -6, 6);
  const doubler = param(params, 'doubler', 0.25, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const hp = makeBiquad(offline, 'highpass', 70, 0.707);
  input.connect(hp);

  const dry = offline.createGain();
  dry.gain.value = 0.78;
  hp.connect(dry).connect(output);

  const bank = addFormantBank(
    offline,
    hp,
    [550, 1450, 2650],
    Math.pow(2, formant / 12),
    [0.34, 0.28, 0.22],
    0.5,
  );
  const wet = offline.createGain();
  wet.gain.value = 0.5;
  bank.connect(wet).connect(output);

  if (doubler > 0.0001) {
    const voices: [number, number][] = [
      [0.011, -0.85],
      [0.019, 0.85],
    ];
    for (const [time, pan] of voices) {
      const delay = offline.createDelay(0.2);
      delay.delayTime.value = time;
      const gain = offline.createGain();
      gain.gain.value = doubler * 0.45;
      const panner = offline.createStereoPanner();
      panner.pan.value = pan;
      hp.connect(delay).connect(gain).connect(panner).connect(output);
    }
  }
  return { input, output };
}

/** Planterra Tune offline stage: throat formant bank with a subtle vibrato delay. Pitch tracking is bypassed offline. */
function buildPlanterraTune(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const throat = param(params, 'throat', 0, -6, 6);
  const vibrato = param(params, 'vibrato', 0.25, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const hp = makeBiquad(offline, 'highpass', 80, 0.707);
  input.connect(hp);

  const dry = offline.createGain();
  dry.gain.value = 0.78;
  hp.connect(dry).connect(output);

  const bank = addFormantBank(
    offline,
    hp,
    [500, 1300, 2500, 3500],
    Math.pow(2, throat / 12),
    [0.34, 0.28, 0.2, 0.14],
    0.45,
  );
  const wet = offline.createGain();
  wet.gain.value = 0.55;
  bank.connect(wet).connect(output);

  if (vibrato > 0.0001) {
    const delay = offline.createDelay(0.05);
    delay.delayTime.value = 0.008;
    const lfo = offline.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 5.2;
    const depth = offline.createGain();
    depth.gain.value = 0.0004 + vibrato * 0.0012;
    lfo.connect(depth).connect(delay.delayTime);
    lfo.start(0);
    const tone = makeBiquad(offline, 'lowpass', 4200, 0.707);
    const gain = offline.createGain();
    gain.gain.value = 0.05 + vibrato * 0.35;
    hp.connect(delay).connect(tone).connect(gain).connect(output);
  }
  return { input, output };
}

/** ClearShift offline stage: formant colour bank plus dual modulated delays that grow with the shift amount. */
function buildClearShift(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const semitones = param(params, 'semitones', 0, -12, 12);
  const cents = param(params, 'cents', 0, -100, 100);
  const formant = param(params, 'formant', 0, -6, 6);
  const smoothness = param(params, 'smoothness', 0.5, 0, 1);
  const mix = param(params, 'mix', 1, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();

  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const hp = makeBiquad(offline, 'highpass', 65, 0.707);
  input.connect(hp);

  const formantScale = Math.pow(2, formant / 12);
  const bank = addFormantBank(
    offline,
    hp,
    [600, 1400, 2700],
    formantScale,
    [0.3, 0.24, 0.18],
    0.6,
  );
  const wet = offline.createGain();
  wet.gain.value = mix;
  bank.connect(wet).connect(output);

  const shiftCents = semitones * 100 + cents;
  const shiftAmount = Math.min(1, Math.abs(shiftCents) / 1200);
  if (shiftAmount > 0.001) {
    const voices: [number, number, number][] = [
      [0.013, -0.8, 0.55],
      [0.021, 0.8, 1.15],
    ];
    for (const [time, pan, rate] of voices) {
      const delay = offline.createDelay(0.2);
      delay.delayTime.value = time;
      const lfo = offline.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = rate;
      const depth = offline.createGain();
      depth.gain.value = (0.0004 + shiftAmount * 0.0026) * (0.4 + smoothness * 0.6);
      lfo.connect(depth).connect(delay.delayTime);
      lfo.start(0);
      const gain = offline.createGain();
      gain.gain.value = 0.2;
      const panner = offline.createStereoPanner();
      panner.pan.value = pan;
      hp.connect(delay).connect(gain).connect(panner).connect(wet);
    }
  }
  return { input, output };
}

/** Ghost Layer offline stage: two Haas-delayed, detuned voices panned out over a high-passed wet path. */
function buildGhostLayer(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const width = param(params, 'width', 0.7, 0, 1);
  const detune = param(params, 'detune', 12, 5, 25);
  const haas = param(params, 'haas', 18, 10, 35);
  const lowCut = param(params, 'lowCut', 120, 40, 400);
  const mix = param(params, 'mix', 0.4, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();

  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  // Sum the wet path to mono before the doubler, then spread it into stereo again.
  const mono = offline.createGain();
  mono.channelCount = 1;
  mono.channelCountMode = 'explicit';
  mono.channelInterpretation = 'speakers';
  input.connect(mono);
  const hp = makeBiquad(offline, 'highpass', lowCut, 0.707);
  mono.connect(hp);

  const wet = offline.createGain();
  wet.gain.value = mix;
  wet.connect(output);

  const deviation = Math.pow(2, detune / 1200) - 1;
  const voices: [number, number, number][] = [
    [haas * 0.8, -1, 0.7],
    [haas * 1.25, 1, 1.1],
  ];
  for (const [ms, side, rate] of voices) {
    const delay = offline.createDelay(0.2);
    delay.delayTime.value = ms / 1000;
    const lfo = offline.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = rate;
    const depth = offline.createGain();
    depth.gain.value = (deviation / (2 * Math.PI * rate)) * 0.5;
    lfo.connect(depth).connect(delay.delayTime);
    lfo.start(0);
    const gain = offline.createGain();
    gain.gain.value = 0.55;
    const panner = offline.createStereoPanner();
    panner.pan.value = side * (0.15 + width * 0.8);
    hp.connect(delay).connect(gain).connect(panner).connect(wet);
  }
  return { input, output };
}

/** gritBox Vox offline stage: asymmetric preamp, radio bandpass, crush/clip stage and filtered slapback. */
function buildGritBox(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const drive = param(params, 'drive', 0.45, 0, 1);
  const tone = param(params, 'tone', 1200, 200, 5000);
  const crunch = param(params, 'crunch', 0.35, 0, 1);
  const crushOn = param(params, 'crush', 0, 0, 1) >= 0.5;
  const slapback = param(params, 'slapback', 0.25, 0, 1);
  const mix = param(params, 'mix', 1, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();

  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const curveSize = 2049;
  const preGain = 1 + drive * 18;
  const bias = drive * 0.25;
  const postGain = 1 / (1 + drive * 2.2);
  const preCurve = new Float32Array(curveSize);
  for (let i = 0; i < curveSize; i++) {
    const x = (i / (curveSize - 1)) * 2 - 1;
    preCurve[i] = (Math.tanh(x * preGain + bias) - Math.tanh(bias)) * postGain;
  }
  const pre = offline.createWaveShaper();
  pre.curve = preCurve;
  pre.oversample = 'none';
  input.connect(pre);

  const band = makeBiquad(offline, 'bandpass', tone, 1.2);
  pre.connect(band);

  const clipCurve = new Float32Array(curveSize);
  if (crushOn) {
    const steps = Math.max(3, Math.round(4 + (1 - crunch) * 28));
    for (let i = 0; i < curveSize; i++) {
      const x = (i / (curveSize - 1)) * 2 - 1;
      clipCurve[i] = (Math.round((x * 0.5 + 0.5) * steps) / steps) * 2 - 1;
    }
  } else {
    const g = 1 + crunch * 6;
    const comp = 1 / (1 + crunch * 1.5);
    for (let i = 0; i < curveSize; i++) {
      const x = (i / (curveSize - 1)) * 2 - 1;
      clipCurve[i] = Math.tanh(x * g) * comp;
    }
  }
  const clip = offline.createWaveShaper();
  clip.curve = clipCurve;
  clip.oversample = 'none';
  band.connect(clip);

  const wet = offline.createGain();
  wet.gain.value = mix;
  wet.connect(output);
  const wetDirect = offline.createGain();
  wetDirect.gain.value = 0.8;
  clip.connect(wetDirect).connect(wet);

  if (slapback > 0.0001) {
    const delay = offline.createDelay(0.5);
    delay.delayTime.value = 0.09;
    const damp = makeBiquad(offline, 'lowpass', 2800, 0.707);
    const slap = offline.createGain();
    slap.gain.value = slapback * 0.55;
    clip.connect(delay).connect(damp).connect(slap).connect(wet);
    const feedback = offline.createGain();
    feedback.gain.value = 0.2;
    damp.connect(feedback).connect(delay);
  }
  return { input, output };
}

/** MAD EQ4 offline stage: active bands as native biquads in series. Offline export does not model per-band dynamics. */
function buildMadEq4(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const input = offline.createGain();
  const output = offline.createGain();
  const maxHz = offline.sampleRate * 0.45;
  const defaults = [60, 180, 500, 1400, 3600, 7500, 12000, 17000];
  let tail: AudioNode = input;
  for (let i = 0; i < 8; i++) {
    const on = param(params, `b${i}On`, i < 4 ? 1 : 0, 0, 1) >= 0.5;
    if (!on) continue;
    const typeIndex = Math.round(param(params, `b${i}Type`, i === 0 ? 1 : i === 3 ? 2 : 0, 0, 5));
    const filter = offline.createBiquadFilter();
    filter.type =
      typeIndex === 1
        ? 'lowshelf'
        : typeIndex === 2
          ? 'highshelf'
          : typeIndex === 3
            ? 'highpass'
            : typeIndex === 4
              ? 'lowpass'
              : typeIndex === 5
                ? 'notch'
                : 'peaking';
    filter.frequency.value = clamp(param(params, `b${i}Freq`, defaults[i], 20, 20000), 10, maxHz);
    const gain = param(params, `b${i}Gain`, 0, -18, 18);
    const q = param(params, `b${i}Q`, 1, 0.2, 12);
    if (filter.type === 'peaking' || filter.type === 'lowshelf' || filter.type === 'highshelf') {
      filter.gain.value = gain;
    }
    if (filter.type === 'peaking' || filter.type === 'notch') filter.Q.value = q;
    else if (filter.type === 'highpass' || filter.type === 'lowpass') filter.Q.value = clamp(q * 0.707, 0.3, 6);
    tail.connect(filter);
    tail = filter;
  }
  const outGain = offline.createGain();
  outGain.gain.value = Math.pow(10, param(params, 'out', 0, 0, 12) / 20);
  tail.connect(outGain).connect(output);
  return { input, output };
}

/** Water 2A offline stage: native soft-knee compressor plus HF shelf, makeup gain and a tube-warmth shaper. */
function buildWater2A(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const peakReduction = param(params, 'peakReduction', 5, 0, 10);
  const gainDb = param(params, 'gain', 6, 0, 24);
  const limit = param(params, 'mode', 0, 0, 1) >= 0.5;
  const hf = param(params, 'hfEmphasis', 3, 0, 10);
  const input = offline.createGain();
  const output = offline.createGain();

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -10 - peakReduction * 2.4;
  comp.knee.value = limit ? 3 : 8;
  comp.ratio.value = limit ? 12 : 3;
  comp.attack.value = 0.01;
  comp.release.value = 0.25;
  input.connect(comp);

  const shelf = makeBiquad(offline, 'highshelf', 3500, 0.707, hf * 0.6);
  const makeup = offline.createGain();
  makeup.gain.value = Math.pow(10, gainDb / 20);
  const size = 2049;
  const curve = new Float32Array(size);
  const bias = 0.055;
  const drive = 1.12;
  const biasTanh = Math.tanh(bias);
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * 2 - 1;
    const y = (Math.tanh(x * drive + bias) - biasTanh) / drive;
    curve[i] = Math.tanh(y * 1.05) / 1.05;
  }
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = 'none';
  comp.connect(shelf).connect(makeup).connect(shaper).connect(output);
  return { input, output };
}

/** Tape Break offline stage: pass-through when play is active; a fixed muffled fade when the stop trigger is set. */
function buildTapeBreak(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const triggered = param(params, 'trigger', 0, 0, 1) >= 0.5;
  const lofi = param(params, 'lofi', 0.4, 0, 1);
  const subDrop = param(params, 'subDrop', 0.45, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  if (!triggered) {
    input.connect(output);
    return { input, output };
  }
  // The time ramps cannot be scheduled on a native node; keep a quiet, low-passed residue.
  const lp = makeBiquad(offline, 'lowpass', 160 + (1 - lofi) * 420, 0.9);
  const gain = offline.createGain();
  gain.gain.value = 0.01 + subDrop * 0.04;
  input.connect(lp).connect(gain).connect(output);
  return { input, output };
}

/* ------------------------------------------------------------------ */
/* Custom lo-fi / creative WAM offline approximations                  */
/* ------------------------------------------------------------------ */

const DECADE_EQ_CURVES: [number, number, number, number][] = [
  [240, 3200, 900, 3],
  [150, 4300, 900, 2.2],
  [95, 5600, 800, 1.6],
  [68, 7500, 1200, 1.2],
  [48, 9800, 1000, 0.4],
  [36, 12500, 3000, 1.2],
  [28, 15500, 2200, 0.6],
  [20, 19000, 1200, 0],
];

function createOfflineNoiseSource(offline: OfflineAudioContext, seed: number, seconds = 2): AudioBufferSourceNode {
  const length = Math.max(1, Math.floor(offline.sampleRate * seconds));
  const buffer = offline.createBuffer(2, length, offline.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let state = (seed + ch * 7919) >>> 0;
    for (let i = 0; i < length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      data[i] = state / 2147483648 - 1;
    }
  }
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function createOfflineImpulse(offline: OfflineAudioContext, seconds: number, decay: number, tone: number, seed: number): AudioBuffer {
  const length = Math.max(1, Math.floor(offline.sampleRate * seconds));
  const buffer = offline.createBuffer(2, length, offline.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let state = (seed + ch * 3571) >>> 0;
    let lp = 0;
    for (let i = 0; i < length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const white = state / 2147483648 - 1;
      lp += tone * (white - lp);
      const env = Math.pow(1 - i / length, decay);
      data[i] = lp * env;
    }
  }
  return buffer;
}

function makeSaturationCurve(preGain: number, bias: number, postGain: number) {
  const size = 2049;
  const curve = new Float32Array(new ArrayBuffer(size * 4));
  const biasTanh = Math.tanh(bias);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = (Math.tanh(x * preGain + bias) - biasTanh) * postGain;
  }
  return curve;
}

function addLfoToParam(offline: OfflineAudioContext, target: AudioParam, rate: number, depth: number): void {
  if (depth <= 0.000001) return;
  const lfo = offline.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = rate;
  const amount = offline.createGain();
  amount.gain.value = depth;
  lfo.connect(amount).connect(target);
  lfo.start(0);
}

/** TimeMelt offline stage: selected band runs through a 0.5x rising delay ramp for a half-speed drop. */
function buildTimeMelt(offline: OfflineAudioContext, params: Record<string, number>, bpm: number, projectSec: number): EffectStage {
  const mix = param(params, 'mix', 1, 0, 1);
  const windowIndex = Math.max(0, Math.min(5, Math.round(param(params, 'window', 3, 0, 5))));
  const tempo = param(params, 'tempo', bpm, 70, 180);
  const bandLow = Math.round(param(params, 'band', 0, 0, 1)) < 1;
  const beats = [0.25, 0.5, 1, 2, 4, 8][windowIndex] ?? 2;
  const windowSec = Math.max(0.04, (60 / tempo) * beats);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const low = makeBiquad(offline, 'lowpass', 700, 0.707);
  const high = makeBiquad(offline, 'highpass', 700, 0.707);
  input.connect(low);
  input.connect(high);

  const delay = offline.createDelay(Math.max(0.2, windowSec + 0.06));
  const span = windowSec * 2;
  const horizon = projectSec + 1.5;
  delay.delayTime.setValueAtTime(0, 0);
  for (let t = 0; t < horizon; t += span) {
    const start = t + 0.0001;
    delay.delayTime.setValueAtTime(0, start);
    delay.delayTime.linearRampToValueAtTime(windowSec, start + span);
  }

  const wet = offline.createGain();
  wet.gain.value = mix;
  const otherBand = offline.createGain();
  otherBand.gain.value = mix;
  const selected = bandLow ? low : high;
  const untouched = bandLow ? high : low;
  selected.connect(delay).connect(wet).connect(output);
  untouched.connect(otherBand).connect(output);
  return { input, output };
}

/** BeatGate Matrix offline stage: tempo-synced 16-step gate automation plus a modulated reverse/scratch delay. */
function buildBeatGateMatrix(offline: OfflineAudioContext, params: Record<string, number>, bpm: number, projectSec: number): EffectStage {
  const tempo = param(params, 'tempo', bpm, 70, 180);
  const reverse = param(params, 'reverse', 0, 0, 1);
  const scratch = param(params, 'scratch', 0, 0, 1);
  const stepSec = Math.max(0.02, (60 / tempo) / 4);
  const gates: number[] = [];
  for (let i = 0; i < 16; i++) gates.push(param(params, `g${i}`, i % 4 < 2 ? 1 : 0, 0, 1) >= 0.5 ? 1 : 0);

  const input = offline.createGain();
  const gate = offline.createGain();
  const output = offline.createGain();
  const horizon = projectSec + 0.5;
  const steps = Math.ceil(horizon / stepSec) + 1;
  let current = gates[0];
  gate.gain.setValueAtTime(current, 0);
  for (let i = 1; i < steps; i++) {
    const t = i * stepSec;
    const target = gates[i % 16];
    const ramp = target ? 0.004 : 0.012;
    gate.gain.setValueAtTime(current, t);
    gate.gain.linearRampToValueAtTime(target, t + ramp);
    current = target;
  }

  const fxAmt = Math.max(reverse, scratch);
  const dry = offline.createGain();
  dry.gain.value = 1 - fxAmt;
  input.connect(dry).connect(gate);
  if (fxAmt > 0.001) {
    const delay = offline.createDelay(0.3);
    const base = reverse > 0.5 ? Math.min(0.25, Math.max(0.02, stepSec)) : 0.012;
    delay.delayTime.value = base;
    if (scratch > 0.001) addLfoToParam(offline, delay.delayTime, 3.4, Math.min(base * 0.8, scratch * 0.006));
    const wet = offline.createGain();
    wet.gain.value = fxAmt * (reverse > 0.5 ? 0.85 : 0.8);
    input.connect(delay).connect(wet).connect(gate);
  }
  gate.connect(output);
  return { input, output };
}

/** Retro Colorist offline stage: serial noise, wobble, tube, crush, reverb and magnetic stages with toggles. */
function buildRetroColorist(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const magnitude = param(params, 'magnitude', 0.65, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  let tail: AudioNode = input;

  if (param(params, 'noiseOn', 1, 0, 1) >= 0.5) {
    const amount = param(params, 'noise', 0.35, 0, 1) * magnitude;
    if (amount > 0.001) {
      const noiseType = Math.round(param(params, 'noiseType', 0, 0, 1));
      const stage = offline.createGain();
      tail.connect(stage);
      const source = createOfflineNoiseSource(offline, 0x12345);
      const filter = offline.createBiquadFilter();
      filter.type = noiseType === 0 ? 'highpass' : 'lowpass';
      filter.frequency.value = noiseType === 0 ? 1800 : 5200;
      filter.Q.value = 0.707;
      const gain = offline.createGain();
      gain.gain.value = amount * 0.28;
      source.connect(filter).connect(gain).connect(stage);
      source.start(0);
      tail = stage;
    }
  }

  if (param(params, 'wobbleOn', 1, 0, 1) >= 0.5) {
    const amount = param(params, 'wobble', 0.25, 0, 1) * magnitude;
    if (amount > 0.001) {
      const delay = offline.createDelay(0.06);
      delay.delayTime.value = 0.009;
      addLfoToParam(offline, delay.delayTime, 0.72, amount * 0.0045);
      addLfoToParam(offline, delay.delayTime, 5.1, amount * 0.0012);
      const next = offline.createGain();
      tail.connect(delay).connect(next);
      tail = next;
    }
  }

  if (param(params, 'distortOn', 1, 0, 1) >= 0.5) {
    const drive = param(params, 'distort', 0.3, 0, 1) * magnitude;
    if (drive > 0.001) {
      const shaper = offline.createWaveShaper();
      shaper.curve = makeSaturationCurve(1 + drive * 14, drive * 0.14, 1 / (1 + drive * 2.8));
      shaper.oversample = 'none';
      const next = offline.createGain();
      tail.connect(shaper).connect(next);
      tail = next;
    }
  }

  if (param(params, 'digitalOn', 0, 0, 1) >= 0.5) {
    const drive = param(params, 'digital', 0.2, 0, 1) * magnitude;
    if (drive > 0.001) {
      const bits = Math.max(3, Math.round(16 - drive * 12));
      const levels = Math.pow(2, bits);
      const curve = new Float32Array(2049);
      for (let i = 0; i < curve.length; i++) {
        const x = (i / (curve.length - 1)) * 2 - 1;
        curve[i] = (Math.round((x * 0.5 + 0.5) * levels) / levels) * 2 - 1;
      }
      const shaper = offline.createWaveShaper();
      shaper.curve = curve;
      shaper.oversample = 'none';
      const next = offline.createGain();
      tail.connect(shaper).connect(next);
      tail = next;
    }
  }

  if (param(params, 'spaceOn', 1, 0, 1) >= 0.5) {
    const amount = param(params, 'space', 0.3, 0, 1) * magnitude;
    if (amount > 0.001) {
      const spring = Math.round(param(params, 'spaceType', 0, 0, 1)) === 0;
      const next = offline.createGain();
      const dry = offline.createGain();
      dry.gain.value = 1 - amount * 0.16;
      tail.connect(dry).connect(next);
      const convolver = offline.createConvolver();
      convolver.buffer = createOfflineImpulse(offline, spring ? 1.3 + amount * 1.1 : 1.8 + amount * 1.8, spring ? 2.2 : 2.7, spring ? 0.42 : 0.26, spring ? 0x5151 : 0x6262);
      const wet = offline.createGain();
      wet.gain.value = amount * 0.9;
      tail.connect(convolver).connect(wet).connect(next);
      tail = next;
    }
  }

  if (param(params, 'magneticOn', 1, 0, 1) >= 0.5) {
    const drive = param(params, 'magnetic', 0.3, 0, 1) * magnitude;
    if (drive > 0.001) {
      const lp = makeBiquad(offline, 'lowpass', clamp(14000 * Math.pow(0.075, drive), 500, offline.sampleRate * 0.45), 0.707);
      const gain = offline.createGain();
      gain.gain.value = 1 - drive * 0.55;
      const next = offline.createGain();
      tail.connect(lp).connect(gain).connect(next);
      tail = next;
    }
  }

  tail.connect(output);
  return { input, output };
}

/** Dusty Platter offline stage: warp LFO, decade EQ curve, wear shaper, mechanical hum and dust noise. */
function buildDustyPlatter(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const input = offline.createGain();
  const output = offline.createGain();
  let tail: AudioNode = input;

  const warp = param(params, 'warp', 0.2, 0, 1);
  if (warp > 0.001) {
    const delay = offline.createDelay(0.06);
    delay.delayTime.value = 0.01;
    addLfoToParam(offline, delay.delayTime, 0.55, warp * 0.0072);
    addLfoToParam(offline, delay.delayTime, 2.8, warp * 0.0016);
    const next = offline.createGain();
    tail.connect(delay).connect(next);
    tail = next;
  }

  const decade = Math.max(0, Math.min(7, Math.round(param(params, 'decade', 4, 0, 7))));
  const [lowHz, highHz, midHz, midDb] = DECADE_EQ_CURVES[decade];
  const hp = makeBiquad(offline, 'highpass', lowHz, 0.707);
  const peak = makeBiquad(offline, 'peaking', midHz, 0.9, midDb);
  const lp = makeBiquad(offline, 'lowpass', highHz, 0.707);
  const eqOut = offline.createGain();
  tail.connect(hp).connect(peak).connect(lp).connect(eqOut);
  tail = eqOut;

  const wear = param(params, 'wear', 0.25, 0, 1);
  if (wear > 0.001) {
    const shaper = offline.createWaveShaper();
    shaper.curve = makeSaturationCurve(1 + wear * 5, wear * 0.12, 1 / (0.65 + wear * 4.35));
    shaper.oversample = 'none';
    const wearLp = makeBiquad(offline, 'lowpass', clamp(15000 * Math.pow(0.15, wear), 1800, offline.sampleRate * 0.45), 0.707);
    const next = offline.createGain();
    tail.connect(shaper).connect(wearLp).connect(next);
    tail = next;
  }

  const post = offline.createGain();
  tail.connect(post);
  post.connect(output);

  const mechanical = param(params, 'mechanical', 0.25, 0, 1);
  if (mechanical > 0.001) {
    const noise = createOfflineNoiseSource(offline, 0x2468);
    const rumble = makeBiquad(offline, 'lowpass', 180, 0.707);
    const rumbleGain = offline.createGain();
    rumbleGain.gain.value = mechanical * 0.1;
    noise.connect(rumble).connect(rumbleGain).connect(post);
    noise.start(0);
    const hums: [number, number][] = [
      [60, 0.42],
      [120, 0.16],
    ];
    for (const [freq, amp] of hums) {
      const osc = offline.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = offline.createGain();
      gain.gain.value = mechanical * 0.34 * amp;
      osc.connect(gain).connect(post);
      osc.start(0);
    }
  }

  const dust = param(params, 'dust', 0.35, 0, 1);
  if (dust > 0.001) {
    const noise = createOfflineNoiseSource(offline, 0x9753);
    const crackle = makeBiquad(offline, 'bandpass', 4200, 0.8);
    const gain = offline.createGain();
    gain.gain.value = dust * 0.28;
    noise.connect(crackle).connect(gain).connect(post);
    noise.start(0);
  }

  return { input, output };
}

/** VHS Dream offline stage: drift delay, heat saturation, dark chorus, wash convolution hall and static noise. */
function buildVhsDream(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const input = offline.createGain();
  const output = offline.createGain();
  let tail: AudioNode = input;

  const drift = param(params, 'drift', 0.35, 0, 1);
  if (drift > 0.001) {
    const delay = offline.createDelay(0.06);
    delay.delayTime.value = 0.009;
    addLfoToParam(offline, delay.delayTime, 0.36, drift * 0.006);
    addLfoToParam(offline, delay.delayTime, 5.7, drift * 0.0018);
    const next = offline.createGain();
    tail.connect(delay).connect(next);
    tail = next;
  }

  const heat = param(params, 'heat', 0.35, 0, 1);
  if (heat > 0.001) {
    const shaper = offline.createWaveShaper();
    shaper.curve = makeSaturationCurve(1 + heat * 8, heat * 0.18, 1 / (1 + heat * 2.3));
    shaper.oversample = 'none';
    const heatLp = makeBiquad(offline, 'lowpass', clamp(13500 * Math.pow(0.35, heat), 2800, offline.sampleRate * 0.45), 0.707);
    const next = offline.createGain();
    tail.connect(shaper).connect(heatLp).connect(next);
    tail = next;
  }

  const magic = param(params, 'magic', 0.4, 0, 1);
  if (magic > 0.001) {
    const blend = magic * 0.68;
    const next = offline.createGain();
    const dry = offline.createGain();
    dry.gain.value = 1 - blend;
    tail.connect(dry).connect(next);
    const wetSum = offline.createGain();
    wetSum.gain.value = 0.5;
    const voices: { base: number; rate: number; pan: number }[] = [
      { base: 0.0135, rate: 0.68, pan: -0.65 },
      { base: 0.0182, rate: 0.93, pan: 0.65 },
    ];
    for (const voice of voices) {
      const delay = offline.createDelay(0.06);
      delay.delayTime.value = voice.base;
      addLfoToParam(offline, delay.delayTime, voice.rate, magic * 0.0058);
      const panner = offline.createStereoPanner();
      panner.pan.value = voice.pan;
      tail.connect(delay).connect(panner).connect(wetSum);
    }
    const chorusLp = makeBiquad(offline, 'lowpass', 4200, 0.707);
    const wet = offline.createGain();
    wet.gain.value = blend * 1.12;
    wetSum.connect(chorusLp).connect(wet).connect(next);
    tail = next;
  }

  const wash = param(params, 'wash', 0.35, 0, 1);
  if (wash > 0.001) {
    const next = offline.createGain();
    const dry = offline.createGain();
    dry.gain.value = 1 - wash * 0.16;
    tail.connect(dry).connect(next);
    const convolver = offline.createConvolver();
    convolver.buffer = createOfflineImpulse(offline, 2.2 + wash * 1.4, 2.6, 0.24, 0x5151);
    const wet = offline.createGain();
    wet.gain.value = wash * 0.9;
    tail.connect(convolver).connect(wet).connect(next);
    tail = next;
  }

  const post = offline.createGain();
  tail.connect(post);
  post.connect(output);

  const staticAmt = param(params, 'static', 0.25, 0, 1);
  if (staticAmt > 0.001) {
    const noise = createOfflineNoiseSource(offline, 0xbadf00d);
    const hp = makeBiquad(offline, 'highpass', 900, 0.707);
    const lp = makeBiquad(offline, 'lowpass', 8000, 0.707);
    const gain = offline.createGain();
    gain.gain.value = staticAmt * 0.26;
    noise.connect(hp).connect(lp).connect(gain).connect(post);
    noise.start(0);
  }

  return { input, output };
}

/* ------------------------------------------------------------------ */
/* WaveShaper Pro, Portal Grain and SliceLoop 16 offline approximations */
/* ------------------------------------------------------------------ */

const DEFAULT_WAVESHAPER_CURVE = [0.04, 0.04, 0.12, 0.34, 0.62, 0.84, 0.95, 1, 1, 1, 0.98, 0.86, 0.66, 0.42, 0.2, 0.07];
const DEFAULT_SLICELOOP_STEPS = [0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 3, 0, 4];

function curveSampleAt(points: number[], phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  const x = p * 16 - 0.5;
  let i0 = Math.floor(x);
  const fr = x - i0;
  i0 = ((i0 % 16) + 16) % 16;
  const i1 = (i0 + 1) & 15;
  return points[i0] + (points[i1] - points[i0]) * fr;
}

function scheduleCurveParam(
  audioParam: AudioParam,
  horizon: number,
  cycleSec: number,
  curve: number[],
  mapValue: (curveValue: number) => number,
  exponential: boolean,
): void {
  const safeCycle = Math.max(0.04, cycleSec);
  const total = Math.min(16384, Math.max(64, Math.ceil((horizon / safeCycle) * 64)));
  const dt = horizon / total;
  const first = exponential ? Math.max(1e-4, mapValue(curveSampleAt(curve, 0))) : mapValue(curveSampleAt(curve, 0));
  audioParam.setValueAtTime(first, 0);
  for (let k = 1; k <= total; k++) {
    const t = k * dt;
    const phase = (t / safeCycle) % 1;
    const raw = mapValue(curveSampleAt(curve, phase));
    const value = exponential ? Math.max(1e-4, raw) : raw;
    if (exponential) audioParam.exponentialRampToValueAtTime(value, t);
    else audioParam.linearRampToValueAtTime(value, t);
  }
}

function createOfflineBandPaths(
  offline: OfflineAudioContext,
  input: AudioNode,
  focus: number,
): { selected: AudioNode; unselected: AudioNode } {
  const selected = offline.createGain();
  const unselected = offline.createGain();
  if (focus === 0) {
    input.connect(selected);
    return { selected, unselected };
  }
  if (focus === 1) {
    input.connect(makeBiquad(offline, 'lowpass', 220, 0.707)).connect(selected);
    input.connect(makeBiquad(offline, 'highpass', 220, 0.707)).connect(unselected);
  } else if (focus === 3) {
    input.connect(makeBiquad(offline, 'highpass', 2800, 0.707)).connect(selected);
    input.connect(makeBiquad(offline, 'lowpass', 2800, 0.707)).connect(unselected);
  } else {
    input.connect(makeBiquad(offline, 'highpass', 220, 0.707)).connect(makeBiquad(offline, 'lowpass', 2800, 0.707)).connect(selected);
    input.connect(makeBiquad(offline, 'lowpass', 220, 0.707)).connect(unselected);
    input.connect(makeBiquad(offline, 'highpass', 2800, 0.707)).connect(unselected);
  }
  return { selected, unselected };
}

/** WaveShaper Pro offline stage: band-focused LFO automation for volume, filter, pan or stutter. */
function buildWaveShaperPro(
  offline: OfflineAudioContext,
  params: Record<string, number>,
  bpm: number,
  projectSec: number,
): EffectStage {
  const mode = Math.max(0, Math.min(3, Math.round(param(params, 'mode', 0, 0, 3))));
  const rateIdx = Math.max(0, Math.min(3, Math.round(param(params, 'rate', 2, 0, 3))));
  const focus = Math.max(0, Math.min(3, Math.round(param(params, 'band', 0, 0, 3))));
  const tempo = param(params, 'tempo', bpm, 70, 180);
  const depth = param(params, 'depth', 0.78, 0, 1);
  const mix = param(params, 'mix', 1, 0, 1);
  const beatSec = 60 / tempo;
  const beats = [1, 2, 4, 8][rateIdx] ?? 4;
  const cycleSec = beatSec * beats;
  const horizon = Math.max(0.5, projectSec + 0.35);
  const curve: number[] = [];
  for (let i = 0; i < 16; i++) curve.push(param(params, `p${i}`, DEFAULT_WAVESHAPER_CURVE[i], 0, 1));

  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);
  const wetBus = offline.createGain();
  const wet = offline.createGain();
  wet.gain.value = mix;
  wetBus.connect(wet).connect(output);

  const { selected, unselected } = createOfflineBandPaths(offline, input, focus);
  unselected.connect(wetBus);

  if (mode === 0) {
    const gain = offline.createGain();
    selected.connect(gain).connect(wetBus);
    scheduleCurveParam(gain.gain, horizon, cycleSec, curve, (cv) => 1 - depth * (1 - cv), false);
  } else if (mode === 1) {
    const filter = offline.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.9;
    selected.connect(filter).connect(wetBus);
    scheduleCurveParam(filter.frequency, horizon, cycleSec, curve, (cv) => clamp(14000 * Math.pow(180 / 14000, depth * (1 - cv)), 60, Math.min(16000, offline.sampleRate * 0.45)), true);
  } else if (mode === 2) {
    const panner = offline.createStereoPanner();
    panner.pan.value = 0;
    selected.connect(panner).connect(wetBus);
    scheduleCurveParam(panner.pan, horizon, cycleSec, curve, (cv) => clamp(depth * (cv * 2 - 1), -1, 1), false);
  } else {
    const delay = offline.createDelay(1);
    delay.delayTime.value = clamp(beatSec / 8, 0.02, 0.5);
    const fb = offline.createGain();
    fb.gain.value = 0.46;
    const delayWet = offline.createGain();
    delayWet.gain.value = 0;
    const direct = offline.createGain();
    direct.gain.value = 1;
    selected.connect(direct).connect(wetBus);
    selected.connect(delay);
    delay.connect(delayWet).connect(wetBus);
    delay.connect(fb).connect(delay);
    scheduleCurveParam(delayWet.gain, horizon, cycleSec, curve, (cv) => depth * clamp((0.5 - cv) * 2, 0, 1), false);
    scheduleCurveParam(direct.gain, horizon, cycleSec, curve, (cv) => 1 - depth * clamp((0.5 - cv) * 2, 0, 1) * 0.85, false);
  }
  return { input, output };
}

/** Portal Grain offline stage: scattered modulated delay voices with feedback echo network. */
function buildPortalGrain(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const sizeSec = param(params, 'size', 90, 10, 350) / 1000;
  const density = param(params, 'density', 22, 4, 64);
  const pitch = param(params, 'pitch', 0, -12, 12);
  const reverseMix = param(params, 'reverse', 0.5, 0, 1);
  const scatter = param(params, 'scatter', 0.8, 0, 1);
  const feedback = param(params, 'feedback', 0.35, 0, 0.85);
  const mix = param(params, 'mix', 0.65, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);
  const wet = offline.createGain();
  wet.gain.value = mix * 0.82;
  wet.connect(output);

  const voiceSum = offline.createGain();
  voiceSum.gain.value = 0.72;
  const voiceGain = 0.35 + 0.65 * Math.min(1, (density * sizeSec) / 2);
  const ratioDev = Math.pow(2, pitch / 12) - 1;
  const voices: [number, number, number, number][] = [
    [0.65, -1, 0.58, 0.62],
    [0.95, 1, 0.83, 0.56],
    [1.3, -0.55, 1.17, 0.5],
    [1.75, 0.62, 1.43, 0.44],
  ];
  for (let i = 0; i < voices.length; i++) {
    const [mult, panBase, rate, gainBase] = voices[i];
    const baseDelay = clamp(sizeSec * mult + 0.012, 0.012, 1.2);
    const delay = offline.createDelay(1.5);
    delay.delayTime.value = baseDelay;
    addLfoToParam(offline, delay.delayTime, rate, Math.min(baseDelay * 0.35, 0.018));
    if (Math.abs(ratioDev) > 0.001) {
      const lfoRate = Math.max(0.25, density / (5 + i));
      const lfo = offline.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = lfoRate;
      const depth = offline.createGain();
      depth.gain.value = clamp(Math.abs(ratioDev) / (2 * Math.PI * lfoRate), 0.0002, 0.035) * 0.4;
      lfo.connect(depth).connect(delay.delayTime);
      lfo.start(0);
    }
    const gain = offline.createGain();
    gain.gain.value = gainBase * voiceGain * (0.85 + reverseMix * 0.25);
    const panner = offline.createStereoPanner();
    panner.pan.value = clamp(panBase * scatter, -1, 1);
    input.connect(delay).connect(gain).connect(panner).connect(voiceSum);
  }
  voiceSum.connect(wet);

  // Feedback echo loop trailing the grain cloud.
  const fbDelay = offline.createDelay(1.5);
  fbDelay.delayTime.value = clamp(sizeSec * 1.2, 0.03, 1.1);
  const fbTone = makeBiquad(offline, 'lowpass', clamp(12000 * Math.pow(0.6, feedback), 4000, 14000), 0.707);
  const fbGain = offline.createGain();
  fbGain.gain.value = Math.min(0.72, feedback);
  voiceSum.connect(fbDelay).connect(fbTone);
  fbTone.connect(wet);
  fbTone.connect(fbGain).connect(fbDelay);
  return { input, output };
}

/** SliceLoop 16 offline stage: scheduled parallel gain/delay/filter branches per step mode. */
function buildSliceLoop16(
  offline: OfflineAudioContext,
  params: Record<string, number>,
  bpm: number,
  projectSec: number,
): EffectStage {
  const tempo = param(params, 'tempo', bpm, 70, 180);
  const mix = param(params, 'mix', 1, 0, 1);
  const stepSec = Math.max(0.03, 60 / tempo / 4);
  const modes: number[] = [];
  for (let i = 0; i < 16; i++) {
    modes.push(Math.max(0, Math.min(4, Math.round(param(params, `s${i}`, DEFAULT_SLICELOOP_STEPS[i], 0, 4)))));
  }
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);
  const wet = offline.createGain();
  wet.gain.value = mix;
  wet.connect(output);

  const normalGain = offline.createGain();
  normalGain.gain.value = 0;
  input.connect(normalGain).connect(wet);

  const revDelay = offline.createDelay(0.6);
  revDelay.delayTime.value = 0.001;
  const revGain = offline.createGain();
  revGain.gain.value = 0;
  input.connect(revDelay).connect(revGain).connect(wet);

  const stDelay = offline.createDelay(0.6);
  stDelay.delayTime.value = clamp(stepSec * 0.5, 0.005, 0.5);
  const stFb = offline.createGain();
  stFb.gain.value = 0.48;
  const stGain = offline.createGain();
  stGain.gain.value = 0;
  input.connect(stDelay);
  stDelay.connect(stFb).connect(stDelay);
  stDelay.connect(stGain).connect(wet);

  const tapeDelay = offline.createDelay(0.6);
  tapeDelay.delayTime.value = 0.001;
  const tapeLp = offline.createBiquadFilter();
  tapeLp.type = 'lowpass';
  tapeLp.frequency.value = 15000;
  tapeLp.Q.value = 0.707;
  const tapeGain = offline.createGain();
  tapeGain.gain.value = 0;
  input.connect(tapeDelay).connect(tapeLp).connect(tapeGain).connect(wet);

  const bp = offline.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1200;
  bp.Q.value = 2.2;
  const bpGain = offline.createGain();
  bpGain.gain.value = 0;
  input.connect(bp).connect(bpGain).connect(wet);

  const horizon = Math.max(0.5, projectSec + 0.35);
  const totalSteps = Math.min(2048, Math.ceil(horizon / stepSec) + 1);
  const gates: AudioParam[] = [normalGain.gain, revGain.gain, stGain.gain, tapeGain.gain, bpGain.gain];
  const gateCurr = [0, 0, 0, 0, 0];
  for (let i = 0; i < totalSteps; i++) {
    const t = i * stepSec;
    const mode = modes[i % 16];
    const edge = Math.min(t + 0.003, t + stepSec * 0.5);
    for (let m = 0; m < 5; m++) {
      const target = mode === m ? 1 : 0;
      gates[m].setValueAtTime(gateCurr[m], t);
      gates[m].linearRampToValueAtTime(target, edge);
      gateCurr[m] = target;
    }
    if (mode === 1) {
      revDelay.delayTime.setValueAtTime(stepSec, t);
      revDelay.delayTime.linearRampToValueAtTime(0.001, t + stepSec);
    } else if (mode === 3) {
      tapeDelay.delayTime.setValueAtTime(0.001, t);
      tapeDelay.delayTime.exponentialRampToValueAtTime(Math.max(0.005, stepSec * 0.45), t + stepSec);
      tapeLp.frequency.setValueAtTime(15000, t);
      tapeLp.frequency.exponentialRampToValueAtTime(180, t + stepSec);
      tapeGain.gain.setValueAtTime(1, edge);
      tapeGain.gain.linearRampToValueAtTime(0.015, t + stepSec);
      gateCurr[3] = 0.015;
    } else if (mode === 4) {
      bp.frequency.setValueAtTime(500, t);
      bp.frequency.exponentialRampToValueAtTime(4200, t + stepSec);
    }
  }
  return { input, output };
}

/* ------------------------------------------------------------------ */
/* Saturation, clipper and exciter offline approximations             */
/* ------------------------------------------------------------------ */

function makeShaperCurve(range: number, size: number, mapFn: (x: number) => number): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(new ArrayBuffer(size * 4));
  for (let i = 0; i < size; i++) {
    const x = ((i / (size - 1)) * 2 - 1) * range;
    curve[i] = clamp(mapFn(x), -4, 4);
  }
  return curve;
}

/** Knock Clipper offline stage: 2x oversampled soft-knee transfer curve after input drive. */
function buildKnockClipper(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const thresholdDb = param(params, 'threshold', -6, -24, 0);
  const knee = param(params, 'knee', 0.45, 0, 1);
  const driveDb = param(params, 'drive', 6, 0, 24);
  const ceilingDb = param(params, 'ceiling', 0, -12, 0);
  const T = Math.pow(10, thresholdDb / 20);
  const C = Math.max(T * 1.02, Math.pow(10, ceilingDb / 20));
  const H = Math.max(1e-4, C - T);
  const scale = 3.2 - knee * 2.4;
  const pre = Math.pow(10, driveDb / 20);
  const denom = Math.tanh(scale);
  const curve = makeShaperCurve(8, 4097, (x) => {
    const d = x * pre;
    const ax = Math.abs(d);
    if (ax <= T) return d;
    const shaped = Math.min(C, T + H * (Math.tanh(((ax - T) / H) * scale) / denom));
    return d < 0 ? -shaped : shaped;
  });
  const input = offline.createGain();
  const output = offline.createGain();
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = '2x';
  input.connect(shaper).connect(output);
  return { input, output };
}

/** 808 Diablo offline stage: attack/body filter balance into a 2x oversampled Soft/Hard clipper and sub shelf. */
function build808Diablo(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const punch = param(params, 'punch', 5, -6, 15);
  const sustain = param(params, 'sustain', 2, -12, 12);
  const hard = Math.round(param(params, 'clipMode', 0, 0, 1)) >= 1;
  const sub = param(params, 'sub', 0.25, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const sum = offline.createGain();
  sum.gain.value = 0.7;

  const core = offline.createGain();
  core.gain.value = 0.55;
  input.connect(core).connect(sum);
  const attack = makeBiquad(offline, 'highpass', 1600, 0.707);
  const attackGain = offline.createGain();
  attackGain.gain.value = Math.pow(10, (punch * 0.8) / 20);
  input.connect(attack).connect(attackGain).connect(sum);
  const body = makeBiquad(offline, 'lowpass', 260, 0.707);
  const bodyGain = offline.createGain();
  bodyGain.gain.value = Math.pow(10, sustain / 20);
  input.connect(body).connect(bodyGain).connect(sum);

  const curve = makeShaperCurve(6, 4097, (x) => {
    const d = x * 1.9;
    if (hard) return d > 1 ? 1 : d < -1 ? -1 : d;
    return Math.tanh(d);
  });
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = '2x';
  sum.connect(shaper);
  const subShelf = makeBiquad(offline, 'lowshelf', 95, 0.707, sub * 14);
  const subPeak = makeBiquad(offline, 'peaking', 70, 1.1, sub * 5);
  shaper.connect(subShelf).connect(subPeak).connect(output);
  return { input, output };
}

/** Decap Drive offline stage: five analog curve families with Drive, Punish, Thump shelf, Tone tilt and Mix. */
function buildDecapDrive(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const style = Math.round(param(params, 'style', 0, 0, 4));
  const drive = param(params, 'drive', 0.45, 0, 1);
  const punish = Math.round(param(params, 'punish', 0, 0, 1)) >= 1;
  const thump = param(params, 'thump', 0.3, 0, 1);
  const tone = param(params, 'tone', 0, -1, 1);
  const mix = param(params, 'mix', 1, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const preGain = (1 + drive * 22) * (punish ? 10 : 1);
  const postGain = 1 / Math.pow(preGain, 0.38);
  const tb = Math.tanh(0.18);
  const curve = makeShaperCurve(Math.min(260, preGain * 3 + 2), 4097, (x) => {
    if (style === 0) return (Math.tanh(x * 1.12 + 0.06) - Math.tanh(0.06)) * 0.98;
    if (style === 1) return Math.tanh(x * 1.18) * 0.8 + x / (1 + Math.abs(x) * 0.9) * 0.2;
    if (style === 2) return x / (1 + Math.abs(x) * 0.95);
    if (style === 3) return Math.tanh(x * 1.45 + 0.2) - tb;
    const clipped = Math.max(-1, Math.min(1, x * 1.35));
    return clipped * 0.62 + Math.tanh(x * 2.2) * 0.38;
  });
  const pre = offline.createGain();
  pre.gain.value = preGain;
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = '2x';
  const post = offline.createGain();
  post.gain.value = postGain;
  const thumpShelf = makeBiquad(offline, 'lowshelf', 110, 0.9, thump * 12);
  const thumpPeak = makeBiquad(offline, 'peaking', 90, 1.4, thump * 4);
  const toneLow = makeBiquad(offline, 'lowshelf', 1000, 0.707, -tone * 6);
  const toneHigh = makeBiquad(offline, 'highshelf', 1000, 0.707, tone * 6);
  const wet = offline.createGain();
  wet.gain.value = mix;
  input.connect(pre).connect(shaper).connect(post).connect(thumpShelf).connect(thumpPeak).connect(toneLow).connect(toneHigh).connect(wet).connect(output);
  return { input, output };
}

/** MultiSat 4 offline stage: four crossover bands with 2x oversampled style shapers, dynamics and level. */
function buildMultiSat4(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const input = offline.createGain();
  const output = offline.createGain();
  const lp0 = makeBiquad(offline, 'lowpass', 160, 0.707);
  const hp0 = makeBiquad(offline, 'highpass', 160, 0.707);
  const lp1 = makeBiquad(offline, 'lowpass', 900, 0.707);
  const hp1 = makeBiquad(offline, 'highpass', 900, 0.707);
  const lp2 = makeBiquad(offline, 'lowpass', 4500, 0.707);
  const hp2 = makeBiquad(offline, 'highpass', 4500, 0.707);
  input.connect(lp0);
  input.connect(hp0);
  hp0.connect(lp1);
  hp0.connect(hp1);
  hp1.connect(lp2);
  hp1.connect(hp2);
  const bandSources: AudioNode[] = [lp0, lp1, lp2, hp2];
  for (let i = 0; i < 4; i++) {
    const drive = param(params, 'd' + i, [0.42, 0.36, 0.32, 0.3][i], 0, 1);
    const dyn = param(params, 'y' + i, 0.3, 0, 1);
    const levelDb = param(params, 'l' + i, 0, -18, 18);
    const style = Math.round(param(params, 's' + i, 0, 0, 3));
    const preGain = 1 + drive * 18;
    const curve = makeShaperCurve(Math.min(60, preGain * 3 + 2), 2049, (x) => {
      if (style === 0) return Math.tanh(x * 1.08 + 0.07) - Math.tanh(0.07);
      if (style === 1) return Math.tanh(x * 0.92) * 0.94 + (x / (1 + Math.abs(x))) * 0.06;
      if (style === 2) return Math.tanh(x * 1.7) * 0.85 + Math.max(-1, Math.min(1, x)) * 0.15;
      const clipped = Math.max(-1, Math.min(1, x * 1.9));
      return clipped * 0.68 + Math.tanh(x * 2.4) * 0.32;
    });
    const pre = offline.createGain();
    pre.gain.value = preGain;
    const shaper = offline.createWaveShaper();
    shaper.curve = curve;
    shaper.oversample = '2x';
    const post = offline.createGain();
    post.gain.value = 1 / Math.pow(preGain, 0.45);
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -26;
    comp.knee.value = 8;
    comp.ratio.value = 1 + dyn * 9;
    comp.attack.value = 0.003;
    comp.release.value = 0.12;
    const level = offline.createGain();
    level.gain.value = Math.pow(10, levelDb / 20);
    bandSources[i].connect(pre).connect(shaper).connect(post).connect(comp).connect(level).connect(output);
  }
  return { input, output };
}

/** Warmth IV offline stage: DC-blocked asymmetric saturation with frequency-bias approximation and output trim. */
function buildWarmthIv(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const drive = param(params, 'drive', 0.4, 0, 1);
  const asym = param(params, 'asym', 0.45, 0, 1);
  const response = param(params, 'response', 0.5, 0, 1);
  const trimDb = param(params, 'trim', 0, -12, 12);
  const input = offline.createGain();
  const output = offline.createGain();
  const preGain = 1 + drive * 14;
  const bias = clamp(asym * 0.55 + response * 0.4, -0.95, 0.95);
  const tb = Math.tanh(bias);
  const curve = makeShaperCurve(Math.min(50, preGain * 3 + 2), 4097, (x) => Math.tanh(x * preGain + bias) - tb);
  const dcBlock = makeBiquad(offline, 'highpass', 20, 0.707);
  const pre = offline.createGain();
  pre.gain.value = preGain;
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = '2x';
  const post = offline.createGain();
  post.gain.value = 0.95 / Math.pow(preGain, 0.35);
  const trim = offline.createGain();
  trim.gain.value = Math.pow(10, trimDb / 20);
  input.connect(dcBlock).connect(pre).connect(shaper).connect(post).connect(trim).connect(output);
  return { input, output };
}

/** Air Sheen offline stage: dual-band high-frequency harmonic exciter with 2x oversampled shapers and Trim. */
function buildAirSheen(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const midAir = param(params, 'midAir', 0.45, 0, 1);
  const highAir = param(params, 'highAir', 0.35, 0, 1);
  const trimDb = param(params, 'trim', 0, -12, 12);
  const input = offline.createGain();
  const output = offline.createGain();
  const sum = offline.createGain();
  input.connect(sum);

  const curve = makeShaperCurve(8, 2049, (x) => Math.tanh(x * 1.05));
  const midHp = makeBiquad(offline, 'highpass', 1800, 0.707);
  const midLp = makeBiquad(offline, 'lowpass', 6500, 0.707);
  const midDrive = offline.createGain();
  midDrive.gain.value = 2 + midAir * 9;
  const midShaper = offline.createWaveShaper();
  midShaper.curve = curve;
  midShaper.oversample = '2x';
  const midWet = offline.createGain();
  midWet.gain.value = midAir * 0.58;
  input.connect(midHp).connect(midLp).connect(midDrive).connect(midShaper).connect(midWet).connect(sum);

  const highHp = makeBiquad(offline, 'highpass', 6500, 0.707);
  const highDrive = offline.createGain();
  highDrive.gain.value = 2 + highAir * 9;
  const highShaper = offline.createWaveShaper();
  highShaper.curve = curve;
  highShaper.oversample = '2x';
  const highWet = offline.createGain();
  highWet.gain.value = highAir * 0.58;
  input.connect(highHp).connect(highDrive).connect(highShaper).connect(highWet).connect(sum);

  const trim = offline.createGain();
  trim.gain.value = Math.pow(10, trimDb / 20);
  sum.connect(trim).connect(output);
  return { input, output };
}

/** FET-76 offline stage: input drive, fast FET compressor approximation and output trim. */
function buildFet76(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const inputDb = param(params, 'input', 12, -12, 30);
  const outputDb = param(params, 'output', 0, -24, 12);
  const attackUs = param(params, 'attack', 200, 20, 800);
  const releaseMs = param(params, 'release', 300, 50, 1100);
  const ratioIdx = Math.round(param(params, 'ratio', 0, 0, 4));
  const all = ratioIdx === 4;
  const ratio = [4, 8, 12, 20, 28][ratioIdx] ?? 4;
  const input = offline.createGain();
  const output = offline.createGain();
  const pre = offline.createGain();
  pre.gain.value = Math.pow(10, inputDb / 20);
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = all ? -24 : -20;
  comp.knee.value = 0;
  comp.ratio.value = Math.min(20, ratio);
  comp.attack.value = clamp((attackUs * 1e-6) * (all ? 0.55 : 1), 0, 1);
  comp.release.value = clamp(releaseMs * 1e-3 * (all ? 1.35 : 1), 0.01, 1);
  const post = offline.createGain();
  post.gain.value = Math.pow(10, outputDb / 20);
  input.connect(pre).connect(comp).connect(post).connect(output);
  return { input, output };
}

/** VoxFront offline stage: cubic gate shaper, VCA compressor with auto makeup and Gain ceiling. */
function buildVoxfront(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const gate = param(params, 'gate', 0.25, 0, 1);
  const compAmt = param(params, 'comp', 0.5, 0, 1);
  const gainDb = param(params, 'gain', 8, 0, 24);
  const input = offline.createGain();
  const output = offline.createGain();
  const gateThr = Math.pow(10, (-62 + gate * 40) / 20);
  const gateCurve = makeShaperCurve(1, 2049, (x) => {
    const ax = Math.abs(x);
    if (ax <= 1e-7) return 0;
    return ax < gateThr ? x * Math.pow(ax / gateThr, 2) : x;
  });
  const gateShaper = offline.createWaveShaper();
  gateShaper.curve = gateCurve;
  gateShaper.oversample = 'none';
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -24;
  comp.knee.value = 6;
  comp.ratio.value = 1 + compAmt * 9;
  comp.attack.value = 0.004;
  comp.release.value = 0.12;
  const makeup = offline.createGain();
  makeup.gain.value = Math.pow(10, (compAmt * 10) / 20);
  const ceiling = Math.min(4, Math.pow(10, gainDb / 20));
  const knee = ceiling * 0.7;
  const span = Math.max(1e-4, ceiling * 0.3);
  const ceilCurve = makeShaperCurve(8, 2049, (x) => {
    const a = Math.abs(x);
    if (a <= knee) return x;
    return (x < 0 ? -1 : 1) * (knee + span * Math.tanh((a - knee) / span));
  });
  const ceilShaper = offline.createWaveShaper();
  ceilShaper.curve = ceilCurve;
  ceilShaper.oversample = 'none';
  input.connect(gateShaper).connect(comp).connect(makeup).connect(ceilShaper).connect(output);
  return { input, output };
}

/** Console E-Strip offline stage: gate shaper, HPF/LPF, 4-band EQ, VCA compressor and makeup. */
function buildConsoleEstrip(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const hpf = param(params, 'hpf', 80, 20, 400);
  const lpf = param(params, 'lpf', 18000, 2000, 20000);
  const lfF = param(params, 'lfF', 100, 40, 300);
  const lfG = param(params, 'lfG', 0, -15, 15);
  const lmF = param(params, 'lmF', 600, 150, 1500);
  const lmG = param(params, 'lmG', 0, -15, 15);
  const lmQ = param(params, 'lmQ', 1, 0.3, 4);
  const hmF = param(params, 'hmF', 3200, 1500, 8000);
  const hmG = param(params, 'hmG', 0, -15, 15);
  const hmQ = param(params, 'hmQ', 1, 0.3, 4);
  const hfF = param(params, 'hfF', 8000, 3000, 16000);
  const hfG = param(params, 'hfG', 0, -15, 15);
  const gateDb = param(params, 'gate', -55, -80, -20);
  const thr = param(params, 'thr', -18, -40, 0);
  const ratio = param(params, 'ratio', 4, 1, 10);
  const makeupDb = param(params, 'makeup', 0, 0, 18);
  const input = offline.createGain();
  const output = offline.createGain();
  const gateThr = Math.pow(10, gateDb / 20);
  const gateCurve = makeShaperCurve(1, 2049, (x) => {
    const ax = Math.abs(x);
    if (ax <= 1e-7) return 0;
    return ax < gateThr ? x * Math.pow(ax / gateThr, 2) : x;
  });
  const gateShaper = offline.createWaveShaper();
  gateShaper.curve = gateCurve;
  gateShaper.oversample = 'none';
  const hp = makeBiquad(offline, 'highpass', hpf, 0.707);
  const lf = makeBiquad(offline, 'lowshelf', lfF, 0.707, lfG);
  const lmf = makeBiquad(offline, 'peaking', lmF, lmQ, lmG);
  const hmf = makeBiquad(offline, 'peaking', hmF, hmQ, hmG);
  const hf = makeBiquad(offline, 'highshelf', hfF, 0.707, hfG);
  const lp = makeBiquad(offline, 'lowpass', lpf, 0.707);
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = thr;
  comp.knee.value = 6;
  comp.ratio.value = ratio;
  comp.attack.value = 0.01;
  comp.release.value = 0.12;
  const makeup = offline.createGain();
  makeup.gain.value = Math.pow(10, makeupDb / 20);
  input.connect(gateShaper).connect(hp).connect(lf).connect(lmf).connect(hmf).connect(hf).connect(lp).connect(comp).connect(makeup).connect(output);
  return { input, output };
}

/** ResoTame offline stage: static multi-band peak taming across 2-10 kHz using Depth, Sharpness and Selectivity. */
function buildResotame(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const depth = param(params, 'depth', 0.65, 0, 1);
  const sharpness = param(params, 'sharpness', 0.55, 0, 1);
  const selectivity = param(params, 'selectivity', 0.5, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const maxCut = depth * 18;
  const q = 0.7 + selectivity * 3.0 + sharpness * 0.5;
  const f1 = makeBiquad(offline, 'peaking', 2800, q, -maxCut * 0.45);
  const f2 = makeBiquad(offline, 'peaking', 5200, q, -maxCut * 0.58);
  const f3 = makeBiquad(offline, 'peaking', 8400, q, -maxCut * 0.42);
  input.connect(f1).connect(f2).connect(f3).connect(output);
  return { input, output };
}

/** AlterVox offline stage: shifted formant resonators, tube drive and mix; granular pitch shift runs in the live plugin. */
function buildAlterVox(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const formant = param(params, 'formant', 0, -12, 12);
  const drive = param(params, 'drive', 0.25, 0, 1);
  const mix = param(params, 'mix', 1, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);
  const ratio = Math.pow(2, formant / 12);
  let tail: AudioNode = input;
  const formants: [number, number, number][] = [[650, 4.5, 2.5], [1100, 5.5, 3.0], [2600, 5.0, 3.2]];
  for (const [freq, gainDb, q] of formants) {
    const peak = makeBiquad(offline, 'peaking', clamp(freq * ratio, 120, 9000), q, gainDb);
    tail.connect(peak);
    tail = peak;
  }
  const driveGain = 1 + drive * 9;
  const curve = makeShaperCurve(6, 2049, (x) => {
    const dg = driveGain;
    const shaped = Math.tanh(x * dg) / Math.pow(dg, 0.55);
    return x * (1 - drive) + shaped * drive;
  });
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = 'none';
  const wet = offline.createGain();
  wet.gain.value = mix;
  tail.connect(shaper).connect(wet).connect(output);
  return { input, output };
}

/** PitchBend Vox offline stage: formant resonators, modulated delay sweep from the modulators and Mix. */
function buildPitchBendVox(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const formant = param(params, 'formant', 0, -12, 12);
  const mix = param(params, 'mix', 1, 0, 1);
  const m1Src = Math.round(param(params, 'm1Src', 1, 0, 3));
  const m1Dest = Math.round(param(params, 'm1Dest', 0, 0, 1));
  const m1Amt = param(params, 'm1Amt', 4, -12, 12);
  const m1Rate = param(params, 'm1Rate', 0.4, 0.05, 8);
  const m2Src = Math.round(param(params, 'm2Src', 3, 0, 3));
  const m2Dest = Math.round(param(params, 'm2Dest', 1, 0, 1));
  const m2Amt = param(params, 'm2Amt', 3, -12, 12);
  const m2Rate = param(params, 'm2Rate', 1.2, 0.05, 8);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);
  const delay = offline.createDelay(0.2);
  delay.delayTime.value = 0.03;
  if (m1Src !== 0 && m1Dest === 0) addLfoToParam(offline, delay.delayTime, m1Rate, clamp((m1Amt / 12) * 0.012, -0.012, 0.012));
  if (m2Src !== 0 && m2Dest === 0) addLfoToParam(offline, delay.delayTime, m2Rate, clamp((m2Amt / 12) * 0.012, -0.012, 0.012));
  const ratio = Math.pow(2, formant / 12);
  let tail: AudioNode = delay;
  const formants: [number, number, number][] = [[650, 4.5, 2.5], [1100, 5.5, 3.0], [2600, 5.0, 3.2]];
  formants.forEach(([freq, gainDb, q], index) => {
    const base = clamp(freq * ratio, 120, 9000);
    const peak = makeBiquad(offline, 'peaking', base, q, gainDb);
    if (index === 0 && m2Src !== 0 && m2Dest === 1) addLfoToParam(offline, peak.frequency, m2Rate, clamp((m2Amt / 12) * 0.18 * base, -base * 0.6, base * 0.6));
    tail.connect(peak);
    tail = peak;
  });
  const wet = offline.createGain();
  wet.gain.value = mix;
  input.connect(delay);
  tail.connect(wet).connect(output);
  return { input, output };
}

/** VintageSpace offline stage: FDN-style modulated reverb rebuilt with a generated decaying-noise impulse response. */
function buildVintageSpace(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const mode = Math.round(param(params, 'mode', 0, 0, 3));
  const color = Math.round(param(params, 'color', 1, 0, 2));
  const decay = param(params, 'decay', 0.62, 0, 1);
  const preMs = param(params, 'preDelay', 25, 0, 200);
  const modRate = param(params, 'modRate', 0.35, 0, 1);
  const modDepth = param(params, 'modDepth', 0.3, 0, 1);
  const lowCut = param(params, 'lowCut', 120, 20, 1000);
  const highCut = param(params, 'highCut', 9000, 2000, 16000);
  const mix = param(params, 'mix', 0.35, 0, 1);
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const t60 = 0.35 + Math.pow(decay, 1.5) * (mode === 3 ? 14 : mode === 1 ? 5 : mode === 2 ? 6 : 9);
  const sr = offline.sampleRate;
  const irSec = Math.min(7, Math.max(0.5, t60 * 1.08));
  const len = Math.max(64, Math.ceil(irSec * sr));
  const ir = offline.createBuffer(2, len, sr);
  const dampHz = color === 0 ? 3200 : color === 1 ? 6200 : 10500;
  const dampC = onePoleCoefficient(dampHz, sr);
  const hpC = onePoleCoefficient(lowCut, sr);
  let seed = ((mode + 1) * 0x9e3779b1 + (color + 1) * 0x85ebca6b) | 0;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    let hpIn = 0;
    let hpOut = 0;
    const buildTau = mode === 1 ? 0.004 : mode === 2 ? 0.012 : mode === 3 ? 0.08 : 0.025;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const white = rnd() * 2 - 1;
      lp += dampC * (white - lp);
      hpOut = hpC * (hpOut + lp - hpIn);
      hpIn = lp;
      const env = Math.exp((-6.9 * t) / Math.max(0.2, t60));
      const build = 1 - Math.exp(-t / buildTau);
      data[i] = hpOut * env * build;
    }
    const tapCount = mode === 1 ? 6 : 4;
    for (let k = 0; k < tapCount; k++) {
      const idx = Math.floor((0.003 + k * 0.007 + rnd() * 0.004) * sr);
      if (idx < len) data[idx] += (ch === 0 ? 1 : 0.8) * (rnd() * 2 - 1) * 0.35;
    }
    let energy = 0;
    for (let i = 0; i < len; i++) energy += data[i] * data[i];
    const norm = 0.9 / Math.sqrt(Math.max(1e-6, energy));
    for (let i = 0; i < len; i++) data[i] *= norm;
  }
  const pre = offline.createDelay(0.32);
  pre.delayTime.value = preMs / 1000;
  addLfoToParam(offline, pre.delayTime, 0.05 + modRate * 1.7, Math.min(0.0008, modDepth * 0.0007));
  const hp = makeBiquad(offline, 'highpass', lowCut, 0.707);
  const lp = makeBiquad(offline, 'lowpass', highCut, 0.707);
  const conv = offline.createConvolver();
  conv.normalize = true;
  conv.buffer = ir;
  const wet = offline.createGain();
  wet.gain.value = mix;
  input.connect(pre).connect(hp).connect(lp).connect(conv).connect(wet).connect(output);
  return { input, output };
}

/** EchoTape Boy offline stage: tempo-synced stereo / ping-pong delay with tape saturation, filters, wow/flutter and feedback. */
function buildEchoTapeBoy(offline: OfflineAudioContext, params: Record<string, number>, bpm: number): EffectStage {
  const tempo = param(params, 'bpm', 120, 40, 240);
  const div = Math.round(param(params, 'division', 3, 0, 6));
  const beats = [0.25, 0.5, 1 / 3, 1, 1.5, 2, 4][div] ?? 1;
  const delaySec = clamp((60 / Math.max(20, tempo)) * beats, 0.02, 2.0);
  const feedback = param(params, 'feedback', 0.42, 0, 0.92);
  const sat = param(params, 'saturation', 0.3, 0, 1);
  const wow = param(params, 'wow', 0.2, 0, 1);
  const flutter = param(params, 'flutter', 0.15, 0, 1);
  const lofi = Math.round(param(params, 'lofi', 0, 0, 1)) === 1;
  const pingpong = Math.round(param(params, 'pingpong', 1, 0, 1)) === 1;
  const mix = param(params, 'mix', 0.35, 0, 1);
  void bpm;
  const input = offline.createGain();
  const output = offline.createGain();
  const dry = offline.createGain();
  dry.gain.value = 1 - mix;
  input.connect(dry).connect(output);

  const splitter = offline.createChannelSplitter(2);
  input.connect(splitter);
  const inL = offline.createGain();
  const inR = offline.createGain();
  splitter.connect(inL, 0);
  splitter.connect(inR, 1);

  const driveL = offline.createGain();
  const driveR = offline.createGain();
  const delayL = offline.createDelay(2.05);
  const delayR = offline.createDelay(2.05);
  delayL.delayTime.value = delaySec;
  delayR.delayTime.value = pingpong ? delaySec : delaySec * 1.03;
  driveL.connect(delayL);
  driveR.connect(delayR);

  const wobble = Math.min(wow * 0.0018 + flutter * 0.00045, Math.max(0.00005, delaySec * 0.25));
  addLfoToParam(offline, delayL.delayTime, 0.55, wobble);
  addLfoToParam(offline, delayL.delayTime, 7.2, Math.min(flutter * 0.00035, wobble));
  addLfoToParam(offline, delayR.delayTime, 0.59, wobble * 0.85);
  addLfoToParam(offline, delayR.delayTime, 8.1, Math.min(flutter * 0.0003, wobble));

  const drive = 1 + sat * 7;
  const curve = makeShaperCurve(4, 2049, (x) => {
    const shaped = Math.tanh(x * drive) / Math.tanh(drive);
    let y = x * (1 - sat) + shaped * sat;
    if (lofi) {
      y = Math.tanh(y * 1.5) / 1.5;
      y = Math.round(y * 24) / 24;
    }
    return y;
  });
  const satL = offline.createWaveShaper();
  const satR = offline.createWaveShaper();
  for (const shaper of [satL, satR]) {
    shaper.curve = curve;
    shaper.oversample = '2x';
  }
  const hpL = makeBiquad(offline, 'highpass', lofi ? 200 : 25, 0.707);
  const lpL = makeBiquad(offline, 'lowpass', lofi ? 3400 : 7800, 0.707);
  const hpR = makeBiquad(offline, 'highpass', lofi ? 200 : 25, 0.707);
  const lpR = makeBiquad(offline, 'lowpass', lofi ? 3400 : 7800, 0.707);
  delayL.connect(satL).connect(hpL).connect(lpL);
  delayR.connect(satR).connect(hpR).connect(lpR);
  let outLNode: AudioNode = lpL;
  let outRNode: AudioNode = lpR;
  if (lofi) {
    const peakL = makeBiquad(offline, 'peaking', 1400, 1.2, 2.5);
    const peakR = makeBiquad(offline, 'peaking', 1400, 1.2, 2.5);
    lpL.connect(peakL);
    lpR.connect(peakR);
    outLNode = peakL;
    outRNode = peakR;
  }

  if (pingpong) {
    const ppInL = offline.createGain();
    const ppInR = offline.createGain();
    ppInL.gain.value = 0.7;
    ppInR.gain.value = 0.7;
    inL.connect(ppInL).connect(driveL);
    inR.connect(ppInR).connect(driveL);
    delayL.connect(driveR);
    const fb = offline.createGain();
    fb.gain.value = feedback;
    outRNode.connect(fb).connect(driveL);
  } else {
    inL.connect(driveL);
    inR.connect(driveR);
    const fbL = offline.createGain();
    const fbR = offline.createGain();
    fbL.gain.value = feedback;
    fbR.gain.value = feedback;
    outLNode.connect(fbL).connect(driveL);
    outRNode.connect(fbR).connect(driveR);
  }

  const merger = offline.createChannelMerger(2);
  const wetL = offline.createGain();
  const wetR = offline.createGain();
  wetL.gain.value = mix * 0.95;
  wetR.gain.value = mix * 0.95;
  outLNode.connect(wetL).connect(merger, 0, 0);
  outRNode.connect(wetR).connect(merger, 0, 1);
  merger.connect(output);
  return { input, output };
}

/** StereoScope Imager offline stage: Mid/Side width matrix, phase-safe delayed-mid Stereoize diffuser and output trim. */
function buildStereoScopeImager(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const width = param(params, 'width', 1, 0, 2);
  const stereoize = param(params, 'stereoize', 0.25, 0, 1);
  const outDb = param(params, 'output', 0, -12, 12);
  const input = offline.createGain();
  const output = offline.createGain();
  const splitter = offline.createChannelSplitter(2);
  input.connect(splitter);

  const mid = offline.createGain();
  const side = offline.createGain();
  const mL = offline.createGain();
  const mR = offline.createGain();
  const sL = offline.createGain();
  const sR = offline.createGain();
  mL.gain.value = 0.5;
  mR.gain.value = 0.5;
  sL.gain.value = 0.5;
  sR.gain.value = -0.5;
  splitter.connect(mL, 0).connect(mid);
  splitter.connect(mR, 1).connect(mid);
  splitter.connect(sL, 0).connect(side);
  splitter.connect(sR, 1).connect(side);

  const sideWide = offline.createGain();
  const widthGain = offline.createGain();
  widthGain.gain.value = width;
  side.connect(widthGain).connect(sideWide);

  // Stereoize micro-diffuser: two short delayed mid taps, high-passed, added only to the side signal.
  const diffSum = offline.createGain();
  if (stereoize > 0.0001) {
    const tap1 = offline.createDelay(0.05);
    tap1.delayTime.value = 0.0053;
    const tap1Gain = offline.createGain();
    tap1Gain.gain.value = 0.5;
    const tap2 = offline.createDelay(0.05);
    tap2.delayTime.value = 0.0121;
    const tap2Gain = offline.createGain();
    tap2Gain.gain.value = 0.35;
    mid.connect(tap1).connect(tap1Gain).connect(diffSum);
    mid.connect(tap2).connect(tap2Gain).connect(diffSum);
    const diffHp = makeBiquad(offline, 'highpass', 160, 0.707);
    const diffGain = offline.createGain();
    diffGain.gain.value = stereoize * 0.6;
    diffSum.connect(diffHp).connect(diffGain).connect(sideWide);
  }

  const outL = offline.createGain();
  const outR = offline.createGain();
  const invSide = offline.createGain();
  invSide.gain.value = -1;
  mid.connect(outL);
  mid.connect(outR);
  sideWide.connect(outL);
  sideWide.connect(invSide).connect(outR);
  const merger = offline.createChannelMerger(2);
  outL.connect(merger, 0, 0);
  outR.connect(merger, 0, 1);
  const outGain = offline.createGain();
  outGain.gain.value = Math.pow(10, outDb / 20);
  merger.connect(outGain).connect(output);
  return { input, output };
}

/** Master Maximizer offline stage: input drive offset by ceiling, compressor approximation and brickwall 4x oversampled ceiling clamp. */
function buildMasterMaximizer(offline: OfflineAudioContext, params: Record<string, number>): EffectStage {
  const thrDb = param(params, 'threshold', -6, -24, 0);
  const ceilDb = param(params, 'ceiling', -0.3, -6, 0);
  const character = Math.round(param(params, 'character', 1, 0, 1));
  const truePeak = Math.round(param(params, 'tp', 1, 0, 1)) === 1;
  const ceilingAmp = Math.pow(10, ceilDb / 20);
  const thrAmp = Math.max(1e-4, Math.pow(10, thrDb / 20));
  const preGainAmt = ceilingAmp / thrAmp;
  const input = offline.createGain();
  const output = offline.createGain();
  const pre = offline.createGain();
  pre.gain.value = preGainAmt;
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = clamp(ceilDb - 0.5, -100, 0);
  comp.knee.value = 0;
  comp.ratio.value = 20;
  comp.attack.value = character === 0 ? 0.001 : 0.005;
  comp.release.value = character === 0 ? 0.04 : 0.16;
  const curve = makeShaperCurve(Math.min(64, Math.max(4, preGainAmt * 2.2 + 2)), 4097, (x) => Math.max(-ceilingAmp, Math.min(ceilingAmp, x)));
  const shaper = offline.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = truePeak ? '4x' : 'none';
  input.connect(pre).connect(comp).connect(shaper).connect(output);
  return { input, output };
}

function buildNativeInsert(offline: OfflineAudioContext, slot: InsertSlot, bpm: number, projectSec: number): EffectStage | null {
  if (slot.source === 'local:drive') return buildDrive(offline, slot.params ?? {});
  if (slot.source === 'local:echo') return buildEcho(offline, slot.params ?? {});
  if (slot.source === 'local:filter') return buildFilter(offline, slot.params ?? {});
  if (slot.source === 'local:unison') return buildUnison(offline, slot.params ?? {});
  if (slot.source === 'local:eq4') return buildEq4(offline, slot.params ?? {});
  if (slot.source === 'local:crush-comp') return buildCrushComp(offline, slot.params ?? {});
  if (slot.source === 'local:moon-tune') return buildMoonTune(offline, slot.params ?? {});
  if (slot.source === 'local:planterra-tune') return buildPlanterraTune(offline, slot.params ?? {});
  if (slot.source === 'local:clearshift-vocal') return buildClearShift(offline, slot.params ?? {});
  if (slot.source === 'local:ghost-layer') return buildGhostLayer(offline, slot.params ?? {});
  if (slot.source === 'local:gritbox-vox') return buildGritBox(offline, slot.params ?? {});
  if (slot.source === 'local:mad-eq4') return buildMadEq4(offline, slot.params ?? {});
  if (slot.source === 'local:water-2a') return buildWater2A(offline, slot.params ?? {});
  if (slot.source === 'local:tape-break') return buildTapeBreak(offline, slot.params ?? {});
  if (slot.source === 'local:time-melt') return buildTimeMelt(offline, slot.params ?? {}, bpm, projectSec);
  if (slot.source === 'local:beatgate-matrix') return buildBeatGateMatrix(offline, slot.params ?? {}, bpm, projectSec);
  if (slot.source === 'local:retro-colorist') return buildRetroColorist(offline, slot.params ?? {});
  if (slot.source === 'local:dusty-platter') return buildDustyPlatter(offline, slot.params ?? {});
  if (slot.source === 'local:vhs-dream') return buildVhsDream(offline, slot.params ?? {});
  if (slot.source === 'local:waveshaper-pro') return buildWaveShaperPro(offline, slot.params ?? {}, bpm, projectSec);
  if (slot.source === 'local:portal-grain') return buildPortalGrain(offline, slot.params ?? {});
  if (slot.source === 'local:sliceloop-16') return buildSliceLoop16(offline, slot.params ?? {}, bpm, projectSec);
  if (slot.source === 'local:knock-clipper') return buildKnockClipper(offline, slot.params ?? {});
  if (slot.source === 'local:808-diablo') return build808Diablo(offline, slot.params ?? {});
  if (slot.source === 'local:decap-drive') return buildDecapDrive(offline, slot.params ?? {});
  if (slot.source === 'local:multisat-4') return buildMultiSat4(offline, slot.params ?? {});
  if (slot.source === 'local:warmth-iv') return buildWarmthIv(offline, slot.params ?? {});
  if (slot.source === 'local:air-sheen') return buildAirSheen(offline, slot.params ?? {});
  if (slot.source === 'local:fet-76') return buildFet76(offline, slot.params ?? {});
  if (slot.source === 'local:voxfront') return buildVoxfront(offline, slot.params ?? {});
  if (slot.source === 'local:console-estrip') return buildConsoleEstrip(offline, slot.params ?? {});
  if (slot.source === 'local:resotame') return buildResotame(offline, slot.params ?? {});
  if (slot.source === 'local:altervox') return buildAlterVox(offline, slot.params ?? {});
  if (slot.source === 'local:pitchbend-vox') return buildPitchBendVox(offline, slot.params ?? {});
  if (slot.source === 'local:vintage-space') return buildVintageSpace(offline, slot.params ?? {});
  if (slot.source === 'local:echotape-boy') return buildEchoTapeBoy(offline, slot.params ?? {}, bpm);
  if (slot.source === 'local:stereoscope-imager') return buildStereoScopeImager(offline, slot.params ?? {});
  if (slot.source === 'local:master-maximizer') return buildMasterMaximizer(offline, slot.params ?? {});
  return null;
}

/** Instantiates a built-in WAM instrument on the offline context, or returns null when unavailable. */
async function loadOfflineInstrument(offline: OfflineAudioContext, track: Track): Promise<WamRuntime | null> {
  if (!track.instrument) return null;
  if (!offline.audioWorklet || typeof offline.audioWorklet.addModule !== 'function') return null;
  let timedOut = false;
  const loadPromise = instantiateWam(offline, `local:${track.instrument}`, track.instrumentParams ?? {}, { instrument: true }).then(
    (runtime) => {
      if (timedOut) {
        try {
          runtime.destroy();
        } catch {
          // Already torn down.
        }
        return null;
      }
      return runtime;
    },
    (err: unknown) => {
      if (!timedOut) console.warn('Offline WAV export: instrument skipped', track.instrument, err);
      return null;
    },
  );
  let timer: number | null = null;
  try {
    const timeout = new Promise<null>((resolve) => {
      timer = window.setTimeout(() => {
        timedOut = true;
        resolve(null);
      }, WAM_OFFLINE_TIMEOUT_MS * 2);
    });
    return await Promise.race([loadPromise, timeout]);
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

/** Instantiates an external WAM plugin on the offline context when the browser supports it. */
async function loadOfflineWam(offline: OfflineAudioContext, slot: InsertSlot): Promise<WamRuntime | null> {
  if (!offline.audioWorklet || typeof offline.audioWorklet.addModule !== 'function') return null;
  let timedOut = false;
  const loadPromise = instantiateWam(offline, slot.source, slot.params ?? {}).then(
    (runtime) => {
      if (timedOut) {
        try {
          runtime.destroy();
        } catch {
          // Already torn down.
        }
        return null;
      }
      return runtime;
    },
    (err: unknown) => {
      if (!timedOut) console.warn('Offline WAV export: insert plugin skipped', slot.source, err);
      return null;
    },
  );
  let timer: number | null = null;
  try {
    const timeout = new Promise<null>((resolve) => {
      timer = window.setTimeout(() => {
        timedOut = true;
        resolve(null);
      }, WAM_OFFLINE_TIMEOUT_MS);
    });
    return await Promise.race([loadPromise, timeout]);
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

function wireTrackInserts(graph: MixGraph, trackId: string, stages: EffectStage[]): void {
  const insertIn = graph.insertIns.get(trackId);
  const insertOut = graph.insertOuts.get(trackId);
  if (!insertIn || !insertOut) return;
  const chain = graph.insertChains.get(trackId);
  if (chain) {
    for (let i = 0; i < chain.length - 1; i++) {
      try {
        chain[i].disconnect(chain[i + 1]);
      } catch {
        // The default bypass link was already removed.
      }
    }
  }
  let tail: AudioNode = insertIn;
  for (const stage of stages) {
    tail.connect(stage.input);
    tail = stage.output;
  }
  tail.connect(insertOut);
}

/** Schedules volume and pan automation curves on the offline mixer GainNodes and StereoPannerNodes. */
function scheduleOfflineLaneMixAutomation(graph: MixGraph, project: Project, durationSec: number): void {
  const bindings = activeAutomationBindings(project).filter((binding) => binding.kind === 'volume' || binding.kind === 'pan');
  if (bindings.length === 0) return;
  const step = Math.max(1 / 128, durationSec / 4000);
  for (const binding of bindings) {
    const track = project.tracks.find((item) => item.id === binding.trackId);
    if (!track) continue;
    const audible = isTrackAudible(project, track.id);
    const param = binding.kind === 'volume' ? graph.faders.get(track.id)?.gain : graph.panners.get(track.id)?.pan;
    if (!param) continue;
    let started = false;
    const samples = Math.ceil(durationSec / step);
    for (let index = 0; index <= samples; index++) {
      const time = Math.min(durationSec, index * step);
      const beat = (time * project.bpm) / 60;
      const value = automationLaneValueAt(binding.lane, beat);
      if (value === null) continue;
      const target = binding.kind === 'volume' ? (audible ? gainForVolume(value) : 0) : clamp(value * 2 - 1, -1, 1);
      if (!started) {
        param.setValueAtTime(target, time);
        started = true;
      } else {
        param.linearRampToValueAtTime(target, time);
      }
    }
  }
}

/** Schedules WAM insert parameter automation curves on the offline plugin runtime. */
function scheduleOfflineLaneWamAutomation(
  stage: OfflineWamStage,
  bindings: ActiveAutomationBinding[],
  durationSec: number,
  bpm: number,
): void {
  const { runtime } = stage;
  if (!runtime.canAutomate || bindings.length === 0) return;
  const step = Math.max(1 / 64, durationSec / 2048);
  for (const binding of bindings) {
    const spec = runtime.specById.get(binding.paramId);
    if (!spec) continue;
    let scheduled = 0;
    for (let time = 0; time < durationSec && scheduled < 4096; time += step) {
      const beat = (time * bpm) / 60;
      const value = automationLaneValueAt(binding.lane, beat);
      if (value === null) continue;
      runtime.scheduleAutomation(binding.paramId, paramDenormalize(spec, value), time);
      scheduled++;
    }
  }
}

function scheduleOfflineAutomation(stage: OfflineWamStage, projectSec: number, bpm: number, excludeParamIds: Set<string> = new Set()): void {
  const { runtime, slot } = stage;
  if (!runtime.canAutomate || !slot.automation) return;
  for (const [paramId, binding] of Object.entries(slot.automation)) {
    if (excludeParamIds.has(paramId)) continue;
    const spec = runtime.specById.get(paramId);
    if (!spec) continue;
    const center = slot.params?.[paramId] ?? spec.defaultValue;
    const centerNorm = paramNormalize(spec, center);
    const cycleBeats = Math.max(0.25, binding.bars) * 4;
    const depth = clamp(binding.depth, 0, 1) * 0.5;
    let scheduled = 0;
    for (let time = 0; time < projectSec && scheduled < 4096; time += 1 / 32) {
      const beat = (time * bpm) / 60;
      const norm = clamp(centerNorm + depth * Math.sin((beat / cycleBeats) * Math.PI * 2), 0, 1);
      runtime.scheduleAutomation(paramId, paramDenormalize(spec, norm), time);
      scheduled++;
    }
  }
}

/** Renders the arrangement offline through inserts, mixer and limiter, then encodes a WAV. */
export async function renderProjectToWav(project: Project, sampleRate: number): Promise<Blob> {
  const beatSec = 60 / project.bpm;
  const stepSec = beatSec / 4;
  const projectSec = project.bars * 4 * beatSec;
  const length = Math.ceil((projectSec + TAIL_SECONDS) * sampleRate);
  const offline = new OfflineAudioContext(2, length, sampleRate);

  const graph = buildMixGraph(offline, project, offline.destination, false);
  const laneBindings = activeAutomationBindings(project);
  scheduleOfflineLaneMixAutomation(graph, project, projectSec + TAIL_SECONDS);
  const noise = createNoiseBuffer(offline);
  const wamRuntimes: WamRuntime[] = [];
  const instrumentRuntimes = new Map<string, WamRuntime>();

  try {
    // Load the built-in WAM instrument selected on each bass/lead track.
    for (const track of project.tracks) {
      if ((track.kind !== 'bass' && track.kind !== 'lead') || !track.instrument) continue;
      const runtime = await loadOfflineInstrument(offline, track);
      if (!runtime) continue;
      const input = graph.inputs.get(track.id);
      if (!input) {
        runtime.destroy();
        continue;
      }
      runtime.node.connect(input);
      wamRuntimes.push(runtime);
      instrumentRuntimes.set(track.id, runtime);
    }

    // Route each track through its active, non-bypassed insert slots before the fader and limiter.
    for (const track of project.tracks) {
      const stages: EffectStage[] = [];
      const slots = track.inserts ?? [];
      for (let i = 0; i < INSERT_SLOTS; i++) {
        const slot = slots[i] ?? null;
        if (!slot || slot.bypassed || !slot.source) continue;
        const slotLaneBindings = laneBindings.filter(
          (binding) => binding.trackId === track.id && binding.kind === 'insert' && binding.slotIndex === i,
        );
        const laneParamIds = new Set(slotLaneBindings.map((binding) => binding.paramId));
        // A slot with lane automation runs the real WAM 2.0 plugin offline so its knobs can move.
        if (slotLaneBindings.length > 0) {
          const automatedRuntime = await loadOfflineWam(offline, slot);
          if (automatedRuntime) {
            wamRuntimes.push(automatedRuntime);
            const wamStage: OfflineWamStage = { input: automatedRuntime.node, output: automatedRuntime.node, runtime: automatedRuntime, slot };
            stages.push(wamStage);
            scheduleOfflineAutomation(wamStage, projectSec, project.bpm, laneParamIds);
            scheduleOfflineLaneWamAutomation(wamStage, slotLaneBindings, projectSec + TAIL_SECONDS, project.bpm);
            continue;
          }
        }
        const native = buildNativeInsert(offline, slot, project.bpm, projectSec);
        if (native) {
          stages.push(native);
          continue;
        }
        const runtime = await loadOfflineWam(offline, slot);
        if (!runtime) continue;
        wamRuntimes.push(runtime);
        const wamStage: OfflineWamStage = { input: runtime.node, output: runtime.node, runtime, slot };
        stages.push(wamStage);
        scheduleOfflineAutomation(wamStage, projectSec, project.bpm, laneParamIds);
        scheduleOfflineLaneWamAutomation(wamStage, slotLaneBindings, projectSec + TAIL_SECONDS, project.bpm);
      }
      if (stages.length > 0) wireTrackInserts(graph, track.id, stages);
    }

    const totalSteps = project.bars * STEPS_PER_BAR;
    for (let step = 0; step < totalSteps; step++) {
      const time = step * stepSec;
      for (const event of stepEventsForAudibleTracks(project, step)) {
        const dest = graph.inputs.get(event.trackId);
        if (!dest) continue;
        if (event.type === 'drum') {
          const drumsTrack = project.tracks.find((track) => track.id === event.trackId);
          const sample = drumsTrack?.drumSamples?.[event.voice]?.audio;
          if (sample && sample.duration > 0) {
            try {
              const source = offline.createBufferSource();
              source.buffer = createBufferFromMic(offline, sample);
              source.connect(dest);
              source.start(time);
            } catch {
              triggerDrum(offline, dest, time, event.voice, noise);
            }
          } else {
            triggerDrum(offline, dest, time, event.voice, noise);
          }
        } else {
          const instrument = instrumentRuntimes.get(event.trackId);
          const duration = event.lengthSteps * stepSec * 0.92;
          if (instrument) {
            instrument.noteOn(event.pitch, 0.9, time);
            instrument.noteOff(event.pitch, time + duration);
          } else {
            triggerNote(offline, dest, time, duration, event.synth, event.pitch);
          }
        }
      }
    }

    const barSec = barSeconds(project.bpm);
    for (const track of project.tracks) {
      if (track.kind !== 'mic') continue;
      const dest = graph.inputs.get(track.id);
      if (!dest) continue;
      for (const clip of track.clips) {
        if (!clip.audio || clip.audio.duration <= 0) continue;
        if (!isTrackAudible(project, track.id)) continue;
        const start = clip.start * barSec;
        if (start >= projectSec + TAIL_SECONDS) continue;
        try {
          const source = offline.createBufferSource();
          source.buffer = createBufferFromMic(offline, clip.audio);
          source.connect(dest);
          source.start(Math.max(0, start));
        } catch {
          // Skip a damaged take.
        }
      }
    }

    // Let scheduled WAM MIDI events reach the instrument worklets before offline rendering starts.
    if (instrumentRuntimes.size > 0) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 40));
    }
    const rendered = await offline.startRendering();
    return encodeWav(rendered);
  } finally {
    for (const runtime of wamRuntimes) {
      try {
        runtime.destroy();
      } catch {
        // Already destroyed.
      }
    }
  }
}
