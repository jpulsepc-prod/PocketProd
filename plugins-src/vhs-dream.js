/**
 * PocketProd VHS Dream - local WAM 2.0 1980s tape and VHS colour effect.
 * Signal path: tape Drift LFO -> Heat saturation -> Magic dark stereo chorus ->
 * Wash hall reverb -> Static noise. Dark neon VHS monitor GUI with animated
 * scanlines, tracking band and portrait-friendly slider grid.
 * Source for /plugins/vhs-dream/index.js. Bundled with @webaudiomodules/sdk.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f472b6';
const CYAN = '#22d3ee';
const TAU = 6.283185307179586;

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.vhs-dream',
  name: 'PocketProd VHS Dream',
  vendor: 'PocketProd.',
  description: 'VHS and tape dream machine: 1980s drift LFO, static noise, wash hall reverb, magic dark stereo chorus and heat saturation.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vhs', 'tape', 'lofi', 'lo-fi', 'chorus', 'reverb', 'saturation', 'super vhs', 'baby audio', 'dream'],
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
const getVhsDreamProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

  class PocketProdVhsDreamProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        drift: new WamParameterInfo('drift', { type: 'float', label: 'Tape Drift', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        static: new WamParameterInfo('static', { type: 'float', label: 'Static Noise', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        wash: new WamParameterInfo('wash', { type: 'float', label: 'Wash Hall', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
        magic: new WamParameterInfo('magic', { type: 'float', label: 'Magic Chorus', defaultValue: 0.4, minValue: 0, maxValue: 1, units: '' }),
        heat: new WamParameterInfo('heat', { type: 'float', label: 'Heat', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;

      // Drift LFO delay ring (~55 ms).
      let dsize = 1024;
      const dneed = Math.ceil(sr * 0.055) + 512;
      while (dsize < dneed) dsize <<= 1;
      this._dSize = dsize;
      this._dMask = dsize - 1;
      this._driftL = new Float32Array(dsize);
      this._driftR = new Float32Array(dsize);
      this._dWrite = 0;
      this._driftPhase = 0;
      this._flutterPhase = 0;

      // Chorus delay ring (~70 ms).
      let csize = 1024;
      const cneed = Math.ceil(sr * 0.07) + 512;
      while (csize < cneed) csize <<= 1;
      this._cSize = csize;
      this._cMask = csize - 1;
      this._chorusL = new Float32Array(csize);
      this._chorusR = new Float32Array(csize);
      this._cWrite = 0;
      this._chorusPhase = 0;
      this._chorusPhase2 = 0;
      this._chorusLpL = 0;
      this._chorusLpR = 0;

      // Wash hall reverb: long Freeverb-style combs plus allpass diffusion.
      const scale = sr / 44100;
      const sc = (v) => Math.max(8, Math.round(v * scale));
      const rightOff = sc(23);
      this._hallCombL = [1557, 1617, 1491, 1422].map(sc);
      this._hallCombR = this._hallCombL.map((v) => v + rightOff);
      this._hallApL = [556, 441].map(sc);
      this._hallApR = this._hallApL.map((v) => v + rightOff);
      this._hCombL = this._hallCombL.map((v) => new Float32Array(v + 2));
      this._hCombR = this._hallCombR.map((v) => new Float32Array(v + 2));
      this._hCombIdxL = [0, 0, 0, 0];
      this._hCombIdxR = [0, 0, 0, 0];
      this._hCombFiltL = [0, 0, 0, 0];
      this._hCombFiltR = [0, 0, 0, 0];
      this._hApL = this._hallApL.map((v, i) => new Float32Array(Math.max(v, this._hallApR[i]) + 2));
      this._hApR = this._hallApR.map((v) => new Float32Array(v + 2));
      this._hApIdxL = [0, 0];
      this._hApIdxR = [0, 0];

      // Heat, static noise and random state.
      this._heatLpL = 0;
      this._heatLpR = 0;
      this._rngL = 0x0badf00d;
      this._rngR = 0x0c0ffee1;
      this._staticLpL = 0;
      this._staticLpR = 0;
      this._staticPhase = 0;
      this._staticClickL = 0;
      this._staticClickR = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const drift = clampNum(at('drift'), 0, 1);
      const staticAmt = clampNum(at('static'), 0, 1);
      const wash = clampNum(at('wash'), 0, 1);
      const magic = clampNum(at('magic'), 0, 1);
      const heat = clampNum(at('heat'), 0, 1);

      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const channels = Math.min(2, output.length);
      const outL = output[0];
      const outR = channels > 1 ? output[1] : null;

      const driftActive = drift > 0.0005;
      const staticActive = staticAmt > 0.0005;
      const washActive = wash > 0.0005;
      const magicActive = magic > 0.0005;
      const heatActive = heat > 0.0005;

      // Heat: asymmetric tape-style saturation plus gentle roll-off.
      const heatPre = 1 + heat * 8;
      const heatBias = heat * 0.18;
      const heatBiasTanh = Math.tanh(heatBias);
      const heatPost = 1 / (1 + heat * 2.3);
      const heatFc = clampNum(13500 * Math.pow(0.35, heat), 2800, sr * 0.45);
      const heatCoef = 1 - Math.exp((-TAU * heatFc) / sr);

      // Magic: dark stereo chorus low-pass.
      const chorusLpCoef = 1 - Math.exp((-TAU * 4200) / sr);
      const chorusDepth = magic * 0.0058 * sr;
      const chorusBase = 0.0135 * sr;

      // Wash: dark hall reverb constants.
      const hallFb = clampNum(0.84 + wash * 0.07, 0, 0.93);
      const hallDamp = 0.42;
      const hallWetGain = wash * 2.25;

      let dWrite = this._dWrite;
      let driftPhase = this._driftPhase;
      let flutterPhase = this._flutterPhase;
      const dL = this._driftL;
      const dR = this._driftR;
      const dSize = this._dSize;
      const dMask = this._dMask;

      let cWrite = this._cWrite;
      let chorusPhase = this._chorusPhase;
      let chorusPhase2 = this._chorusPhase2;
      let chorusLpL = this._chorusLpL;
      let chorusLpR = this._chorusLpR;
      const cL = this._chorusL;
      const cR = this._chorusR;
      const cSize = this._cSize;
      const cMask = this._cMask;

      let heatLpL = this._heatLpL;
      let heatLpR = this._heatLpR;

      let rngL = this._rngL;
      let rngR = this._rngR;
      let staticLpL = this._staticLpL;
      let staticLpR = this._staticLpR;
      let staticPhase = this._staticPhase;
      let staticClickL = this._staticClickL;
      let staticClickR = this._staticClickR;

      const hCombL = this._hCombL;
      const hCombR = this._hCombR;
      const hCombIdxL = this._hCombIdxL.slice();
      const hCombIdxR = this._hCombIdxR.slice();
      const hCombFiltL = this._hCombFiltL.slice();
      const hCombFiltR = this._hCombFiltR.slice();
      const hApL = this._hApL;
      const hApR = this._hApR;
      const hApIdxL = this._hApIdxL.slice();
      const hApIdxR = this._hApIdxR.slice();
      const hallCombLenL = this._hallCombL;
      const hallCombLenR = this._hallCombR;
      const hallApLenL = this._hallApL;
      const hallApLenR = this._hallApR;

      const readRing = (buf, pos, size, mask) => {
        let q = pos % size;
        if (q < 0) q += size;
        const i0 = q | 0;
        const fr = q - i0;
        const i1 = (i0 + 1) & mask;
        const s0 = buf[i0];
        const s1 = buf[i1];
        return s0 + (s1 - s0) * fr;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = hasInput ? input[0][n] : 0;
        const rawR = hasInput && inCh > 1 ? input[1][n] : rawL;
        let curL = Number.isFinite(rawL) ? rawL : 0;
        let curR = Number.isFinite(rawR) ? rawR : 0;

        // 1) Drift LFO: slow wow plus fast flutter in a modulated delay line.
        dL[dWrite] = curL;
        dR[dWrite] = curR;
        if (driftActive) {
          driftPhase += 0.36 / sr;
          if (driftPhase >= 1) driftPhase -= 1;
          flutterPhase += 5.7 / sr;
          if (flutterPhase >= 1) flutterPhase -= 1;
          const mod = Math.sin(TAU * driftPhase) + 0.28 * Math.sin(TAU * flutterPhase);
          const delaySamples = Math.max(1, (0.006 + drift * 0.0065 * mod) * sr);
          const rp = dWrite - delaySamples;
          curL = readRing(dL, rp, dSize, dMask);
          curR = readRing(dR, rp, dSize, dMask);
        }
        dWrite = (dWrite + 1) & dMask;

        // 2) Heat: asymmetric tape saturation.
        if (heatActive) {
          const satL = (Math.tanh(curL * heatPre + heatBias) - heatBiasTanh) * heatPost;
          const satR = (Math.tanh(curR * heatPre + heatBias) - heatBiasTanh) * heatPost;
          heatLpL += heatCoef * (satL - heatLpL);
          heatLpR += heatCoef * (satR - heatLpR);
          curL = heatLpL;
          curR = heatLpR;
        }

        // 3) Magic: dark stereo chorus with two modulated taps per side.
        cL[cWrite] = curL;
        cR[cWrite] = curR;
        if (magicActive) {
          chorusPhase += 0.68 / sr;
          if (chorusPhase >= 1) chorusPhase -= 1;
          chorusPhase2 += 0.93 / sr;
          if (chorusPhase2 >= 1) chorusPhase2 -= 1;
          const d1L = Math.max(1, chorusBase + chorusDepth * Math.sin(TAU * chorusPhase));
          const d2L = Math.max(1, chorusBase * 1.35 + chorusDepth * Math.sin(TAU * chorusPhase2));
          const d1R = Math.max(1, chorusBase + chorusDepth * Math.sin(TAU * chorusPhase + 1.7));
          const d2R = Math.max(1, chorusBase * 1.35 + chorusDepth * Math.sin(TAU * chorusPhase2 + 2.3));
          const wetL = 0.5 * (readRing(cL, cWrite - d1L, cSize, cMask) + readRing(cL, cWrite - d2L, cSize, cMask));
          const wetR = 0.5 * (readRing(cR, cWrite - d1R, cSize, cMask) + readRing(cR, cWrite - d2R, cSize, cMask));
          chorusLpL += chorusLpCoef * (wetL - chorusLpL);
          chorusLpR += chorusLpCoef * (wetR - chorusLpR);
          const blend = magic * 0.68;
          curL = curL * (1 - blend) + chorusLpL * blend * 1.12;
          curR = curR * (1 - blend) + chorusLpR * blend * 1.12;
        }
        cWrite = (cWrite + 1) & cMask;

        // 4) Wash: long, dark hall reverb.
        if (washActive) {
          let sumL = 0;
          let sumR = 0;
          for (let i = 0; i < 4; i++) {
            const lenL = hallCombLenL[i];
            let idxL = hCombIdxL[i];
            if (idxL >= lenL) idxL = 0;
            const bufL = hCombL[i];
            const outL = bufL[idxL];
            const filtL = outL * (1 - hallDamp) + hCombFiltL[i] * hallDamp;
            hCombFiltL[i] = Number.isFinite(filtL) ? filtL : 0;
            bufL[idxL] = curL * 0.024 + hCombFiltL[i] * hallFb;
            idxL++;
            if (idxL >= lenL) idxL = 0;
            hCombIdxL[i] = idxL;
            sumL += outL;

            const lenR = hallCombLenR[i];
            let idxR = hCombIdxR[i];
            if (idxR >= lenR) idxR = 0;
            const bufR = hCombR[i];
            const outR = bufR[idxR];
            const filtR = outR * (1 - hallDamp) + hCombFiltR[i] * hallDamp;
            hCombFiltR[i] = Number.isFinite(filtR) ? filtR : 0;
            bufR[idxR] = curR * 0.024 + hCombFiltR[i] * hallFb;
            idxR++;
            if (idxR >= lenR) idxR = 0;
            hCombIdxR[i] = idxR;
            sumR += outR;
          }
          let revL = sumL * 0.25;
          let revR = sumR * 0.25;
          for (let i = 0; i < 2; i++) {
            const lenL = hallApLenL[i];
            let idxL = hApIdxL[i];
            if (idxL >= lenL) idxL = 0;
            const bufL = hApL[i];
            const bufOutL = bufL[idxL];
            const apOutL = -revL + bufOutL;
            bufL[idxL] = revL + bufOutL * 0.5;
            idxL++;
            if (idxL >= lenL) idxL = 0;
            hApIdxL[i] = idxL;
            revL = apOutL;

            const lenR = hallApLenR[i];
            let idxR = hApIdxR[i];
            if (idxR >= lenR) idxR = 0;
            const bufR = hApR[i];
            const bufOutR = bufR[idxR];
            const apOutR = -revR + bufOutR;
            bufR[idxR] = revR + bufOutR * 0.5;
            idxR++;
            if (idxR >= lenR) idxR = 0;
            hApIdxR[i] = idxR;
            revR = apOutR;
          }
          if (Number.isFinite(revL) && Number.isFinite(revR)) {
            curL = curL * (1 - wash * 0.16) + revL * hallWetGain;
            curR = curR * (1 - wash * 0.16) + revR * hallWetGain;
          }
        }

        // 5) Static: band-limited TV snow with flicker and occasional pops.
        if (staticActive) {
          rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
          const nL = rngL / 2147483648 - 1;
          rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
          const nR = rngR / 2147483648 - 1;
          staticLpL += 0.22 * (nL - staticLpL);
          staticLpR += 0.22 * (nR - staticLpR);
          staticPhase += 7.3 / sr;
          if (staticPhase >= 1) staticPhase -= 1;
          const flicker = 0.72 + 0.28 * Math.sin(TAU * staticPhase);
          staticClickL *= 0.9;
          staticClickR *= 0.9;
          rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
          if (rngL / 4294967296 < 0.00025 + staticAmt * 0.0009) {
            rngL = (Math.imul(rngL, 1664525) + 1013904223) >>> 0;
            staticClickL = Math.max(staticClickL, 0.4 + 0.6 * (rngL / 4294967296));
          }
          rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
          if (rngR / 4294967296 < 0.00025 + staticAmt * 0.0009) {
            rngR = (Math.imul(rngR, 1664525) + 1013904223) >>> 0;
            staticClickR = Math.max(staticClickR, 0.4 + 0.6 * (rngR / 4294967296));
          }
          const snowL = (nL - staticLpL) * 0.72 + staticLpL * 0.16;
          const snowR = (nR - staticLpR) * 0.72 + staticLpR * 0.16;
          curL += (snowL * flicker + staticClickL * nL * 1.4) * staticAmt * 0.33;
          curR += (snowR * flicker + staticClickR * nR * 1.4) * staticAmt * 0.33;
        }

        curL = Math.tanh(curL * 1.04) / 1.04;
        curR = Math.tanh(curR * 1.04) / 1.04;
        if (!Number.isFinite(curL)) curL = 0;
        if (!Number.isFinite(curR)) curR = 0;
        outL[n] = curL;
        if (outR) outR[n] = curR;
      }

      this._dWrite = dWrite;
      this._driftPhase = driftPhase;
      this._flutterPhase = flutterPhase;
      this._cWrite = cWrite;
      this._chorusPhase = chorusPhase;
      this._chorusPhase2 = chorusPhase2;
      this._chorusLpL = chorusLpL;
      this._chorusLpR = chorusLpR;
      this._heatLpL = heatLpL;
      this._heatLpR = heatLpR;
      this._rngL = rngL;
      this._rngR = rngR;
      this._staticLpL = staticLpL;
      this._staticLpR = staticLpR;
      this._staticPhase = staticPhase;
      this._staticClickL = staticClickL;
      this._staticClickR = staticClickR;
      this._hCombIdxL = hCombIdxL;
      this._hCombIdxR = hCombIdxR;
      this._hCombFiltL = hCombFiltL;
      this._hCombFiltR = hCombFiltR;
      this._hApIdxL = hApIdxL;
      this._hApIdxR = hApIdxR;
      this._blocks++;
    }
  }

  if (!ModuleScope.PocketProdVhsDreamProcessor) {
    ModuleScope.PocketProdVhsDreamProcessor = PocketProdVhsDreamProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdVhsDreamProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdVhsDreamProcessor;
};

class PocketProdVhsDreamNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getVhsDreamProcessor, moduleId);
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

const MODULE_LABELS = [
  ['drift', 'DRIFT'],
  ['heat', 'HEAT'],
  ['magic', 'MAGIC'],
  ['wash', 'WASH'],
  ['static', 'STATIC'],
];

export default class PocketProdVhsDreamPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdVhsDreamNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdVhsDreamNode(this);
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
      console.warn('VHS Dream GUI could not read parameters', err);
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
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    const plate = createFaceplate({
      title: 'VHS Dream',
      subtitle: 'STEREO CASSETTE',
      tagline: 'Retro 80s cassette-deck faceplate with dual spinning tape reels, tape drift and neon VHS haze.',
      accent: ACCENT,
      variant: 'glass',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'VHS Nostalgia', values: { drift: 0.6, static: 0.4, wash: 0.35, magic: 0.55, heat: 0.45 } },
        { name: 'Warm Memory', values: { drift: 0.35, static: 0.2, wash: 0.35, magic: 0.4, heat: 0.35 } },
        { name: 'Late Night Tape', values: { drift: 0.5, static: 0.3, wash: 0.55, magic: 0.6, heat: 0.4 } },
        { name: 'Dream Wash', values: { drift: 0.3, static: 0.2, wash: 0.75, magic: 0.7, heat: 0.25 } },
        { name: 'Damaged VHS', values: { drift: 0.85, static: 0.65, wash: 0.3, magic: 0.5, heat: 0.7 } },
        { name: 'Clean Copy', values: { drift: 0.1, static: 0.05, wash: 0.15, magic: 0.2, heat: 0.15 } },
        { name: 'Tape Haze', values: { drift: 0.45, static: 0.3, wash: 0.65, magic: 0.45, heat: 0.5 } },
        { name: '1980s Drift', values: { drift: 0.72, static: 0.45, wash: 0.3, magic: 0.75, heat: 0.38 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, rgba(0,0,0,0.1) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 82% 0%, rgba(34,211,238,0.16), transparent 54%), radial-gradient(100% 85% at 12% 0%, rgba(244,114,182,0.24), transparent 58%), linear-gradient(160deg, #241536 0%, #100a1b 52%, #1c1028 100%)';
    root.style.borderColor = 'rgba(244,114,182,0.32)';

    ensureGuiStyles(
      'pp-vhs-style',
      `.pp-vhs-stripe{height:5px;border-radius:2px;background:repeating-linear-gradient(90deg, #FF8800 0 18%, #23272B 18% 36%, #4ADE80 36% 54%, #23272B 54% 72%, #FF8800 72% 90%, #4ADE80 90% 100%);box-shadow:0 0 10px rgba(255,136,0,0.35), inset 0 1px 0 rgba(255,255,255,0.25);opacity:0.95;}
.pp-vhs-canvas{display:block;width:100%;height:auto;border-radius:3px;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}
.pp-vhs-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:3px;border:1px solid #111315;background:#15181A;box-shadow:inset 0 1px 2px rgba(0,0,0,0.6);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-vhs-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#FFB259;letter-spacing:0.04em;}
.pp-vhs-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#4ADE80;letter-spacing:0.08em;}`,
    );

    const stripe = document.createElement('div');
    stripe.className = 'pp-vhs-stripe';
    body.appendChild(stripe);

    const strip = document.createElement('div');
    strip.className = 'pp-vhs-strip';
    const stripMain = document.createElement('span');
    const stripTag = document.createElement('span');
    stripMain.textContent = 'DRIFT 35 · HEAT 35 · MAGIC 40 · WASH 35 · STATIC 25';
    stripTag.textContent = 'SP · HI-FI';
    strip.append(stripMain, stripTag);
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 228;
    canvas.className = 'pp-vhs-canvas';
    canvas.setAttribute('aria-label', 'VHS Dream dual spinning tape reels');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Tape Controls'));
    if (infos.get('drift')) infos.get('drift').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('static')) infos.get('static').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('wash')) infos.get('wash').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('magic')) infos.get('magic').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('heat')) infos.get('heat').format = (v) => `${Math.round(v * 100)}%`;

    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 2 });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, label, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size: 56,
        cap: 'obsidian',
        label,
      });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('drift', 'Drift', '#22d3ee');
    addKnob('heat', 'Heat', '#fb923c');
    addKnob('magic', 'Magic', ACCENT);
    addKnob('wash', 'Wash', '#a78bfa');
    addKnob('static', 'Static', '#e2e8f0');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateStrip = () => {
      stripMain.textContent = MODULE_LABELS.map(([id, label]) => `${label} ${Math.round(clamp01(valueOf(id, 0)) * 100)}`).join(' · ');
      stripTag.textContent = 'SP · 1986';
    };
    updateStrip();

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      for (const item of controls) {
        if (item.id === data.id) item.knob.setFromCode(value);
      }
      updateStrip();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let leftAngle = 0;
    let rightAngle = 0;
    let t = 0;
    let lastNow = performance.now();
    let paintCount = 0;

    const drawReel = (cx, cy, radius, angle, color, filled) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const pack = ctx.createRadialGradient(0, 0, radius * 0.34, 0, 0, radius);
      pack.addColorStop(0, '#2A2F33');
      pack.addColorStop(0.72, filled ? color : '#3E444A');
      pack.addColorStop(1, '#15181A');
      ctx.fillStyle = pack;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Hub and six spokes.
      ctx.fillStyle = '#E3E8EC';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15181A';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.4, Math.sin(a) * radius * 0.4);
        ctx.lineTo(Math.cos(a) * radius * 0.68, Math.sin(a) * radius * 0.68);
        ctx.stroke();
      }
      // Teeth marks near hub show rotation clearly.
      ctx.fillStyle = '#0B0D0E';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6 + Math.PI / 6;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * radius * 0.54, Math.sin(a) * radius * 0.54, radius * 0.07, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FF8800';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000 || 0.016));
      lastNow = now;
      t += dt;
      if (paintCount++ % 24 === 0) updateStrip();
      const drift = clamp01(valueOf('drift', 0.35));
      const staticAmt = clamp01(valueOf('static', 0.25));
      const wash = clamp01(valueOf('wash', 0.35));
      const magic = clamp01(valueOf('magic', 0.4));
      const heat = clamp01(valueOf('heat', 0.35));
      const audio = getReactiveAudio(node);

      // Reels spin continuously; drift adds wow/flutter and audio peaks nudge the speed.
      const wow = Math.sin(t * (5 + drift * 6)) * drift * 0.5;
      const reelBoost = audio.level * 1.5 + audio.spring * 0.7;
      leftAngle += dt * (2.1 + drift * 0.8 + wow + reelBoost);
      rightAngle += dt * (2.6 + drift * 0.75 - wow * 0.7 + reelBoost * 1.12);

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#171A1D');
      bg.addColorStop(0.48, '#0B0D0E');
      bg.addColorStop(1, '#121517');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Studio horizon wash.
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.54, 6, w * 0.5, h * 0.54, w * 0.52);
      glow.addColorStop(0, `rgba(255,136,0,${0.12 + wash * 0.18})`);
      glow.addColorStop(0.45, `rgba(74,222,128,${0.05 + wash * 0.1})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Cassette deck shell.
      const shellX = w * 0.075;
      const shellY = h * 0.14;
      const shellW = w * 0.85;
      const shellH = h * 0.72;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      const shellGrad = ctx.createLinearGradient(0, shellY, 0, shellY + shellH);
      shellGrad.addColorStop(0, '#343B41');
      shellGrad.addColorStop(0.45, '#23272B');
      shellGrad.addColorStop(1, '#1A1D20');
      ctx.fillStyle = shellGrad;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(shellX, shellY, shellW, shellH, 14);
        ctx.fill();
      } else {
        ctx.fillRect(shellX, shellY, shellW, shellH);
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,136,0,0.5)';
      ctx.lineWidth = 1.5;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(shellX, shellY, shellW, shellH, 14);
        ctx.stroke();
      } else {
        ctx.strokeRect(shellX, shellY, shellW, shellH);
      }

      // Cassette window.
      const winX = w * 0.14;
      const winY = h * 0.22;
      const winW = w * 0.72;
      const winH = h * 0.47;
      ctx.fillStyle = 'rgba(11,13,14,0.85)';
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(winX, winY, winW, winH, 11);
        ctx.fill();
      } else {
        ctx.fillRect(winX, winY, winW, winH);
      }
      ctx.strokeStyle = 'rgba(74,222,128,0.26)';
      ctx.lineWidth = 1;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(winX, winY, winW, winH, 11);
        ctx.stroke();
      } else {
        ctx.strokeRect(winX, winY, winW, winH);
      }

      // Tape ribbon between reels.
      const cy = winY + winH * 0.5;
      const leftX = w * 0.31;
      const rightX = w * 0.69;
      const reelR = Math.min(w * 0.105, winH * 0.36);
      const ribbonY = cy + reelR * 0.82;
      ctx.strokeStyle = 'rgba(120,74,58,0.92)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(leftX, ribbonY);
      ctx.lineTo(rightX, ribbonY);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,136,0,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftX, ribbonY - 1.5);
      ctx.lineTo(rightX, ribbonY - 1.5);
      ctx.stroke();
      // Tape head block at bottom center.
      ctx.fillStyle = '#A7B0B8';
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 24, ribbonY + 2, 48, 18, 4);
        ctx.fill();
      } else {
        ctx.fillRect(w * 0.5 - 24, ribbonY + 2, 48, 18);
      }
      ctx.fillStyle = '#0B0D0E';
      ctx.fillRect(w * 0.5 - 14, ribbonY + 6, 8, 8);
      ctx.fillRect(w * 0.5 + 6, ribbonY + 6, 8, 8);
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(w * 0.5, ribbonY + 10, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Reel halo pulse driven by the live signal.
      if (audio.level > 0.02 || audio.spring > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const [gx, col] of [[leftX, '#FF8800'], [rightX, '#4ADE80']]) {
          const halo = ctx.createRadialGradient(gx, cy, reelR * 0.5, gx, cy, reelR * 1.7);
          halo.addColorStop(0, `rgba(255,255,255,${0.08 + audio.level * 0.14})`);
          halo.addColorStop(0.5, col);
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.22 + audio.level * 0.3 + audio.spring * 0.25;
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(gx, cy, reelR * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Dual spinning tape reels.
      drawReel(leftX, cy, reelR, leftAngle, '#FF8800', true);
      drawReel(rightX, cy, reelR, rightAngle, '#4ADE80', false);

      // Cassette label strip.
      const labelY = winY + winH + 8;
      ctx.fillStyle = 'rgba(255,136,0,0.12)';
      ctx.fillRect(w * 0.2, labelY, w * 0.6, 22);
      ctx.strokeStyle = 'rgba(255,136,0,0.36)';
      ctx.lineWidth = 1;
      ctx.strokeRect(w * 0.2 + 0.5, labelY + 0.5, w * 0.6 - 1, 21);
      ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFB259';
      ctx.fillText('VHS DREAM · 120 MIN · STEREO', w * 0.5, labelY + 11.5);

      // Shell screws.
      for (const [sx, sy] of [[shellX + 12, shellY + 12], [shellX + shellW - 12, shellY + 12], [shellX + 12, shellY + shellH - 12], [shellX + shellW - 12, shellY + shellH - 12]]) {
        ctx.fillStyle = '#7B868E';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(11,13,14,0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 1.6, sy - 1);
        ctx.lineTo(sx + 1.6, sy + 1);
        ctx.stroke();
      }

      // VHS OSD overlay.
      ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#4ADE80';
      ctx.fillText('▶ PLAY', 16, 10);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(248,250,252,0.86)';
      ctx.fillText('SP  0:00:00', w - 16, 10);

      // Moving tracking band and CRT scanline shimmer.
      const bandY = shellY + ((t * (42 + audio.level * 90 + audio.spring * 45)) % shellH);
      ctx.fillStyle = `rgba(255,255,255,${0.035 + drift * 0.06 + audio.level * 0.06})`;
      ctx.fillRect(shellX, bandY, shellW, 6 + drift * 8);
      ctx.fillStyle = `rgba(255,136,0,${0.14 + drift * 0.14 + audio.peak * 0.22})`;
      ctx.fillRect(shellX, bandY + 1, shellW, 1.4 + audio.peak * 1.8);
      // Animated scanlines: brightness shimmers across the screen and jitters on transients.
      const jitter = audio.kick > 0.2 ? Math.sin(t * 90) * audio.kick * 3 : 0;
      for (let y = shellY + 3; y < shellY + shellH; y += 5) {
        const shimmer = 0.5 + 0.5 * Math.sin(y * 0.16 + t * (5.5 + audio.level * 7) + audio.peak * 2);
        ctx.fillStyle = `rgba(0,0,0,${(0.12 + shimmer * 0.14).toFixed(3)})`;
        ctx.fillRect(shellX + 2, y, shellW - 4, 1.2);
        if (shimmer > 0.72) {
          ctx.fillStyle = `rgba(74,222,128,${(0.05 + audio.level * 0.16 + audio.spring * 0.12).toFixed(3)})`;
          ctx.fillRect(shellX + 2 + jitter, y + 1.2, shellW - 4, 1);
        }
      }
      // Faint whole-screen CRT flicker and rolling bright line.
      ctx.fillStyle = `rgba(255,136,0,${(0.012 + 0.016 * Math.sin(t * 8.7) + audio.level * 0.03).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      const rollY = (t * 26) % h;
      const roll = ctx.createLinearGradient(0, rollY - 10, 0, rollY + 10);
      roll.addColorStop(0, 'rgba(255,255,255,0)');
      roll.addColorStop(0.5, `rgba(255,244,250,${(0.05 + audio.level * 0.12).toFixed(3)})`);
      roll.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = roll;
      ctx.fillRect(0, rollY - 10, w, 20);

      // Static snow specks.
      const specks = Math.round(staticAmt * 130);
      for (let i = 0; i < specks; i++) {
        const sx = shellX + (((Math.sin(i * 12.9898 + t * 41.3) * 43758.5453) % 1 + 1) % 1) * shellW;
        const sy = shellY + (((Math.sin(i * 78.233 + t * 37.7) * 24634.6345) % 1 + 1) % 1) * shellH;
        ctx.fillStyle = `rgba(248,250,252,${0.16 + staticAmt * 0.42})`;
        ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1.2, 1.2);
      }

      // Bottom telemetry.
      ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFB259';
      ctx.fillText(`DRIFT ${Math.round(drift * 100)}% · MAGIC ${Math.round(magic * 100)}%`, 16, h - 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(74,222,128,0.9)';
      ctx.fillText(`WASH ${Math.round(wash * 100)}% · HEAT ${Math.round(heat * 100)}%`, w - 16, h - 8);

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
