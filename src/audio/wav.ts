import type { MicAudio } from '../types';

const samplesCache = new WeakMap<MicAudio, { pcm16: string; samples: Float32Array }>();
const resampledCache = new WeakMap<MicAudio, { pcm16: string; byRate: Map<number, Float32Array> }>();
const bufferCache = new WeakMap<BaseAudioContext, WeakMap<MicAudio, { pcm16: string; rate: number; buffer: AudioBuffer }>>();

function clampUnit(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

/** Decodes a base64 PCM16 string into raw little-endian bytes for IndexedDB storage. */
export function pcm16Base64ToBytes(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const out = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(out);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return out;
}

/** Encodes raw little-endian PCM16 bytes back to a base64 string. */
export function pcm16BytesToBase64(bytes: ArrayBuffer): string {
  const view = new Uint8Array(bytes);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < view.length; i += chunk) {
    binary += String.fromCharCode(...view.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** Encode mono float samples as a base64 16-bit little-endian PCM string. */
export function encodePcm16Base64(samples: Float32Array): string {
  const bytes = new Uint8Array(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const s = clampUnit(samples[i]);
    const v = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
    bytes[i * 2] = v & 0xff;
    bytes[i * 2 + 1] = (v >> 8) & 0xff;
  }
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** Decode base64 16-bit little-endian PCM back to float samples. */
export function decodePcm16Base64(base64: string): Float32Array {
  const binary = atob(base64);
  const count = Math.floor(binary.length / 2);
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    let v = binary.charCodeAt(i * 2) | (binary.charCodeAt(i * 2 + 1) << 8);
    if (v & 0x8000) v -= 0x10000;
    out[i] = v < 0 ? v / 32768 : v / 32767;
  }
  return out;
}

export function getMicSamples(audio: MicAudio): Float32Array {
  const pcm16 = audio.pcm16;
  if (!pcm16) return new Float32Array(0);
  const cached = samplesCache.get(audio);
  if (cached && cached.pcm16 === pcm16) return cached.samples;
  const samples = decodePcm16Base64(pcm16);
  samplesCache.set(audio, { pcm16, samples });
  return samples;
}

export function resampleLinear(samples: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (samples.length === 0) return samples;
  if (fromRate === toRate) return samples;
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.round(samples.length / ratio));
  const out = new Float32Array(outLength);
  const last = samples.length - 1;
  for (let i = 0; i < outLength; i++) {
    const pos = i * ratio;
    const i0 = Math.min(last, Math.floor(pos));
    const i1 = Math.min(last, i0 + 1);
    const frac = pos - i0;
    out[i] = samples[i0] * (1 - frac) + samples[i1] * frac;
  }
  return out;
}

/** Decoded samples resampled for one context rate. Cached so repeated scheduling never resamples again. */
function resampledSamples(audio: MicAudio, toRate: number): Float32Array {
  const pcm16 = audio.pcm16 ?? '';
  let entry = resampledCache.get(audio);
  if (!entry || entry.pcm16 !== pcm16) {
    entry = { pcm16, byRate: new Map() };
    resampledCache.set(audio, entry);
  }
  let resampled = entry.byRate.get(toRate);
  if (!resampled) {
    resampled = resampleLinear(getMicSamples(audio), audio.sampleRate, toRate);
    entry.byRate.set(toRate, resampled);
  }
  return resampled;
}

/** Creates (or returns the cached) AudioBuffer for this context rate. */
export function createBufferFromMic(ctx: BaseAudioContext, audio: MicAudio): AudioBuffer {
  const pcm16 = audio.pcm16 ?? '';
  let perContext = bufferCache.get(ctx);
  if (!perContext) {
    perContext = new WeakMap();
    bufferCache.set(ctx, perContext);
  }
  const cached = perContext.get(audio);
  if (cached && cached.pcm16 === pcm16 && cached.rate === ctx.sampleRate) return cached.buffer;
  const resampled = resampledSamples(audio, ctx.sampleRate);
  const buffer = ctx.createBuffer(1, Math.max(1, resampled.length), ctx.sampleRate);
  buffer.getChannelData(0).set(resampled);
  perContext.set(audio, { pcm16, rate: ctx.sampleRate, buffer });
  return buffer;
}

/** Mix all channels of a decoded recording to mono, optionally trimming it. */
export function bufferToMono(buffer: AudioBuffer, maxSeconds?: number): Float32Array {
  const maxSamples =
    maxSeconds === undefined ? buffer.length : Math.max(0, Math.min(buffer.length, Math.round(maxSeconds * buffer.sampleRate)));
  const out = new Float32Array(maxSamples);
  const channels = buffer.numberOfChannels;
  for (let c = 0; c < channels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < maxSamples; i++) out[i] += data[i];
  }
  if (channels > 1) {
    for (let i = 0; i < maxSamples; i++) out[i] /= channels;
    for (let i = 0; i < maxSamples; i++) out[i] = clampUnit(out[i]);
  }
  return out;
}

/** Peak values per bucket, normalized to 0..1, for compact waveform displays. */
export function waveformPeaks(audio: MicAudio, buckets: number): number[] {
  const result = new Array<number>(buckets).fill(0);
  try {
    const samples = getMicSamples(audio);
    if (samples.length === 0 || buckets <= 0) return result;
    let maxPeak = 0;
    for (let b = 0; b < buckets; b++) {
      const start = Math.floor((b / buckets) * samples.length);
      const end = Math.max(start + 1, Math.floor(((b + 1) / buckets) * samples.length));
      let peak = 0;
      const stride = Math.max(1, Math.floor((end - start) / 64));
      for (let i = start; i < end && i < samples.length; i += stride) {
        const v = Math.abs(samples[i]);
        if (v > peak) peak = v;
      }
      result[b] = peak;
      if (peak > maxPeak) maxPeak = peak;
    }
    if (maxPeak > 0.0001) {
      for (let b = 0; b < buckets; b++) result[b] = Math.min(1, result[b] / maxPeak);
    }
  } catch {
    // A damaged take shows a flat line instead of breaking the UI.
  }
  return result;
}

/** Cuts a PCM take to a maximum length (seconds) without re-encoding when it is already short. */
export function sliceMicAudio(audio: MicAudio, maxSeconds: number): MicAudio {
  if (audio.duration <= maxSeconds + 0.001) return audio;
  const samples = getMicSamples(audio);
  const maxSamples = Math.max(1, Math.round(maxSeconds * audio.sampleRate));
  const cut = samples.length > maxSamples ? samples.subarray(0, maxSamples) : samples;
  return micAudioFromSamples(cut, audio.sampleRate);
}

/** Builds a fresh MicAudio object from mono samples. A new audio blob is saved on the next project save. */
export function micAudioFromSamples(samples: Float32Array, sampleRate: number): MicAudio {
  return { sampleRate, pcm16: encodePcm16Base64(samples), duration: samples.length / sampleRate };
}

/** Mixes a decoded buffer to mono PCM16 and returns the project audio format. */
export function micAudioFromBuffer(buffer: AudioBuffer, maxSeconds: number): MicAudio {
  const raw = bufferToMono(buffer, maxSeconds);
  const samples = raw.length > 0 ? raw : new Float32Array(1);
  return micAudioFromSamples(samples, buffer.sampleRate);
}

/** Encode mono float samples as a 16-bit PCM WAV blob without needing an AudioBuffer. */
export function encodeMonoWav(samples: Float32Array, sampleRate: number): Blob {
  const dataLength = samples.length * 2;
  const out = new ArrayBuffer(44 + dataLength);
  const view = new DataView(out);
  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = clampUnit(samples[i]);
    view.setInt16(offset, s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), true);
    offset += 2;
  }
  return new Blob([out], { type: 'audio/wav' });
}

/** Encode an AudioBuffer as a 16-bit PCM WAV blob. */
export function encodeWav(buffer: AudioBuffer): Blob {
  const channels = Math.min(2, buffer.numberOfChannels);
  const frames = buffer.length;
  const sampleRate = buffer.sampleRate;
  const dataLength = frames * channels * 2;
  const out = new ArrayBuffer(44 + dataLength);
  const view = new DataView(out);

  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);

  const data: Float32Array[] = [];
  for (let c = 0; c < channels; c++) data.push(buffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) {
      const s = clampUnit(data[c][i]);
      const v = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
      view.setInt16(offset, v, true);
      offset += 2;
    }
  }
  return new Blob([out], { type: 'audio/wav' });
}
