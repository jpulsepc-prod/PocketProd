/**
 * PocketProd Drive - local WAM 2.0 saturator effect.
 * Source for /plugins/drive/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob } from '../src/audio/wamGuiKit.ts';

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
    const node = this.audioNode;
    let infoMap = {};
    let values = {};
    try {
      const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
      infoMap = rawInfo || {};
      values = rawValues || {};
    } catch (err) {
      console.warn('Drive GUI could not read parameters', err);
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
      title: 'Drive',
      subtitle: 'SOFT SATURATOR',
      tagline: 'Soft clip and tone. Higher drive adds grit.',
      accent: '#22d3ee',
      variant: 'obsidian',
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Warm Glue', values: { drive: 0.2, tone: 0.7, mix: 1 } },
        { name: 'Crunch', values: { drive: 0.55, tone: 0.6, mix: 1 } },
        { name: 'Fuzz Wall', values: { drive: 0.9, tone: 0.45, mix: 1 } },
        { name: 'Parallel Bite', values: { drive: 0.45, tone: 0.8, mix: 0.5 } },
        { name: 'Clean Push', values: { drive: 0.1, tone: 0.8, mix: 1 } },
        { name: 'Tube Heat', values: { drive: 0.38, tone: 0.55, mix: 1 } },
        { name: 'Tape Grit', values: { drive: 0.3, tone: 0.42, mix: 1 } },
        { name: 'Snare Crush', values: { drive: 0.75, tone: 0.75, mix: 1 } },
        { name: 'Master Drive', values: { drive: 0.6, tone: 0.65, mix: 0.7 } },
      ],
    });
    const grid = createGrid(3, { gap: '8px', narrowCols: 1 });
    for (const id of ['drive', 'tone', 'mix']) {
      const info = infos.get(id);
      if (!info) continue;
      const knob = createKnob(node, info, initial(id), { accent: '#22d3ee', size: 64, cap: 'obsidian' });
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
