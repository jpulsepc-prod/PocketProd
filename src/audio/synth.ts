import type { DrumVoice, SynthKind } from '../types';

export function midiToHz(pitch: number): number {
  return 440 * Math.pow(2, (pitch - 69) / 12);
}

export function createNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function noiseSource(ctx: BaseAudioContext, noise: AudioBuffer): AudioBufferSourceNode {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  return source;
}

function kick(ctx: BaseAudioContext, dest: AudioNode, t: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(155, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.085);
  osc.frequency.exponentialRampToValueAtTime(38, t + 0.3);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.92, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.34, t + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
  osc.connect(gain).connect(dest);
  osc.start(t);
  osc.stop(t + 0.36);
}

function snare(ctx: BaseAudioContext, dest: AudioNode, t: number, noise: AudioBuffer): void {
  const src = noiseSource(ctx, noise);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 1400;
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.0001, t);
  nGain.gain.exponentialRampToValueAtTime(0.5, t + 0.003);
  nGain.gain.exponentialRampToValueAtTime(0.06, t + 0.07);
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
  src.connect(highpass).connect(nGain).connect(dest);
  src.start(t);
  src.stop(t + 0.21);

  const osc = ctx.createOscillator();
  const oGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(215, t);
  osc.frequency.exponentialRampToValueAtTime(160, t + 0.07);
  oGain.gain.setValueAtTime(0.0001, t);
  oGain.gain.exponentialRampToValueAtTime(0.32, t + 0.004);
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  osc.connect(oGain).connect(dest);
  osc.start(t);
  osc.stop(t + 0.13);
}

function clap(ctx: BaseAudioContext, dest: AudioNode, t: number, noise: AudioBuffer): void {
  const src = noiseSource(ctx, noise);
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 1150;
  bandpass.Q.value = 1.4;
  const gain = ctx.createGain();
  const g = gain.gain;
  g.setValueAtTime(0.0001, t);
  g.linearRampToValueAtTime(0.48, t + 0.004);
  g.linearRampToValueAtTime(0.06, t + 0.012);
  g.linearRampToValueAtTime(0.44, t + 0.018);
  g.linearRampToValueAtTime(0.06, t + 0.027);
  g.linearRampToValueAtTime(0.4, t + 0.033);
  g.exponentialRampToValueAtTime(0.0001, t + 0.2);
  src.connect(bandpass).connect(gain).connect(dest);
  src.start(t);
  src.stop(t + 0.22);
}

function hat(ctx: BaseAudioContext, dest: AudioNode, t: number, noise: AudioBuffer): void {
  const src = noiseSource(ctx, noise);
  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 7200;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.2, t + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  src.connect(highpass).connect(gain).connect(dest);
  src.start(t);
  src.stop(t + 0.06);
}

export function triggerDrum(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  voice: DrumVoice,
  noise: AudioBuffer,
): void {
  const t = Math.max(0, time);
  if (voice === 'kick') kick(ctx, dest, t);
  else if (voice === 'snare') snare(ctx, dest, t, noise);
  else if (voice === 'clap') clap(ctx, dest, t, noise);
  else hat(ctx, dest, t, noise);
}

function bass(ctx: BaseAudioContext, dest: AudioNode, t: number, duration: number, pitch: number): void {
  const freq = midiToHz(pitch);
  const hold = Math.max(0.05, duration);
  const release = 0.07;
  const end = t + hold + release + 0.04;

  const saw = ctx.createOscillator();
  saw.type = 'sawtooth';
  saw.frequency.value = freq;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 4.5;
  filter.frequency.setValueAtTime(Math.min(1500, freq * 13), t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(150, freq * 2.6), t + 0.2);

  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.value = freq;
  const subGain = ctx.createGain();
  subGain.gain.value = 0.55;

  const vca = ctx.createGain();
  vca.gain.setValueAtTime(0.0001, t);
  vca.gain.exponentialRampToValueAtTime(0.68, t + 0.006);
  vca.gain.exponentialRampToValueAtTime(0.5, t + 0.1);
  vca.gain.setValueAtTime(0.46, t + hold);
  vca.gain.exponentialRampToValueAtTime(0.0001, t + hold + release);

  saw.connect(filter).connect(vca);
  sub.connect(subGain).connect(vca);
  vca.connect(dest);
  saw.start(t);
  sub.start(t);
  saw.stop(end);
  sub.stop(end);
}

function lead(ctx: BaseAudioContext, dest: AudioNode, t: number, duration: number, pitch: number): void {
  const freq = midiToHz(pitch);
  const hold = Math.max(0.05, duration);
  const release = 0.14;
  const end = t + hold + release + 0.04;

  const sawA = ctx.createOscillator();
  sawA.type = 'sawtooth';
  sawA.frequency.value = freq;
  sawA.detune.value = -7;

  const sawB = ctx.createOscillator();
  sawB.type = 'sawtooth';
  sawB.frequency.value = freq;
  sawB.detune.value = 8;

  const mix = ctx.createGain();
  mix.gain.value = 0.32;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(Math.min(4200, Math.max(1600, freq * 3.4)), t);
  filter.frequency.exponentialRampToValueAtTime(Math.min(2200, Math.max(900, freq * 1.7)), t + 0.25);

  const vca = ctx.createGain();
  vca.gain.setValueAtTime(0.0001, t);
  vca.gain.exponentialRampToValueAtTime(0.46, t + 0.012);
  vca.gain.exponentialRampToValueAtTime(0.32, t + 0.12);
  vca.gain.setValueAtTime(0.28, t + hold);
  vca.gain.exponentialRampToValueAtTime(0.0001, t + hold + release);

  sawA.connect(mix);
  sawB.connect(mix);
  mix.connect(filter).connect(vca).connect(dest);
  sawA.start(t);
  sawB.start(t);
  sawA.stop(end);
  sawB.stop(end);
}

export function triggerNote(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  duration: number,
  synth: SynthKind,
  pitch: number,
): void {
  const t = Math.max(0, time);
  if (synth === 'bass') bass(ctx, dest, t, duration, pitch);
  else lead(ctx, dest, t, duration, pitch);
}
