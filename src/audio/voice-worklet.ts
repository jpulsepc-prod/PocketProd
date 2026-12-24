/**
 * Riffbox voice AudioWorklet.
 *
 * Drum and synth voices are synthesised sample by sample on the audio rendering thread.
 * The main thread only posts small scheduling messages with AudioContext timestamps, so
 * audio rendering no longer depends on main-thread timers. When AudioWorklet is not
 * available, the engine falls back to the Web Audio node graph in synth.ts.
 */

const VOICE_WORKLET_SOURCE = `
'use strict';
const SR = sampleRate;
const TAU = 6.283185307179586;

function curve(pts, t) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (t <= p[0]) {
      const a = pts[i - 1];
      const span = p[0] - a[0];
      if (span <= 0) return p[1];
      const x = (t - a[0]) / span;
      return p[2] === 'lin' ? a[1] + (p[1] - a[1]) * x : a[1] * Math.pow(p[1] / a[1], x);
    }
  }
  return pts[pts.length - 1][1];
}

function hpCoef(fc) {
  const rc = 1 / (TAU * fc);
  return rc / (rc + 1 / SR);
}

function makeKick(t0) {
  const pts = [[0, 0.0001], [0.004, 0.92], [0.1, 0.34], [0.34, 0.0001]];
  let ph = 0;
  return {
    start: t0,
    end: t0 + 0.36,
    render: function (t) {
      const rt = t - t0;
      const f = rt < 0.085 ? 155 * Math.pow(48 / 155, rt / 0.085) : 48 * Math.pow(38 / 48, (rt - 0.085) / 0.215);
      ph += f / SR;
      if (ph >= 1) ph -= 1;
      return Math.sin(TAU * ph) * curve(pts, rt);
    },
  };
}

function makeSnare(t0, noise) {
  const nPts = [[0, 0.0001], [0.003, 0.5], [0.07, 0.06], [0.19, 0.0001]];
  const oPts = [[0, 0.0001], [0.004, 0.32], [0.11, 0.0001]];
  const a = hpCoef(1400);
  let xPrev = 0;
  let yPrev = 0;
  let ph = 0;
  return {
    start: t0,
    end: t0 + 0.21,
    render: function (t) {
      const rt = t - t0;
      const x = noise();
      const y = a * (yPrev + x - xPrev);
      xPrev = x;
      yPrev = y;
      let out = y * curve(nPts, rt);
      if (rt < 0.13) {
        const f = rt < 0.07 ? 215 * Math.pow(160 / 215, rt / 0.07) : 160;
        ph += f / SR;
        if (ph >= 1) ph -= 1;
        out += (1 - 4 * Math.abs(ph - 0.5)) * curve(oPts, rt);
      }
      return out;
    },
  };
}

function makeClap(t0, noise) {
  const pts = [
    [0, 0.0001, 'lin'],
    [0.004, 0.48, 'lin'],
    [0.012, 0.06, 'lin'],
    [0.018, 0.44, 'lin'],
    [0.027, 0.06, 'lin'],
    [0.033, 0.4, 'lin'],
    [0.2, 0.0001],
  ];
  const f = 2 * Math.sin(Math.PI * 1150 / SR);
  const q = 1 / 1.4;
  let low = 0;
  let band = 0;
  return {
    start: t0,
    end: t0 + 0.22,
    render: function (t) {
      const x = noise();
      low += f * band;
      const high = x - low - q * band;
      band += f * high;
      return band * curve(pts, t - t0);
    },
  };
}

function makeHat(t0, noise) {
  const pts = [[0, 0.0001], [0.002, 0.2], [0.045, 0.0001]];
  const a = hpCoef(7200);
  let xPrev = 0;
  let yPrev = 0;
  return {
    start: t0,
    end: t0 + 0.06,
    render: function (t) {
      const x = noise();
      const y = a * (yPrev + x - xPrev);
      xPrev = x;
      yPrev = y;
      return y * curve(pts, t - t0);
    },
  };
}

function makeNote(t0, duration, pitch, synth) {
  const freq = 440 * Math.pow(2, (pitch - 69) / 12);
  const hold = Math.max(0.05, duration);
  if (synth === 'bass') {
    const release = 0.07;
    const end = hold + release + 0.04;
    const pts = hold > 0.1
      ? [[0, 0.0001], [0.006, 0.68], [0.1, 0.5], [hold, 0.46, 'lin'], [hold + release, 0.0001]]
      : [[0, 0.0001], [0.006, 0.68], [hold, 0.46, 'lin'], [hold + release, 0.0001]];
    const hi = Math.min(1500, freq * 13);
    const lo = Math.max(150, freq * 2.6);
    const q = 1 / 4.5;
    let sawPh = 0;
    let subPh = 0;
    let low = 0;
    let band = 0;
    return {
      start: t0,
      end: t0 + end,
      render: function (t) {
        const rt = t - t0;
        const cutoff = rt < 0.2 ? hi * Math.pow(lo / hi, rt / 0.2) : lo;
        const f = 2 * Math.sin(Math.PI * Math.min(cutoff, SR * 0.45) / SR);
        const saw = 2 * sawPh - 1;
        low += f * band;
        const high = saw - low - q * band;
        band += f * high;
        sawPh += freq / SR;
        if (sawPh >= 1) sawPh -= 1;
        subPh += freq / SR;
        if (subPh >= 1) subPh -= 1;
        return (low + 0.55 * Math.sin(TAU * subPh)) * curve(pts, rt);
      },
    };
  }
  const release = 0.14;
  const end = hold + release + 0.04;
  const pts = hold > 0.12
    ? [[0, 0.0001], [0.012, 0.46], [0.12, 0.32], [hold, 0.28, 'lin'], [hold + release, 0.0001]]
    : [[0, 0.0001], [0.012, 0.46], [hold, 0.28, 'lin'], [hold + release, 0.0001]];
  const fa = freq * Math.pow(2, -7 / 1200);
  const fb = freq * Math.pow(2, 8 / 1200);
  const hi = Math.min(4200, Math.max(1600, freq * 3.4));
  const lo = Math.min(2200, Math.max(900, freq * 1.7));
  const q = 1 / 1.2;
  let phA = 0;
  let phB = 0;
  let low = 0;
  let band = 0;
  return {
    start: t0,
    end: t0 + end,
    render: function (t) {
      const rt = t - t0;
      const cutoff = rt < 0.25 ? hi * Math.pow(lo / hi, rt / 0.25) : lo;
      const f = 2 * Math.sin(Math.PI * Math.min(cutoff, SR * 0.45) / SR);
      const mix = ((2 * phA - 1) + (2 * phB - 1)) * 0.32;
      low += f * band;
      const high = mix - low - q * band;
      band += f * high;
      phA += fa / SR;
      if (phA >= 1) phA -= 1;
      phB += fb / SR;
      if (phB >= 1) phB -= 1;
      return low * curve(pts, rt);
    },
  };
}

class RiffboxVoiceProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.voices = [];
    this.seed = 0x2545f491;
    this.port.onmessage = (event) => this.onMessage(event.data || {});
  }

  noise() {
    let s = this.seed;
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    this.seed = s | 0;
    return this.seed / 2147483648;
  }

  onMessage(msg) {
    var time = typeof msg.time === 'number' ? msg.time : currentTime;
    if (msg.type === 'panic') {
      this.voices.length = 0;
      return;
    }
    if (msg.type === 'flush') {
      const kept = [];
      for (let i = 0; i < this.voices.length; i++) {
        const v = this.voices[i];
        if (v.start >= time) continue;
        if (v.end > time) {
          if (v.cut === undefined || time < v.cut) v.cut = time;
          v.end = Math.min(v.end, time + 0.008);
          kept.push(v);
        }
      }
      this.voices = kept;
      return;
    }
    if (this.voices.length > 127) this.voices.splice(0, this.voices.length - 127);
    if (msg.type === 'drum') {
      const noise = () => this.noise();
      if (msg.voice === 'kick') this.voices.push(makeKick(time));
      else if (msg.voice === 'snare') this.voices.push(makeSnare(time, noise));
      else if (msg.voice === 'clap') this.voices.push(makeClap(time, noise));
      else this.voices.push(makeHat(time, noise));
    } else if (msg.type === 'note') {
      const duration = typeof msg.duration === 'number' && msg.duration > 0 ? msg.duration : 0.1;
      this.voices.push(makeNote(time, duration, msg.pitch, msg.synth));
    }
  }

  process(inputs, outputs) {
    const out = outputs[0];
    if (!out || out.length === 0) return true;
    const l = out[0];
    const r = out.length > 1 ? out[1] : null;
    l.fill(0);
    if (r) r.fill(0);
    const count = this.voices.length;
    if (count === 0) return true;
    const n = l.length;
    const t0 = currentTime;
    const dt = 1 / SR;
    const blockEnd = t0 + n * dt;
    let write = 0;
    for (let i = 0; i < count; i++) {
      const v = this.voices[i];
      if (v.start >= blockEnd) {
        this.voices[write++] = v;
        continue;
      }
      if (t0 >= v.end) continue;
      const s0 = Math.max(0, Math.ceil((v.start - t0) / dt));
      const s1 = Math.min(n, Math.ceil((v.end - t0) / dt));
      const cut = v.cut;
      for (let s = s0; s < s1; s++) {
        const t = t0 + s * dt;
        let sample = v.render(t);
        if (cut !== undefined && t > cut) {
          const fade = 1 - (t - cut) / 0.008;
          if (fade <= 0) break;
          sample *= fade;
        }
        l[s] += sample;
        if (r) r[s] += sample;
      }
      if (blockEnd < v.end) this.voices[write++] = v;
    }
    this.voices.length = write;
    return true;
  }
}

registerProcessor('riffbox-voice', RiffboxVoiceProcessor);
`;

let workletUrl: string | null = null;
const loadedContexts = new WeakSet<BaseAudioContext>();

/** Creates one voice-rendering AudioWorkletNode for a realtime AudioContext. */
export async function createVoiceNode(ctx: AudioContext): Promise<AudioWorkletNode> {
  if (!ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') {
    throw new Error('AudioWorklet is not supported in this browser.');
  }
  if (!loadedContexts.has(ctx)) {
    if (!workletUrl) {
      const blob = new Blob([VOICE_WORKLET_SOURCE], { type: 'application/javascript' });
      workletUrl = URL.createObjectURL(blob);
    }
    await ctx.audioWorklet.addModule(workletUrl);
    loadedContexts.add(ctx);
  }
  return new AudioWorkletNode(ctx, 'riffbox-voice', {
    numberOfInputs: 0,
    numberOfOutputs: 1,
    outputChannelCount: [2],
  });
}
