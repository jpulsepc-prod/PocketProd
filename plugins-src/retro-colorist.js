/**
 * PocketProd Retro Colorist - local WAM 2.0 six-module serial lo-fi colour chain.
 * Signal path: Noise (vinyl / tape hiss + crackle) -> Wobble (LFO pitch drift) ->
 * Distort (tube saturation) -> Digital (sample / bit-rate crush) -> Space (spring / plate
 * reverb) -> Magnetic (tape volume drop and HF loss). Each module has its own toggle and
 * amount slider, plus a master Magnitude control. Dark studio GUI with module cards.
 * Source for /plugins/retro-colorist/index.js. Bundled with @webaudiomodules/sdk.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f59e0b';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.retro-colorist',
  name: 'PocketProd Retro Colorist',
  vendor: 'PocketProd.',
  description: 'Six-module serial lo-fi chain: vinyl/tape noise, wobble, tube distortion, digital crush, spring/plate space reverb and magnetic volume drop, with per-module toggles and master Magnitude.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'lofi', 'lo-fi', 'rc-20', 'retro color', 'noise', 'wobble', 'distortion', 'bitcrush', 'reverb', 'color'],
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

// Serialized into the AudioWorklet scope. Must be fully self-contained.
const getRetroColoristProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

  class PocketProdRetroColoristProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        magnitude: new WamParameterInfo('magnitude', { type: 'float', label: 'Magnitude', defaultValue: 0.65, minValue: 0, maxValue: 1, units: '' }),
        noiseOn: new WamParameterInfo('noiseOn', { type: 'boolean', label: 'Noise On', defaultValue: 1, minValue: 0, maxValue: 1, discreteStep: 1 }),
        noise: new WamParameterInfo('noise', { type: 'float', label: 'Noise Amount', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        noiseType: new WamParameterInfo('noiseType', {
          type: 'choice',
          label: 'Noise Type',
          defaultValue: 0,
          minValue: 0,
          maxValue: 1,
          choices: ['Vinyl', 'Tape'],
        }),
        wobbleOn: new WamParameterInfo('wobbleOn', { type: 'boolean', label: 'Wobble On', defaultValue: 1, minValue: 0, maxValue: 1, discreteStep: 1 }),
        wobble: new WamParameterInfo('wobble', { type: 'float', label: 'Wobble Amount', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        distortOn: new WamParameterInfo('distortOn', { type: 'boolean', label: 'Distort On', defaultValue: 1, minValue: 0, maxValue: 1, discreteStep: 1 }),
        distort: new WamParameterInfo('distort', { type: 'float', label: 'Distort Amount', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
        digitalOn: new WamParameterInfo('digitalOn', { type: 'boolean', label: 'Digital On', defaultValue: 0, minValue: 0, maxValue: 1, discreteStep: 1 }),
        digital: new WamParameterInfo('digital', { type: 'float', label: 'Digital Amount', defaultValue: 0.2, minValue: 0, maxValue: 1, units: '' }),
        spaceOn: new WamParameterInfo('spaceOn', { type: 'boolean', label: 'Space On', defaultValue: 1, minValue: 0, maxValue: 1, discreteStep: 1 }),
        space: new WamParameterInfo('space', { type: 'float', label: 'Space Amount', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
        spaceType: new WamParameterInfo('spaceType', {
          type: 'choice',
          label: 'Space Type',
          defaultValue: 0,
          minValue: 0,
          maxValue: 1,
          choices: ['Spring', 'Plate'],
        }),
        magneticOn: new WamParameterInfo('magneticOn', { type: 'boolean', label: 'Magnetic On', defaultValue: 1, minValue: 0, maxValue: 1, discreteStep: 1 }),
        magnetic: new WamParameterInfo('magnetic', { type: 'float', label: 'Magnetic Amount', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;

      // Wobble delay line (~60 ms).
      let wsize = 1024;
      const wneed = Math.ceil(sr * 0.06) + 512;
      while (wsize < wneed) wsize <<= 1;
      this._wSize = wsize;
      this._wMask = wsize - 1;
      this._wL = new Float32Array(wsize);
      this._wR = new Float32Array(wsize);
      this._wWrite = 0;
      this._wowPhase = 0;
      this._wow2Phase = 0;

      // Reverb combs / allpasses, scaled from 44.1 kHz Freeverb tunings.
      const scale = sr / 44100;
      const sc = (v) => Math.max(8, Math.round(v * scale));
      const rightOff = sc(23);
      this._plateCombL = [1116, 1188, 1277, 1356].map(sc);
      this._springCombL = [937, 1013, 1117, 1231].map(sc);
      this._plateCombR = this._plateCombL.map((v) => v + rightOff);
      this._springCombR = this._springCombL.map((v) => v + rightOff);
      this._plateApL = [556, 441].map(sc);
      this._springApL = [389, 311].map(sc);
      this._plateApR = this._plateApL.map((v) => v + rightOff);
      this._springApR = this._springApL.map((v) => v + rightOff);
      const combCapL = this._plateCombL.map((v, i) => Math.max(v, this._springCombL[i]) + 2);
      const combCapR = this._plateCombR.map((v, i) => Math.max(v, this._springCombR[i]) + 2);
      this._combL = combCapL.map((n) => new Float32Array(n + rightOff));
      this._combR = combCapR.map((n) => new Float32Array(n + rightOff));
      this._combIdxL = [0, 0, 0, 0];
      this._combIdxR = [0, 0, 0, 0];
      this._combFiltL = [0, 0, 0, 0];
      this._combFiltR = [0, 0, 0, 0];
      this._apL = this._plateApL.map((v, i) => new Float32Array(Math.max(v + rightOff, this._springApL[i] + rightOff) + 2));
      this._apR = this._plateApR.map((v, i) => new Float32Array(Math.max(v + rightOff, this._springApR[i] + rightOff) + 2));
      this._apIdxL = [0, 0];
      this._apIdxR = [0, 0];

      // Noise, distortion, digital and magnetic state.
      this._rngL = 0x1234567;
      this._rngR = 0x89abcdef;
      this._noiseLpL = 0;
      this._noiseLpR = 0;
      this._clickEnvL = 0;
      this._clickEnvR = 0;
      this._distLpL = 0;
      this._distLpR = 0;
      this._holdCountL = 0;
      this._holdCountR = 0;
      this._holdValL = 0;
      this._holdValR = 0;
      this._magLpL = 0;
      this._magLpR = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const magnitude = clampNum(at('magnitude'), 0, 1);

      const noiseOn = at('noiseOn') >= 0.5;
      const noiseDrive = clampNum(at('noise'), 0, 1) * magnitude;
      const noiseType = Math.round(at('noiseType')) >= 1 ? 1 : 0;
      const wobbleOn = at('wobbleOn') >= 0.5;
      const wobbleDrive = clampNum(at('wobble'), 0, 1) * magnitude;
      const distortOn = at('distortOn') >= 0.5;
      const distortDrive = clampNum(at('distort'), 0, 1) * magnitude;
      const digitalOn = at('digitalOn') >= 0.5;
      const digitalDrive = clampNum(at('digital'), 0, 1) * magnitude;
      const spaceOn = at('spaceOn') >= 0.5;
      const spaceDrive = clampNum(at('space'), 0, 1) * magnitude;
      const spaceType = Math.round(at('spaceType')) >= 1 ? 1 : 0;
      const magneticOn = at('magneticOn') >= 0.5;
      const magneticDrive = clampNum(at('magnetic'), 0, 1) * magnitude;

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const channels = Math.min(2, output.length);
      const outL = output[0];
      const outR = channels > 1 ? output[1] : null;

      const noiseActive = noiseOn && noiseDrive > 0.0005;
      const wobbleActive = wobbleOn && wobbleDrive > 0.0005;
      const distortActive = distortOn && distortDrive > 0.0005;
      const digitalActive = digitalOn && digitalDrive > 0.0005;
      const spaceActive = spaceOn && spaceDrive > 0.0005;
      const magneticActive = magneticOn && magneticDrive > 0.0005;

      const distPre = 1 + distortDrive * 14;
      const distBias = distortDrive * 0.14;
      const distBiasTanh = Math.tanh(distBias);
      const distPost = 1 / (1 + distortDrive * 2.8);

      const holdFactor = Math.max(1, Math.round(1 + digitalDrive * 28));
      const bits = Math.max(3, Math.round(16 - digitalDrive * 12));
      const quantStep = 2 / Math.pow(2, bits);
      const invStep = 1 / quantStep;

      const magFc = clampNum(14000 * Math.pow(0.075, magneticDrive), 500, sr * 0.45);
      const magCoef = 1 - Math.exp((-TAU * magFc) / sr);
      const magGain = 1 - magneticDrive * 0.55;

      let wWrite = this._wWrite;
      let wowPhase = this._wowPhase;
      let wow2Phase = this._wow2Phase;
      const wL = this._wL;
      const wR = this._wR;
      const wSize = this._wSize;
      const wMask = this._wMask;

      let rngL = this._rngL;
      let rngR = this._rngR;
      let noiseLpL = this._noiseLpL;
      let noiseLpR = this._noiseLpR;
      let clickEnvL = this._clickEnvL;
      let clickEnvR = this._clickEnvR;

      let distLpL = this._distLpL;
      let distLpR = this._distLpR;
      let holdCountL = digitalActive ? this._holdCountL : 0;
      let holdCountR = digitalActive ? this._holdCountR : 0;
      let holdValL = this._holdValL;
      let holdValR = this._holdValR;
      let magLpL = this._magLpL;
      let magLpR = this._magLpR;

      const combL = this._combL;
      const combR = this._combR;
      const combIdxL = this._combIdxL.slice();
      const combIdxR = this._combIdxR.slice();
      const combFiltL = this._combFiltL.slice();
      const combFiltR = this._combFiltR.slice();
      const apL = this._apL;
      const apR = this._apR;
      const apIdxL = this._apIdxL.slice();
      const apIdxR = this._apIdxR.slice();
      const combLenL = spaceType === 0 ? this._springCombL : this._plateCombL;
      const combLenR = spaceType === 0 ? this._springCombR : this._plateCombR;
      const apLenL = spaceType === 0 ? this._springApL : this._plateApL;
      const apLenR = spaceType === 0 ? this._springApR : this._plateApR;
      const revFb = clampNum((spaceType === 0 ? 0.74 : 0.8) + spaceDrive * 0.08, 0, 0.92);
      const revDamp = spaceType === 0 ? 0.26 : 0.38;
      const revWetGain = spaceDrive * 2.5;

      const readWobble = (buf, pos) => {
        let q = pos % wSize;
        if (q < 0) q += wSize;
        const i0 = q | 0;
        const fr = q - i0;
        const i1 = (i0 + 1) & wMask;
        const s0 = buf[i0];
        const s1 = buf[i1];
        return s0 + (s1 - s0) * fr;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = hasInput ? input[0][n] : 0;
        const rawR = hasInput && inCh > 1 ? input[1][n] : rawL;
        let curL = Number.isFinite(rawL) ? rawL : 0;
        let curR = Number.isFinite(rawR) ? rawR : 0;

        // 1) Noise: vinyl crackle/hiss or tape hiss.
        if (noiseActive) {
          rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
          const nL = rngL / 2147483648 - 1;
          rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
          const nR = rngR / 2147483648 - 1;
          if (noiseType === 0) {
            noiseLpL += 0.35 * (nL - noiseLpL);
            noiseLpR += 0.35 * (nR - noiseLpR);
            clickEnvL *= 0.955;
            clickEnvR *= 0.955;
            rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
            if (rngL / 4294967296 < 0.0007 + noiseDrive * 0.0016) {
              rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
              clickEnvL = Math.max(clickEnvL, 0.35 + 0.65 * (rngL / 4294967296));
            }
            rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
            if (rngR / 4294967296 < 0.0007 + noiseDrive * 0.0016) {
              rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
              clickEnvR = Math.max(clickEnvR, 0.35 + 0.65 * (rngR / 4294967296));
            }
            const hissL = (nL - noiseLpL) * 0.55 + noiseLpL * 0.22;
            const hissR = (nR - noiseLpR) * 0.55 + noiseLpR * 0.22;
            curL += (hissL + clickEnvL * nL * 1.2) * noiseDrive * 0.32;
            curR += (hissR + clickEnvR * nR * 1.2) * noiseDrive * 0.32;
          } else {
            noiseLpL += 0.14 * (nL - noiseLpL);
            noiseLpR += 0.14 * (nR - noiseLpR);
            curL += noiseLpL * noiseDrive * 0.55;
            curR += noiseLpR * noiseDrive * 0.55;
          }
        }

        // 2) Wobble: modulated delay line for pitch drift.
        wL[wWrite] = curL;
        wR[wWrite] = curR;
        if (wobbleActive) {
          wowPhase += 0.72 / sr;
          if (wowPhase >= 1) wowPhase -= 1;
          wow2Phase += 5.1 / sr;
          if (wow2Phase >= 1) wow2Phase -= 1;
          const mod = Math.sin(TAU * wowPhase) + 0.22 * Math.sin(TAU * wow2Phase);
          const delaySamples = Math.max(1, (0.007 + wobbleDrive * 0.006 * mod) * sr);
          const rp = wWrite - delaySamples;
          curL = readWobble(wL, rp);
          curR = readWobble(wR, rp);
        }
        wWrite = (wWrite + 1) & wMask;

        // 3) Distort: asymmetric tube saturation with a soft roll-off.
        if (distortActive) {
          let satL = (Math.tanh(curL * distPre + distBias) - distBiasTanh) * distPost;
          let satR = (Math.tanh(curR * distPre + distBias) - distBiasTanh) * distPost;
          distLpL += 0.55 * (satL - distLpL);
          distLpR += 0.55 * (satR - distLpR);
          curL = distLpL;
          curR = distLpR;
        }

        // 4) Digital: sample-rate hold and bit-depth reduction.
        if (digitalActive) {
          if (holdCountL <= 0) {
            holdValL = Math.round(curL * invStep) * quantStep;
            holdCountL = holdFactor;
          }
          holdCountL--;
          if (holdCountR <= 0) {
            holdValR = Math.round(curR * invStep) * quantStep;
            holdCountR = holdFactor;
          }
          holdCountR--;
          curL = holdValL;
          curR = holdValR;
        }

        // 5) Space: stereo spring / plate reverb.
        if (spaceActive) {
          let sumL = 0;
          let sumR = 0;
          for (let i = 0; i < 4; i++) {
            const lenL = combLenL[i];
            let idxL = combIdxL[i];
            if (idxL >= lenL) idxL = 0;
            const bufL = combL[i];
            const outL = bufL[idxL];
            const filtL = outL * (1 - revDamp) + combFiltL[i] * revDamp;
            combFiltL[i] = Number.isFinite(filtL) ? filtL : 0;
            bufL[idxL] = curL * 0.025 + combFiltL[i] * revFb;
            idxL++;
            if (idxL >= lenL) idxL = 0;
            combIdxL[i] = idxL;
            sumL += outL;

            const lenR = combLenR[i];
            let idxR = combIdxR[i];
            if (idxR >= lenR) idxR = 0;
            const bufR = combR[i];
            const outR = bufR[idxR];
            const filtR = outR * (1 - revDamp) + combFiltR[i] * revDamp;
            combFiltR[i] = Number.isFinite(filtR) ? filtR : 0;
            bufR[idxR] = curR * 0.025 + combFiltR[i] * revFb;
            idxR++;
            if (idxR >= lenR) idxR = 0;
            combIdxR[i] = idxR;
            sumR += outR;
          }
          let revL = sumL * 0.25;
          let revR = sumR * 0.25;
          for (let i = 0; i < 2; i++) {
            const lenL = apLenL[i];
            let idxL = apIdxL[i];
            if (idxL >= lenL) idxL = 0;
            const bufL = apL[i];
            const bufOutL = bufL[idxL];
            const apOutL = -revL + bufOutL;
            bufL[idxL] = revL + bufOutL * 0.5;
            idxL++;
            if (idxL >= lenL) idxL = 0;
            apIdxL[i] = idxL;
            revL = apOutL;

            const lenR = apLenR[i];
            let idxR = apIdxR[i];
            if (idxR >= lenR) idxR = 0;
            const bufR = apR[i];
            const bufOutR = bufR[idxR];
            const apOutR = -revR + bufOutR;
            bufR[idxR] = revR + bufOutR * 0.5;
            idxR++;
            if (idxR >= lenR) idxR = 0;
            apIdxR[i] = idxR;
            revR = apOutR;
          }
          if (Number.isFinite(revL)) curL += revL * revWetGain;
          if (Number.isFinite(revR)) curR += revR * revWetGain;
        }

        // 6) Magnetic: HF roll-off and volume drop.
        if (magneticActive) {
          magLpL += magCoef * (curL - magLpL);
          magLpR += magCoef * (curR - magLpR);
          curL = magLpL * magGain;
          curR = magLpR * magGain;
        }

        curL = Math.tanh(curL * 1.04) / 1.04;
        curR = Math.tanh(curR * 1.04) / 1.04;
        if (!Number.isFinite(curL)) curL = 0;
        if (!Number.isFinite(curR)) curR = 0;
        outL[n] = curL;
        if (outR) outR[n] = curR;
      }

      this._wWrite = wWrite;
      this._wowPhase = wowPhase;
      this._wow2Phase = wow2Phase;
      this._rngL = rngL;
      this._rngR = rngR;
      this._noiseLpL = noiseLpL;
      this._noiseLpR = noiseLpR;
      this._clickEnvL = clickEnvL;
      this._clickEnvR = clickEnvR;
      this._distLpL = distLpL;
      this._distLpR = distLpR;
      this._holdCountL = holdCountL;
      this._holdCountR = holdCountR;
      this._holdValL = holdValL;
      this._holdValR = holdValR;
      this._magLpL = magLpL;
      this._magLpR = magLpR;
      this._combIdxL = combIdxL;
      this._combIdxR = combIdxR;
      this._combFiltL = combFiltL;
      this._combFiltR = combFiltR;
      this._apIdxL = apIdxL;
      this._apIdxR = apIdxR;
      this._blocks++;
    }
  }

  if (!ModuleScope.PocketProdRetroColoristProcessor) {
    ModuleScope.PocketProdRetroColoristProcessor = PocketProdRetroColoristProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdRetroColoristProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdRetroColoristProcessor;
};

class PocketProdRetroColoristNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getRetroColoristProcessor, moduleId);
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

const MODULE_DEFS = [
  { id: 'noise', title: 'Noise', sub: 'Vinyl / tape hiss', color: '#fbbf24', typeId: 'noiseType', typeChoices: ['Vinyl', 'Tape'] },
  { id: 'wobble', title: 'Wobble', sub: 'LFO pitch drift', color: '#38bdf8' },
  { id: 'distort', title: 'Distort', sub: 'Tube saturation', color: '#fb7185' },
  { id: 'digital', title: 'Digital', sub: 'Sample / bit crush', color: '#a78bfa' },
  { id: 'space', title: 'Space', sub: 'Spring / plate reverb', color: '#5ce1b9', typeId: 'spaceType', typeChoices: ['Spring', 'Plate'] },
  { id: 'magnetic', title: 'Magnetic', sub: 'Tape volume drop', color: '#94a3b8' },
];

export default class PocketProdRetroColoristPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdRetroColoristNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdRetroColoristNode(this);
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
      console.warn('Retro Colorist GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id) => {
      const val = values[id]?.value;
      return Number.isFinite(val) ? val : infos.get(id)?.defaultValue ?? 0;
    };
    const send = (id, value) => {
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };

    const plate = createFaceplate({
      title: 'Retro Colorist',
      subtitle: '6-MODULE RACK',
      tagline: 'Six color-coded lo-fi modules in a serial rack strip. Flip the glowing bypass switches to build the chain.',
      accent: ACCENT,
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'VHS Nostalgia', values: { magnitude: 0.72, noiseOn: 1, noise: 0.4, noiseType: 1, wobbleOn: 1, wobble: 0.55, distortOn: 1, distort: 0.3, digitalOn: 1, digital: 0.3, spaceOn: 0, space: 0.25, spaceType: 1, magneticOn: 1, magnetic: 0.45 } },
        { name: 'Dusty Vinyl 1970', values: { magnitude: 0.62, noiseOn: 1, noise: 0.55, noiseType: 0, wobbleOn: 1, wobble: 0.3, distortOn: 1, distort: 0.2, digitalOn: 0, digital: 0.1, spaceOn: 0, space: 0.2, spaceType: 0, magneticOn: 1, magnetic: 0.3 } },
        { name: 'Vinyl Warmth', values: { magnitude: 0.55, noiseOn: 1, noise: 0.35, noiseType: 0, wobbleOn: 1, wobble: 0.22, distortOn: 1, distort: 0.22, digitalOn: 0, digital: 0.15, spaceOn: 0, space: 0.25, spaceType: 0, magneticOn: 1, magnetic: 0.28 } },
        { name: 'Cassette Haze', values: { magnitude: 0.72, noiseOn: 1, noise: 0.38, noiseType: 1, wobbleOn: 1, wobble: 0.5, distortOn: 1, distort: 0.35, digitalOn: 1, digital: 0.15, spaceOn: 1, space: 0.35, spaceType: 0, magneticOn: 1, magnetic: 0.4 } },
        { name: 'Lo-Fi Radio', values: { magnitude: 0.8, noiseOn: 1, noise: 0.25, noiseType: 1, wobbleOn: 0, wobble: 0.15, distortOn: 1, distort: 0.6, digitalOn: 1, digital: 0.5, spaceOn: 0, space: 0.15, spaceType: 1, magneticOn: 1, magnetic: 0.3 } },
        { name: 'Broken VHS', values: { magnitude: 0.88, noiseOn: 1, noise: 0.55, noiseType: 1, wobbleOn: 1, wobble: 0.8, distortOn: 1, distort: 0.45, digitalOn: 1, digital: 0.6, spaceOn: 1, space: 0.55, spaceType: 1, magneticOn: 1, magnetic: 0.55 } },
        { name: 'Bedroom Pop', values: { magnitude: 0.5, noiseOn: 0, noise: 0.2, noiseType: 0, wobbleOn: 1, wobble: 0.22, distortOn: 1, distort: 0.18, digitalOn: 0, digital: 0.12, spaceOn: 1, space: 0.4, spaceType: 1, magneticOn: 0, magnetic: 0.15 } },
        { name: 'Cassette Demo', values: { magnitude: 0.66, noiseOn: 1, noise: 0.45, noiseType: 1, wobbleOn: 1, wobble: 0.42, distortOn: 1, distort: 0.4, digitalOn: 0, digital: 0.12, spaceOn: 0, space: 0.2, spaceType: 0, magneticOn: 1, magnetic: 0.38 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.08) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(245,158,11,0.2), transparent 56%), linear-gradient(160deg, #241b12 0%, #0d0a07 50%, #1a130d 100%)';

    ensureGuiStyles(
      'pp-rc-style',
      `.pp-rc-card{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px 12px;border-radius:11px;border:1px solid rgba(255,255,255,0.09);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.22));overflow:hidden;transition:border-color 140ms ease, box-shadow 140ms ease, background 140ms ease;}
.pp-rc-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--rc-color);opacity:0.6;box-shadow:0 0 8px var(--rc-color);}
.pp-rc-card.is-on{border-color:var(--rc-color);background:linear-gradient(180deg, color-mix(in srgb, var(--rc-color) 13%, rgba(255,255,255,0.04)), rgba(0,0,0,0.24));box-shadow:0 0 16px color-mix(in srgb, var(--rc-color) 28%, transparent), inset 0 1px 0 rgba(255,255,255,0.12);}
.pp-rc-card.is-on::before{opacity:1;}
.pp-rc-head{display:flex;align-items:center;gap:5px;min-width:0;}
.pp-rc-led{width:6px;height:6px;border-radius:50%;flex:none;background:#3b332b;}
.pp-rc-title{font-size:10.5px;font-weight:700;letter-spacing:0.03em;color:#d9cdbd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
.pp-rc-sub{font-size:7.5px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#8f8172;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-rc-knobwrap{display:flex;align-items:center;justify-content:center;min-width:0;}
.pp-rc-master{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;min-width:0;padding:8px 10px;}
.pp-rc-master-knob{flex:0 0 auto;width:78px;}
.pp-rc-master-text{flex:1 1 140px;min-width:0;display:flex;flex-direction:column;gap:3px;}
.pp-rc-master-title{font-size:9px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#fbbf24;}
.pp-rc-master-desc{font-size:8.5px;line-height:1.4;color:#9c8f80;}
.pp-rc-chain{display:flex;flex-wrap:wrap;gap:3px 4px;margin-top:3px;}
.pp-rc-chip{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.05em;padding:2px 4px;border-radius:4px;border:1px solid rgba(255,255,255,0.08);color:#7a6e61;background:rgba(0,0,0,0.2);white-space:nowrap;}
.pp-rc-reel{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(245,158,11,0.28);background:#0b0705;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 18px rgba(0,0,0,0.42);}`,
    );

    const controlMap = new Map();
    let curMagnitude = initial('magnitude');
    const moduleState = {};
    MODULE_DEFS.forEach((def) => {
      moduleState[def.id] = {
        on: initial(`${def.id}On`) >= 0.5,
        choice: def.typeId ? Math.max(0, Math.min(1, Math.round(initial(def.typeId)))) : 0,
      };
    });

    // Animated tape reels + CRT scanline shimmer canvas.
    const reelCanvas = document.createElement('canvas');
    reelCanvas.width = 480;
    reelCanvas.height = 148;
    reelCanvas.className = 'pp-rc-reel';
    reelCanvas.setAttribute('aria-label', 'Retro Colorist spinning tape reels and CRT scanline shimmer');
    body.appendChild(reelCanvas);
    const rctx = reelCanvas.getContext('2d');
    let reelRaf = 0;
    let reelAlive = true;
    let reelClock = 0;
    let leftReel = 0.4;
    let rightReel = 1.1;
    let lastReelNow = performance.now();

    const drawReel = (cx, cy, radius, angle, color, packRatio) => {
      rctx.save();
      rctx.translate(cx, cy);
      rctx.rotate(angle);
      const pack = rctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius);
      pack.addColorStop(0, '#2a1b0d');
      pack.addColorStop(0.7, '#6b4a26');
      pack.addColorStop(1, '#24160a');
      rctx.fillStyle = pack;
      rctx.beginPath();
      rctx.arc(0, 0, radius, 0, Math.PI * 2);
      rctx.fill();
      rctx.strokeStyle = color;
      rctx.globalAlpha = 0.75;
      rctx.lineWidth = 1.6;
      rctx.beginPath();
      rctx.arc(0, 0, radius, 0, Math.PI * 2);
      rctx.stroke();
      rctx.globalAlpha = 1;
      // Tape pack ring that makes rotation readable.
      rctx.strokeStyle = 'rgba(245,158,11,0.22)';
      rctx.lineWidth = radius * 0.12;
      rctx.beginPath();
      rctx.arc(0, 0, radius * (0.58 + packRatio * 0.16), 0, Math.PI * 2);
      rctx.stroke();
      // Hub.
      rctx.fillStyle = '#f5e7cf';
      rctx.beginPath();
      rctx.arc(0, 0, radius * 0.38, 0, Math.PI * 2);
      rctx.fill();
      rctx.fillStyle = '#1c1208';
      rctx.beginPath();
      rctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
      rctx.fill();
      // Six spokes.
      rctx.strokeStyle = color;
      rctx.lineWidth = Math.max(2, radius * 0.075);
      rctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        rctx.beginPath();
        rctx.moveTo(Math.cos(a) * radius * 0.36, Math.sin(a) * radius * 0.36);
        rctx.lineTo(Math.cos(a) * radius * 0.68, Math.sin(a) * radius * 0.68);
        rctx.stroke();
      }
      // Strobe tooth marks.
      rctx.fillStyle = '#160d06';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6 + Math.PI / 6;
        rctx.beginPath();
        rctx.arc(Math.cos(a) * radius * 0.54, Math.sin(a) * radius * 0.54, radius * 0.065, 0, Math.PI * 2);
        rctx.fill();
      }
      rctx.fillStyle = color;
      rctx.beginPath();
      rctx.arc(0, 0, radius * 0.11, 0, Math.PI * 2);
      rctx.fill();
      rctx.restore();
    };

    const drawReelScene = (now) => {
      if (!reelAlive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastReelNow) / 1000 || 0.016));
      lastReelNow = now;
      reelClock += dt;
      const audio = getReactiveAudio(node);
      const energy = Math.max(audio.level, audio.peak * 0.8);
      // Reels spin subtly, speeding up on audio peaks.
      leftReel += dt * (1.55 + energy * 1.4 + Math.sin(reelClock * 1.3) * 0.12);
      rightReel += dt * (1.85 + energy * 1.7 + Math.sin(reelClock * 1.1 + 0.8) * 0.1);
      const w = reelCanvas.width;
      const h = reelCanvas.height;
      if (!rctx) { reelRaf = requestAnimationFrame(drawReelScene); return; }
      rctx.clearRect(0, 0, w, h);
      const bg = rctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1a120b');
      bg.addColorStop(0.5, '#0c0805');
      bg.addColorStop(1, '#140d08');
      rctx.fillStyle = bg;
      rctx.fillRect(0, 0, w, h);
      // Warm CRT phosphor glow.
      const phosphor = rctx.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.62);
      phosphor.addColorStop(0, `rgba(245,158,11,${0.12 + energy * 0.14})`);
      phosphor.addColorStop(0.55, 'rgba(56,189,248,0.05)');
      phosphor.addColorStop(1, 'rgba(0,0,0,0)');
      rctx.fillStyle = phosphor;
      rctx.fillRect(0, 0, w, h);

      const cy = h * 0.5;
      const radius = Math.min(h * 0.33, 46);
      const lx = w * 0.26;
      const rx = w * 0.74;
      // Tape ribbon.
      const ribbonY = cy + radius * 0.56;
      rctx.strokeStyle = '#5a3c22';
      rctx.lineWidth = 4;
      rctx.beginPath();
      rctx.moveTo(lx, ribbonY);
      rctx.lineTo(rx, ribbonY);
      rctx.stroke();
      rctx.strokeStyle = 'rgba(251,191,36,0.35)';
      rctx.lineWidth = 1;
      rctx.beginPath();
      rctx.moveTo(lx, ribbonY - 1.2);
      rctx.lineTo(rx, ribbonY - 1.2);
      rctx.stroke();
      // Tape head and capstan.
      rctx.fillStyle = '#cbd5e1';
      rctx.fillRect(w * 0.5 - 20, ribbonY + 1, 40, 13);
      rctx.fillStyle = '#1c1208';
      rctx.fillRect(w * 0.5 - 10, ribbonY + 4, 6, 6);
      rctx.fillRect(w * 0.5 + 4, ribbonY + 4, 6, 6);
      rctx.fillStyle = '#fbbf24';
      rctx.beginPath();
      rctx.arc(w * 0.5, ribbonY + 7, 2.2, 0, Math.PI * 2);
      rctx.fill();

      // Reel halos glow with audio.
      for (const [x, col] of [[lx, '#fbbf24'], [rx, '#38bdf8']]) {
        if (energy > 0.02) {
          rctx.save();
          rctx.shadowColor = col;
          rctx.shadowBlur = 8 + audio.spring * 16;
          rctx.strokeStyle = col;
          rctx.globalAlpha = 0.25 + energy * 0.45;
          rctx.lineWidth = 1.5 + Math.min(2.5, audio.spring * 2);
          rctx.beginPath();
          rctx.arc(x, cy, radius + 4, 0, Math.PI * 2);
          rctx.stroke();
          rctx.restore();
        }
      }
      drawReel(lx, cy, radius, leftReel, '#fbbf24', 0.5 + 0.35 * Math.sin(leftReel * 0.07));
      drawReel(rx, cy, radius, rightReel, '#38bdf8', 0.5 - 0.35 * Math.sin(rightReel * 0.06));

      // CRT scanline shimmer with rolling bright band and flicker.
      const scanGap = 4;
      for (let y = 0.5; y < h; y += scanGap) {
        rctx.fillStyle = 'rgba(0,0,0,0.28)';
        rctx.fillRect(0, y, w, 1.5);
      }
      const rollY = (reelClock * (34 + energy * 80)) % (h + 40) - 20;
      const roll = rctx.createLinearGradient(0, rollY - 16, 0, rollY + 16);
      roll.addColorStop(0, 'rgba(255,255,255,0)');
      roll.addColorStop(0.5, `rgba(255,236,190,${0.1 + energy * 0.22})`);
      roll.addColorStop(1, 'rgba(255,255,255,0)');
      rctx.fillStyle = roll;
      rctx.fillRect(0, rollY - 16, w, 32);
      const shimmer = 0.03 + 0.035 * Math.sin(reelClock * 9.2) + energy * 0.07;
      rctx.fillStyle = `rgba(251,191,36,${Math.max(0, shimmer).toFixed(3)})`;
      rctx.fillRect(0, 0, w, h);
      // RGB phosphor edge fringe.
      rctx.fillStyle = 'rgba(56,189,248,0.08)';
      rctx.fillRect(0, 0, 3, h);
      rctx.fillStyle = 'rgba(251,113,133,0.07)';
      rctx.fillRect(w - 3, 0, 3, h);
      // Readout labels.
      rctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
      rctx.textBaseline = 'top';
      rctx.fillStyle = '#fbbf24';
      rctx.textAlign = 'left';
      rctx.fillText('TAPE TRANSPORT · CRT', 12, 9);
      rctx.textAlign = 'right';
      rctx.fillStyle = 'rgba(253,186,116,0.8)';
      rctx.fillText(`${energy > 0.03 ? 'SIGNAL' : 'STANDBY'} · ${Math.round(energy * 100)}%`, w - 12, 9);
      reelRaf = requestAnimationFrame(drawReelScene);
    };
    reelRaf = requestAnimationFrame(drawReelScene);

    // Master magnitude rack panel.
    if (infos.get('magnitude')) infos.get('magnitude').format = (v) => `${Math.round(v * 100)}%`;
    const masterPanel = createPanel('pp-rc-master');
    const masterKnob = createKnob(node, infos.get('magnitude'), curMagnitude, {
      accent: '#fbbf24',
      size: 64,
      cap: 'bakelite',
      label: 'Magnitude',
    });
    masterKnob.el.classList.add('pp-rc-master-knob');
    const masterText = document.createElement('div');
    masterText.className = 'pp-rc-master-text';
    const masterTitle = document.createElement('span');
    masterTitle.className = 'pp-rc-master-title';
    masterTitle.textContent = 'Master Magnitude';
    const masterDesc = document.createElement('span');
    masterDesc.className = 'pp-rc-master-desc';
    masterDesc.textContent = 'Global wet amount across all six color modules.';
    const chain = document.createElement('div');
    chain.className = 'pp-rc-chain';
    const chipEls = new Map();
    MODULE_DEFS.forEach((def) => {
      const chip = document.createElement('span');
      chip.className = 'pp-rc-chip';
      chip.textContent = def.title.toUpperCase();
      chipEls.set(def.id, chip);
      chain.appendChild(chip);
    });
    masterText.append(masterTitle, masterDesc, chain);
    masterPanel.append(masterKnob.el, masterText);
    body.appendChild(masterPanel);
    controlMap.set('magnitude', { kind: 'knob', knob: masterKnob });

    const grid = createGrid(2, { gap: '6px', narrowCols: 1 });
    MODULE_DEFS.forEach((def) => {
      const state = moduleState[def.id];
      const card = createPanel('pp-rc-card');
      card.style.setProperty('--rc-color', def.color);
      card.setAttribute('aria-label', `${def.title} module`);

      const head = document.createElement('div');
      head.className = 'pp-rc-head';
      const led = document.createElement('span');
      led.className = 'pp-rc-led';
      const title = document.createElement('span');
      title.className = 'pp-rc-title';
      title.textContent = def.title;
      head.append(led, title);

      const sub = document.createElement('span');
      sub.className = 'pp-rc-sub';
      sub.textContent = def.sub;

      const bypass = createSwitch('Bypass', ['Bypass', 'Active'], state.on ? 1 : 0, {
        accent: def.color,
        ariaLabel: `${def.title} bypass`,
        node,
        paramId: `${def.id}On`,
        defaultIndex: Math.round(infos.get(`${def.id}On`)?.defaultValue ?? 1),
        onChange: (index) => {
          moduleState[def.id].on = index === 1;
          send(`${def.id}On`, index);
          paintCard();
          paintChips();
        },
      });

      card.append(head, sub, bypass.el);
      controlMap.set(`${def.id}On`, { kind: 'switch', sw: bypass, def });

      const amountInfo = infos.get(def.id);
      if (amountInfo) {
        const amountKnob = createKnob(node, amountInfo, initial(def.id), {
          accent: def.color,
          size: 50,
          cap: 'obsidian',
          label: 'Amount',
          format: (v) => `${Math.round(v * 100)}%`,
        });
        const knobWrap = document.createElement('div');
        knobWrap.className = 'pp-rc-knobwrap';
        knobWrap.appendChild(amountKnob.el);
        card.appendChild(knobWrap);
        controlMap.set(def.id, { kind: 'knob', knob: amountKnob });
      }

      if (def.typeId && infos.get(def.typeId)) {
        const choices = infos.get(def.typeId).choices && infos.get(def.typeId).choices.length ? infos.get(def.typeId).choices : def.typeChoices || [];
        const row = createButtonRow(choices, state.choice, {
          accent: def.color,
          variant: 'key',
          columns: Math.max(2, choices.length),
          ariaLabel: `${def.title} type`,
          node,
          paramId: def.typeId,
          defaultIndex: Math.round(infos.get(def.typeId)?.defaultValue ?? 0),
          onChange: (index) => {
            moduleState[def.id].choice = index;
            send(def.typeId, index);
            updateChips();
          },
        });
        card.appendChild(row.el);
        controlMap.set(def.typeId, { kind: 'row', row, def });
      }

      const paintCard = () => {
        const on = moduleState[def.id].on;
        card.classList.toggle('is-on', on);
        led.style.background = on ? def.color : '#3b332b';
        led.style.boxShadow = on ? `0 0 8px ${def.color}` : 'none';
        title.style.color = on ? '#fff7ed' : '#b8aa9c';
      };
      const paintChips = () => {
        MODULE_DEFS.forEach((d) => {
          const chip = chipEls.get(d.id);
          if (!chip) return;
          const on = moduleState[d.id].on;
          chip.style.color = on ? '#fff3dc' : '#7a6e61';
          chip.style.borderColor = on ? d.color : 'rgba(255,255,255,0.08)';
          chip.style.background = on ? 'color-mix(in srgb, ' + d.color + ' 16%, transparent)' : 'rgba(0,0,0,0.2)';
        });
      };
      card.paintCard = paintCard;
      grid.appendChild(card);
      paintCard();
    });
    const updateChips = () => {
      MODULE_DEFS.forEach((d) => {
        const chip = chipEls.get(d.id);
        if (!chip) return;
        const on = moduleState[d.id].on;
        chip.style.color = on ? '#fff3dc' : '#7a6e61';
        chip.style.borderColor = on ? d.color : 'rgba(255,255,255,0.08)';
        chip.style.background = on ? 'color-mix(in srgb, ' + d.color + ' 16%, transparent)' : 'rgba(0,0,0,0.2)';
      });
    };
    body.appendChild(grid);
    updateChips();

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const entry = controlMap.get(data.id);
      if (!entry) return;
      if (entry.kind === 'knob') {
        entry.knob.setFromCode(value);
        if (data.id === 'magnitude') curMagnitude = value;
      } else if (entry.kind === 'switch') {
        const on = value >= 0.5;
        moduleState[entry.def.id].on = on;
        entry.sw.setIndex(on ? 1 : 0);
        const card = entry.sw.el.closest('.pp-rc-card');
        if (card) {
          card.classList.toggle('is-on', on);
          const def = entry.def;
          const led = card.querySelector('.pp-rc-led');
          const title = card.querySelector('.pp-rc-title');
          if (led) {
            led.style.background = on ? def.color : '#3b332b';
            led.style.boxShadow = on ? `0 0 8px ${def.color}` : 'none';
          }
          if (title) title.style.color = on ? '#fff7ed' : '#b8aa9c';
        }
        updateChips();
      } else if (entry.kind === 'row') {
        const index = Math.max(0, Math.min(1, Math.round(value)));
        moduleState[entry.def.id].choice = index;
        entry.row.setIndex(index);
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    root.disconnectGui = () => {
      reelAlive = false;
      cancelAnimationFrame(reelRaf);
      node.removeEventListener('wam-automation', onAutomation);
    };
    return root;
  }

  destroyGui(gui) {
    if (gui && typeof gui.disconnectGui === 'function') gui.disconnectGui();
    if (gui && typeof gui.remove === 'function') gui.remove();
  }
}
