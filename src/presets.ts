export interface DrumKit {
  id: string;
  name: string;
  description: string;
  /** Rows follow DRUM_VOICES: kick, snare, clap, hat. Each string is 16 steps; 'x' is on. */
  steps: boolean[][];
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
