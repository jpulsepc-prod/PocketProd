import type { Project } from '../types';
import { isTrackAudible } from '../project';

export const MASTER_SUM_GAIN = 0.76;
export const MASTER_OUT_GAIN = 0.97;

export function gainForVolume(volume: number): number {
  const v = Math.max(0, Math.min(1, volume));
  return Math.pow(v, 1.9) * 1.1;
}

export interface MixGraph {
  inputs: Map<string, GainNode>;
  insertIns: Map<string, GainNode>;
  insertOuts: Map<string, GainNode>;
  /** Current insert chain per track, from insertIn to insertOut. */
  insertChains: Map<string, AudioNode[]>;
  faders: Map<string, GainNode>;
  panners: Map<string, StereoPannerNode>;
  masterSum: GainNode;
  limiter: DynamicsCompressorNode;
  shaper: WaveShaperNode;
  masterOut: GainNode;
  analyserLeft?: AnalyserNode;
  analyserRight?: AnalyserNode;
  /** Post-fader, post-pan analysers for the per-channel meters. */
  trackAnalysers?: Map<string, AnalyserNode>;
}

/** Soft-clip transfer curve. Signals at or above 1.0 never exceed 0.98 before master trim. */
export function createSoftClipCurve(): Float32Array<ArrayBuffer> {
  const size = 4097;
  const curve = new Float32Array(new ArrayBuffer(size * 4));
  const norm = Math.tanh(1.9);
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * 2 - 1;
    curve[i] = (0.98 * Math.tanh(1.9 * x)) / norm;
  }
  return curve;
}

export function applyMix(ctx: BaseAudioContext, project: Project, graph: MixGraph): void {
  const now = ctx.currentTime;
  for (const track of project.tracks) {
    const fader = graph.faders.get(track.id);
    const panner = graph.panners.get(track.id);
    if (fader) {
      const target = isTrackAudible(project, track.id) ? gainForVolume(track.volume) : 0;
      fader.gain.setTargetAtTime(target, now, 0.012);
    }
    if (panner) {
      panner.pan.setTargetAtTime(Math.max(-1, Math.min(1, track.pan)), now, 0.012);
    }
  }
}

/**
 * Rewires one track's insert chain: insertIn -> nodes -> insertOut.
 * Empty or bypassed slots are left out by the caller. Only the links of the old chain are removed,
 * so a plugin node keeps any internal connections it owns.
 */
export function setInsertChain(graph: MixGraph, trackId: string, nodes: AudioNode[]): void {
  const insertIn = graph.insertIns.get(trackId);
  const insertOut = graph.insertOuts.get(trackId);
  if (!insertIn || !insertOut) return;
  const oldChain = graph.insertChains.get(trackId) ?? [insertIn, insertOut];
  for (let i = 0; i < oldChain.length - 1; i++) {
    try {
      oldChain[i].disconnect(oldChain[i + 1]);
    } catch {
      // The link was already removed.
    }
  }
  const chain: AudioNode[] = [insertIn, ...nodes, insertOut];
  for (let i = 0; i < chain.length - 1; i++) {
    chain[i].connect(chain[i + 1]);
  }
  graph.insertChains.set(trackId, chain);
}

/**
 * Builds: track input -> insert chain -> fader -> pan -> master sum -> limiter -> soft clip -> master out -> destination.
 * The limiter and soft clipper protect the master bus from clipping.
 */
export function buildMixGraph(
  ctx: BaseAudioContext,
  project: Project,
  destination: AudioNode,
  withAnalysers: boolean,
): MixGraph {
  const masterSum = ctx.createGain();
  masterSum.gain.value = MASTER_SUM_GAIN;

  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -2;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.12;

  const shaper = ctx.createWaveShaper();
  shaper.curve = createSoftClipCurve();
  shaper.oversample = '2x';

  const masterOut = ctx.createGain();
  masterOut.gain.value = MASTER_OUT_GAIN;

  masterSum.connect(limiter).connect(shaper).connect(masterOut).connect(destination);

  const inputs = new Map<string, GainNode>();
  const insertIns = new Map<string, GainNode>();
  const insertOuts = new Map<string, GainNode>();
  const insertChains = new Map<string, AudioNode[]>();
  const faders = new Map<string, GainNode>();
  const panners = new Map<string, StereoPannerNode>();

  for (const track of project.tracks) {
    const input = ctx.createGain();
    const insertIn = ctx.createGain();
    const insertOut = ctx.createGain();
    const fader = ctx.createGain();
    const panner = ctx.createStereoPanner();
    const audible = isTrackAudible(project, track.id);
    fader.gain.value = audible ? gainForVolume(track.volume) : 0;
    panner.pan.value = Math.max(-1, Math.min(1, track.pan));
    input.connect(insertIn);
    insertIn.connect(insertOut);
    insertOut.connect(fader).connect(panner).connect(masterSum);
    inputs.set(track.id, input);
    insertIns.set(track.id, insertIn);
    insertOuts.set(track.id, insertOut);
    insertChains.set(track.id, [insertIn, insertOut]);
    faders.set(track.id, fader);
    panners.set(track.id, panner);
  }

  const graph: MixGraph = { inputs, insertIns, insertOuts, insertChains, faders, panners, masterSum, limiter, shaper, masterOut };

  if (withAnalysers) {
    const trackAnalysers = new Map<string, AnalyserNode>();
    for (const [trackId, panner] of panners) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      panner.connect(analyser);
      trackAnalysers.set(trackId, analyser);
    }
    graph.trackAnalysers = trackAnalysers;

    const splitter = ctx.createChannelSplitter(2);
    masterOut.connect(splitter);
    const analyserLeft = ctx.createAnalyser();
    analyserLeft.fftSize = 256;
    const analyserRight = ctx.createAnalyser();
    analyserRight.fftSize = 256;
    splitter.connect(analyserLeft, 0);
    splitter.connect(analyserRight, 1);
    graph.analyserLeft = analyserLeft;
    graph.analyserRight = analyserRight;
  }

  return graph;
}

