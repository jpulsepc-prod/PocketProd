/**
 * PocketProd Echo - local WAM 2.0 stereo feedback delay effect.
 * Source for /plugins/echo/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { buildPluginGui } from './gui-kit.js';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.echo',
  name: 'PocketProd Echo',
  vendor: 'PocketProd.',
  description: 'Warm feedback echo with filtered repeats and dry/wet mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'delay', 'echo'],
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
const getEchoProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;

  class RiffboxEchoProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._buffers = [];
      this._length = 0;
      this._writeIndex = 0;
      this._lpState = [0, 0];
    }

    _generateWamParameterInfo() {
      return {
        time: new WamParameterInfo('time', { type: 'float', label: 'Time', defaultValue: 0.28, minValue: 0.02, maxValue: 0.9, units: 's' }),
        feedback: new WamParameterInfo('feedback', { type: 'float', label: 'Feedback', defaultValue: 0.38, minValue: 0, maxValue: 0.9, units: '' }),
        tone: new WamParameterInfo('tone', { type: 'float', label: 'Tone', defaultValue: 0.55, minValue: 0, maxValue: 1, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 0.32, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sampleRate = worklet.sampleRate;
      this._length = Math.ceil(sampleRate * 1.0) + 8;
      this._buffers = [new Float32Array(this._length), new Float32Array(this._length)];
      this._writeIndex = 0;
      this._lpState = [0, 0];
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0 || this._buffers.length < 2) return;
      const sampleRate = worklet.sampleRate;
      const timeValues = this._parameterInterpolators.time.values;
      const feedbackValues = this._parameterInterpolators.feedback.values;
      const toneValues = this._parameterInterpolators.tone.values;
      const mixValues = this._parameterInterpolators.mix.values;
      const hasInput = Boolean(input && input.length > 0);
      const buffers = this._buffers;
      const length = this._length;
      const channels = Math.min(2, output.length);
      let writeIndex = this._writeIndex;
      let lp0 = this._lpState[0];
      let lp1 = this._lpState[1];

      for (let n = startSample; n < endSample; n++) {
        const delaySamples = Math.min(length - 2, Math.max(1, timeValues[n] * sampleRate));
        const readPos = (((writeIndex - delaySamples) % length) + length) % length;
        const i0 = Math.floor(readPos);
        const frac = readPos - i0;
        const i1 = (i0 + 1) % length;
        const feedback = feedbackValues[n];
        const cutoff = 400 * Math.pow(30, toneValues[n]);
        const coef = 1 - Math.exp((-2 * Math.PI * cutoff) / sampleRate);
        const mix = mixValues[n];

        for (let c = 0; c < channels; c++) {
          const x = hasInput ? input[Math.min(c, input.length - 1)][n] : 0;
          const buffer = buffers[c];
          const wet = buffer[i0] * (1 - frac) + buffer[i1] * frac;
          let lp = c === 0 ? lp0 : lp1;
          lp += coef * (wet - lp);
          if (c === 0) lp0 = lp;
          else lp1 = lp;
          buffer[writeIndex] = x + lp * feedback;
          output[c][n] = x * (1 - mix) + lp * mix;
        }
        writeIndex = (writeIndex + 1) % length;
      }

      this._writeIndex = writeIndex;
      this._lpState = [lp0, lp1];
    }
  }

  if (!ModuleScope.RiffboxEchoProcessor) {
    ModuleScope.RiffboxEchoProcessor = RiffboxEchoProcessor;
    try {
      worklet.registerProcessor(moduleId, RiffboxEchoProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return RiffboxEchoProcessor;
};

class RiffboxEchoNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getEchoProcessor, moduleId);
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

export default class RiffboxEchoPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await RiffboxEchoNode.addModules(this.audioContext, this.moduleId);
    const node = new RiffboxEchoNode(this);
    await node._initialize();
    return node;
  }

  async createGui() {
    return buildPluginGui(this, {
      title: 'Echo',
      accent: '#5ce1b9',
      tagline: 'Tempo-friendly repeats. Raise Mix to hear the echo.',
    });
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
