/**
 * PocketProd custom WAM 2.0 plugin catalog metadata.
 * Shared by the local plugin catalog, registry search and offline export wiring.
 * `equivalents` are the VST3 / hardware counterpart search tags used by the Plugins tab.
 */

export interface CustomWamDefinition {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  category: string;
  equivalents: string[];
  instrument?: boolean;
}

export const CUSTOM_WAMS: CustomWamDefinition[] = [
  {
    id: 'drive',
    name: 'PocketProd Drive',
    description: 'Soft-clipping saturator with tone control and dry/wet mix.',
    keywords: ['effect', 'distortion', 'saturation', 'drive'],
    category: 'Saturation / Drive',
    equivalents: ['Decapitator', 'Saturation'],
  },
  {
    id: 'echo',
    name: 'PocketProd Echo',
    description: 'Warm feedback echo with filtered repeats and dry/wet mix.',
    keywords: ['effect', 'delay', 'echo'],
    category: 'Delay / Echo',
    equivalents: ['EchoBoy', 'H-Delay'],
  },
  {
    id: 'filter',
    name: 'PocketProd Filter',
    description: 'Resonant low-pass filter with cutoff and resonance.',
    keywords: ['effect', 'filter', 'low-pass'],
    category: 'EQ / Filter',
    equivalents: ['Low-Pass Filter', 'Resonant Filter'],
  },
  {
    id: 'unison',
    name: 'PocketProd Unison Synth',
    description: 'Dual-oscillator 7-voice unison synth layer with sub, resonant filter, ADSR and LFO.',
    keywords: ['effect', 'instrument', 'synth', 'unison', 'oscillator'],
    category: 'Instrument / Synth',
    equivalents: ['Xfer Records Serum', 'Vital'],
  },
  {
    id: 'eq4',
    name: 'PocketProd EQ-4',
    description: 'Four-band parametric EQ with high-pass filter and live spectrum analyzer.',
    keywords: ['effect', 'eq', 'equalizer', 'parametric'],
    category: 'EQ / Parametric',
    equivalents: ['FabFilter Pro-Q4', 'Waves Q10'],
  },
  {
    id: 'crush-comp',
    name: 'PocketProd Crush Comp',
    description: 'Three-band OTT-style compressor with upward/downward depth and gain-reduction meters.',
    keywords: ['effect', 'compressor', 'multiband', 'ott', 'dynamics'],
    category: 'Compressor / Multiband',
    equivalents: ['Xfer Records OTT', 'FabFilter Pro-MB'],
  },
  {
    id: 'moon-tune',
    name: 'PocketProd Moon Tune',
    description: 'Real-time YIN pitch correction with scale lock, formant shift and stereo doubler.',
    keywords: ['effect', 'vocal', 'pitch', 'tune', 'autotune', 'correction'],
    category: 'Pitch & Vocal',
    equivalents: ['Antares Auto-Tune', 'MetaTune'],
  },
  {
    id: 'planterra-tune',
    name: 'PocketProd Planterra Tune',
    description: 'Hard-tune-inspired fast pitch quantizer with brushed-metal pitch graph and Classic/Modern tracking.',
    keywords: ['effect', 'vocal', 'pitch', 'hard tune', 'autotune'],
    category: 'Pitch & Vocal',
    equivalents: ['Antares Auto-Tune', 'Waves Tune Real-Time'],
  },
  {
    id: 'clearshift-vocal',
    name: 'PocketProd ClearShift Vocal Pitch',
    description: 'Clarity-preserving granular pitch and formant shifter with formant lock.',
    keywords: ['effect', 'vocal', 'pitch', 'formant', 'shift'],
    category: 'Pitch & Vocal',
    equivalents: ['Celemony Melodyne', 'Soundtoys Little AlterBoy'],
  },
  {
    id: 'ghost-layer',
    name: 'PocketProd Ghost Layer',
    description: 'Underground vocal doubler and widener with detuned voices, Haas offset and mono-safe spread.',
    keywords: ['effect', 'vocal', 'doubler', 'widener', 'stereo'],
    category: 'Vocal / Stereo',
    equivalents: ['Waves Doubler', 'Soundtoys MicroShift'],
  },
  {
    id: 'gritbox-vox',
    name: 'PocketProd gritBox Vox',
    description: 'Lo-fi vocal colour with preamp saturation, radio bandpass, crush toggle and slapback delay.',
    keywords: ['effect', 'vocal', 'lofi', 'distortion', 'bitcrush', 'slapback'],
    category: 'Vocal / Lo-Fi',
    equivalents: ['iZotope Trash', 'XLN Audio RC-20 Retro Color'],
  },
  {
    id: 'mad-eq4',
    name: 'PocketProd MAD EQ4',
    description: 'Eight-band parametric and dynamic EQ with draggable nodes on a high-resolution live spectrum analyzer.',
    keywords: ['effect', 'eq', 'equalizer', 'parametric', 'dynamic'],
    category: 'EQ / Dynamic EQ',
    equivalents: ['FabFilter Pro-Q4'],
  },
  {
    id: 'water-2a',
    name: 'PocketProd Water 2A',
    description: 'Optical T4 photocell leveling amplifier with soft-knee compression, tube warmth, HF emphasis and an analog VU meter.',
    keywords: ['effect', 'compressor', 'optical', 'tube', 'leveling'],
    category: 'Compressor / Optical',
    equivalents: ['Waves CLA-2A'],
  },
  {
    id: 'tape-break',
    name: 'PocketProd Tape Break',
    description: 'Turntable and tape-stop effect with pitch ramp, curve slope and lo-fi slowdown filter sweep.',
    keywords: ['effect', 'tape stop', 'turntable', 'pitch', 'brake', 'lofi'],
    category: 'Creative / Tape Stop',
    equivalents: ['Kilohearts Tape Stop'],
  },
  {
    id: 'time-melt',
    name: 'PocketProd TimeMelt',
    description: 'Half-time effect with a 0.5x circular ring-buffer loop, 1/16 to 2-bar sync windows, Smooth/Fade crossfade, Low/High band split and Mix.',
    keywords: ['effect', 'half time', 'halftime', 'time', 'loop', 'pitch', 'cableguys', 'creative'],
    category: 'Creative / Half-Time',
    equivalents: ['HalfTime', 'Cableguys'],
  },
  {
    id: 'beatgate-matrix',
    name: 'PocketProd BeatGate Matrix',
    description: 'Tempo-synced 16-step volume gating, reverse buffer playback and pitch-envelope scratch curves with Gross Beat style pattern presets.',
    keywords: ['effect', 'gate', 'trance gate', 'stutter', 'gross beat', 'reverse', 'scratch', 'creative'],
    category: 'Creative / Gate Sequencer',
    equivalents: ['Gross Beat', 'Stutter'],
  },
  {
    id: 'retro-colorist',
    name: 'PocketProd Retro Colorist',
    description: 'Six-module serial lo-fi chain: vinyl/tape noise, wobble, tube distortion, digital crush, spring/plate space reverb and magnetic volume drop, with per-module toggles and master Magnitude.',
    keywords: ['effect', 'lofi', 'lo-fi', 'rc-20', 'retro color', 'noise', 'wobble', 'distortion', 'bitcrush', 'reverb', 'color'],
    category: 'Lo-Fi / Multi-Effect',
    equivalents: ['RC-20', 'Retro Color'],
  },
  {
    id: 'dusty-platter',
    name: 'PocketProd Dusty Platter',
    description: 'Vinyl emulation with an 8-decade EQ curve, mechanical noise, wear, dust/crackle impulse generator and warp depth.',
    keywords: ['effect', 'vinyl', 'lofi', 'lo-fi', 'izotope vinyl', 'crackle', 'dust', 'warp', 'turntable', 'retro'],
    category: 'Lo-Fi / Vinyl',
    equivalents: ['iZotope Vinyl', 'Lo-Fi'],
  },
  {
    id: 'vhs-dream',
    name: 'PocketProd VHS Dream',
    description: 'VHS and tape dream machine: 1980s drift LFO, static noise, wash hall reverb, magic dark stereo chorus and heat saturation.',
    keywords: ['effect', 'vhs', 'tape', 'lofi', 'lo-fi', 'chorus', 'reverb', 'saturation', 'super vhs', 'baby audio', 'dream'],
    category: 'Lo-Fi / Tape',
    equivalents: ['Super VHS', 'Baby Audio'],
  },
  {
    id: 'waveshaper-pro',
    name: 'PocketProd WaveShaper Pro',
    description: 'Tempo-synced multi-band LFO shaper with Volume sidechain pump, Filter Cutoff, Pan and Time Stutter curves over an editable curve canvas.',
    keywords: ['effect', 'shaper', 'lfo', 'sidechain', 'pump', 'stutter', 'filter', 'pan'],
    category: 'Creative / LFO Shaper',
    equivalents: ['ShaperBox', 'Sidechain'],
  },
  {
    id: 'portal-grain',
    name: 'PocketProd Portal Grain',
    description: 'Real-time granular delay with pitch-shifted (-12 to +12 st), reversed and stereo-scattered micro-grains, grain size, density, feedback and mix.',
    keywords: ['effect', 'granular', 'grain', 'delay', 'pitch', 'reverse', 'stereo', 'portal'],
    category: 'Creative / Granular',
    equivalents: ['Output Portal', 'Granular'],
  },
  {
    id: 'sliceloop-16',
    name: 'PocketProd SliceLoop 16',
    description: 'Tempo-synced 16-step buffer slicer with Normal, Reverse, 1/32 Stutter, Tape Stop and Bandpass Filter effects per step.',
    keywords: ['effect', 'slicer', 'glitch', 'stutter', 'reverse', 'tape stop', 'looperator', '16 step'],
    category: 'Creative / Buffer Slicer',
    equivalents: ['Looperator', 'Glitch'],
  },
  {
    id: 'knock-clipper',
    name: 'PocketProd Knock Clipper',
    description: 'Oversampled soft-knee clipper with Threshold, Softness/Knee, Input Drive and Ceiling plus a live transfer curve visualizer.',
    keywords: ['effect', 'clipper', 'soft clipper', 'saturation', 'soft knee', 'ceiling', 'drive', 'initial clipper'],
    category: 'Saturation / Clipper',
    equivalents: ['Soft Clipper', 'Initial Clipper'],
  },
  {
    id: '808-diablo',
    name: 'PocketProd 808 Diablo',
    description: 'Dual-envelope transient designer with Punch attack boost, Sustain body, selectable Soft/Hard 808 clipper and Sub Boost.',
    keywords: ['effect', '808', 'transient', 'punch', 'sustain', 'clipper', 'sub', 'diablo'],
    category: 'Dynamics / Transient Shaper',
    equivalents: ['Diablo', 'Transient Shaper'],
  },
  {
    id: 'decap-drive',
    name: 'PocketProd Decap Drive',
    description: 'Oversampled analog saturation with five A/E/N/T/P console and tube styles, Drive, Punish +20 dB, Thump, Tone tilt and Mix.',
    keywords: ['effect', 'saturation', 'analog', 'drive', 'distortion', 'tube', 'console', 'decapitator'],
    category: 'Saturation / Analog Drive',
    equivalents: ['Decapitator', 'Soundtoys'],
  },
  {
    id: 'multisat-4',
    name: 'PocketProd MultiSat 4',
    description: 'Four-band crossover distortion and saturation with per-band Drive, Dynamics, Level and Warm Tape, Clean Tube, Crunch or Destroy style.',
    keywords: ['effect', 'multiband', 'saturation', 'distortion', 'crossover', 'saturn', 'dynamics', 'creative'],
    category: 'Saturation / Multiband',
    equivalents: ['Saturn 2', 'Multiband Distortion'],
  },
  {
    id: 'warmth-iv',
    name: 'PocketProd Warmth IV',
    description: 'Dynamic asymmetric saturation with Drive, Asym Mix, frequency-dependent Response harmonic bias and Output Trim.',
    keywords: ['effect', 'saturation', 'warmth', 'asymmetric', 'dynamic', 'ivgi', 'harmonics', 'analog'],
    category: 'Saturation / Dynamic',
    equivalents: ['IVGI', 'Dynamic Saturation'],
  },
  {
    id: 'air-sheen',
    name: 'PocketProd Air Sheen',
    description: 'Dual-band high-frequency harmonic exciter with large Mid Air and High Air presence knobs plus Trim.',
    keywords: ['effect', 'exciter', 'air', 'presence', 'high frequency', 'vocal', 'fresh air', 'sheen'],
    category: 'EQ / Exciter',
    equivalents: ['Fresh Air', 'Vocal Exciter'],
  },
  {
    id: 'fet-76',
    name: 'PocketProd FET-76 Limiter',
    description: 'Ultra-fast FET compressor with Input, Output, 20-800 us Attack, 50-1100 ms Release, 4:1 to 20:1 plus ALL ratio buttons and needle GR meter.',
    keywords: ['effect', 'compressor', 'fet', 'limiter', '1176', 'dynamics', 'attack', 'release'],
    category: 'Compressor / FET',
    equivalents: ['1176', 'FET Compressor'],
  },
  {
    id: 'voxfront',
    name: 'PocketProd VoxFront',
    description: 'Clean 3-slider vocal dynamics processor with Gate, Comp, automatic makeup gain, Gain ceiling and center attenuation metering.',
    keywords: ['effect', 'vocal', 'compressor', 'gate', 'dynamics', 'r-vox', 'voice', 'mix'],
    category: 'Dynamics / Vocal',
    equivalents: ['R-Vox', 'Vocal Compressor'],
  },
  {
    id: 'console-estrip',
    name: 'PocketProd Console E-Strip',
    description: 'Complete mixing strip with HPF/LPF filters, 4-band parametric console EQ (LF, LMF, HMF, HF) and a smooth VCA Compressor/Gate.',
    keywords: ['effect', 'channel strip', 'console', 'eq', 'compressor', 'gate', 'vca', 'ssl'],
    category: 'Channel Strip / Console',
    equivalents: ['SSL E-Channel', 'Channel Strip'],
  },
  {
    id: 'resotame',
    name: 'PocketProd ResoTame',
    description: 'Multi-band FFT dynamic resonance suppressor that attenuates harsh 2-10 kHz peaks with Depth, Sharpness, Selectivity and a live suppression curve graph.',
    keywords: ['effect', 'resonance', 'suppressor', 'soothe', 'dynamic eq', 'fft', 'harsh', 'de-ess'],
    category: 'EQ / Resonance Suppressor',
    equivalents: ['Soothe2', 'Resonance Suppressor'],
  },
  {
    id: 'altervox',
    name: 'PocketProd AlterVox',
    description: 'PSOLA/granular Pitch (-12 to +12 st) and Formant (-12 to +12 st) shifter with Quantize / Robot pitch-lock mode, tube Drive and Mix.',
    keywords: ['effect', 'vocal', 'pitch', 'formant', 'alterboy', 'robot', 'quantize', 'shifter'],
    category: 'Pitch & Vocal',
    equivalents: ['Little AlterBoy', 'Formant Shifter'],
  },
  {
    id: 'pitchbend-vox',
    name: 'PocketProd PitchBend Vox',
    description: 'Zero-latency real-time Pitch and Formant shifter with 2 assignable LFO/envelope modulators for live pitch sweeps and Mix.',
    keywords: ['effect', 'vocal', 'pitch', 'formant', 'bender', 'lfo', 'envelope', 'shifter'],
    category: 'Pitch & Vocal',
    equivalents: ['Vocal Bender'],
  },
  {
    id: 'vintage-space',
    name: 'PocketProd VintageSpace',
    description: 'Modulated 8-line FDN algorithmic reverb with Concert Hall, Plate, Chamber and Massive Warp modes, 1970s/1980s/Now color, Decay, Pre-Delay, Mod, Low/High Cut EQ and Mix.',
    keywords: ['effect', 'reverb', 'hall', 'plate', 'chamber', 'fdn', 'valhalla', 'vintage'],
    category: 'Reverb / Algorithmic',
    equivalents: ['Valhalla VintageVerb', 'Supermassive'],
  },
  {
    id: 'echotape-boy',
    name: 'PocketProd EchoTape Boy',
    description: 'Tempo-synced stereo / ping-pong tape echo with note divisions, Tape Saturation, Wow/Flutter, Lo-Fi filter switch, Feedback and Mix.',
    keywords: ['effect', 'delay', 'echo', 'tape', 'ping-pong', 'saturation', 'wow', 'flutter'],
    category: 'Delay / Tape Echo',
    equivalents: ['EchoBoy', 'H-Delay'],
  },
  {
    id: 'stereoscope-imager',
    name: 'PocketProd StereoScope Imager',
    description: 'Mid/Side stereo width controller with live Lissajous vectorscope, correlation meter and phase-safe Stereoize micro-diffuser.',
    keywords: ['effect', 'stereo', 'imaging', 'mid-side', 'vectorscope', 'width', 'correlation', 'mastering'],
    category: 'Stereo / Imaging',
    equivalents: ['Ozone Imager', 'Stereo Widener'],
  },
  {
    id: 'master-maximizer',
    name: 'PocketProd Master Maximizer',
    description: 'IRC-style transparent brickwall lookahead limiter with Threshold, Ceiling, Fast/Smooth character and true-peak clip protection.',
    keywords: ['effect', 'mastering', 'limiter', 'maximizer', 'loudness', 'brickwall', 'true-peak', 'ozone'],
    category: 'Mastering / Limiter',
    equivalents: ['Ozone Maximizer', 'Mastering Limiter'],
  },
  {
    id: 'serum-wave',
    name: 'PocketProd SerumWave',
    description: 'Dual morphing wavetable polyphonic synth with 8-voice unison detune/blend, sub oscillator, multi-mode resonant filter, 3 ADSR envelopes, 3 tempo-synced LFOs and Hyper/Dimension, Distortion, Chorus and Reverb FX rack.',
    keywords: ['instrument', 'synth', 'wavetable', 'unison', 'serum', 'polyphonic'],
    category: 'Instrument / Wavetable',
    equivalents: ['Serum', 'Serum 2'],
    instrument: true,
  },
  {
    id: 'vital-spectral',
    name: 'PocketProd VitalSpectral',
    description: 'Dual wavetable polyphonic synth with spectral warp (Harmonic Stretch, Smear, Formant Scale, Phase Disperse), unison spread, dual filters and modulation routing.',
    keywords: ['instrument', 'synth', 'wavetable', 'spectral', 'vital', 'polyphonic'],
    category: 'Instrument / Spectral Wavetable',
    equivalents: ['Vital'],
    instrument: true,
  },
  {
    id: 'sylenth-analog-4',
    name: 'PocketProd Sylenth Analog 4',
    description: 'Four-oscillator virtual analog polyphonic synth in Part A / Part B layers, each with 2 oscillators, resonant LP/BP/HP filter and Amp/Mod envelopes, plus a built-in step arpeggiator.',
    keywords: ['instrument', 'synth', 'analog', 'virtual analog', 'arpeggiator', 'sylenth'],
    category: 'Instrument / Virtual Analog',
    equivalents: ['Sylenth1'],
    instrument: true,
  },
  {
    id: 'surge-hybrid',
    name: 'PocketProd SurgeHybrid',
    description: 'Dual-scene hybrid polyphonic synth with Classic, FM2, FM3 and Wavetable oscillator algorithms, dual state-variable filters and Waveshaper drive.',
    keywords: ['instrument', 'synth', 'hybrid', 'fm', 'wavetable', 'surge'],
    category: 'Instrument / Hybrid',
    equivalents: ['Surge XT'],
    instrument: true,
  },
  {
    id: 'pigment-grain',
    name: 'PocketProd PigmentGrain',
    description: 'Hybrid wavetable and granular polyphonic synth with stock or custom sample loading, real-time grain cloud, analog sub-oscillator and dual filters.',
    keywords: ['instrument', 'synth', 'granular', 'wavetable', 'sample', 'pigments'],
    category: 'Instrument / Granular',
    equivalents: ['Pigments', 'Granular Synth'],
    instrument: true,
  },
];

const CUSTOM_WAM_BY_ID = new Map(CUSTOM_WAMS.map((entry) => [entry.id, entry]));

export function getCustomWam(id: string): CustomWamDefinition | undefined {
  return CUSTOM_WAM_BY_ID.get(id);
}

export function customWamEquivalents(id: string): string[] {
  const entry = CUSTOM_WAM_BY_ID.get(id);
  return entry ? [...entry.equivalents] : [];
}

export function customWamCategory(id: string): string {
  return CUSTOM_WAM_BY_ID.get(id)?.category ?? '';
}
