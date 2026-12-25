/**
 * PocketProd Filter - local WAM 2.0 resonant low-pass filter effect.
 * Source for /plugins/filter/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob } from '../src/audio/wamGuiKit.ts';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.filter',
  name: 'PocketProd Filter',
  vendor: 'PocketProd.',
  description: 'Resonant low-pass filter with cutoff and resonance.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'filter', 'low-pass'],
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

// This function is serialized and injected into the AudioWorklet scope.
const getFilterProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;

  class RiffboxFilterProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._ic1 = [0, 0];
      this._ic2 = [0, 0];
    }

    _generateWamParameterInfo() {
      return {
        cutoff: new WamParameterInfo('cutoff', { type: 'float', label: 'Cutoff', defaultValue: 1400, minValue: 40, maxValue: 12000, exponent: 0.35, units: 'Hz' }),
        resonance: new WamParameterInfo('resonance', { type: 'float', label: 'Resonance', defaultValue: 2.4, minValue: 0.5, maxValue: 16, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      this._ic1 = [0, 0];
      this._ic2 = [0, 0];
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sampleRate = worklet.sampleRate;
      const cutoffValues = this._parameterInterpolators.cutoff.values;
      const resonanceValues = this._parameterInterpolators.resonance.values;
      const mixValues = this._parameterInterpolators.mix.values;
      const hasInput = Boolean(input && input.length > 0);
      const maxCutoff = sampleRate * 0.45;
      let ic1L = this._ic1[0];
      let ic1R = this._ic1[1];
      let ic2L = this._ic2[0];
      let ic2R = this._ic2[1];

      for (let n = startSample; n < endSample; n++) {
        const cutoff = Math.min(maxCutoff, Math.max(20, cutoffValues[n]));
        const q = Math.max(0.1, resonanceValues[n]);
        const g = Math.tan((Math.PI * cutoff) / sampleRate);
        const k = 1 / q;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        const a3 = g * a2;
        const mix = mixValues[n];

        for (let c = 0; c < output.length && c < 2; c++) {
          const x = hasInput ? input[Math.min(c, input.length - 1)][n] : 0;
          let ic1 = c === 0 ? ic1L : ic1R;
          let ic2 = c === 0 ? ic2L : ic2R;
          const v3 = x - ic2;
          const v1 = a1 * ic1 + a2 * v3;
          const v2 = ic2 + a2 * ic1 + a3 * v3;
          ic1 = 2 * v1 - ic1;
          ic2 = 2 * v2 - ic2;
          if (c === 0) {
            ic1L = ic1;
            ic2L = ic2;
          } else {
            ic1R = ic1;
            ic2R = ic2;
          }
          output[c][n] = x * (1 - mix) + v2 * mix;
        }
      }

      this._ic1 = [ic1L, ic1R];
      this._ic2 = [ic2L, ic2R];
    }
  }

  if (!ModuleScope.RiffboxFilterProcessor) {
    ModuleScope.RiffboxFilterProcessor = RiffboxFilterProcessor;
    try {
      worklet.registerProcessor(moduleId, RiffboxFilterProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return RiffboxFilterProcessor;
};

class RiffboxFilterNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getFilterProcessor, moduleId);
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

export default class RiffboxFilterPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    this._descriptor = { ...this._descriptor, ...DESCRIPTOR };
  }

  async createAudioNode() {
    await RiffboxFilterNode.addModules(this.audioContext, this.moduleId);
    const node = new RiffboxFilterNode(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    const node = this.audioNode;
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('Filter GUI could not read parameters', err);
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

    const face = createFaceplate({
      title: 'Filter',
      subtitle: 'RESONANT LOW-PASS',
      tagline: 'Low-pass sweep. Lower Cutoff for a darker sound.',
      accent: '#8ab4ff',
      variant: 'obsidian',
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Warm Low Pass', values: { cutoff: 900, resonance: 1.6, mix: 1 } },
        { name: 'Squelch', values: { cutoff: 1600, resonance: 9.5, mix: 1 } },
        { name: 'Telephone', values: { cutoff: 2400, resonance: 4, mix: 1 } },
        { name: 'Half Open', values: { cutoff: 520, resonance: 2.4, mix: 0.6 } },
        { name: 'Acid Line', values: { cutoff: 1200, resonance: 12, mix: 1 } },
        { name: 'Dark Dub', values: { cutoff: 350, resonance: 5.5, mix: 1 } },
        { name: 'High Cut Lo-Fi', values: { cutoff: 1800, resonance: 1.2, mix: 0.85 } },
        { name: 'Sub Focus', values: { cutoff: 180, resonance: 7, mix: 0.9 } },
        { name: 'Bright Sweep', values: { cutoff: 4200, resonance: 2.2, mix: 0.7 } },
      ],
    });
    const grid = createGrid(3, { gap: '8px', narrowCols: 1 });
    for (const id of ['cutoff', 'resonance', 'mix']) {
      const info = infos.get(id);
      if (!info) continue;
      const knob = createKnob(node, info, initial(id), { accent: '#8ab4ff', size: 64, cap: 'obsidian' });
      grid.appendChild(knob.el);
    }
    face.body.appendChild(grid);
    return face.root;
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
