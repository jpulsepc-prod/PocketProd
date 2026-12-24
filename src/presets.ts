import type { SynthKind } from './types';

export interface DrumKit {
  id: string;
  name: string;
  description: string;
  /** Rows follow DRUM_VOICES: kick, snare, clap, hat. Each string is 16 steps; 'x' is on. */
  steps: boolean[][];
}

export interface SynthPreset {
  id: string;
  name: string;
  kind: SynthKind;
  description: string;
  notes: { step: number; length: number; pitch: number }[];
}

function parseSteps(rows: string[]): boolean[][] {
  return rows.map((row) => Array.from({ length: 16 }, (_, step) => row[step] === 'x'));
}

export const DRUM_KITS: DrumKit[] = [
  {
    id: 'neon-hallway',
    name: 'Neon Hallway',
    description: 'Four-on-the-floor kick with off-beat claps and steady eighth hats.',
    steps: parseSteps([
      'x...x...x...x...',
      '....x.......x...',
      '.......x.......x',
      'x.x.x.x.x.x.x.x.',
    ]),
  },
  {
    id: 'house-lights',
    name: 'House Lights',
    description: 'Club kick, open hats on the off-beat and a soft backbeat.',
    steps: parseSteps([
      'x...x...x...x...',
      '............x...',
      '....x.......x...',
      '..x...x...x...x.',
    ]),
  },
  {
    id: 'boom-bap',
    name: 'Boom Bap',
    description: 'Swung-feel kick pattern with snare on two and four.',
    steps: parseSteps([
      'x.....x...x.....',
      '....x.......x...',
      '................',
      'x.x.x.x.x.x.x.x.',
    ]),
  },
  {
    id: 'trap-lights',
    name: 'Trap Lights',
    description: 'Sparse kick, rolling sixteenth hats and a late clap.',
    steps: parseSteps([
      'x.......x..x....',
      '....x.......x...',
      '....x.......x...',
      'xxxxxxxxxxxxxxxx',
    ]),
  },
  {
    id: 'electro-pop',
    name: 'Electro Pop',
    description: 'Bright four-to-the-floor groove with layered snare and clap.',
    steps: parseSteps([
      'x...x...x...x...',
      '....x.......x...',
      '....x.......x...',
      'x.x.x.x.x.x.x.x.',
    ]),
  },
  {
    id: 'half-time-drift',
    name: 'Half-Time Drift',
    description: 'Slow backbeat for spacious, heavy grooves.',
    steps: parseSteps([
      'x.........x.....',
      '........x.......',
      '............x...',
      'x.x.x.x.x.x.x.x.',
    ]),
  },
];

export const SYNTH_PRESETS: SynthPreset[] = [
  {
    id: 'bass-neon-pulse',
    name: 'Neon Pulse',
    kind: 'bass',
    description: 'Driving eighth-note bass with a rising turnaround.',
    notes: [
      { step: 0, length: 2, pitch: 36 },
      { step: 3, length: 1, pitch: 36 },
      { step: 4, length: 2, pitch: 39 },
      { step: 6, length: 1, pitch: 36 },
      { step: 8, length: 2, pitch: 41 },
      { step: 10, length: 1, pitch: 41 },
      { step: 12, length: 2, pitch: 43 },
      { step: 14, length: 2, pitch: 46 },
    ],
  },
  {
    id: 'bass-sub-drive',
    name: 'Sub Drive',
    kind: 'bass',
    description: 'Long low notes that hold the root and walk back down.',
    notes: [
      { step: 0, length: 3, pitch: 33 },
      { step: 4, length: 3, pitch: 33 },
      { step: 8, length: 2, pitch: 36 },
      { step: 10, length: 2, pitch: 38 },
      { step: 12, length: 4, pitch: 33 },
    ],
  },
  {
    id: 'bass-acid-walk',
    name: 'Acid Walk',
    kind: 'bass',
    description: 'Sixteenth-note run that climbs and falls across the octave.',
    notes: [
      { step: 0, length: 1, pitch: 36 },
      { step: 1, length: 1, pitch: 39 },
      { step: 2, length: 1, pitch: 43 },
      { step: 3, length: 1, pitch: 36 },
      { step: 4, length: 1, pitch: 41 },
      { step: 5, length: 1, pitch: 39 },
      { step: 6, length: 1, pitch: 36 },
      { step: 7, length: 1, pitch: 43 },
      { step: 8, length: 1, pitch: 36 },
      { step: 9, length: 1, pitch: 39 },
      { step: 10, length: 1, pitch: 43 },
      { step: 11, length: 1, pitch: 46 },
      { step: 12, length: 1, pitch: 43 },
      { step: 13, length: 1, pitch: 39 },
      { step: 14, length: 1, pitch: 36 },
      { step: 15, length: 1, pitch: 41 },
    ],
  },
  {
    id: 'bass-funk-bounce',
    name: 'Funk Bounce',
    kind: 'bass',
    description: 'Syncopated pop-and-slap line with gaps for the drums.',
    notes: [
      { step: 0, length: 1, pitch: 36 },
      { step: 2, length: 1, pitch: 36 },
      { step: 3, length: 1, pitch: 43 },
      { step: 5, length: 1, pitch: 36 },
      { step: 6, length: 2, pitch: 39 },
      { step: 8, length: 1, pitch: 36 },
      { step: 10, length: 1, pitch: 46 },
      { step: 11, length: 1, pitch: 43 },
      { step: 13, length: 1, pitch: 41 },
      { step: 14, length: 2, pitch: 39 },
    ],
  },
  {
    id: 'lead-hallway-hook',
    name: 'Hallway Hook',
    kind: 'lead',
    description: 'Singable hook that jumps up an octave for the last bars.',
    notes: [
      { step: 0, length: 2, pitch: 72 },
      { step: 3, length: 1, pitch: 75 },
      { step: 4, length: 2, pitch: 74 },
      { step: 6, length: 2, pitch: 72 },
      { step: 8, length: 2, pitch: 79 },
      { step: 10, length: 1, pitch: 82 },
      { step: 11, length: 1, pitch: 72 },
      { step: 12, length: 2, pitch: 74 },
      { step: 14, length: 2, pitch: 75 },
    ],
  },
  {
    id: 'lead-sunrise-arp',
    name: 'Sunrise Arp',
    kind: 'lead',
    description: 'Rolling sixteenth-note arpeggio across two chords.',
    notes: [
      { step: 0, length: 1, pitch: 72 },
      { step: 1, length: 1, pitch: 76 },
      { step: 2, length: 1, pitch: 79 },
      { step: 3, length: 1, pitch: 84 },
      { step: 4, length: 1, pitch: 79 },
      { step: 5, length: 1, pitch: 76 },
      { step: 6, length: 1, pitch: 72 },
      { step: 7, length: 1, pitch: 76 },
      { step: 8, length: 1, pitch: 74 },
      { step: 9, length: 1, pitch: 77 },
      { step: 10, length: 1, pitch: 81 },
      { step: 11, length: 1, pitch: 86 },
      { step: 12, length: 1, pitch: 81 },
      { step: 13, length: 1, pitch: 77 },
      { step: 14, length: 1, pitch: 74 },
      { step: 15, length: 1, pitch: 77 },
    ],
  },
  {
    id: 'lead-wide-chords',
    name: 'Wide Chords',
    kind: 'lead',
    description: 'Sustained three-note chords, one per beat.',
    notes: [
      { step: 0, length: 4, pitch: 64 },
      { step: 0, length: 4, pitch: 67 },
      { step: 0, length: 4, pitch: 72 },
      { step: 4, length: 4, pitch: 65 },
      { step: 4, length: 4, pitch: 69 },
      { step: 4, length: 4, pitch: 72 },
      { step: 8, length: 4, pitch: 62 },
      { step: 8, length: 4, pitch: 67 },
      { step: 8, length: 4, pitch: 71 },
      { step: 12, length: 4, pitch: 64 },
      { step: 12, length: 4, pitch: 67 },
      { step: 12, length: 4, pitch: 72 },
    ],
  },
  {
    id: 'lead-midnight-stabs',
    name: 'Midnight Stabs',
    kind: 'lead',
    description: 'Short octave stabs that leave space between phrases.',
    notes: [
      { step: 2, length: 1, pitch: 72 },
      { step: 2, length: 1, pitch: 79 },
      { step: 6, length: 2, pitch: 72 },
      { step: 6, length: 2, pitch: 79 },
      { step: 10, length: 1, pitch: 74 },
      { step: 10, length: 1, pitch: 81 },
      { step: 14, length: 2, pitch: 75 },
      { step: 14, length: 2, pitch: 82 },
    ],
  },
];
