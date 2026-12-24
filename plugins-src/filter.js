/**
 * PocketProd Filter - local WAM 2.0 resonant low-pass filter effect.
 * Source for /plugins/filter/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { buildPluginGui } from './gui-kit.js';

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
    return buildPluginGui(this, {
      title: 'Filter',
      accent: '#8ab4ff',
      tagline: 'Low-pass sweep. Lower Cutoff for a darker sound.',
    });
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
