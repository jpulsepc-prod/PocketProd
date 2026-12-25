import { STEPS_PER_BAR, type AutomationLane, type Project, type StepEvent, type Track, type TrackKind } from '../types';
import { clipLengthBars, isTrackAudible } from '../project';
import { automationLaneValueAt, parseAutomationTarget } from './automation';

/** Events that start on an absolute 16th-note step. Patterns always loop every bar. */
export function getStepEvents(project: Project, absStep: number): StepEvent[] {
  const events: StepEvent[] = [];
  const stepInBar = ((absStep % STEPS_PER_BAR) + STEPS_PER_BAR) % STEPS_PER_BAR;

  for (const track of project.tracks) {
    if (track.kind === 'mic') continue;
    if (!track.clips.some((clip) => absStep >= Math.round(clip.start * STEPS_PER_BAR) && absStep < Math.round((clip.start + clipLengthBars(clip, project.bpm)) * STEPS_PER_BAR))) {
      continue;
    }
    if (track.kind === 'drums') {
      const rows = track.drumSteps ?? [];
      for (let voiceIndex = 0; voiceIndex < 4; voiceIndex++) {
        if (rows[voiceIndex]?.[stepInBar]) {
          const voice = (['kick', 'snare', 'clap', 'hat'] as const)[voiceIndex];
          events.push({ trackId: track.id, type: 'drum', voice });
        }
      }
    } else {
      for (const note of track.notes ?? []) {
        if (note.step === stepInBar) {
          events.push({
            trackId: track.id,
            type: 'note',
            synth: track.kind === 'bass' ? 'bass' : 'lead',
            pitch: note.pitch,
            lengthSteps: note.length,
          });
        }
      }
    }
  }
  return events;
}

export function findTrack(project: Project, trackId: string): Track | undefined {
  return project.tracks.find((track) => track.id === trackId);
}

/** Clips with no audible track are skipped. */
export function stepEventsForAudibleTracks(project: Project, absStep: number): StepEvent[] {
  return getStepEvents(project, absStep).filter((event) => isTrackAudible(project, event.trackId));
}

export function kindOfTrack(project: Project, trackId: string): TrackKind | undefined {
  return findTrack(project, trackId)?.kind;
}

/* ------------------------------------------------------------------ */
/* Automation lanes: sampled by the sequencer clock, mixer UI and WAV  */
/* renderer so every output uses the same curve values.                */
/* ------------------------------------------------------------------ */

export interface ActiveAutomationBinding {
  trackId: string;
  laneId: string;
  target: string;
  kind: 'volume' | 'pan' | 'insert';
  slotIndex: number;
  paramId: string;
  lane: AutomationLane;
}

export interface TrackAutomationValues {
  volume: number | null;
  pan: number | null;
  inserts: Map<string, number>;
}

/** Every non-bypassed, non-empty automation lane in the project. */
export function activeAutomationBindings(project: Project): ActiveAutomationBinding[] {
  const bindings: ActiveAutomationBinding[] = [];
  for (const track of project.tracks) {
    for (const lane of track.automationLanes ?? []) {
      if (lane.bypassed || lane.points.length === 0) continue;
      const parsed = parseAutomationTarget(lane.target);
      if (!parsed) continue;
      bindings.push({
        trackId: track.id,
        laneId: lane.id,
        target: lane.target,
        kind: parsed.kind,
        slotIndex: parsed.slotIndex,
        paramId: parsed.paramId,
        lane,
      });
    }
  }
  return bindings;
}

/** Normalized (0..1) lane values for one track at a beat. Null means no active lane. */
export function trackAutomationValuesAt(track: Track, beat: number): TrackAutomationValues {
  const values: TrackAutomationValues = { volume: null, pan: null, inserts: new Map() };
  for (const lane of track.automationLanes ?? []) {
    const value = automationLaneValueAt(lane, beat);
    if (value === null) continue;
    const parsed = parseAutomationTarget(lane.target);
    if (!parsed) continue;
    if (parsed.kind === 'volume') values.volume = value;
    else if (parsed.kind === 'pan') values.pan = value;
    else values.inserts.set(`${parsed.slotIndex}:${parsed.paramId}`, value);
  }
  return values;
}

/** Active insert lane targets for one track slot, keyed by parameter id. */
export function activeInsertTargets(track: Track, slotIndex: number): Set<string> {
  const targets = new Set<string>();
  for (const lane of track.automationLanes ?? []) {
    if (lane.bypassed || lane.points.length === 0) continue;
    const parsed = parseAutomationTarget(lane.target);
    if (parsed && parsed.kind === 'insert' && parsed.slotIndex === slotIndex) targets.add(parsed.paramId);
  }
  return targets;
}
