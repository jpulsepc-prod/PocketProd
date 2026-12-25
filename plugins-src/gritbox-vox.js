/**
 * PocketProd gritBox Vox - local WAM 2.0 underground lo-fi and aggressive vocal colour unit.
 * Signal path: asymmetric tube/transistor preamp saturation -> telephone/radio bandpass ->
 * switchable bit-depth / sample-rate crush -> filtered slapback delay, with a dry/wet mix
 * and a compact grungy LED pedal GUI.
 * Source for /plugins/gritbox-vox/index.js. Bundled with @webaudiomodules/sdk by scripts/build-plugins.mjs.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb923c';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.gritbox-vox',
  name: 'PocketProd gritBox Vox',
  vendor: 'PocketProd.',
  description: 'Underground lo-fi vocal colour: preamp saturation, radio bandpass, crush toggle and slapback delay.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vocal', 'lofi', 'saturation', 'bitcrush', 'slapback', 'radio'],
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
const getGritboxVoxProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;

  const SLAPBACK_SECONDS = 0.095;

  class PocketProdGritboxVoxProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
      this._dcX = [0, 0];
      this._dcY = [0, 0];
      this._ic1 = [0, 0];
      this._ic2 = [0, 0];
      this._holdCount = [0, 0];
      this._holdValue = [0, 0];
      this._delay = [null, null];
      this._delayLen = 0;
      this._writeIdx = 0;
      this._fbLp = [0, 0];
      this._level = 0;
      this._clip = 0;
    }

    _generateWamParameterInfo() {
      return {
        drive: new WamParameterInfo('drive', { type: 'float', label: 'Drive', defaultValue: 0.45, minValue: 0, maxValue: 1, units: '' }),
        tone: new WamParameterInfo('tone', { type: 'float', label: 'Tone / Bandpass', defaultValue: 1200, minValue: 200, maxValue: 5000, exponent: 0.5, units: 'Hz' }),
        crunch: new WamParameterInfo('crunch', { type: 'float', label: 'Crunch', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        crush: new WamParameterInfo('crush', { type: 'boolean', label: 'Crush Toggle', defaultValue: 0, minValue: 0, maxValue: 1, discreteStep: 1 }),
        slapback: new WamParameterInfo('slapback', { type: 'float', label: 'Slapback', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 1, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      this._blocks = 0;
      this._dcX = [0, 0];
      this._dcY = [0, 0];
      this._ic1 = [0, 0];
      this._ic2 = [0, 0];
      this._holdCount = [0, 0];
      this._holdValue = [0, 0];
      this._delayLen = Math.ceil(worklet.sampleRate * (SLAPBACK_SECONDS + 0.03));
      this._delay = [new Float32Array(this._delayLen), new Float32Array(this._delayLen)];
      this._writeIdx = 0;
      this._fbLp = [0, 0];
      this._level = 0;
      this._clip = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = worklet.sampleRate;
      const p = this._parameterInterpolators;
      const v = (id) => p[id].values[startSample];
      const drive = Math.max(0, Math.min(1, v('drive')));
      const tone = Math.max(200, Math.min(5000, v('tone')));
      const crunch = Math.max(0, Math.min(1, v('crunch')));
      const crushOn = v('crush') >= 0.5;
      const slapback = Math.max(0, Math.min(1, v('slapback')));
      const mix = Math.max(0, Math.min(1, v('mix')));

      const hasInput = Boolean(input && input.length > 0);
      const channels = Math.min(2, output.length);

      // Stage 1: asymmetric tube/transistor preamp.
      const preGain = 1 + drive * 18;
      const postGain = 1 / (1 + drive * 4.2);
      const bias = 0.06 + drive * 0.14 + crunch * 0.05;
      const biasOffset = Math.tanh(bias);
      const hardBlend = crunch * 0.45;
      const softBlend = 1 - hardBlend;
      const dcCoef = Math.exp((-2 * Math.PI * 22) / sr);

      // Stage 2: resonant 2-pole state-variable bandpass ("radio").
      const q = 1.15 + drive * 1.1 + crunch * 2.2;
      const k = 1 / q;
      const fc = Math.min(sr * 0.42, Math.max(60, tone));
      const g = Math.tan((Math.PI * fc) / sr);
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      const bpNorm = k;

      // Stage 3: bit-depth and sample-rate crush.
      const bits = Math.max(2, Math.round(16 - crunch * 11));
      const quantStep = 2 / Math.pow(2, bits);
      const invStep = 1 / quantStep;
      const holdFactor = Math.max(1, Math.round(1 + crunch * 24));

      // Stage 4: filtered slapback delay (~95 ms).
      const delayLen = this._delayLen;
      const delaySamples = Math.min(delayLen - 2, Math.max(1, Math.round(sr * SLAPBACK_SECONDS)));
      const fb = 0.2;
      const fbCoef = 1 - Math.exp((-2 * Math.PI * 2800) / sr);
      const echoAmt = slapback * 0.55;
      const bufL = this._delay[0];
      const bufR = this._delay[1];

      let dcXL = this._dcX[0];
      let dcYL = this._dcY[0];
      let dcXR = this._dcX[1];
      let dcYR = this._dcY[1];
      let ic1L = this._ic1[0];
      let ic2L = this._ic2[0];
      let ic1R = this._ic1[1];
      let ic2R = this._ic2[1];
      let holdCountL = this._holdCount[0];
      let holdCountR = this._holdCount[1];
      let holdValueL = this._holdValue[0];
      let holdValueR = this._holdValue[1];
      let fbLpL = this._fbLp[0];
      let fbLpR = this._fbLp[1];
      let writeIdx = this._writeIdx;

      let clipSum = 0;
      let peak = 0;

      for (let n = startSample; n < endSample; n++) {
        const dryL = hasInput ? input[0][n] : 0;
        const dryR = hasInput && input.length > 1 ? input[1][n] : dryL;
        const inL = dryL;
        const inR = dryR;

        // --- Stage 1: preamp saturation ---
        const preL = inL * preGain + bias;
        const preR = inR * preGain + bias;
        const absPre = Math.max(Math.abs(preL), Math.abs(preR));
        if (absPre > 1) clipSum += Math.min(1, absPre - 1);
        let satL;
        let satR;
        if (crunch > 0.0001) {
          const softL = Math.tanh(preL) - biasOffset;
          const softR = Math.tanh(preR) - biasOffset;
          const hardL = Math.max(-1, Math.min(1, preL * 1.6 - 0.08));
          const hardR = Math.max(-1, Math.min(1, preR * 1.6 - 0.08));
          satL = softL * softBlend + hardL * hardBlend;
          satR = softR * softBlend + hardR * hardBlend;
        } else {
          satL = Math.tanh(preL) - biasOffset;
          satR = Math.tanh(preR) - biasOffset;
        }
        satL *= postGain;
        satR *= postGain;
        // DC blocker after asymmetric clipping: y[n] = x[n] - x[n-1] + R * y[n-1].
        const hpL = satL - dcXL + dcCoef * dcYL;
        dcXL = satL;
        dcYL = hpL;
        const hpR = satR - dcXR + dcCoef * dcYR;
        dcXR = satR;
        dcYR = hpR;

        // --- Stage 2: radio bandpass ---
        let v3 = hpL - ic2L;
        let v1 = a1 * ic1L + a2 * v3;
        let v2 = ic2L + a2 * ic1L + a3 * v3;
        ic1L = 2 * v1 - ic1L;
        ic2L = 2 * v2 - ic2L;
        const bpL = v1 * bpNorm;

        v3 = hpR - ic2R;
        v1 = a1 * ic1R + a2 * v3;
        v2 = ic2R + a2 * ic1R + a3 * v3;
        ic1R = 2 * v1 - ic1R;
        ic2R = 2 * v2 - ic2R;
        const bpR = v1 * bpNorm;

        // --- Stage 3: sample-hold + bit crusher (switchable) ---
        let wetL = bpL;
        let wetR = bpR;
        if (crushOn) {
          if (holdCountL <= 0) {
            holdValueL = Math.round(bpL * invStep) * quantStep;
            holdCountL = holdFactor;
          }
          holdCountL--;
          if (holdCountR <= 0) {
            holdValueR = Math.round(bpR * invStep) * quantStep;
            holdCountR = holdFactor;
          }
          holdCountR--;
          wetL = holdValueL;
          wetR = holdValueR;
        }

        // --- Stage 4: filtered slapback delay with slight stereo cross-feed ---
        let readIdx = writeIdx - delaySamples;
        if (readIdx < 0) readIdx += delayLen;
        const rawL = bufL[readIdx];
        const rawR = bufR[readIdx];
        const tapL = rawL * 0.88 + rawR * 0.12;
        const tapR = rawR * 0.88 + rawL * 0.12;
        fbLpL += fbCoef * (tapL - fbLpL);
        fbLpR += fbCoef * (tapR - fbLpR);
        // Guard the feedback path against runaway NaN or huge values.
        if (!Number.isFinite(wetL)) wetL = 0;
        if (!Number.isFinite(wetR)) wetR = 0;
        if (!Number.isFinite(fbLpL)) fbLpL = 0;
        if (!Number.isFinite(fbLpR)) fbLpR = 0;
        bufL[writeIdx] = wetL + Math.max(-2, Math.min(2, fbLpL)) * fb;
        bufR[writeIdx] = wetR + Math.max(-2, Math.min(2, fbLpR)) * fb;
        writeIdx++;
        if (writeIdx >= delayLen) writeIdx = 0;

        const sumL = wetL + tapL * echoAmt;
        const sumR = wetR + tapR * echoAmt;

        // Soft limiter + dry/wet blend.
        const limL = Math.tanh(sumL * 1.15) / 1.15;
        const limR = Math.tanh(sumR * 1.15) / 1.15;
        let outL = dryL * (1 - mix) + limL * mix;
        let outR = dryR * (1 - mix) + limR * mix;
        if (!Number.isFinite(outL)) outL = 0;
        if (!Number.isFinite(outR)) outR = 0;
        const absMax = Math.max(Math.abs(outL), Math.abs(outR));
        if (absMax > peak) peak = absMax;

        if (channels > 0) output[0][n] = outL;
        if (channels > 1) output[1][n] = outR;
      }

      this._dcX[0] = dcXL;
      this._dcY[0] = dcYL;
      this._dcX[1] = dcXR;
      this._dcY[1] = dcYR;
      this._ic1[0] = ic1L;
      this._ic2[0] = ic2L;
      this._ic1[1] = ic1R;
      this._ic2[1] = ic2R;
      this._holdCount[0] = holdCountL;
      this._holdCount[1] = holdCountR;
      this._holdValue[0] = holdValueL;
      this._holdValue[1] = holdValueR;
      this._fbLp[0] = fbLpL;
      this._fbLp[1] = fbLpR;
      this._writeIdx = writeIdx;

      // Meter smoothing (fast attack, slow release) using block-level sums.
      const blockLen = Math.max(1, endSample - startSample);
      const blockPeak = Math.min(1, peak);
      const blockClip = Math.min(1, clipSum / blockLen);
      this._level += (blockPeak > this._level ? 0.4 : 0.08) * (blockPeak - this._level);
      this._clip += (blockClip > this._clip ? 0.35 : 0.06) * (blockClip - this._clip);

      this._blocks++;
      if (this._blocks >= 6) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              level: this._level,
              clipped: Math.max(this._clip, crushOn ? 0.25 : 0),
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdGritboxVoxProcessor) {
    ModuleScope.PocketProdGritboxVoxProcessor = PocketProdGritboxVoxProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdGritboxVoxProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdGritboxVoxProcessor;
};

class PocketProdGritboxVoxNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getGritboxVoxProcessor, moduleId);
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
    this._meterState = { level: 0, clipped: 0 };
    this.port.addEventListener('message', (event) => {
      const data = event.data;
      if (data && data.__ppMeter) {
        this._meterState = data.__ppMeter;
      }
    });
  }

  getMeterState() {
    return this._meterState;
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

export default class PocketProdGritboxVoxPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdGritboxVoxNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdGritboxVoxNode(this);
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
      console.warn('gritBox Vox GUI could not read parameters', err);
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
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
    const ACCENT = '#fb923c';

    const plate = createFaceplate({
      title: 'gritBox Vox',
      subtitle: 'VOCAL COLOUR UNIT',
      tagline: 'Underground vocal colour with preamp grit, radio bandpass, crush and slapback.',
      accent: ACCENT,
      variant: 'console',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Telephone Radio Vox', values: { drive: 0.6, tone: 1400, crunch: 0.55, crush: 1, slapback: 0.12, mix: 1 } },
        { name: 'Distorted Rage Ad-Lib', values: { drive: 0.95, tone: 800, crunch: 0.9, crush: 1, slapback: 0.3, mix: 1 } },
        { name: 'Natural Emo Rap', values: { drive: 0.22, tone: 2600, crunch: 0.18, crush: 0, slapback: 0.1, mix: 0.8 } },
        { name: 'Clean Pop Polish', values: { drive: 0.15, tone: 3200, crunch: 0.1, crush: 0, slapback: 0.06, mix: 0.75 } },
        { name: 'Lo-Fi Emo Rap', values: { drive: 0.5, tone: 1100, crunch: 0.45, crush: 1, slapback: 0.45, mix: 0.95 } },
        { name: 'Cassette Demo Vox', values: { drive: 0.38, tone: 1800, crunch: 0.32, crush: 0, slapback: 0.22, mix: 0.9 } },
        { name: '808 Speaker Grime', values: { drive: 0.72, tone: 650, crunch: 0.72, crush: 1, slapback: 0.28, mix: 1 } },
        { name: 'Broken Radio', values: { drive: 0.55, tone: 450, crunch: 0.6, crush: 1, slapback: 0.1, mix: 1 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-gbv');
    root.style.background = 'radial-gradient(120% 90% at 18% 0%, rgba(251,146,60,0.22), transparent 56%), radial-gradient(90% 75% at 88% 0%, rgba(234,88,12,0.13), transparent 58%), linear-gradient(160deg, #2a1b12 0%, #130d09 52%, #1d120b 100%)';
    root.style.borderColor = 'rgba(251,146,60,0.3)';
    root.style.setProperty('--wgk-ink', '#fff5ea');
    root.style.setProperty('--wgk-ink-soft', '#c4a78f');
    root.style.setProperty('--wgk-line', 'rgba(251,146,60,0.22)');
    root.style.setProperty('--wgk-inset', 'rgba(9,6,4,0.46)');
    root.style.setProperty('--wgk-value-bg', 'rgba(10,6,3,0.84)');

    ensureGuiStyles(
      'pp-gbv-style',
      `.pp-gbv::before{display:none !important;}
.pp-gbv .pp-wgk-tagline{color:#d2b39a;}
.pp-gbv-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.34);background:#0e0906;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-gbv-mascot{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.36);background:#110a06;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-gbv-chain{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0;padding:5px 6px;border-radius:9px;border:1px solid rgba(251,146,60,0.2);background:rgba(0,0,0,0.3);}
.pp-gbv-pill{flex:1 1 auto;text-align:center;padding:5px 4px;border-radius:6px;border:1px solid rgba(255,255,255,0.07);background:rgba(255,255,255,0.025);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.06em;color:#8b7361;white-space:nowrap;transition:all 120ms linear;}
.pp-gbv-pill[data-on="true"]{border-color:rgba(251,146,60,0.42);background:rgba(251,146,60,0.1);color:#fdba74;}
.pp-gbv-pill[data-hot="true"]{border-color:#fb923c;background:rgba(251,146,60,0.28);color:#fff7ed;box-shadow:0 0 10px rgba(251,146,60,0.35);}
.pp-gbv-arrow{flex:none;font-size:9px;font-weight:700;color:#6f5745;}
.pp-gbv-meterrow{display:flex;align-items:stretch;gap:7px;min-width:0;}
.pp-gbv-meterpanel{display:flex;flex:1 1 auto;align-items:center;min-width:0;padding:7px 8px !important;border-radius:10px !important;background:linear-gradient(180deg, rgba(9,6,4,0.92), rgba(20,13,9,0.96)) !important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.05) !important;}
.pp-gbv-meterpanel .pp-wgk-ledmeter{width:100%;align-items:stretch;gap:3px;}
.pp-gbv-meterpanel .pp-wgk-ledmeter-track{width:100%;}
.pp-gbv-meterpanel .pp-wgk-ledmeter-label{text-align:left;color:#b89a83;}
.pp-gbv-led{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:62px;min-height:44px;padding:4px 3px;border-radius:10px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.03);color:#a58b75;font-family:inherit;font-size:7px;font-weight:700;letter-spacing:0.08em;cursor:pointer;touch-action:manipulation;}
.pp-gbv-led-dot{width:9px;height:9px;border-radius:50%;background:#4a3a2e;transition:all 120ms linear;}
.pp-gbv-crushrow{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;}
.pp-gbv-crushrow .pp-wgk-switch{flex:none;}
.pp-gbv-hint{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;text-align:right;}
.pp-gbv-hint b{font-size:8px;font-weight:700;letter-spacing:0.14em;color:#fdba74;}
.pp-gbv-hint span{font-size:8px;line-height:1.3;color:#9e8370;}
@media (max-width:350px){.pp-gbv .pp-wgk-title-wrap{flex-basis:100%;}.pp-gbv .pp-wgk-subtitle{text-align:left;}.pp-gbv-pill{font-size:7px;letter-spacing:0.03em;padding:5px 2px;}}`,
    );

    const chain = document.createElement('div');
    chain.className = 'pp-gbv-chain';
    const stageEls = {};
    const stageDefs = [
      ['preamp', 'PREAMP'],
      ['radio', 'RADIO BP'],
      ['crushStage', 'CRUSH'],
      ['slap', 'SLAPBACK'],
    ];
    stageDefs.forEach(([key, label], index) => {
      if (index > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'pp-gbv-arrow';
        arrow.textContent = '›';
        chain.appendChild(arrow);
      }
      const pill = document.createElement('span');
      pill.className = 'pp-gbv-pill';
      pill.textContent = label;
      chain.appendChild(pill);
      stageEls[key] = pill;
    });
    body.appendChild(chain);

    const mascotCanvas = document.createElement('canvas');
    mascotCanvas.width = 540;
    mascotCanvas.height = 240;
    mascotCanvas.className = 'pp-gbv-mascot';
    mascotCanvas.setAttribute('aria-label', 'gritBox Vox robot amp-head with animated VU meter eyes and vibrating speaker mouth');
    body.appendChild(mascotCanvas);
    const mctx = mascotCanvas.getContext('2d');

    const canvas = document.createElement('canvas');
    canvas.width = 540;
    canvas.height = 206;
    canvas.className = 'pp-gbv-canvas';
    canvas.setAttribute('aria-label', 'gritBox Vox live preamp waveform, bandpass response and crush visualizer');
    body.appendChild(canvas);

    const meterRow = document.createElement('div');
    meterRow.className = 'pp-gbv-meterrow';
    const meterPanel = createPanel('pp-gbv-meterpanel');
    const meter = createLedMeter({
      segments: 26,
      orientation: 'horizontal',
      height: 12,
      accent: '#4ade80',
      warn: '#fbbf24',
      hot: '#fb7185',
      label: 'Output Level',
    });
    meterPanel.appendChild(meter.el);
    const ledBtn = document.createElement('button');
    ledBtn.type = 'button';
    ledBtn.className = 'pp-gbv-led';
    ledBtn.setAttribute('aria-label', 'Toggle crush');
    const ledDot = document.createElement('span');
    ledDot.className = 'pp-gbv-led-dot';
    const ledText = document.createElement('span');
    ledText.textContent = 'CRUSH OFF';
    ledBtn.append(ledDot, ledText);
    meterRow.append(meterPanel, ledBtn);
    body.appendChild(meterRow);

    let crushOn = initial('crush') >= 0.5;

    const crushSwitch = createSwitch('Crush', ['Off', 'On'], crushOn ? 1 : 0, {
      accent: ACCENT,
      ariaLabel: 'Crush toggle',
      node,
      paramId: 'crush',
      defaultIndex: 0,
      onChange: (index) => {
        crushOn = index === 1;
        paintCrush();
        send('crush', index);
      },
    });

    const paintCrush = () => {
      crushSwitch.setIndex(crushOn ? 1 : 0, false);
      ledBtn.setAttribute('aria-pressed', String(crushOn));
      ledBtn.style.borderColor = crushOn ? 'rgba(251,146,60,0.7)' : 'rgba(255,255,255,0.1)';
      ledBtn.style.background = crushOn ? 'rgba(251,146,60,0.16)' : 'rgba(255,255,255,0.03)';
      ledBtn.style.color = crushOn ? '#fff7ed' : '#a58b75';
      ledDot.style.background = crushOn ? ACCENT : '#4a3a2e';
      ledDot.style.boxShadow = crushOn ? '0 0 9px #fb923c' : 'none';
      ledText.textContent = crushOn ? 'CRUSH ON' : 'CRUSH OFF';
    };

    ledBtn.addEventListener('click', () => {
      crushOn = !crushOn;
      paintCrush();
      send('crush', crushOn ? 1 : 0);
    });

    body.appendChild(createSectionTitle('Vocal Colour'));
    const grid = createGrid(3, { narrowCols: 2, gap: '8px 6px' });
    const knobs = new Map();
    const controls = [];
    const addKnob = (id, options) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), options);
      knobs.set(id, knob);
      controls.push(knob);
      grid.appendChild(knob.el);
      return knob;
    };
    addKnob('drive', { accent: '#fb923c', size: 64, cap: 'obsidian', label: 'Drive', format: (v) => `${Math.round(v * 100)}%` });
    addKnob('tone', { accent: '#fbbf24', size: 64, cap: 'obsidian', label: 'Tone', format: (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)} kHz` : `${Math.round(v)} Hz`) });
    addKnob('crunch', { accent: '#f97316', size: 64, cap: 'obsidian', label: 'Crunch', format: (v) => `${Math.round(v * 100)}%` });
    addKnob('slapback', { accent: '#fdba74', size: 64, cap: 'obsidian', label: 'Slapback', format: (v) => `${Math.round(v * 100)}%` });
    addKnob('mix', { accent: '#f2ede2', size: 64, cap: 'cream', label: 'Mix', format: (v) => `${Math.round(v * 100)}%` });
    body.appendChild(grid);

    const crushRow = document.createElement('div');
    crushRow.className = 'pp-gbv-crushrow';
    const hint = document.createElement('div');
    hint.className = 'pp-gbv-hint';
    const hintTitle = document.createElement('b');
    hintTitle.textContent = 'PREAMP GRIT · CRUSH';
    const hintSub = document.createElement('span');
    hintSub.textContent = 'Bit-depth stair-step and sample hold';
    hint.append(hintTitle, hintSub);
    crushRow.append(crushSwitch.el, hint);
    body.appendChild(crushRow);

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      if (data.id === 'crush') {
        const next = value >= 0.5;
        if (next !== crushOn) {
          crushOn = next;
          paintCrush();
        }
        return;
      }
      const knob = knobs.get(data.id);
      if (knob) knob.setFromCode(value);
    };
    node.addEventListener('wam-automation', onAutomation);

    const val = (id, fallback = 0) => {
      const knob = knobs.get(id);
      const v = knob ? knob.getValue() : initial(id);
      return Number.isFinite(v) ? v : fallback;
    };

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownLevel = 0;
    let shownClip = 0;
    let lastChainKey = '';
    let lastCrushPaint = crushOn;

    const paintChain = (clip) => {
      const hot = clip > 0.22;
      const key = `${crushOn ? 1 : 0}|${hot ? 1 : 0}`;
      if (key === lastChainKey) return;
      lastChainKey = key;
      const set = (keyName, on, isHot) => {
        const el = stageEls[keyName];
        if (!el) return;
        el.dataset.on = on ? 'true' : 'false';
        el.dataset.hot = isHot ? 'true' : 'false';
      };
      set('preamp', true, hot);
      set('radio', true, false);
      set('crushStage', crushOn, crushOn && hot);
      set('slap', true, false);
    };

    const mRound = (x, y, w, h, r) => {
      mctx.beginPath();
      if (mctx.roundRect) {
        mctx.roundRect(x, y, w, h, r);
        return;
      }
      mctx.moveTo(x + r, y);
      mctx.arcTo(x + w, y, x + w, y + h, r);
      mctx.arcTo(x + w, y + h, x, y + h, r);
      mctx.arcTo(x, y + h, x, y, r);
      mctx.arcTo(x, y, x + w, y, r);
      mctx.closePath();
    };

    const drawMascot = (audio, drive, crunch) => {
      if (!mctx) return;
      const w = mascotCanvas.width;
      const h = mascotCanvas.height;
      const cx = w * 0.5;
      mctx.clearRect(0, 0, w, h);
      const bg = mctx.createRadialGradient(cx, h * 0.46, 12, cx, h * 0.46, w * 0.6);
      bg.addColorStop(0, `rgba(150,72,18,${0.4 + drive * 0.25 + audio.level * 0.1})`);
      bg.addColorStop(0.52, '#110a06');
      bg.addColorStop(1, '#070403');
      mctx.fillStyle = bg;
      mctx.fillRect(0, 0, w, h);
      // Studio grid lines.
      mctx.strokeStyle = 'rgba(251,146,60,0.07)';
      mctx.lineWidth = 1;
      for (let x = 54; x < w; x += 72) {
        mctx.beginPath();
        mctx.moveTo(x, 22);
        mctx.lineTo(x, h - 20);
        mctx.stroke();
      }
      const heat = clamp01(drive * 0.65 + crunch * 0.35 + (crushOn ? 0.3 : 0) + audio.level * 0.35 + audio.spring * 0.3);
      const sparkAmt = clamp01(drive * 0.5 + crunch * 0.45 + (crushOn ? 0.32 : 0) + shownClip * 0.5 + audio.transient * 0.7 + audio.spring * 0.4);
      const shakeX = audio.kick > 0.1 ? Math.sin(t * 74) * audio.kick * 2.4 : 0;

      mctx.save();
      mctx.translate(shakeX, 0);

      // Ear knobs on both sides of the head.
      for (const dir of [-1, 1]) {
        const ex = cx + dir * 142;
        const ey = 126;
        mctx.fillStyle = '#1a120c';
        mctx.beginPath();
        mctx.arc(ex, ey, 20, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = `rgba(251,146,60,${0.45 + heat * 0.35})`;
        mctx.lineWidth = 2;
        mctx.stroke();
        const knobAng = -Math.PI * 0.75 + clamp01(drive * 0.7 + crunch * 0.3 + audio.level * 0.2) * Math.PI * 1.5;
        mctx.strokeStyle = '#fdba74';
        mctx.lineWidth = 3;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(ex, ey);
        mctx.lineTo(ex + Math.cos(knobAng) * 13, ey + Math.sin(knobAng) * 13);
        mctx.stroke();
        mctx.fillStyle = '#f97316';
        mctx.beginPath();
        mctx.arc(ex, ey, 4, 0, Math.PI * 2);
        mctx.fill();
      }

      // Antennas.
      for (const [ax, dir] of [[cx - 46, -1], [cx + 46, 1]]) {
        mctx.strokeStyle = '#7c4a24';
        mctx.lineWidth = 4;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(ax, 64);
        mctx.lineTo(ax + dir * 10, 32);
        mctx.stroke();
        mctx.fillStyle = `rgba(255,170,80,${0.5 + audio.peak * 0.4 + heat * 0.2})`;
        mctx.shadowColor = '#fb923c';
        mctx.shadowBlur = 7 + audio.spring * 13;
        mctx.beginPath();
        mctx.arc(ax + dir * 10, 30, 4.6 + audio.spring * 2, 0, Math.PI * 2);
        mctx.fill();
        mctx.shadowBlur = 0;
      }

      // Robot amp-head shell.
      const shell = mctx.createLinearGradient(0, 60, 0, 200);
      shell.addColorStop(0, '#6d4526');
      shell.addColorStop(0.42, '#3b2414');
      shell.addColorStop(1, '#1c1008');
      mctx.fillStyle = shell;
      mRound(cx - 118, 60, 236, 142, 24);
      mctx.fill();
      mctx.strokeStyle = `rgba(251,146,60,${0.5 + heat * 0.35})`;
      mctx.lineWidth = 2.6;
      mctx.shadowColor = '#fb923c';
      mctx.shadowBlur = 4 + heat * 11;
      mctx.stroke();
      mctx.shadowBlur = 0;
      // Top vent slots.
      mctx.strokeStyle = 'rgba(255,210,170,0.22)';
      mctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        mctx.beginPath();
        mctx.moveTo(cx - 34 + i * 17, 68);
        mctx.lineTo(cx - 34 + i * 17, 78);
        mctx.stroke();
      }
      // Corner bolts.
      for (const [bx, by] of [[cx - 100, 78], [cx + 100, 78], [cx - 100, 184], [cx + 100, 184]]) {
        mctx.fillStyle = '#f0c08c';
        mctx.beginPath();
        mctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        mctx.fill();
      }

      // VU-meter eyes.
      for (const [ex, level, label] of [[cx - 50, shownLevel, 'L'], [cx + 50, shownLevel, 'R']]) {
        const ey = 112;
        const R = 25;
        mctx.fillStyle = '#0d0805';
        mctx.beginPath();
        mctx.arc(ex, ey, R + 5.5, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = 'rgba(251,146,60,0.55)';
        mctx.lineWidth = 2;
        mctx.stroke();
        const face = mctx.createRadialGradient(ex, ey - 5, 2, ex, ey, R);
        face.addColorStop(0, '#fff7e0');
        face.addColorStop(1, '#e2bd90');
        mctx.fillStyle = face;
        mctx.beginPath();
        mctx.arc(ex, ey, R, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = 'rgba(70,42,20,0.75)';
        mctx.lineWidth = 1.3;
        mctx.beginPath();
        mctx.arc(ex, ey + 4, R - 7, Math.PI * 1.16, Math.PI * 1.84);
        mctx.stroke();
        mctx.strokeStyle = '#c2410c';
        mctx.lineWidth = 2.2;
        mctx.beginPath();
        mctx.arc(ex, ey + 4, R - 7, Math.PI * 1.68, Math.PI * 1.84);
        mctx.stroke();
        const ang = Math.PI * 1.78 - clamp01(level * 1.15 + shownClip * 0.15) * Math.PI * 0.62;
        mctx.strokeStyle = '#1f1208';
        mctx.lineWidth = 2.2;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(ex, ey + 4);
        mctx.lineTo(ex + Math.cos(ang) * (R - 4), ey + 4 + Math.sin(ang) * (R - 4));
        mctx.stroke();
        mctx.fillStyle = '#211209';
        mctx.beginPath();
        mctx.arc(ex, ey + 4, 3.2, 0, Math.PI * 2);
        mctx.fill();
        mctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
        mctx.fillStyle = '#4a2a14';
        mctx.textAlign = 'center';
        mctx.textBaseline = 'middle';
        mctx.fillText(label, ex, ey + 14);
        // Eyebrow.
        mctx.strokeStyle = '#fdba74';
        mctx.lineWidth = 3;
        mctx.beginPath();
        mctx.moveTo(ex - 21, ey - 21 + heat * 2);
        mctx.lineTo(ex + 21, ey - 24);
        mctx.stroke();
      }

      // Vibrating speaker mouth (wide radio grille).
      const my = 170;
      const mw = 142 + audio.level * 8;
      const mh = 40 + audio.level * 8 + audio.kick * 5;
      mctx.fillStyle = '#0a0604';
      mRound(cx - mw / 2 - 5, my - mh / 2 - 4, mw + 10, mh + 8, 12);
      mctx.fill();
      mctx.strokeStyle = `rgba(251,146,60,${0.5 + heat * 0.4})`;
      mctx.lineWidth = 2;
      mctx.stroke();
      const cone = mctx.createRadialGradient(cx - 8, my - 6, 2, cx, my, mw * 0.42);
      cone.addColorStop(0, heat > 0.65 ? '#9a3412' : '#33200f');
      cone.addColorStop(0.6, '#150c06');
      cone.addColorStop(1, '#070403');
      mctx.fillStyle = cone;
      mRound(cx - mw / 2, my - mh / 2, mw, mh, 9);
      mctx.fill();
      for (let r = 1; r <= 3; r++) {
        const vib = Math.sin(t * (22 + r * 5)) * (0.6 + audio.level * 2.2 + audio.kick * 2.4);
        mctx.strokeStyle = `rgba(253,186,116,${0.32 - r * 0.06})`;
        mctx.lineWidth = 1.3;
        mctx.beginPath();
        mctx.ellipse(cx, my, mw * (0.12 + r * 0.13) + vib, mh * (0.25 + r * 0.12) + vib * 0.6, 0, 0, Math.PI * 2);
        mctx.stroke();
      }
      // Grille bars vibrate.
      for (let i = -4; i <= 4; i++) {
        const vib = Math.sin(t * 32 + i * 1.3) * (audio.level * 2 + audio.kick * 2.6);
        mctx.strokeStyle = 'rgba(8,5,3,0.72)';
        mctx.lineWidth = 1.8;
        mctx.beginPath();
        mctx.moveTo(cx + i * 15, my - mh / 2 + 3 + vib);
        mctx.lineTo(cx + i * 15, my + mh / 2 - 3 + vib);
        mctx.stroke();
      }
      mctx.fillStyle = heat > 0.65 ? '#fde68a' : '#fb923c';
      mctx.shadowColor = '#fb923c';
      mctx.shadowBlur = 5 + audio.kick * 12;
      mctx.beginPath();
      mctx.arc(cx, my, 7 + audio.kick * 3, 0, Math.PI * 2);
      mctx.fill();
      mctx.shadowBlur = 0;

      // Electric sparks around the head when Drive or Crunch is pushed.
      if (sparkAmt > 0.14) {
        mctx.save();
        mctx.globalCompositeOperation = 'lighter';
        const bolts = 2 + Math.round(sparkAmt * 4);
        for (let b = 0; b < bolts; b++) {
          const seed = Math.sin(b * 17.3 + Math.floor(t * 19) * 3.7) * 43758.5;
          const side = b % 2 === 0 ? -1 : 1;
          const x0 = cx + side * (126 + (Math.abs(seed) % 1) * 10);
          const y0 = 78 + ((Math.abs(Math.sin(seed * 1.9)) % 1) * 104);
          mctx.strokeStyle = b % 2 === 0 ? '#fde68a' : '#fdba74';
          mctx.lineWidth = 1.4 + sparkAmt * 1.4;
          mctx.shadowColor = '#fb923c';
          mctx.shadowBlur = 9;
          mctx.beginPath();
          mctx.moveTo(x0, y0);
          let px = x0;
          let py = y0;
          for (let s = 0; s < 3; s++) {
            px += side * (10 + ((Math.abs(Math.sin(seed * (s + 2.1))) % 1) * 13));
            py += (((Math.abs(Math.sin(seed * (s + 4.7) + t * 10)) % 1) - 0.5) * 22);
            mctx.lineTo(px, py);
          }
          mctx.stroke();
          mctx.fillStyle = '#fff7ed';
          mctx.beginPath();
          mctx.arc(x0, y0, 2 + sparkAmt * 2, 0, Math.PI * 2);
          mctx.fill();
        }
        mctx.restore();
      }
      mctx.restore();

      // Readouts.
      mctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      mctx.textBaseline = 'top';
      mctx.textAlign = 'left';
      mctx.fillStyle = '#fdba74';
      mctx.fillText('GRITBOX VOX · VOCAL-BOT', 12, 9);
      mctx.textAlign = 'right';
      mctx.fillStyle = sparkAmt > 0.45 ? '#fde68a' : 'rgba(253,186,116,0.8)';
      mctx.fillText(`${crushOn ? 'CRUSH ON' : 'PREAMP'} · SPARK ${Math.round(sparkAmt * 100)}%`, w - 12, 9);
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meterState = typeof node.getMeterState === 'function' ? node.getMeterState() : { level: 0, clipped: 0 };
      const audio = getReactiveAudio(node);
      const targetLevel = clamp01(meterState.level);
      const targetClip = clamp01(meterState.clipped);
      shownLevel += (targetLevel - shownLevel) * (targetLevel > shownLevel ? 0.4 : 0.1);
      shownClip += (targetClip - shownClip) * 0.28;
      if (lastCrushPaint !== crushOn) {
        lastCrushPaint = crushOn;
        paintCrush();
      }
      meter.set(clamp01(shownLevel), clamp01(Math.max(shownLevel, shownClip)));
      paintChain(shownClip);
      drawMascot(audio, clamp01(val('drive', 0.45)), clamp01(val('crunch', 0.35)));

      if (!ctx) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      const drive = clamp01(val('drive', 0.45));
      const tone = Math.max(200, Math.min(5000, val('tone', 1200)));
      const crunch = clamp01(val('crunch', 0.35));
      const slap = clamp01(val('slapback', 0.25));
      const mix = clamp01(val('mix', 1));
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#1a100a');
      bg.addColorStop(0.52, '#0e0805');
      bg.addColorStop(1, '#1b1009');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Studio grid.
      ctx.strokeStyle = 'rgba(251,146,60,0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        const y = 20 + ((h - 54) / 6) * i;
        ctx.beginPath();
        ctx.moveTo(14, y);
        ctx.lineTo(w - 14, y);
        ctx.stroke();
      }
      for (let x = 60; x < w - 20; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, h - 34);
        ctx.stroke();
      }

      const midY = 92;
      const waveAmp = 74;
      const echoDelay = 0.55 + slap * 1.35;
      const coeff = 0.05 + 0.9 * Math.pow(clamp01((tone - 200) / 4800), 0.7);
      const amp = (0.58 + 0.42 * Math.min(1, shownLevel * 1.5)) * mix;
      const inputPts = [];
      const outputPts = [];
      let lp = 0;
      let maxAbs = 0;

      for (let x = 0; x <= w; x += 2) {
        const u = x / w;
        const ph = u * Math.PI * 2 * 3 + t * 1.7;
        const dry = (Math.sin(ph) * 0.62 + Math.sin(ph * 2 + 0.5) * 0.24 + Math.sin(ph * 3.02 + 1.3) * 0.12) * amp;
        const echoPh = ph - echoDelay;
        const echoDry = (Math.sin(echoPh) * 0.62 + Math.sin(echoPh * 2 + 0.5) * 0.24 + Math.sin(echoPh * 3.02 + 1.3) * 0.12) * amp;
        const bias = 0.1 + drive * 0.24;
        let wet = (dry * (1 + drive * 2.2) + Math.sin(ph * 2.01 + 0.8) * crunch * 0.18);
        wet = wet >= 0 ? Math.tanh(wet * (1 + drive * 2.4) + bias) - Math.tanh(bias) : Math.tanh(wet * (1 + drive * 1.2) - bias) + Math.tanh(bias) * 0.72;
        const echo = Math.tanh(echoDry * (1 + drive * 2.2) + bias) * (0.34 * slap);
        wet = wet * 0.84 + echo;
        lp += (wet - lp) * coeff;
        wet = lp;
        if (crushOn) wet = Math.round(wet * 7) / 7;
        const yOut = midY - wet * waveAmp;
        const yIn = midY - dry * waveAmp * 0.72;
        inputPts.push([x, yIn]);
        outputPts.push([x, yOut]);
        maxAbs = Math.max(maxAbs, Math.abs(wet));
      }

      const clipped = shownClip > 0.18 || maxAbs > 0.95;
      // Glowing red/orange clip ceilings.
      const ceilTop = midY - waveAmp * 0.78;
      const ceilBottom = midY + waveAmp * 0.78;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = clipped ? 1.8 : 1.1;
      ctx.strokeStyle = clipped ? 'rgba(255,106,72,0.95)' : 'rgba(251,146,60,0.44)';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = clipped ? 12 : 4;
      ctx.beginPath();
      ctx.moveTo(14, ceilTop);
      ctx.lineTo(w - 14, ceilTop);
      ctx.moveTo(14, ceilBottom);
      ctx.lineTo(w - 14, ceilBottom);
      ctx.stroke();
      ctx.restore();

      // Faint dry input trace.
      ctx.beginPath();
      inputPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Overflow clipper fill for the saturated output wave.
      const grad = ctx.createLinearGradient(0, midY - waveAmp, 0, midY + waveAmp);
      grad.addColorStop(0, '#fde68a');
      grad.addColorStop(0.45, '#fb923c');
      grad.addColorStop(1, '#ea580c');
      ctx.save();
      ctx.shadowColor = crushOn ? 'rgba(253,186,116,0.95)' : 'rgba(251,146,60,0.7)';
      ctx.shadowBlur = crushOn ? 12 : 7;
      ctx.beginPath();
      outputPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.strokeStyle = grad;
      ctx.lineWidth = crushOn ? 2.6 : 2.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      ctx.lineTo(w, midY);
      ctx.lineTo(0, midY);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, midY - waveAmp, 0, midY + waveAmp);
      fillGrad.addColorStop(0, 'rgba(251,146,60,0.22)');
      fillGrad.addColorStop(1, 'rgba(251,146,60,0.02)');
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Tone / radio band response strip.
      const bandX = 16;
      const bandW = w - 32;
      const bandTop = 160;
      const bandBottom = h - 12;
      const bandH = bandBottom - bandTop;
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(bandX, bandTop, bandW, bandH);
      ctx.strokeStyle = 'rgba(251,146,60,0.16)';
      ctx.strokeRect(bandX + 0.5, bandTop + 0.5, bandW - 1, bandH - 1);
      const toneNorm = Math.log(tone / 200) / Math.log(5000 / 200);
      const cx = bandX + 10 + toneNorm * (bandW - 20);
      const bellW = bandW * (0.07 + 0.11 * (1 - Math.abs(toneNorm - 0.5) * 0.4));
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const x = bandX + 6 + u * (bandW - 12);
        const d = (x - cx) / bellW;
        const resp = 0.12 + 0.82 * Math.exp(-d * d * 2.4) * (0.72 + 0.28 * Math.exp(-Math.max(0, d) * 1.4));
        const y = bandBottom - 4 - resp * (bandH - 8);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.lineTo(bandX + bandW - 6, bandBottom - 2);
      ctx.lineTo(bandX + 6, bandBottom - 2);
      ctx.closePath();
      ctx.fillStyle = 'rgba(251,191,36,0.12)';
      ctx.fill();
      if (crushOn) {
        const bars = 14;
        for (let i = 0; i < bars; i++) {
          const x = bandX + 10 + (i / (bars - 1)) * (bandW - 20);
          const hgt = 3 + ((i * 5 + Math.floor(t * 5)) % 7) * 2;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(253,186,116,0.75)' : 'rgba(251,146,60,0.55)';
          ctx.fillRect(x - 1, bandTop + bandH * 0.5 - hgt * 0.5, 2.2, hgt);
        }
      }
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx, bandBottom - 6, 2.6, 0, Math.PI * 2);
      ctx.fill();

      // Readouts.
      ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fdba74';
      ctx.fillText(`PREAMP · CRUSH ${crushOn ? 'ON' : 'OFF'} · SLAP ${Math.round(slap * 100)}%`, 16, 7);
      ctx.textAlign = 'right';
      ctx.fillStyle = clipped ? '#fca5a5' : 'rgba(253,186,116,0.8)';
      ctx.fillText(clipped ? '● CLIP' : `MIX ${Math.round(mix * 100)}%`, w - 16, 7);
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(253,186,116,0.8)';
      ctx.fillText(`DRIVE ${Math.round(drive * 100)}% · TONE ${tone >= 1000 ? (tone / 1000).toFixed(1) + ' kHz' : Math.round(tone) + ' Hz'} · CRUNCH ${Math.round(crunch * 100)}%`, 16, h - 3);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,245,234,0.55)';
      ctx.fillText(clipped ? 'HARD CEILING' : 'RADIO BANDPASS', w - 16, h - 3);

      raf = requestAnimationFrame(draw);
    };

    paintCrush();
    paintChain(0);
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
