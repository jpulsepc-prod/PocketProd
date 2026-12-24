import { STEPS_PER_BAR, type Project, type StepEvent, type Track, type TrackKind } from '../types';
import { clipLengthBars, isTrackAudible } from '../project';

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
