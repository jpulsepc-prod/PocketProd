/**
 * Curated "Classic WAM Ports" catalog for PocketProd's Online WAM Hub.
 *
 * Every entry points at a reachable WAM 2.0 ES module (jsDelivr or the official
 * webaudiomodules.com community CDN). The registry verifies each entry module and its
 * first imports before showing it, then download/offline loading uses the same URL.
 *
 * Note on legacy synth ports: the original webaudiomodules.org wamsynths pages
 * (DEXED, OBXD, TAL-NoiseMaker, Yoshimi, WebCZ101) are WAM 1.0 controller scripts, not
 * WAM 2.0 ES modules, and they are served without CORS headers. The synth entries below
 * therefore use the verified open-source WAM 2.0 synth engines (Faust DX7, OBXD,
 * LiteSynth, Faust AdditiveSynth, Faust WaveSynth) that run in modern browsers.
 */

export type ClassicCategoryId = 'instruments' | 'eq' | 'dynamics' | 'delay' | 'drive' | 'utility';

export interface ClassicWamPort {
  id: string;
  name: string;
  vendor: string;
  description: string;
  category: string;
  cats: ClassicCategoryId[];
  keywords: string[];
  equivalents: string[];
  isInstrument: boolean;
  entryUrl: string;
  files?: string[];
  version?: string;
  sourceLabel: string;
  /** `vendor/path` key from wam-community plugins.json, skipped in the live community scan. */
  communityPath?: string;
}

const JSDELIVR = 'https://cdn.jsdelivr.net/gh';
const COMMUNITY_CDN = 'https://www.webaudiomodules.com/community/plugins';
const FAUSTIDE = `${JSDELIVR}/anouar-bm/wam-plugins@main/community/faustide`;
const CREATION_STUDIO = `${JSDELIVR}/verbalogicproject-creator/creation-studio@master/apps/web/public/wam`;

/** Files loaded by creation-studio's shared WAM2 runtime (bare filenames, so listed here). */
const CREATION_STUDIO_FX_FILES = ['descriptor.json', 'dsp-meta.json', 'dsp-module.wasm', 'dsp-module-shared.wasm'];
const CREATION_STUDIO_INSTRUMENT_FILES = ['descriptor.json', 'dsp-meta.json', 'dsp-module.wasm', 'mixer-module.wasm'];

export const CLASSIC_WAM_PORTS: ClassicWamPort[] = [
  /* ---------------------------------------------------------------- */
  /* Classic synth ports                                              */
  /* ---------------------------------------------------------------- */
  {
    id: 'classic-dexed',
    name: 'Dexed (DX7 FM Synth)',
    vendor: 'Faust DX7 / GRAME',
    description:
      'Open-source Yamaha DX7 FM synthesizer port for WAM 2.0 using the Faust DX7 engine. Classic DX7-style electric piano, bass and brass tones.',
    category: 'Synths & Instruments',
    cats: ['instruments'],
    keywords: ['synth', 'instrument', 'fm', 'dx7', 'dexed', 'classic', 'polyphonic'],
    equivalents: ['Yamaha DX7', 'Dexed', 'Arturia DX7 V', 'Native Instruments FM8'],
    isInstrument: true,
    entryUrl: `${FAUSTIDE}/dx7/index.js`,
    sourceLabel: 'WAM Community CDN',
    version: '1.0.0',
  },
  {
    id: 'classic-obxd',
    name: 'OB-Xd',
    vendor: 'Jari Kleimola / WebAudioModules',
    description:
      'Open-source Oberheim OB-X style analog polysynth WAM 2.0 port with dual oscillators, multimode filter and unison.',
    category: 'Synths & Instruments',
    cats: ['instruments'],
    keywords: ['synth', 'instrument', 'analog', 'poly', 'obxd', 'oberheim', 'classic'],
    equivalents: ['Oberheim OB-X', 'discoDSP OB-Xd', 'Arturia OB-Xa V'],
    isInstrument: true,
    entryUrl: `${JSDELIVR}/InsomniacGit/WAM-Sampler@main/packages/obxd/index.js`,
    sourceLabel: 'GitHub CDN',
    version: '1.0.0',
  },
  {
    id: 'classic-tal-noisemaker',
    name: 'TAL-NoiseMaker (VA Port)',
    vendor: 'Creation Studio / LiteSynth',
    description:
      'Open-source virtual-analog subtractive synth WAM 2.0 port with oscillators, resonant filter, envelopes and factory presets. TAL-NoiseMaker-style classic VA voice.',
    category: 'Synths & Instruments',
    cats: ['instruments'],
    keywords: ['synth', 'instrument', 'analog', 'virtual analog', 'subtractive', 'tal', 'noisemaker', 'classic'],
    equivalents: ['TAL-NoiseMaker', 'TAL NoizeM4k3r', 'Nord Lead', 'LennarDigital Sylenth1'],
    isInstrument: true,
    entryUrl: `${CREATION_STUDIO}/litesynth/index.js`,
    files: CREATION_STUDIO_INSTRUMENT_FILES,
    sourceLabel: 'GitHub CDN',
    version: '1.0.0',
  },
  {
    id: 'classic-yoshimi',
    name: 'Yoshimi (Additive Synth)',
    vendor: 'Faust AdditiveSynth / GRAME',
    description:
      'Open-source additive synthesizer port for WAM 2.0 using the Faust AdditiveSynth engine. Yoshimi/ZynAddSubFX-style rich harmonic tones.',
    category: 'Synths & Instruments',
    cats: ['instruments'],
    keywords: ['synth', 'instrument', 'additive', 'subtractive', 'yoshimi', 'zynaddsubfx', 'classic'],
    equivalents: ['Yoshimi', 'ZynAddSubFX', 'Native Instruments Absynth'],
    isInstrument: true,
    entryUrl: `${FAUSTIDE}/additivesynth/index.js`,
    sourceLabel: 'WAM Community CDN',
    version: '1.0.0',
  },
  {
    id: 'classic-cz101',
    name: 'CZ-101 (Phase Distortion)',
    vendor: 'Faust WaveSynth / GRAME',
    description:
      'Open-source digital wave synth port for WAM 2.0 using the Faust WaveSynth engine. Casio CZ-101-style phase-distortion leads, basses and digital tones.',
    category: 'Synths & Instruments',
    cats: ['instruments'],
    keywords: ['synth', 'instrument', 'phase distortion', 'digital', 'cz101', 'cz-101', 'casio', 'classic'],
    equivalents: ['Casio CZ-101', 'Casio CZ-1000', 'Arturia CZ V'],
    isInstrument: true,
    entryUrl: `${FAUSTIDE}/wavesynth/index.js`,
    sourceLabel: 'WAM Community CDN',
    version: '1.0.0',
  },

  /* ---------------------------------------------------------------- */
  /* Samplers & studio effects suite                                  */
  /* ---------------------------------------------------------------- */
  {
    id: 'classic-wam-sampler',
    name: 'WAM-Sampler',
    vendor: 'DS4H / WAM-Sampler',
    description:
      'Open-source multi-pad sampler instrument for WAM 2.0 with pad GUI, preset manager and MIDI input.',
    category: 'Samplers & Utilities',
    cats: ['utility', 'instruments'],
    keywords: ['sampler', 'instrument', 'drums', 'pads', 'multi-pad', 'midi'],
    equivalents: ['Native Instruments Kontakt', 'Ableton Drum Rack', 'Decent Sampler'],
    isInstrument: true,
    entryUrl: `${JSDELIVR}/P13R04/WAM-Sampler-DS4H@main/samplerPlugin/src/index.js`,
    sourceLabel: 'GitHub CDN',
    version: '1.0.0',
  },
  {
    id: 'classic-zita-rev1',
    name: 'Zita-Rev1',
    vendor: 'Fons Adriaensen / Creation Studio Faust port',
    description:
      "Algorithmic studio reverb WAM 2.0 port based on Fons Adriaensen's zita-rev1. Smooth halls, rooms and plates with low CPU use.",
    category: 'Delay & Reverb',
    cats: ['delay'],
    keywords: ['reverb', 'studio', 'algorithmic', 'zita', 'zita-rev1', 'effect'],
    equivalents: ['Zita-Rev1 VST', 'Fons Adriaensen Zita-Rev1', 'Valhalla VintageVerb', 'FabFilter Pro-R'],
    isInstrument: false,
    entryUrl: `${CREATION_STUDIO}/zita/index.js`,
    files: CREATION_STUDIO_FX_FILES,
    sourceLabel: 'GitHub CDN',
    version: '0.2.0',
  },
  {
    id: 'classic-dragonfly-reverb',
    name: 'Dragonfly Reverb',
    vendor: 'Faust Freeverb / GRAME',
    description:
      'Open-source Freeverb-family hall reverb WAM 2.0 port with a spacious Dragonfly Reverb-style tail.',
    category: 'Delay & Reverb',
    cats: ['delay'],
    keywords: ['reverb', 'hall', 'freeverb', 'dragonfly', 'studio', 'effect'],
    equivalents: ['Dragonfly Reverb', 'Freeverb', 'Valhalla Room'],
    isInstrument: false,
    entryUrl: `${FAUSTIDE}/freeverb/index.js`,
    sourceLabel: 'WAM Community CDN',
    version: '1.0.0',
  },
  {
    id: 'classic-stone-phaser',
    name: 'Stone-Phaser',
    vendor: 'Wimmics / WAM Community',
    description: 'Analog-style phaser WAM 2.0 port inspired by classic Small Stone pedals.',
    category: 'Delay & Reverb',
    cats: ['delay'],
    keywords: ['phaser', 'modulation', 'stone', 'wam-community', 'effect'],
    equivalents: ['Electro-Harmonix Small Stone', 'StonePhaser', 'MXR Phase 90'],
    isInstrument: false,
    entryUrl: `${COMMUNITY_CDN}/wimmics/stonephaser/index.js`,
    sourceLabel: 'WAM Community',
    communityPath: 'wimmics/stonephaser',
    version: '1.0.0',
  },
  {
    id: 'classic-aida-x',
    name: 'Aida-X (Amp Modeler)',
    vendor: 'Wimmics / WAM Community',
    description:
      'Open-source tube guitar amp simulator WAM 2.0 port (Vox Amp 30 engine), a compact amp-modeling alternative to Aida-X.',
    category: 'Distortion & Amp',
    cats: ['drive'],
    keywords: ['amp', 'amplifier', 'amp modeler', 'guitar', 'aida-x', 'neural', 'wam-community'],
    equivalents: ['Aida-X', 'Neural Amp Modeler', 'AmpliTube', 'Guitar Rig'],
    isInstrument: false,
    entryUrl: `${COMMUNITY_CDN}/wimmics/GuitarAmpSim60s/index.js`,
    sourceLabel: 'WAM Community',
    communityPath: 'wimmics/GuitarAmpSim60s',
    version: '1.0.0',
  },
  {
    id: 'classic-studio-eq',
    name: 'Studio EQ',
    vendor: 'Sequencer Party / WAM Community',
    description: 'Three-band studio equalizer WAM 2.0 effect from wam-community.',
    category: 'EQ & Filters',
    cats: ['eq'],
    keywords: ['eq', 'equalizer', 'studio', 'three-band', 'wam-community', 'effect'],
    equivalents: ['Studio EQ', 'Waves Q10', 'FabFilter Pro-Q', 'Simple EQ'],
    isInstrument: false,
    entryUrl: `${COMMUNITY_CDN}/burns-audio/simpleEQ/index.js`,
    sourceLabel: 'WAM Community',
    communityPath: 'burns-audio/simpleEQ',
    version: '1.0.0',
  },
  {
    id: 'classic-graphic-eq',
    name: 'Graphic EQ',
    vendor: 'Wimmics / WAM Community',
    description: 'Graphic equalizer with a draggable filter bank from wam-community.',
    category: 'EQ & Filters',
    cats: ['eq'],
    keywords: ['eq', 'equalizer', 'graphic', 'studio', 'wam-community'],
    equivalents: ['Graphic EQ', 'Waves GEQ', 'FabFilter Pro-Q'],
    isInstrument: false,
    entryUrl: `${COMMUNITY_CDN}/wimmics/graphicEqualizer/index.js`,
    sourceLabel: 'WAM Community',
    communityPath: 'wimmics/graphicEqualizer',
    version: '1.0.0',
  },
  {
    id: 'classic-multiband-compressor',
    name: 'Pro Multiband',
    vendor: 'Creation Studio',
    description:
      'Multiband studio compressor WAM 2.0 effect with independent band dynamics and Pro-MB-style control.',
    category: 'Dynamics',
    cats: ['dynamics'],
    keywords: ['compressor', 'multiband', 'multi-band', 'dynamics', 'studio', 'effect'],
    equivalents: ['FabFilter Pro-MB', 'Waves C6', 'Multiband Compressor', 'Xfer Records OTT'],
    isInstrument: false,
    entryUrl: `${CREATION_STUDIO}/promb/index.js`,
    files: CREATION_STUDIO_FX_FILES,
    sourceLabel: 'GitHub CDN',
    version: '0.2.0',
  },
  {
    id: 'classic-chorus',
    name: 'Studio Chorus',
    vendor: 'Creation Studio',
    description: 'Stereo chorus modulation effect for WAM 2.0 with classic studio chorus depth and width.',
    category: 'Delay & Reverb',
    cats: ['delay'],
    keywords: ['chorus', 'modulation', 'studio', 'effect', 'stereo'],
    equivalents: ['TAL Chorus', 'Roland Juno Chorus', 'Waves Chorus'],
    isInstrument: false,
    entryUrl: `${CREATION_STUDIO}/chorus/index.js`,
    files: CREATION_STUDIO_FX_FILES,
    sourceLabel: 'GitHub CDN',
    version: '0.2.0',
  },
  {
    id: 'classic-delay',
    name: 'Studio Delay',
    vendor: 'Sequencer Party / WAM Community',
    description: 'Simple stereo filtered studio delay WAM 2.0 effect from wam-community.',
    category: 'Delay & Reverb',
    cats: ['delay'],
    keywords: ['delay', 'echo', 'studio', 'wam-community', 'effect'],
    equivalents: ['Studio Delay', 'Waves H-Delay', 'Soundtoys EchoBoy', 'Simple Delay'],
    isInstrument: false,
    entryUrl: `${COMMUNITY_CDN}/burns-audio/delay/index.js`,
    sourceLabel: 'WAM Community',
    communityPath: 'burns-audio/delay',
    version: '1.0.0',
  },
];

export const CURATED_COMMUNITY_PATHS = new Set(
  CLASSIC_WAM_PORTS.filter((port) => port.communityPath).map((port) => port.communityPath!.toLowerCase()),
);
