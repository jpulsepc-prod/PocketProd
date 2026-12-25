/**
 * PocketProd Unison Synth - local WAM 2.0 dual-oscillator 7-voice unison insert/instrument layer.
 * Saw/Square/Triangle/Sine oscillators, 7-voice detune, stereo spread, sub oscillator,
 * resonant low/high-pass filter, amp/filter ADSR envelopes and an assignable LFO.
 * Source for /plugins/unison/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#a78bfa';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.unison',
  name: 'PocketProd Unison Synth',
  vendor: 'PocketProd.',
  description: 'Dual-oscillator 7-voice unison synth layer with sub, resonant filter, ADSR and LFO.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'instrument', 'synth', 'unison', 'oscillator'],
  isInstrument: false,
  website: '',
  hasAudioInput: true,
  hasAudioOutput: true,
  hasAutomationInput: true,
  hasAutomationOutput: false,
  hasMidiInput: false,
  hasMidiOutput: false,
  hasOscInput: false,
  hasOscOutput: false,
  hasSysexInput: false,
  hasSysexOutput: false,
  hasMpeInput: false,
  hasMpeOutput: false,
};

// Serialized into the AudioWorklet scope.
const getUnisonProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;

  class PocketProdUnisonProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._voices = [];
      this._subPhase = 0;
      this._lfoPhase = 0;
      this._amp = 0;
      this._stage = 'up';
      this._env = 0;
      this._ic = [0, 0, 0, 0];
    }

    _generateWamParameterInfo() {
      return {
        osc: new WamParameterInfo('osc', { type: 'choice', label: 'Wave', defaultValue: 0, minValue: 0, maxValue: 3, choices: ['Saw', 'Square', 'Triangle', 'Sine'] }),
        detune: new WamParameterInfo('detune', { type: 'float', label: 'Detune', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        spread: new WamParameterInfo('spread', { type: 'float', label: 'Spread', defaultValue: 0.6, minValue: 0, maxValue: 1, units: '' }),
        sub: new WamParameterInfo('sub', { type: 'float', label: 'Sub', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
        cutoff: new WamParameterInfo('cutoff', { type: 'float', label: 'Cutoff', defaultValue: 2200, minValue: 80, maxValue: 14000, exponent: 0.5, units: 'Hz' }),
        resonance: new WamParameterInfo('resonance', { type: 'float', label: 'Resonance', defaultValue: 3, minValue: 0.5, maxValue: 16, units: '' }),
        filterMode: new WamParameterInfo('filterMode', { type: 'choice', label: 'Filter', defaultValue: 0, minValue: 0, maxValue: 1, choices: ['Low-pass', 'High-pass'] }),
        attack: new WamParameterInfo('attack', { type: 'float', label: 'Attack', defaultValue: 0.008, minValue: 0.001, maxValue: 2, exponent: 0.4, units: 's' }),
        decay: new WamParameterInfo('decay', { type: 'float', label: 'Decay', defaultValue: 0.25, minValue: 0.005, maxValue: 2, exponent: 0.4, units: 's' }),
        sustain: new WamParameterInfo('sustain', { type: 'float', label: 'Sustain', defaultValue: 0.7, minValue: 0, maxValue: 1, units: '' }),
        release: new WamParameterInfo('release', { type: 'float', label: 'Release', defaultValue: 0.3, minValue: 0.01, maxValue: 3, exponent: 0.4, units: 's' }),
        lfoRate: new WamParameterInfo('lfoRate', { type: 'float', label: 'LFO Rate', defaultValue: 1.1, minValue: 0.05, maxValue: 12, exponent: 0.4, units: 'Hz' }),
        lfoDepth: new WamParameterInfo('lfoDepth', { type: 'float', label: 'LFO Depth', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        lfoTarget: new WamParameterInfo('lfoTarget', { type: 'choice', label: 'LFO Target', defaultValue: 0, minValue: 0, maxValue: 2, choices: ['Cutoff', 'Pitch', 'Amp'] }),
        note: new WamParameterInfo('note', { type: 'float', label: 'Root Note', defaultValue: 48, minValue: 36, maxValue: 84, discreteStep: 1, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 0.65, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      this._voices = [];
      for (let v = 0; v < 7; v++) {
        this._voices.push({ phA: (v * 0.137) % 1, phB: (v * 0.211 + 0.33) % 1 });
      }
      this._subPhase = 0;
      this._lfoPhase = 0;
      this._amp = 0;
      this._stage = 'up';
      this._env = 0;
      this._ic = [0, 0, 0, 0];
    }

    _wave(type, phase) {
      if (type < 0.5) return 2 * phase - 1;
      if (type < 1.5) return phase < 0.5 ? 0.8 : -0.8;
      if (type < 2.5) return 1 - 4 * Math.abs(phase - 0.5);
      return Math.sin(TAU * phase);
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = worklet.sampleRate;
      const p = this._parameterInterpolators;
      const v = (id) => p[id].values[startSample];
      const oscType = v('osc');
      const detune = v('detune');
      const spread = v('spread');
      const subAmt = v('sub');
      const cutoffBase = v('cutoff');
      const resonance = Math.max(0.1, v('resonance'));
      const highpass = v('filterMode') >= 0.5;
      const attack = v('attack');
      const decay = v('decay');
      const sustain = v('sustain');
      const release = v('release');
      const lfoRate = v('lfoRate');
      const lfoDepth = v('lfoDepth');
      const lfoTarget = v('lfoTarget');
      const note = Math.round(v('note'));
      const mix = v('mix');
      const hasInput = Boolean(input && input.length > 0);
      const baseFreq = 440 * Math.pow(2, (note - 69) / 12);
      const outChannels = Math.min(2, output.length);
      const attackInc = 1 / (attack * sr + 1);
      const decayCoef = 1 - Math.exp(-1 / (decay * sr + 1));
      const releaseCoef = 1 - Math.exp(-1 / (release * sr + 1));
      const envAtk = 1 / (0.004 * sr + 1);
      const envRel = 1 / (0.07 * sr + 1);
      const maxCut = sr * 0.45;
      let ic1L = this._ic[0];
      let ic2L = this._ic[1];
      let ic1R = this._ic[2];
      let ic2R = this._ic[3];

      for (let n = startSample; n < endSample; n++) {
        const xL = hasInput ? input[0][n] : 0;
        const xR = hasInput && input.length > 1 ? input[1][n] : xL;
        const absIn = Math.max(Math.abs(xL), Math.abs(xR));
        this._env += (absIn > this._env ? envAtk : envRel) * (absIn - this._env);
        const gate = this._env > 0.003;
        if (gate) {
          if (this._stage === 'up') {
            this._amp += attackInc * (1 - this._amp);
            if (this._amp > 0.999) {
              this._amp = 1;
              this._stage = 'decay';
            }
          } else {
            this._amp += (sustain - this._amp) * decayCoef;
          }
        } else {
          this._stage = 'up';
          this._amp += (0 - this._amp) * releaseCoef;
          if (this._amp < 0.00005) this._amp = 0;
        }

        this._lfoPhase += lfoRate / sr;
        if (this._lfoPhase >= 1) this._lfoPhase -= 1;
        const lfo = Math.sin(TAU * this._lfoPhase);

        let pitchMod = 1;
        if (lfoTarget >= 1.5) {
          // Amp target handled below.
        } else if (lfoTarget >= 0.5) {
          pitchMod = Math.pow(2, (lfo * lfoDepth) / 12);
        }
        let cutoff = cutoffBase;
        if (lfoTarget < 0.5) cutoff *= Math.pow(2, lfo * lfoDepth * 3);
        cutoff = Math.min(maxCut, Math.max(20, cutoff));
        const g = Math.tan((Math.PI * cutoff) / sr);
        const k = 1 / resonance;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        const a3 = g * a2;

        let sumL = 0;
        let sumR = 0;
        for (let i = 0; i < 7; i++) {
          const voice = this._voices[i];
          const offset = (i - 3) / 3;
          const cents = offset * detune * 50;
          const fA = baseFreq * pitchMod * Math.pow(2, cents / 1200);
          const fB = baseFreq * pitchMod * Math.pow(2, (-cents * 0.8) / 1200);
          voice.phA += fA / sr;
          if (voice.phA >= 1) voice.phA -= 1;
          voice.phB += fB / sr;
          if (voice.phB >= 1) voice.phB -= 1;
          const s = (this._wave(oscType, voice.phA) + this._wave(oscType, voice.phB)) * 0.5 * 0.18;
          const pan = offset * spread;
          sumL += s * Math.cos(((pan + 1) * Math.PI) / 4);
          sumR += s * Math.sin(((pan + 1) * Math.PI) / 4);
        }
        this._subPhase += (baseFreq * 0.5 * pitchMod) / sr;
        if (this._subPhase >= 1) this._subPhase -= 1;
        const sub = Math.sin(TAU * this._subPhase) * subAmt * 0.5;
        sumL += sub;
        sumR += sub;

        const wetL = sumL * 0.62 + xL * 0.7;
        const wetR = sumR * 0.62 + xR * 0.7;

        // TPT state-variable filter per channel.
        let v3 = wetL - ic2L;
        let v1 = a1 * ic1L + a2 * v3;
        let v2 = ic2L + a2 * ic1L + a3 * v3;
        ic1L = 2 * v1 - ic1L;
        ic2L = 2 * v2 - ic2L;
        const filtL = highpass ? wetL - k * v1 - v2 : v2;

        v3 = wetR - ic2R;
        v1 = a1 * ic1R + a2 * v3;
        v2 = ic2R + a2 * ic1R + a3 * v3;
        ic1R = 2 * v1 - ic1R;
        ic2R = 2 * v2 - ic2R;
        const filtR = highpass ? wetR - k * v1 - v2 : v2;

        const ampEnv = this._amp * (lfoTarget >= 1.5 ? 1 - lfoDepth * 0.5 + lfo * lfoDepth * 0.5 : 1);
        const gain = ampEnv * mix;
        if (outChannels > 0) output[0][n] = xL * (1 - mix) + filtL * gain;
        if (outChannels > 1) output[1][n] = xR * (1 - mix) + filtR * gain;
      }

      this._ic = [ic1L, ic2L, ic1R, ic2R];
    }
  }

  if (!ModuleScope.PocketProdUnisonProcessor) {
    ModuleScope.PocketProdUnisonProcessor = PocketProdUnisonProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdUnisonProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdUnisonProcessor;
};

class PocketProdUnisonNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getUnisonProcessor, moduleId);
  }

  constructor(module) {
    super(module, {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      channelCount: 2,
      channelCountMode: 'explicit',
      channelInterpretation: 'speakers',
      processorOptions: {},
    });
  }

  async setParameterValues(parameterValues) {
    await super.setParameterValues(parameterValues);
    for (const id of Object.keys(parameterValues)) {
      this._onEvent({ type: 'wam-automation', data: parameterValues[id] });
    }
  }

  async setState(state) {
    await super.setState(state);
    if (state && state.parameterValues) {
      for (const id of Object.keys(state.parameterValues)) {
        this._onEvent({ type: 'wam-automation', data: state.parameterValues[id] });
      }
    }
  }
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const noteName = (midi) => `${NOTE_NAMES[((Math.round(midi) % 12) + 12) % 12]}${Math.floor(Math.round(midi) / 12) - 1}`;

export default class PocketProdUnisonPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdUnisonNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdUnisonNode(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    const ACCENT = '#5ce1b9';
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('Unison GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id) => {
      const v = values[id]?.value;
      return Number.isFinite(v) ? v : infos.get(id)?.defaultValue ?? 0;
    };
    const send = (id, value) => {
      const info = infos.get(id);
      if (!info) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
    const fmtHz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)} kHz` : `${Math.round(v)} Hz`);
    const fmtPct = (v) => `${Math.round(v * 100)}%`;
    const fmtTime = (v) => (v < 1 ? `${Math.round(v * 1000)} ms` : `${v.toFixed(2)} s`);
    const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const noteName = (v) => {
      const midi = Math.round(Number.isFinite(v) ? v : 48);
      return NOTE_NAMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
    };

    const plate = createFaceplate({
      title: 'Unison Synth',
      subtitle: '7-VOICE UNISON',
      tagline: 'Seven detuned oscillator voices and a sub oscillator with live super-wave spectrum and filter response.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Init Saw', values: { osc: 0, detune: 0.08, spread: 0.35, sub: 0.15, cutoff: 9000, resonance: 1.2, filterMode: 0, attack: 0.004, decay: 0.28, sustain: 0.85, release: 0.18, lfoRate: 1, lfoDepth: 0, lfoTarget: 0, note: 48, mix: 0.75 } },
        { name: 'Rage SuperLead', values: { osc: 0, detune: 0.48, spread: 0.85, sub: 0.3, cutoff: 5800, resonance: 3.8, filterMode: 0, attack: 0.003, decay: 0.2, sustain: 0.82, release: 0.16, lfoRate: 5.5, lfoDepth: 0.12, lfoTarget: 1, note: 60, mix: 0.9 } },
        { name: 'Pluggnb Sine Bell', values: { osc: 3, detune: 0.12, spread: 0.5, sub: 0.1, cutoff: 9500, resonance: 1.4, filterMode: 0, attack: 0.002, decay: 0.2, sustain: 0.08, release: 0.35, lfoRate: 4, lfoDepth: 0.08, lfoTarget: 1, note: 72, mix: 0.8 } },
        { name: 'Hyperpop Detune', values: { osc: 0, detune: 0.95, spread: 1, sub: 0.28, cutoff: 12000, resonance: 2.4, filterMode: 0, attack: 0.002, decay: 0.24, sustain: 0.82, release: 0.25, lfoRate: 6.5, lfoDepth: 0.18, lfoTarget: 1, note: 60, mix: 0.92 } },
        { name: 'Sub Zero 808', values: { osc: 3, detune: 0.05, spread: 0.12, sub: 0.95, cutoff: 420, resonance: 2.2, filterMode: 0, attack: 0.002, decay: 0.3, sustain: 0.92, release: 0.07, lfoRate: 0.2, lfoDepth: 0, lfoTarget: 0, note: 36, mix: 0.95 } },
        { name: 'Dark Pad Choir', values: { osc: 0, detune: 0.58, spread: 0.9, sub: 0.3, cutoff: 950, resonance: 2.8, filterMode: 0, attack: 0.55, decay: 0.7, sustain: 0.86, release: 0.85, lfoRate: 0.28, lfoDepth: 0.18, lfoTarget: 0, note: 48, mix: 0.82 } },
        { name: 'Acid Squelch', values: { osc: 0, detune: 0.06, spread: 0.25, sub: 0.35, cutoff: 340, resonance: 13.5, filterMode: 0, attack: 0.002, decay: 0.16, sustain: 0.55, release: 0.1, lfoRate: 3.2, lfoDepth: 0.55, lfoTarget: 0, note: 48, mix: 0.88 } },
        { name: 'Super Saw Pad', values: { osc: 0, detune: 0.55, spread: 0.8, sub: 0.25, cutoff: 2600, resonance: 2.2, filterMode: 0, attack: 0.35, decay: 0.6, sustain: 0.8, release: 1.1, lfoRate: 0.35, lfoDepth: 0.2, lfoTarget: 0, note: 48, mix: 0.8 } },
        { name: 'Warm Analog Bass', values: { osc: 1, detune: 0.22, spread: 0.3, sub: 0.7, cutoff: 700, resonance: 4, filterMode: 0, attack: 0.004, decay: 0.22, sustain: 0.55, release: 0.18, lfoRate: 1.5, lfoDepth: 0.05, lfoTarget: 0, note: 36, mix: 0.85 } },
        { name: 'Glass Lead', values: { osc: 3, detune: 0.4, spread: 0.7, sub: 0.15, cutoff: 5200, resonance: 1.6, filterMode: 1, attack: 0.01, decay: 0.35, sustain: 0.65, release: 0.45, lfoRate: 4.5, lfoDepth: 0.3, lfoTarget: 1, note: 60, mix: 0.75 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-un');
    root.style.background = 'radial-gradient(120% 90% at 18% 0%, rgba(92,225,185,0.2), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(34,211,238,0.14), transparent 58%), linear-gradient(160deg, #0a1d1b 0%, #060b0d 52%, #091817 100%)';
    root.style.borderColor = 'rgba(92,225,185,0.24)';
    ensureGuiStyles(
      'pp-un-style',
      `.pp-un-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(92,225,185,0.24);background:#06100f;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 18px rgba(0,0,0,0.42);}
.pp-un-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(92,225,185,0.22);background:rgba(0,0,0,0.3);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-un-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#d9fff4;}
.pp-un-strip span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#5ce1b9;letter-spacing:0.04em;}
@media (max-width:350px){.pp-un .pp-wgk-title-wrap{flex-basis:100%;}.pp-un .pp-wgk-subtitle{text-align:left;}}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-un-strip';
    const readoutMain = document.createElement('span');
    const readoutRight = document.createElement('span');
    readout.append(readoutMain, readoutRight);
    body.appendChild(readout);

    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 190;
    canvas.className = 'pp-un-canvas';
    canvas.setAttribute('aria-label', 'Unison Synth live super-wave and filter spectrum');
    body.appendChild(canvas);

    const knobs = new Map();
    const rows = new Map();
    const addKnob = (parent, id, opts = {}) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), {
        accent: opts.accent || ACCENT,
        size: opts.size || 56,
        cap: opts.cap || 'obsidian',
        label: opts.label,
        format: opts.format,
      });
      knobs.set(id, knob);
      parent.appendChild(knob.el);
      return knob;
    };
    const addChoiceRow = (parent, id, opts = {}) => {
      const info = infos.get(id);
      const labels = info && Array.isArray(info.choices) && info.choices.length ? info.choices.slice() : (opts.fallback || []);
      if (!labels.length) return null;
      const row = createButtonRow(labels, Math.round(initial(id)), {
        accent: opts.accent || ACCENT,
        variant: opts.variant || 'segment',
        columns: opts.columns || Math.min(labels.length, 4),
        ariaLabel: info?.label || opts.label || id,
        node,
        paramId: id,
        defaultIndex: Math.round(infos.get(id)?.defaultValue ?? 0),
        onChange: (index) => send(id, index),
      });
      rows.set(id, row);
      parent.appendChild(row.el);
      return row;
    };
    const valueOf = (id, fallback) => {
      const knob = knobs.get(id);
      return knob && Number.isFinite(knob.getValue()) ? knob.getValue() : initial(id) || fallback;
    };

    body.appendChild(createSectionTitle('Waveform & Filter'));
    const waveRow = addChoiceRow(body, 'osc', { fallback: ['Saw', 'Square', 'Triangle', 'Sine'], columns: 4 });
    const filterRow = addChoiceRow(body, 'filterMode', { fallback: ['Low-pass', 'High-pass'], columns: 2, accent: '#22d3ee' });
    const mainGrid = createGrid(4, { gap: '8px 5px', narrowCols: 3 });
    addKnob(mainGrid, 'cutoff', { label: 'Cutoff', format: fmtHz, accent: '#22d3ee' });
    addKnob(mainGrid, 'resonance', { label: 'Resonance', format: (v) => `Q ${v.toFixed(2)}`, accent: '#22d3ee' });
    addKnob(mainGrid, 'detune', { label: 'Detune', format: (v) => `${Math.round(v * 50)} ct` });
    addKnob(mainGrid, 'spread', { label: 'Spread', format: fmtPct });
    addKnob(mainGrid, 'sub', { label: 'Sub', format: fmtPct });
    addKnob(mainGrid, 'mix', { label: 'Mix', format: fmtPct });
    addKnob(mainGrid, 'note', { label: 'Root Note', format: noteName, accent: '#fbbf24' });
    body.appendChild(mainGrid);

    body.appendChild(createSectionTitle('Amp / Filter Envelope'));
    const envGrid = createGrid(4, { gap: '8px 5px', narrowCols: 2 });
    addKnob(envGrid, 'attack', { label: 'Attack', format: fmtTime });
    addKnob(envGrid, 'decay', { label: 'Decay', format: fmtTime });
    addKnob(envGrid, 'sustain', { label: 'Sustain', format: fmtPct });
    addKnob(envGrid, 'release', { label: 'Release', format: fmtTime });
    body.appendChild(envGrid);

    body.appendChild(createSectionTitle('Modulation LFO'));
    addChoiceRow(body, 'lfoTarget', { fallback: ['Cutoff', 'Pitch', 'Amp'], columns: 3, accent: '#fbbf24' });
    const lfoGrid = createGrid(2, { gap: '8px 8px' });
    addKnob(lfoGrid, 'lfoRate', { label: 'LFO Rate', format: (v) => `${v.toFixed(2)} Hz`, accent: '#fbbf24', size: 62 });
    addKnob(lfoGrid, 'lfoDepth', { label: 'LFO Depth', format: fmtPct, accent: '#fbbf24', size: 62 });
    body.appendChild(lfoGrid);

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const knob = knobs.get(data.id);
      if (knob) knob.setFromCode(value);
      const row = rows.get(data.id);
      if (row) row.setIndex(Math.round(value));
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let lastMain = '';
    let lastRight = '';
    const TAU = Math.PI * 2;
    const waveAt = (kind, phase) => {
      const p = phase - Math.floor(phase);
      if (kind === 0) return 2 * p - 1;
      if (kind === 1) return p < 0.5 ? 1 : -1;
      if (kind === 2) return 1 - 4 * Math.abs(p - 0.5);
      return Math.sin(TAU * p);
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const waveIdx = rows.get('osc')?.getIndex() ?? Math.round(initial('osc'));
      const filterIdx = rows.get('filterMode')?.getIndex() ?? Math.round(initial('filterMode'));
      const lfoTargetIdx = rows.get('lfoTarget')?.getIndex() ?? Math.round(initial('lfoTarget'));
      const cutoff = Math.max(40, valueOf('cutoff', 2200));
      const res = Math.max(0, Math.min(1, (valueOf('resonance', 3) - 0.5) / 15.5));
      const detune = clamp01(valueOf('detune', 0.35));
      const spread = clamp01(valueOf('spread', 0.6));
      const sub = clamp01(valueOf('sub', 0.3));
      const mix = clamp01(valueOf('mix', 0.65));
      const lfoRate = Math.max(0.05, valueOf('lfoRate', 1.1));
      const lfoDepth = clamp01(valueOf('lfoDepth', 0.25));
      const note = Math.round(valueOf('note', 48));
      const lfoVal = Math.sin(TAU * t * lfoRate * 0.35);
      const waveChoices = infos.get('osc')?.choices;
      const waveLabel = Array.isArray(waveChoices) && waveChoices[waveIdx] ? String(waveChoices[waveIdx]).toUpperCase() : ['SAW', 'SQUARE', 'TRIANGLE', 'SINE'][waveIdx] || 'SAW';
      const filterLabel = Array.isArray(infos.get('filterMode')?.choices) && infos.get('filterMode').choices[filterIdx] ? String(infos.get('filterMode').choices[filterIdx]).toUpperCase() : filterIdx ? 'HIGH-PASS' : 'LOW-PASS';
      const targetChoices = infos.get('lfoTarget')?.choices;
      const targetLabel = Array.isArray(targetChoices) && targetChoices[lfoTargetIdx] ? String(targetChoices[lfoTargetIdx]).toUpperCase() : ['CUTOFF', 'PITCH', 'AMP'][lfoTargetIdx] || 'CUTOFF';

      const mainText = `${noteName(note)} · ${waveLabel} · 7 VOICES · SUB ${Math.round(sub * 100)}%`;
      const rightText = `${filterLabel} ${fmtHz(cutoff)} · LFO ${targetLabel}`;
      if (mainText !== lastMain) { lastMain = mainText; readoutMain.textContent = mainText; }
      if (rightText !== lastRight) { lastRight = rightText; readoutRight.textContent = rightText; }

      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#081a18');
      bg.addColorStop(0.55, '#050d0d');
      bg.addColorStop(1, '#071514');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 16;
      const padR = 16;
      const waveTop = 28;
      const waveH = 82;
      const midY = waveTop + waveH / 2;
      const specTop = 124;
      const specH = 50;

      // Grid.
      ctx.strokeStyle = 'rgba(92,225,185,0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = waveTop + (waveH * i) / 4;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      }
      for (let i = 0; i <= 8; i++) {
        const x = padL + ((w - padL - padR) * i) / 8;
        ctx.beginPath(); ctx.moveTo(x, waveTop); ctx.lineTo(x, waveTop + waveH); ctx.stroke();
        ctx.strokeStyle = 'rgba(92,225,185,0.06)';
        ctx.beginPath(); ctx.moveTo(x, specTop); ctx.lineTo(x, specTop + specH); ctx.stroke();
        ctx.strokeStyle = 'rgba(92,225,185,0.1)';
      }

      // Seven detuned voices plus sub oscillator.
      const waves = [new Float32Array(161), new Float32Array(161)];
      const cycles = 2.2;
      const ampMod = 1 + (lfoTargetIdx === 2 ? lfoVal * lfoDepth * 0.35 : 0);
      for (let i = 0; i <= 160; i++) {
        const u = i / 160;
        let sum = 0;
        for (let v = -3; v <= 3; v++) {
          const det = (v * detune * 50) / 1200;
          const spreadGain = 1 - Math.abs(v) * 0.055 * spread;
          sum += waveAt(waveIdx, u * cycles * (1 + det * 6) + t * (0.9 + 0.12 * Math.abs(v)) + v * 0.31) * spreadGain;
        }
        sum = (sum / 7) * mix;
        const subWave = Math.sin(TAU * (u * cycles * 0.5) - t * 0.8) * sub * 0.8;
        const total = Math.max(-1.2, Math.min(1.2, (sum + subWave) * ampMod));
        waves[0][i] = total;
        waves[1][i] = sum;
      }
      const waveX = (i) => padL + (i / 160) * (w - padL - padR);
      const waveY = (v) => midY - v * waveH * 0.46;

      // Individual voice halos.
      for (let v = -3; v <= 3; v++) {
        if (v === 0) continue;
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const u = i / 160;
          const det = (v * detune * 50) / 1200;
          const val = waveAt(waveIdx, u * cycles * (1 + det * 6) + t * (0.9 + 0.12 * Math.abs(v)) + v * 0.31) * 0.55;
          const x = waveX(i);
          const y = waveY(val);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = v < 0 ? `rgba(34,211,238,${0.13 + spread * 0.09})` : `rgba(92,225,185,${0.13 + spread * 0.09})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Combined super-wave with glow fill.
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const x = waveX(i);
        const y = waveY(waves[0][i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      const strokeGrad = ctx.createLinearGradient(padL, 0, w - padR, 0);
      strokeGrad.addColorStop(0, '#22d3ee');
      strokeGrad.addColorStop(0.5, '#5ce1b9');
      strokeGrad.addColorStop(1, '#d9fff4');
      ctx.save();
      ctx.shadowColor = 'rgba(92,225,185,0.85)';
      ctx.shadowBlur = 9;
      ctx.strokeStyle = strokeGrad;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      ctx.lineTo(w - padR, midY);
      ctx.lineTo(padL, midY);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, waveTop, 0, waveTop + waveH);
      fillGrad.addColorStop(0, 'rgba(92,225,185,0.16)');
      fillGrad.addColorStop(1, 'rgba(92,225,185,0.01)');
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Sub oscillator trace.
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const u = i / 160;
        const y = waveY(Math.sin(TAU * (u * cycles * 0.5) - t * 0.8) * sub * 0.42);
        const x = waveX(i);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(251,191,36,0.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Filter response and spectrum bars.
      const fMin = 40;
      const fMax = 16000;
      const logSpan = Math.log(fMax / fMin);
      const cutoffX = padL + (Math.log(cutoff / fMin) / logSpan) * (w - padL - padR);
      const maxCut = 48;
      const respAt = (f) => {
        const ratio = f / cutoff;
        let r;
        if (filterIdx === 0) r = 1 / Math.sqrt(1 + Math.pow(ratio, 4));
        else r = 1 / Math.sqrt(1 + Math.pow(1 / Math.max(0.0001, ratio), 4));
        const qBoost = Math.exp(-Math.pow(Math.log2(ratio) * 2.2, 2)) * res * 0.85;
        return Math.min(1.3, r + qBoost);
      };
      const bars = 40;
      const specW = w - padL - padR;
      ctx.save();
      for (let i = 0; i < bars; i++) {
        const u = (i + 0.5) / bars;
        const f = fMin * Math.exp(u * logSpan);
        const harmonic = 0.34 + 0.3 * Math.abs(Math.sin(u * 12.5 + t * 1.2 + waveIdx * 0.7));
        const subBoost = sub * 0.5 * Math.exp(-Math.pow(u * 7, 2));
        const level = clamp01((harmonic * (0.45 + 0.55 * mix) + subBoost) * respAt(f) * (0.86 + 0.14 * Math.sin(t * 2.2 + i * 0.5)));
        const bh = Math.max(2, level * specH);
        const bx = padL + u * specW;
        const bw = Math.max(2, specW / bars - 2);
        const by = specTop + specH - bh;
        const grad = ctx.createLinearGradient(0, specTop, 0, specTop + specH);
        grad.addColorStop(0, i > bars * 0.72 ? '#fbbf24' : '#5ce1b9');
        grad.addColorStop(1, 'rgba(34,211,238,0.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(bx, by, bw, bh);
      }
      // Filter response curve overlay on spectrum.
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const u = i / 90;
        const f = fMin * Math.exp(u * logSpan);
        const r = Math.min(1.25, respAt(f));
        const x = padL + u * specW;
        const y = specTop + specH - r * specH * 0.82;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(251,191,36,0.92)';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = 'rgba(251,191,36,0.7)';
      ctx.shadowBlur = 5;
      ctx.stroke();
      ctx.restore();

      // Cutoff marker.
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(217,255,244,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cutoffX, waveTop); ctx.lineTo(cutoffX, specTop + specH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#d9fff4';
      ctx.beginPath(); ctx.arc(cutoffX, specTop + specH - Math.min(1.2, respAt(cutoff)) * specH * 0.82, 2.6, 0, TAU); ctx.fill();

      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#5ce1b9';
      ctx.fillText(`7-VOICE SUPER-WAVE · ${waveLabel} · ${noteName(note)}`, padL, 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9fe9d6';
      ctx.fillText(`SPREAD ${Math.round(spread * 100)}% · DETUNE ${Math.round(detune * 50)} ct`, w - padR, 8);
      ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(159,233,214,0.7)';
      ctx.textAlign = 'left';
      ctx.fillText('LOW', padL, specTop + specH + 4);
      ctx.textAlign = 'right';
      ctx.fillText('HIGH', w - padR, specTop + specH + 4);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(251,191,36,0.85)';
      ctx.fillText(`CUTOFF ${fmtHz(cutoff)}`, Math.max(padL + 46, Math.min(w - padR - 46, cutoffX)), specTop + specH + 4);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    root.disconnectGui = () => {
      alive = false;
      cancelAnimationFrame(raf);
      node.removeEventListener('wam-automation', onAutomation);
    };
    return root;
  }
  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
