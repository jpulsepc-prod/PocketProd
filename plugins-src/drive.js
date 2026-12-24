/**
 * PocketProd Drive - local WAM 2.0 saturator effect.
 * Source for /plugins/drive/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { buildPluginGui, WAM_ACCENT } from './gui-kit.js';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.drive',
  name: 'PocketProd Drive',
  vendor: 'PocketProd.',
  description: 'Soft-clipping saturator with tone control and dry/wet mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'distortion', 'saturation', 'drive'],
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
const getDriveProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;

  class RiffboxDriveProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._lpL = 0;
      this._lpR = 0;
    }

    _generateWamParameterInfo() {
      return {
        drive: new WamParameterInfo('drive', { type: 'float', label: 'Drive', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        tone: new WamParameterInfo('tone', { type: 'float', label: 'Tone', defaultValue: 0.65, minValue: 0, maxValue: 1, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      this._lpL = 0;
      this._lpR = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const driveValues = this._parameterInterpolators.drive.values;
      const toneValues = this._parameterInterpolators.tone.values;
      const mixValues = this._parameterInterpolators.mix.values;
      const sampleRate = worklet.sampleRate;
      const hasInput = Boolean(input && input.length > 0);
      let lpL = this._lpL;
      let lpR = this._lpR;

      for (let c = 0; c < output.length; c++) {
        const y = output[c];
        const x = hasInput ? input[Math.min(c, input.length - 1)] : null;
        let lp = c === 0 ? lpL : lpR;
        for (let n = startSample; n < endSample; n++) {
          const dry = x ? x[n] : 0;
          const drive = driveValues[n];
          const preGain = 1 + drive * 26;
          const postGain = 1 / (1 + drive * 3.4);
          const shaped = Math.tanh(dry * preGain) * postGain;
          const cutoff = 280 * Math.pow(40, toneValues[n]);
          const coef = 1 - Math.exp((-2 * Math.PI * cutoff) / sampleRate);
          lp += coef * (shaped - lp);
          const mix = mixValues[n];
          y[n] = dry * (1 - mix) + lp * mix;
        }
        if (c === 0) lpL = lp;
        else lpR = lp;
      }
      this._lpL = lpL;
      this._lpR = lpR;
    }
  }

  if (!ModuleScope.RiffboxDriveProcessor) {
    ModuleScope.RiffboxDriveProcessor = RiffboxDriveProcessor;
    try {
      worklet.registerProcessor(moduleId, RiffboxDriveProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return RiffboxDriveProcessor;
};

class RiffboxDriveNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getDriveProcessor, moduleId);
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

export default class RiffboxDrivePlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await RiffboxDriveNode.addModules(this.audioContext, this.moduleId);
    const node = new RiffboxDriveNode(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    return buildPluginGui(this, {
      title: 'Drive',
      accent: WAM_ACCENT,
      tagline: 'Soft clip and tone. Higher drive adds grit.',
    });
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
