import { INSERT_SLOTS, STEP_BEATS, STEPS_PER_BAR, type AutomationLane, type DrumVoice, type InsertSlot, type MicAudio, type Project, type SynthKind, type Track } from '../types';
import { clamp, gainForVolume, isTrackAudible } from '../project';
import { automationLaneValueAt, parseAutomationTarget } from './automation';
import { applyMix, buildMixGraph, setInsertChain, type MixGraph } from './graph';
import { activeAutomationBindings, stepEventsForAudibleTracks } from './sequencer';
import { createNoiseBuffer, triggerDrum, triggerNote } from './synth';
import { createVoiceNode } from './voice-worklet';
import { describeWamError, instantiateWam, type WamRuntime } from './wam';
import {
  paramDenormalize,
  paramNormalize,
  type WamParamSpec,
  type WamParamValueMap,
} from './wam-params';
import { createBufferFromMic } from './wav';

/**
 * Decodes encoded audio with the callback form of decodeAudioData, which works in every Safari
 * version, including iOS Safari. iOS may hand back audio/mp4 (AAC) from MediaRecorder; WebKit
 * decodes that format natively. A fresh copy is passed because Safari can detach the buffer.
 */
export function decodeAudioDataCompat(ctx: BaseAudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise<AudioBuffer>((resolve, reject) => {
    let settled = false;
    const ok = (buffer: AudioBuffer): void => {
      if (settled) return;
      settled = true;
      resolve(buffer);
    };
    const fail = (err?: unknown): void => {
      if (settled) return;
      settled = true;
      reject(err instanceof Error ? err : new Error('Could not decode this audio file.'));
    };
    try {
      const maybe = ctx.decodeAudioData(data.slice(0), ok, fail) as unknown as Promise<AudioBuffer> | undefined;
      if (maybe && typeof maybe.then === 'function') maybe.then(ok, fail);
    } catch {
      try {
        ctx.decodeAudioData(data.slice(0), ok, fail);
      } catch (retryErr) {
        fail(retryErr);
      }
    }
  });
}

const LOOKAHEAD_SECONDS = 0.14;
const TIMER_MS = 25;
const AUTOMATION_INTERVAL = 1 / 32;

export interface MeterReading {
  left: number;
  right: number;
  reduction: number;
}

export interface LiveInsert {
  trackId: string;
  slotIndex: number;
  source: string;
  runtime: WamRuntime;
  specs: WamParamSpec[];
  specById: Map<string, WamParamSpec>;
  bypassed: boolean;
}

export interface InsertFailure {
  trackId: string;
  slotIndex: number;
  message: string;
}

export class AudioEngine {
  project: Project;
  ctx: AudioContext | null = null;

  private graph: MixGraph | null = null;
  private noise: AudioBuffer | null = null;
  private sessionBuses = new Map<string, GainNode>();
  private running = false;
  private loop = true;
  private anchorBeat = 0;
  private anchorCtxTime = 0;
  private bpmAtAnchor = 112;
  private stepDur = 0.125;
  private nextStep = 0;
  private nextStepTime = Number.POSITIVE_INFINITY;
  private timer: number | null = null;
  private timerGeneration = 0;
  private meterBufferLeft = new Float32Array(256);
  private meterBufferRight = new Float32Array(256);
  private meterReduction = 0;
  private trackMeterBuffers = new Map<string, Float32Array<ArrayBuffer>>();

  private liveInserts = new Map<string, (LiveInsert | null)[]>();
  private pendingLoads = new Map<string, { source: string; promise: Promise<LiveInsert | null> }>();
  private slotGeneration = new Map<string, number>();
  private failedSlots = new Map<string, string>();
  private automationHorizon = 0;
  private laneHorizon = 0;

  // AudioWorklet voice engines per synth/drum track. When empty, synthesis falls back to Web Audio nodes.
  private voiceNodes = new Map<string, AudioWorkletNode>();
  private voiceReady = false;
  private voiceFailed = false;
  private setupPromise: Promise<void> | null = null;

  // Built-in WAM instrument plugins (bass/lead tracks with track.instrument set).
  private liveInstruments = new Map<string, { source: string; runtime: WamRuntime }>();
  private pendingInstruments = new Map<string, { source: string; promise: Promise<WamRuntime | null> }>();
  private instrumentGeneration = new Map<string, number>();
  private failedInstruments = new Map<string, string>();

  // Engine options (latency hint, output device) and sample playback helpers.
  latencyHint: AudioContextLatencyCategory = 'interactive';
  private outputDeviceId = '';
  private previewSource: AudioBufferSourceNode | null = null;
  private sampleBuffers = new WeakMap<MicAudio, { pcm16: string; rate: number; buffer: AudioBuffer }>();
  private metronomeActive = false;
  private metronomeVolume = 0.6;

  constructor(project: Project) {
    this.project = project;
    this.bpmAtAnchor = project.bpm;
  }

  get isRunning(): boolean {
    return this.running;
  }

  get audioContext(): AudioContext | null {
    return this.ctx;
  }

  get totalBeats(): number {
    return this.project.bars * 4;
  }

  /** Builds the AudioContext, mix graph and noise buffer synchronously. */
  private createContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor({ latencyHint: this.latencyHint } as AudioContextOptions);
    this.ctx = ctx;
    this.setupPromise = null;
    this.graph = buildMixGraph(ctx, this.project, ctx.destination, true);
    this.noise = createNoiseBuffer(ctx);
    return ctx;
  }

  async ensureAudio(): Promise<AudioContext> {
    const ctx = this.ctx ?? this.createContext();
    if (!ctx) throw new Error('This browser does not support the Web Audio API.');
    // Call resume() synchronously, before any await, so the gesture is not lost.
    const resumePromise = ctx.resume().catch(() => undefined);
    if (!this.setupPromise) {
      this.setupPromise = (async () => {
        await this.setupVoices(ctx);
        await this.syncInstruments();
        if (this.outputDeviceId) void this.applyOutputDevice(ctx, this.outputDeviceId).catch(() => undefined);
      })();
    }
    await Promise.all([this.setupPromise, resumePromise]);
    return ctx;
  }

  /** Creates the context if needed and calls resume() synchronously inside a user gesture. */
  unlockAudio(): void {
    try {
      const ctx = this.ctx ?? this.createContext();
      if (ctx) void ctx.resume().catch(() => undefined);
    } catch (err) {
      console.warn('Audio unlock failed:', err);
    }
  }

  /** Lets a user gesture (passive touch listener) unlock a suspended context. */
  resumeIfSuspended(): void {
    this.unlockAudio();
  }

  /** Selects the latency / buffer profile used when the AudioContext starts. */
  setLatencyMode(mode: 'low' | 'balanced' | 'high'): void {
    this.latencyHint = mode === 'low' ? 'interactive' : mode === 'balanced' ? 'balanced' : 'playback';
  }

  /** Routes audio to an output device where the browser supports AudioContext.setSinkId. */
  setOutputDevice(deviceId: string): void {
    this.outputDeviceId = deviceId;
    if (this.ctx) void this.applyOutputDevice(this.ctx, deviceId).catch(() => undefined);
  }

  private async applyOutputDevice(ctx: AudioContext, deviceId: string): Promise<boolean> {
    const sink = ctx as AudioContext & { setSinkId?: (id: string) => Promise<void> };
    if (typeof sink.setSinkId !== 'function') return false;
    try {
      await sink.setSinkId(deviceId || '');
      return true;
    } catch {
      return false;
    }
  }

  setMetronomeVolume(volume: number): void {
    this.metronomeVolume = Math.max(0, Math.min(1, volume));
  }

  setMetronomeActive(active: boolean): void {
    this.metronomeActive = active;
  }

  /** Schedules count-in clicks and returns how long to wait (ms) before recording starts. */
  scheduleCountIn(bars: number, bpm: number): number {
    if (!this.ctx || bars <= 0) return 0;
    const beatSec = 60 / Math.max(30, bpm);
    const start = this.ctx.currentTime + 0.12;
    const beats = Math.round(bars) * 4;
    for (let i = 0; i < beats; i++) this.click(start + i * beatSec, i % 4 === 0);
    return Math.round((start + beats * beatSec - this.ctx.currentTime) * 1000);
  }

  private click(time: number, accent: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const volume = Math.max(0, Math.min(1, this.metronomeVolume));
    if (volume <= 0.001) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(accent ? 1560 : 1040, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.42 * volume, time + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
      osc.connect(gain).connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.07);
      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {
          // Already disconnected.
        }
      };
    } catch {
      // A click that cannot be scheduled is skipped.
    }
  }

  /* ---------------------------------------------------------------- */
  /* Sample preview and custom drum samples                           */
  /* ---------------------------------------------------------------- */

  /** Returns the cached decoded AudioBuffer for this save; decodes and resamples only once. */
  private sampleBuffer(ctx: BaseAudioContext, audio: MicAudio): AudioBuffer {
    const pcm16 = audio.pcm16 ?? '';
    const cached = this.sampleBuffers.get(audio);
    if (cached && cached.pcm16 === pcm16 && cached.rate === ctx.sampleRate) return cached.buffer;
    const buffer = createBufferFromMic(ctx, audio);
    this.sampleBuffers.set(audio, { pcm16, rate: ctx.sampleRate, buffer });
    return buffer;
  }

  private drumSampleFor(trackId: string, voice: DrumVoice): MicAudio | null {
    const track = this.project.tracks.find((item) => item.id === trackId);
    const sample = track?.drumSamples?.[voice];
    return sample?.audio ?? null;
  }

  private triggerDrumSample(audio: MicAudio, time: number, dest: AudioNode, pitch = 0, trim = 0): void {
    if (!this.ctx) return;
    try {
      const source = this.ctx.createBufferSource();
      const buffer = this.sampleBuffer(this.ctx, audio);
      source.buffer = buffer;
      const semitones = clamp(pitch, -24, 24);
      if (semitones !== 0) source.playbackRate.value = Math.pow(2, semitones / 12);
      source.connect(dest);
      const offset = clamp(trim, 0, 0.75) * buffer.duration;
      source.start(Math.max(time, this.ctx.currentTime), offset);
      source.onended = () => {
        try {
          source.disconnect();
        } catch {
          // Already disconnected.
        }
      };
    } catch {
      // A damaged sample is skipped instead of stopping playback.
    }
  }

  stopSamplePreview(): void {
    const source = this.previewSource;
    this.previewSource = null;
    if (!source) return;
    source.onended = null;
    try {
      source.stop();
    } catch {
      // Already stopped.
    }
    try {
      source.disconnect();
    } catch {
      // Already disconnected.
    }
  }

  private playPreviewBuffer(ctx: AudioContext, buffer: AudioBuffer, onEnded?: () => void): number {
    this.stopSamplePreview();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.85;
    source.connect(gain).connect(ctx.destination);
    this.previewSource = source;
    source.onended = () => {
      if (this.previewSource === source) this.previewSource = null;
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Already disconnected.
      }
      onEnded?.();
    };
    source.start(ctx.currentTime + 0.01);
    return buffer.duration;
  }

  /** Auditions a PCM sound (stock or imported sample) and returns its duration. */
  async previewPcm(audio: MicAudio, onEnded?: () => void): Promise<number> {
    const ctx = await this.ensureAudio();
    const buffer = this.sampleBuffer(ctx, audio);
    return this.playPreviewBuffer(ctx, buffer, onEnded);
  }

  /** Decodes and auditions an encoded audio file (.wav, .mp3, .ogg). */
  async previewEncoded(data: ArrayBuffer, onEnded?: () => void): Promise<number> {
    const ctx = await this.ensureAudio();
    const buffer = await decodeAudioDataCompat(ctx, data);
    return this.playPreviewBuffer(ctx, buffer, onEnded);
  }

  /** Loads the AudioWorklet voice processor and connects one node per drum/synth track. */
  private async setupVoices(ctx: AudioContext): Promise<void> {
    if (this.voiceReady || this.voiceFailed || !this.graph) return;
    await this.syncVoiceNodes(ctx);
  }

  /** Connects voice nodes for every non-mic track, creating nodes for newly added tracks. */
  private async syncVoiceNodes(ctx: AudioContext): Promise<void> {
    if (this.voiceFailed) return;
    try {
      for (const track of this.project.tracks) {
        if (track.kind === 'mic') continue;
        const input = this.graph?.inputs.get(track.id);
        if (!input) continue;
        let node = this.voiceNodes.get(track.id);
        if (!node) {
          node = await createVoiceNode(ctx);
          if (this.ctx !== ctx) {
            try {
              node.disconnect();
            } catch {
              // The context was replaced while loading.
            }
            return;
          }
          this.voiceNodes.set(track.id, node);
        }
        try {
          node.disconnect();
        } catch {
          // Not connected yet.
        }
        const latest = this.graph?.inputs.get(track.id);
        if (latest) node.connect(latest);
      }
      this.voiceReady = this.voiceNodes.size > 0;
    } catch (err) {
      console.warn('AudioWorklet voices unavailable; using Web Audio nodes for synthesis.', err);
      this.voiceFailed = true;
      for (const node of this.voiceNodes.values()) {
        try {
          node.disconnect();
        } catch {
          // Already disconnected.
        }
      }
      this.voiceNodes.clear();
    }
  }

  private instrumentTrack(track: Track): boolean {
    return (track.kind === 'bass' || track.kind === 'lead') && typeof track.instrument === 'string' && track.instrument.length > 0;
  }

  /** Runtime for the selected built-in instrument on a track, or null when none is loaded. */
  getInstrumentRuntime(trackId: string): WamRuntime | null {
    return this.liveInstruments.get(trackId)?.runtime ?? null;
  }

  /** Loads (or reuses) the WAM instrument selected on a bass/lead track and connects it to the track input. */
  async ensureInstrument(track: Track): Promise<WamRuntime | null> {
    const ctx = this.ctx;
    const graph = this.graph;
    if (!ctx || !graph || !this.instrumentTrack(track)) return null;
    const source = `local:${track.instrument}`;
    const existing = this.liveInstruments.get(track.id);
    if (existing && existing.source === source) return existing.runtime;
    const pending = this.pendingInstruments.get(track.id);
    if (pending && pending.source === source) return pending.promise;
    if (existing || pending) this.removeInstrument(track.id);
    if (this.failedInstruments.get(track.id) === source) return null;
    const generation = (this.instrumentGeneration.get(track.id) ?? 0) + 1;
    this.instrumentGeneration.set(track.id, generation);
    const promise = (async (): Promise<WamRuntime | null> => {
      try {
        const runtime = await instantiateWam(ctx, source, track.instrumentParams ?? {}, { instrument: true });
        if (this.instrumentGeneration.get(track.id) !== generation || this.ctx !== ctx || !this.graph) {
          runtime.destroy();
          return null;
        }
        const trackNow = this.project.tracks.find((item) => item.id === track.id);
        const input = this.graph.inputs.get(track.id);
        if (!trackNow || !input || !this.instrumentTrack(trackNow) || `local:${trackNow.instrument}` !== source) {
          runtime.destroy();
          return null;
        }
        runtime.node.connect(input);
        this.liveInstruments.set(track.id, { source, runtime });
        this.failedInstruments.delete(track.id);
        return runtime;
      } catch (err) {
        console.warn(`Instrument ${source} on ${track.id} failed to load`, err);
        this.failedInstruments.set(track.id, source);
        return null;
      }
    })();
    this.pendingInstruments.set(track.id, { source, promise });
    try {
      return await promise;
    } finally {
      const current = this.pendingInstruments.get(track.id);
      if (current && current.promise === promise) this.pendingInstruments.delete(track.id);
    }
  }

  private removeInstrument(trackId: string): void {
    this.instrumentGeneration.set(trackId, (this.instrumentGeneration.get(trackId) ?? 0) + 1);
    this.pendingInstruments.delete(trackId);
    this.failedInstruments.delete(trackId);
    const live = this.liveInstruments.get(trackId);
    if (!live) return;
    this.liveInstruments.delete(trackId);
    try {
      live.runtime.destroy();
    } catch {
      // Already destroyed.
    }
  }

  /** Reconciles loaded instrument runtimes with track.instrument selections. */
  private async syncInstruments(): Promise<void> {
    if (!this.ctx || !this.graph) return;
    const ids = new Set(this.project.tracks.map((track) => track.id));
    for (const trackId of [...this.liveInstruments.keys()]) {
      if (!ids.has(trackId)) this.removeInstrument(trackId);
    }
    for (const trackId of [...this.pendingInstruments.keys()]) {
      if (!ids.has(trackId)) this.removeInstrument(trackId);
    }
    const loads: Promise<unknown>[] = [];
    for (const track of this.project.tracks) {
      if (!this.instrumentTrack(track)) {
        if (this.liveInstruments.has(track.id) || this.pendingInstruments.has(track.id)) this.removeInstrument(track.id);
        continue;
      }
      const source = `local:${track.instrument}`;
      const live = this.liveInstruments.get(track.id);
      if (live && live.source !== source) this.removeInstrument(track.id);
      if (!this.liveInstruments.has(track.id) && !this.pendingInstruments.has(track.id)) {
        loads.push(this.ensureInstrument(track).catch(() => null));
      }
    }
    await Promise.all(loads);
  }

  /** Clears scheduled instrument events and releases held notes. */
  private resetInstruments(time: number): void {
    for (const live of this.liveInstruments.values()) {
      try {
        live.runtime.clearEvents();
        live.runtime.allNotesOff(time);
      } catch {
        // The instrument node is already closed.
      }
    }
  }

  /** Disconnects every node of a mix graph before it is replaced. */
  private teardownGraph(graph: MixGraph): void {
    const nodes: AudioNode[] = [];
    for (const map of [graph.inputs, graph.insertIns, graph.insertOuts, graph.faders, graph.panners]) {
      for (const node of map.values()) nodes.push(node);
    }
    if (graph.trackAnalysers) for (const node of graph.trackAnalysers.values()) nodes.push(node);
    nodes.push(graph.masterSum, graph.limiter, graph.shaper, graph.masterOut);
    if (graph.analyserLeft) nodes.push(graph.analyserLeft);
    if (graph.analyserRight) nodes.push(graph.analyserRight);
    for (const node of nodes) {
      try {
        node.disconnect();
      } catch {
        // Already disconnected.
      }
    }
  }

  /** Rebuilds the mix graph after tracks are added, removed or reordered. */
  private rebuildGraph(): void {
    const ctx = this.ctx;
    const old = this.graph;
    if (!ctx || !old) return;
    const wasRunning = this.running;
    const position = wasRunning ? this.getPositionBeats() : null;
    this.graph = buildMixGraph(ctx, this.project, ctx.destination, true);
    this.teardownGraph(old);
    const ids = new Set(this.project.tracks.map((track) => track.id));
    for (const [trackId, list] of [...this.liveInserts]) {
      if (ids.has(trackId)) continue;
      for (const live of list) {
        if (!live) continue;
        try {
          live.runtime.destroy();
        } catch {
          // Already destroyed.
        }
      }
      this.liveInserts.delete(trackId);
    }
    for (const key of [...this.pendingLoads.keys()]) {
      const trackId = key.slice(0, key.lastIndexOf(':'));
      if (ids.has(trackId)) continue;
      this.slotGeneration.set(key, (this.slotGeneration.get(key) ?? 0) + 1);
      this.pendingLoads.delete(key);
      this.failedSlots.delete(key);
    }
    for (const [trackId, node] of [...this.voiceNodes]) {
      if (ids.has(trackId)) continue;
      try {
        node.disconnect();
      } catch {
        // Already disconnected.
      }
      this.voiceNodes.delete(trackId);
    }
    for (const trackId of [...this.liveInstruments.keys()]) {
      if (!ids.has(trackId)) this.removeInstrument(trackId);
    }
    for (const track of this.project.tracks) this.rewireTrack(track.id);
    void this.syncVoiceNodes(ctx).catch(() => undefined);
    void this.syncInstruments().catch(() => undefined);
    if (wasRunning && position !== null) {
      this.restartAt(position, ctx.currentTime + 0.03, this.loop);
    } else {
      this.killSession();
    }
  }

  private postVoice(trackId: string, message: Record<string, unknown>): boolean {
    const node = this.voiceNodes.get(trackId);
    if (!node) return false;
    try {
      node.port.postMessage(message);
      return true;
    } catch {
      return false;
    }
  }

  private controlVoices(message: Record<string, unknown>, time: number): void {
    for (const node of this.voiceNodes.values()) {
      try {
        node.port.postMessage({ ...message, time });
      } catch {
        // The node is already closed.
      }
    }
  }

  setProject(project: Project): void {
    const previousIds = this.project.tracks.map((track) => track.id).join('|');
    const nextIds = project.tracks.map((track) => track.id).join('|');
    this.project = project;
    this.bpmAtAnchor = project.bpm;
    if (!this.ctx || !this.graph) return;
    if (previousIds !== nextIds) this.rebuildGraph();
    else {
      // While lanes run, the transport loop owns the fader and pan values.
      if (!this.running) applyMix(this.ctx, project, this.graph);
      void this.syncInstruments().catch(() => undefined);
    }
  }

  applyMix(): void {
    if (this.ctx && this.graph) applyMix(this.ctx, this.project, this.graph);
  }

  getPositionBeats(now = this.ctx?.currentTime ?? 0): number {
    if (!this.running || !this.ctx) return this.anchorBeat;
    const elapsed = Math.max(0, now - this.anchorCtxTime);
    const raw = this.anchorBeat + (elapsed * this.bpmAtAnchor) / 60;
    return this.loop ? this.wrap(raw) : raw;
  }

  private wrap(beat: number): number {
    const total = this.totalBeats;
    return ((beat % total) + total) % total;
  }

  start(fromBeat: number, loop = true): void {
    if (!this.ctx || !this.graph || !this.noise) return;
    this.running = true;
    this.timerGeneration++;
    const generation = this.timerGeneration;
    this.restartAt(fromBeat, this.ctx.currentTime + 0.025, loop);
    this.timer = window.setInterval(() => {
      if (generation === this.timerGeneration && this.running) this.tick();
    }, TIMER_MS);
  }

  stop(): void {
    this.running = false;
    this.metronomeActive = false;
    this.timerGeneration++;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.killSession();
    this.controlVoices({ type: 'panic' }, this.ctx?.currentTime ?? 0);
    this.resetInstruments(this.ctx?.currentTime ?? 0);
    this.nextStepTime = Number.POSITIVE_INFINITY;
    this.restoreAutomationCenters();
    this.laneHorizon = 0;
    if (this.ctx && this.graph) {
      this.cancelLaneMix(this.ctx.currentTime);
      applyMix(this.ctx, this.project, this.graph);
    }
  }

  seek(beat: number): void {
    if (!this.running || !this.ctx) return;
    this.restartAt(beat, this.ctx.currentTime + 0.015, this.loop);
  }

  setLoop(loop: boolean): void {
    if (!this.running || !this.ctx) return;
    if (this.loop === loop) return;
    const pos = this.getPositionBeats();
    this.restartAt(pos, this.ctx.currentTime + 0.02, loop);
  }

  handleTempoChange(): void {
    if (!this.running || !this.ctx) return;
    const pos = this.getPositionBeats();
    this.restartAt(pos, this.ctx.currentTime + 0.02, this.loop);
  }

  previewDrum(trackId: string, voice: DrumVoice, pad?: { pitch?: number; trim?: number; sample?: MicAudio | null }): void {
    if (!this.ctx || !this.graph || !this.noise) return;
    const byId = this.project.tracks.find((item) => item.id === trackId && item.kind === 'drums');
    const track = byId ?? this.project.tracks.find((item) => item.kind === 'drums');
    if (!track) return;
    const time = this.ctx.currentTime + 0.005;
    const input = this.graph.inputs.get(track.id);
    if (!input) return;
    const sample = pad?.sample ?? this.drumSampleFor(track.id, voice);
    if (sample) {
      this.triggerDrumSample(sample, time, input, pad?.pitch ?? 0, pad?.trim ?? 0);
      return;
    }
    if (this.postVoice(track.id, { type: 'drum', time, voice })) return;
    triggerDrum(this.ctx, input, time, voice, this.noise);
  }

  previewNote(trackId: string, synth: SynthKind, pitch: number, lengthSteps = 2): void {
    if (!this.ctx || !this.graph) return;
    const byId = this.project.tracks.find((item) => item.id === trackId);
    const track =
      byId && (byId.kind === 'bass' || byId.kind === 'lead') ? byId : this.project.tracks.find((item) => item.kind === synth);
    if (!track) return;
    const stepSec = 60 / this.project.bpm / 4;
    const time = this.ctx.currentTime + 0.005;
    const duration = Math.max(0.16, lengthSteps * stepSec * 0.9);
    if (this.instrumentTrack(track)) {
      const ctx = this.ctx;
      const live = this.getInstrumentRuntime(track.id);
      if (live) {
        live.noteOn(pitch, 0.9, time);
        live.noteOff(pitch, time + duration);
        return;
      }
      void this.ensureInstrument(track).then((loaded) => {
        if (!loaded || this.ctx !== ctx) return;
        const t = this.ctx.currentTime + 0.01;
        loaded.noteOn(pitch, 0.9, t);
        loaded.noteOff(pitch, t + duration);
      }, () => undefined);
      return;
    }
    if (this.postVoice(track.id, { type: 'note', time, duration, synth, pitch })) return;
    const input = this.graph.inputs.get(track.id);
    if (!input) return;
    triggerNote(this.ctx, input, time, duration, synth, pitch);
  }

  getMeter(): MeterReading {
    if (!this.ctx || !this.graph?.analyserLeft || !this.graph.analyserRight) {
      return { left: 0, right: 0, reduction: 0 };
    }
    const left = this.graph.analyserLeft;
    const right = this.graph.analyserRight;
    left.getFloatTimeDomainData(this.meterBufferLeft);
    right.getFloatTimeDomainData(this.meterBufferRight);
    let peakLeft = 0;
    let peakRight = 0;
    for (let i = 0; i < this.meterBufferLeft.length; i++) {
      const l = Math.abs(this.meterBufferLeft[i]);
      const r = Math.abs(this.meterBufferRight[i]);
      if (l > peakLeft) peakLeft = l;
      if (r > peakRight) peakRight = r;
    }
    const rawReduction = this.graph.limiter.reduction;
    this.meterReduction = typeof rawReduction === 'number' && Number.isFinite(rawReduction) ? rawReduction : 0;
    return { left: Math.min(1, peakLeft), right: Math.min(1, peakRight), reduction: this.meterReduction };
  }

  /** Post-fader peak level (0..1) for one track, used by the mixer channel meters. */
  getTrackLevel(trackId: string): number {
    const analyser = this.graph?.trackAnalysers?.get(trackId);
    if (!this.ctx || !analyser) return 0;
    let buffer = this.trackMeterBuffers.get(trackId);
    if (!buffer || buffer.length !== analyser.fftSize) {
      buffer = new Float32Array(analyser.fftSize);
      this.trackMeterBuffers.set(trackId, buffer);
    }
    analyser.getFloatTimeDomainData(buffer);
    let peak = 0;
    for (let i = 0; i < buffer.length; i++) {
      const value = Math.abs(buffer[i]);
      if (value > peak) peak = value;
    }
    return Math.min(1, peak);
  }

  /* ---------------------------------------------------------------- */
  /* WAM 2.0 insert slots                                             */
  /* ---------------------------------------------------------------- */

  getInsert(trackId: string, slotIndex: number): LiveInsert | undefined {
    return this.liveInserts.get(trackId)?.[slotIndex] ?? undefined;
  }

  /**
   * Loads (or reuses) the plugin for one insert slot. Concurrent calls for the same slot share
   * one load. Returns null when the slot changed while the plugin was starting.
   */
  async ensureInsert(trackId: string, slotIndex: number, slot: InsertSlot): Promise<LiveInsert | null> {
    const ctx = this.ctx;
    if (!ctx || !this.graph) throw new Error('Audio is not ready.');
    const key = `${trackId}:${slotIndex}`;
    const existing = this.getInsert(trackId, slotIndex);
    if (existing && existing.source === slot.source) {
      const bypassChanged = existing.bypassed !== slot.bypassed;
      existing.bypassed = slot.bypassed;
      if (bypassChanged) this.rewireTrack(trackId);
      return existing;
    }
    const pending = this.pendingLoads.get(key);
    if (pending && pending.source === slot.source) return pending.promise;
    if (existing || pending) this.removeInsert(trackId, slotIndex);
    const generation = (this.slotGeneration.get(key) ?? 0) + 1;
    this.slotGeneration.set(key, generation);
    const promise = (async (): Promise<LiveInsert | null> => {
      const runtime = await instantiateWam(ctx, slot.source, slot.params ?? {});
      if (this.slotGeneration.get(key) !== generation || this.ctx !== ctx) {
        runtime.destroy();
        return null;
      }
      const live: LiveInsert = {
        trackId,
        slotIndex,
        source: slot.source,
        runtime,
        specs: runtime.specs,
        specById: runtime.specById,
        bypassed: slot.bypassed,
      };
      const list = this.liveInserts.get(trackId) ?? Array.from({ length: INSERT_SLOTS }, () => null);
      list[slotIndex] = live;
      this.liveInserts.set(trackId, list);
      this.failedSlots.delete(key);
      this.rewireTrack(trackId);
      return live;
    })();
    this.pendingLoads.set(key, { source: slot.source, promise });
    try {
      return await promise;
    } finally {
      const current = this.pendingLoads.get(key);
      if (current && current.promise === promise) this.pendingLoads.delete(key);
    }
  }

  /** Unloads one insert slot (if loaded or loading) and rewires the track. */
  removeInsert(trackId: string, slotIndex: number): void {
    const key = `${trackId}:${slotIndex}`;
    this.slotGeneration.set(key, (this.slotGeneration.get(key) ?? 0) + 1);
    this.pendingLoads.delete(key);
    this.failedSlots.delete(key);
    const list = this.liveInserts.get(trackId);
    const live = list?.[slotIndex] ?? null;
    if (!list || !live) return;
    list[slotIndex] = null;
    this.rewireTrack(trackId);
    live.runtime.destroy();
  }

  /** Unloads every insert. Used when another project is opened. */
  resetInserts(): void {
    for (const trackId of [...this.liveInstruments.keys()]) this.removeInstrument(trackId);
    for (const track of this.project.tracks) {
      for (let i = 0; i < INSERT_SLOTS; i++) this.removeInsert(track.id, i);
    }
    this.liveInserts.clear();
    this.pendingLoads.clear();
    this.failedSlots.clear();
    this.automationHorizon = this.ctx?.currentTime ?? 0;
    this.laneHorizon = this.ctx?.currentTime ?? 0;
  }

  /** Sends one host parameter change to a loaded plugin. */
  setInsertParam(trackId: string, slotIndex: number, paramId: string, value: number): void {
    const live = this.getInsert(trackId, slotIndex);
    if (!live) return;
    void live.runtime.setParam(paramId, value).catch(() => undefined);
  }

  /**
   * Reconciles the loaded plugins with the slots stored in the project. New slots load in the
   * background; failures are returned and are not retried automatically until the slot changes.
   */
  async syncInserts(force = false): Promise<InsertFailure[]> {
    if (!this.ctx || !this.graph) return [];
    const tasks: Promise<InsertFailure | null>[] = [];
    for (const track of this.project.tracks) {
      for (let i = 0; i < INSERT_SLOTS; i++) {
        const key = `${track.id}:${i}`;
        const slot = track.inserts?.[i] ?? null;
        const live = this.getInsert(track.id, i);
        if (!slot) {
          if (live || this.pendingLoads.has(key)) this.removeInsert(track.id, i);
          this.failedSlots.delete(key);
          continue;
        }
        if (live && live.source === slot.source) {
          const bypassChanged = live.bypassed !== slot.bypassed;
          live.bypassed = slot.bypassed;
          if (bypassChanged) this.rewireTrack(track.id);
          continue;
        }
        if (!force && this.failedSlots.get(key) === slot.source) continue;
        const pending = this.pendingLoads.get(key);
        if (pending && pending.source !== slot.source) this.removeInsert(track.id, i);
        tasks.push(
          this.ensureInsert(track.id, i, slot).then(
            () => null,
            (err: unknown) => {
              this.failedSlots.set(key, slot.source);
              console.warn(`Insert ${i} on ${track.id} failed to load`, err);
              return { trackId: track.id, slotIndex: i, message: describeWamError(err) };
            },
          ),
        );
      }
    }
    const results = await Promise.all(tasks);
    return results.filter((item): item is InsertFailure => item !== null);
  }

  /** Current automated value for a bound parameter, or null when it is not moving. */
  getAutomationValue(trackId: string, slotIndex: number, paramId: string): number | null {
    const live = this.getInsert(trackId, slotIndex);
    if (!live || !this.running || !this.ctx) return null;
    const slot = this.project.tracks.find((track) => track.id === trackId)?.inserts?.[slotIndex] ?? null;
    const binding = slot?.automation?.[paramId];
    const spec = live.specById.get(paramId);
    if (!slot || !binding || !spec) return null;
    const center = slot.params?.[paramId] ?? spec.defaultValue;
    return this.automationValueAt(spec, center, binding.bars, binding.depth, this.getPositionBeats());
  }

  /** Connects the active, non-bypassed plugins of a track in slot order. */
  private rewireTrack(trackId: string): void {
    if (!this.graph) return;
    const track = this.project.tracks.find((item) => item.id === trackId);
    const list = this.liveInserts.get(trackId) ?? [];
    const nodes: AudioNode[] = [];
    for (let i = 0; i < INSERT_SLOTS; i++) {
      const live = list[i];
      const slot = track?.inserts?.[i] ?? null;
      if (live && slot && live.source === slot.source && !slot.bypassed) nodes.push(live.runtime.node);
    }
    setInsertChain(this.graph, trackId, nodes);
  }

  private automationValueAt(spec: WamParamSpec, centerValue: number, bars: number, depth: number, beat: number): number {
    const centerNorm = paramNormalize(spec, centerValue);
    const cycleBeats = Math.max(0.25, bars) * 4;
    const phase = (beat / cycleBeats) * Math.PI * 2;
    const norm = clamp(centerNorm + clamp(depth, 0, 1) * 0.5 * Math.sin(phase), 0, 1);
    return paramDenormalize(spec, norm);
  }

  /** Schedules wam-automation events for bound parameters inside the lookahead window. */
  private scheduleAutomation(now: number, horizon: number): void {
    interface Job {
      runtime: WamRuntime;
      spec: WamParamSpec;
      paramId: string;
      center: number;
      bars: number;
      depth: number;
    }
    const jobs: Job[] = [];
    for (const track of this.project.tracks) {
      const list = this.liveInserts.get(track.id);
      if (!list) continue;
      const laneTargets = this.laneTargetsFor(track);
      for (let i = 0; i < INSERT_SLOTS; i++) {
        const live = list[i];
        const slot = track.inserts?.[i] ?? null;
        if (!live || !slot || slot.bypassed || live.source !== slot.source || !slot.automation) continue;
        if (!live.runtime.canAutomate) continue;
        for (const paramId of Object.keys(slot.automation)) {
          const binding = slot.automation[paramId];
          const spec = live.specById.get(paramId);
          if (!binding || !spec) continue;
          if (laneTargets.has(`insert:${i}:${paramId}`)) continue;
          jobs.push({
            runtime: live.runtime,
            spec,
            paramId,
            center: slot.params?.[paramId] ?? spec.defaultValue,
            bars: binding.bars,
            depth: binding.depth,
          });
        }
      }
    }
    if (jobs.length === 0) return;
    const total = this.totalBeats;
    let time = Math.max(now, this.automationHorizon);
    let guard = 0;
    while (time < horizon && guard < 64) {
      const rawBeat = this.anchorBeat + ((time - this.anchorCtxTime) * this.bpmAtAnchor) / 60;
      if (!this.loop && rawBeat > total) break;
      const beat = this.loop ? this.wrap(rawBeat) : rawBeat;
      for (const job of jobs) {
        const value = this.automationValueAt(job.spec, job.center, job.bars, job.depth, beat);
        job.runtime.scheduleAutomation(job.paramId, value, time);
      }
      time += AUTOMATION_INTERVAL;
      guard++;
    }
    this.automationHorizon = time;
  }

  /** Puts bound parameters back to their slider value when playback stops. */
  private restoreAutomationCenters(): void {
    for (const track of this.project.tracks) {
      const list = this.liveInserts.get(track.id);
      if (!list) continue;
      const laneTargets = this.laneTargetsFor(track);
      for (let i = 0; i < INSERT_SLOTS; i++) {
        const live = list[i];
        const slot = track.inserts?.[i] ?? null;
        if (!live || !slot || live.source !== slot.source) continue;
        const paramIds = new Set<string>(Object.keys(slot.automation ?? {}));
        for (const target of laneTargets) {
          const parsed = parseAutomationTarget(target);
          if (parsed && parsed.kind === 'insert' && parsed.slotIndex === i) paramIds.add(parsed.paramId);
        }
        if (paramIds.size === 0) continue;
        live.runtime.clearEvents();
        const values: WamParamValueMap = {};
        for (const paramId of paramIds) {
          const spec = live.specById.get(paramId);
          if (spec) values[paramId] = slot.params?.[paramId] ?? spec.defaultValue;
        }
        if (Object.keys(values).length > 0) void live.runtime.setParams(values).catch(() => undefined);
      }
    }
  }

  /** Insert parameters controlled by active automation lanes on one track. */
  private laneTargetsFor(track: Track): Set<string> {
    const targets = new Set<string>();
    for (const lane of track.automationLanes ?? []) {
      if (lane.bypassed || lane.points.length === 0) continue;
      const parsed = parseAutomationTarget(lane.target);
      if (parsed && parsed.kind === 'insert') targets.add(lane.target);
    }
    return targets;
  }

  /** Cancels queued fader and pan ramps so lane automation never fights manual mix changes. */
  private cancelLaneMix(time: number): void {
    const graph = this.graph;
    if (!graph) return;
    for (const track of this.project.tracks) {
      try {
        graph.faders.get(track.id)?.gain.cancelScheduledValues(time);
      } catch {
        // The parameter was already released.
      }
      try {
        graph.panners.get(track.id)?.pan.cancelScheduledValues(time);
      } catch {
        // The parameter was already released.
      }
    }
  }

  /** Applies lane automation (volume, pan, plugin knobs) inside the playback lookahead window. */
  private scheduleLaneAutomation(now: number, horizon: number): void {
    const graph = this.graph;
    if (!this.ctx || !graph) return;
    interface MixJob {
      trackId: string;
      kind: 'volume' | 'pan';
      lane: AutomationLane;
      track: Track;
    }
    interface InsertJob {
      trackId: string;
      slotIndex: number;
      paramId: string;
      lane: AutomationLane;
      live: LiveInsert;
    }
    const mixJobs: MixJob[] = [];
    const insertJobs: InsertJob[] = [];
    // The sequencer evaluates the active automation lanes for every scheduler tick.
    for (const binding of activeAutomationBindings(this.project)) {
      const track = this.project.tracks.find((item) => item.id === binding.trackId);
      if (!track) continue;
      if (binding.kind === 'volume' || binding.kind === 'pan') {
        mixJobs.push({ trackId: track.id, kind: binding.kind, lane: binding.lane, track });
        continue;
      }
      const live = this.getInsert(track.id, binding.slotIndex);
      const slot = track.inserts?.[binding.slotIndex] ?? null;
      if (!live || !slot || slot.bypassed || live.source !== slot.source) continue;
      if (!live.specById.has(binding.paramId)) continue;
      insertJobs.push({ trackId: track.id, slotIndex: binding.slotIndex, paramId: binding.paramId, lane: binding.lane, live });
    }
    if (mixJobs.length === 0 && insertJobs.length === 0) {
      this.laneHorizon = Math.max(this.laneHorizon, now);
      return;
    }
    const total = this.totalBeats;
    const audibleCache = new Map<string, boolean>();
    const audibleFor = (track: Track): boolean => {
      let value = audibleCache.get(track.id);
      if (value === undefined) {
        value = isTrackAudible(this.project, track.id);
        audibleCache.set(track.id, value);
      }
      return value;
    };
    const laneValueAt = (time: number, lane: AutomationLane): number | null => {
      const rawBeat = this.anchorBeat + ((time - this.anchorCtxTime) * this.bpmAtAnchor) / 60;
      if (!this.loop && rawBeat > total) return null;
      const beat = this.loop ? this.wrap(rawBeat) : Math.max(0, rawBeat);
      return automationLaneValueAt(lane, beat);
    };
    let time = Math.max(now, this.laneHorizon);
    const freshWindow = time <= now + 0.0005;
    let tick = 0;
    let guard = 0;
    while (time < horizon && guard < 80) {
      const next = Math.min(horizon, time + AUTOMATION_INTERVAL);
      for (const job of mixJobs) {
        const value = laneValueAt(next, job.lane);
        if (value === null) continue;
        if (job.kind === 'volume') {
          const fader = graph.faders.get(job.trackId);
          if (!fader) continue;
          const gain = audibleFor(job.track) ? gainForVolume(value) : 0;
          if (freshWindow && tick === 0) fader.gain.setValueAtTime(gain, time);
          else fader.gain.linearRampToValueAtTime(gain, next);
        } else {
          const panner = graph.panners.get(job.trackId);
          if (!panner) continue;
          const pan = clamp(value * 2 - 1, -1, 1);
          if (freshWindow && tick === 0) panner.pan.setValueAtTime(pan, time);
          else panner.pan.linearRampToValueAtTime(pan, next);
        }
      }
      for (const job of insertJobs) {
        const spec = job.live.specById.get(job.paramId);
        if (!spec) continue;
        const value = laneValueAt(next, job.lane);
        if (value === null) continue;
        const actual = paramDenormalize(spec, value);
        // WAM 2.0 plugins get scheduled automation events; fallback plugins get setParameterValues.
        if (job.live.runtime.canAutomate) job.live.runtime.automate(job.paramId, actual, next);
        else if (tick % 4 === 0) job.live.runtime.automate(job.paramId, actual, next);
      }
      time = next;
      tick++;
      guard++;
    }
    this.laneHorizon = time;
  }

  /** Re-applies base values and lane values at a beat while stopped (used after undo/redo). */
  refreshAutomationPreview(beat: number): void {
    if (this.running || !this.ctx || !this.graph) return;
    this.restoreAutomationCenters();
    applyMix(this.ctx, this.project, this.graph);
    for (const track of this.project.tracks) {
      for (const lane of track.automationLanes ?? []) {
        if (lane.bypassed || lane.points.length === 0) continue;
        this.previewAutomationLane(track.id, lane, beat);
      }
    }
  }

  /** Applies one lane value at a beat while stopped so edits are audible at the playhead. */
  previewAutomationLane(trackId: string, lane: AutomationLane, beat: number): void {
    if (this.running || !this.ctx || !this.graph) return;
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track) return;
    const parsed = parseAutomationTarget(lane.target);
    if (!parsed) return;
    const now = this.ctx.currentTime;
    const value = automationLaneValueAt(lane, beat);
    if (parsed.kind === 'volume' || parsed.kind === 'pan') {
      const audible = isTrackAudible(this.project, trackId);
      if (parsed.kind === 'volume') {
        const fader = this.graph.faders.get(trackId);
        if (!fader) return;
        fader.gain.cancelScheduledValues(now);
        fader.gain.setTargetAtTime(audible ? gainForVolume(value ?? track.volume) : 0, now, 0.012);
      } else {
        const panner = this.graph.panners.get(trackId);
        if (!panner) return;
        panner.pan.cancelScheduledValues(now);
        const pan = value === null ? track.pan : value * 2 - 1;
        panner.pan.setTargetAtTime(clamp(pan, -1, 1), now, 0.012);
      }
      return;
    }
    const live = this.getInsert(trackId, parsed.slotIndex);
    const slot = track.inserts?.[parsed.slotIndex] ?? null;
    const spec = live?.specById.get(parsed.paramId);
    if (!live || !slot || !spec) return;
    const base = slot.params?.[parsed.paramId] ?? spec.defaultValue;
    const actual = value === null ? base : paramDenormalize(spec, value);
    void live.runtime.setParam(parsed.paramId, actual).catch(() => undefined);
  }

  /* ---------------------------------------------------------------- */

  private restartAt(beat: number, ctxTime: number, loop: boolean): void {
    if (!this.ctx) return;
    this.loop = loop;
    const total = this.totalBeats;
    this.anchorBeat = loop ? this.wrap(beat) : clamp(beat, 0, total);
    this.anchorCtxTime = ctxTime;
    this.bpmAtAnchor = this.project.bpm;
    this.stepDur = 60 / this.bpmAtAnchor / 4;
    this.automationHorizon = ctxTime;
    this.laneHorizon = ctxTime;
    this.cancelLaneMix(ctxTime);
    this.killSession();
    // Cut sounding voices and drop stale scheduled voices at the new start time.
    this.controlVoices({ type: 'flush' }, ctxTime);
    this.resetInstruments(ctxTime);
    this.createSession();
    const wrapped = this.resetSchedule(this.anchorBeat, ctxTime);
    if (this.anchorBeat < total) this.scheduleMicClips(this.anchorBeat, ctxTime);
    if (loop && wrapped) this.scheduleMicClips(0, this.nextStepTime);
    this.tick();
  }

  private resetSchedule(beat: number, timeAtBeat: number): boolean {
    const totalSteps = this.project.bars * STEPS_PER_BAR;
    const rawStep = beat / STEP_BEATS;
    const rounded = Math.round(rawStep);
    const startStep = Math.abs(rawStep - rounded) < 1e-6 ? rounded : Math.ceil(rawStep - 1e-7);
    if (startStep >= totalSteps) {
      if (!this.loop) {
        this.nextStep = totalSteps;
        this.nextStepTime = Number.POSITIVE_INFINITY;
        return false;
      }
      const wrappedStep = startStep - totalSteps;
      this.nextStep = wrappedStep;
      this.nextStepTime = timeAtBeat + (wrappedStep + totalSteps - rawStep) * this.stepDur;
      return true;
    }
    this.nextStep = startStep;
    this.nextStepTime = timeAtBeat + (startStep - rawStep) * this.stepDur;
    return false;
  }

  private tick = (): void => {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    const horizon = now + LOOKAHEAD_SECONDS;
    const totalSteps = this.project.bars * STEPS_PER_BAR;
    let guard = 0;
    while (this.nextStep < totalSteps && this.nextStepTime < horizon && guard < 48) {
      guard++;
      const time = Math.max(this.nextStepTime, now + 0.001);
      this.scheduleStep(this.nextStep, time);
      this.nextStep++;
      this.nextStepTime += this.stepDur;
      if (this.nextStep >= totalSteps && this.loop) {
        this.nextStep = 0;
        this.scheduleMicClips(0, this.nextStepTime);
      }
    }
    this.scheduleAutomation(now, horizon);
    this.scheduleLaneAutomation(now, horizon);
  };

  private scheduleStep(absStep: number, time: number): void {
    if (!this.ctx || !this.noise) return;
    if (this.metronomeActive && absStep % 4 === 0) {
      this.click(time, absStep % STEPS_PER_BAR === 0);
    }
    const events = stepEventsForAudibleTracks(this.project, absStep);
    for (const event of events) {
      if (event.type === 'note') {
        const track = this.project.tracks.find((item) => item.id === event.trackId);
        if (track && this.instrumentTrack(track)) {
          const duration = event.lengthSteps * this.stepDur * 0.92;
          const runtime = this.getInstrumentRuntime(track.id);
          if (runtime) {
            runtime.noteOn(event.pitch, 0.9, time);
            runtime.noteOff(event.pitch, time + duration);
          } else {
            void this.ensureInstrument(track).catch(() => undefined);
          }
          continue;
        }
      }
      if (event.type === 'drum') {
        const sample = this.drumSampleFor(event.trackId, event.voice);
        if (sample) {
          const sampleBus = this.sessionBuses.get(event.trackId);
          if (sampleBus) this.triggerDrumSample(sample, time, sampleBus);
          continue;
        }
        if (this.postVoice(event.trackId, { type: 'drum', time, voice: event.voice })) continue;
      } else if (
        this.postVoice(event.trackId, {
          type: 'note',
          time,
          duration: event.lengthSteps * this.stepDur * 0.92,
          synth: event.synth,
          pitch: event.pitch,
        })
      ) {
        continue;
      }
      const bus = this.sessionBuses.get(event.trackId);
      if (!bus) continue;
      if (event.type === 'drum') {
        triggerDrum(this.ctx, bus, time, event.voice, this.noise);
      } else {
        triggerNote(this.ctx, bus, time, event.lengthSteps * this.stepDur * 0.92, event.synth, event.pitch);
      }
    }
  }

  private scheduleMicClips(fromBeat: number, timeAtFromBeat: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const secondsPerBeat = 60 / this.bpmAtAnchor;
    for (const track of this.project.tracks) {
      if (track.kind !== 'mic') continue;
      if (!isTrackAudible(this.project, track.id)) continue;
      const bus = this.sessionBuses.get(track.id);
      if (!bus) continue;
      for (const clip of track.clips) {
        if (!clip.audio || clip.audio.duration <= 0 || !clip.audio.pcm16) continue;
        const clipBeat = clip.start * 4;
        if (clipBeat < fromBeat - 0.001) continue;
        const when = timeAtFromBeat + (clipBeat - fromBeat) * secondsPerBeat;
        if (when < ctx.currentTime - 0.05) continue;
        try {
          const source = ctx.createBufferSource();
          // Reuses the cached decoded AudioBuffer, so loops never decode or resample again.
          source.buffer = this.sampleBuffer(ctx, clip.audio);
          source.connect(bus);
          source.start(Math.max(when, ctx.currentTime));
        } catch {
          // A damaged take is skipped rather than stopping playback.
        }
      }
    }
  }

  private createSession(): void {
    if (!this.ctx || !this.graph) return;
    this.sessionBuses.clear();
    for (const track of this.project.tracks) {
      const input = this.graph.inputs.get(track.id);
      if (!input) continue;
      const bus = this.ctx.createGain();
      bus.gain.value = 1;
      bus.connect(input);
      this.sessionBuses.set(track.id, bus);
    }
  }

  private killSession(): void {
    if (this.sessionBuses.size === 0) return;
    const buses = [...this.sessionBuses.values()];
    this.sessionBuses.clear();
    const ctx = this.ctx;
    if (ctx) {
      const now = ctx.currentTime;
      for (const bus of buses) {
        try {
          bus.gain.cancelScheduledValues(now);
          bus.gain.setTargetAtTime(0, now, 0.008);
        } catch {
          // Ignore buses that are already torn down.
        }
      }
    }
    window.setTimeout(() => {
      for (const bus of buses) {
        try {
          bus.disconnect();
        } catch {
          // Already disconnected.
        }
      }
    }, 50);
  }
}
