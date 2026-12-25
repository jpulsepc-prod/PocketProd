/**
 * PocketProd ClearShift Vocal Pitch - local WAM 2.0 clarity-preserving pitch/formant shifter.
 * Overlap-add grain (dual-tap Hann crossfade) pitch shifter with independent semitones and
 * fine cents, plus a compact formant-colour stage that keeps vocals crisp when pitched.
 * Source for /plugins/clearshift-vocal/index.js. Bundled with @webaudiomodules/sdk.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#5ce1b9';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.clearshift-vocal',
  name: 'PocketProd ClearShift Vocal Pitch',
  vendor: 'PocketProd.',
  description: 'Clarity-preserving vocal pitch and formant shifter with smooth overlapping grains.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'pitch', 'formant', 'vocal', 'shifter'],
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
const getClearShiftProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TAU = 6.283185307179586;

  class PocketProdClearShiftProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        semitones: new WamParameterInfo('semitones', { type: 'float', label: 'Semitones', defaultValue: 0, minValue: -12, maxValue: 12, discreteStep: 1, units: 'st' }),
        cents: new WamParameterInfo('cents', { type: 'float', label: 'Fine Cents', defaultValue: 0, minValue: -100, maxValue: 100, units: 'ct' }),
        formant: new WamParameterInfo('formant', { type: 'float', label: 'Formant Shift', defaultValue: 0, minValue: -6, maxValue: 6, units: 'st' }),
        formantLock: new WamParameterInfo('formantLock', { type: 'boolean', label: 'Formant Lock', defaultValue: 1, minValue: 0, maxValue: 1, discreteStep: 1 }),
        smoothness: new WamParameterInfo('smoothness', { type: 'float', label: 'Grain Smoothness', defaultValue: 0.5, minValue: 0, maxValue: 1 }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Dry / Wet', defaultValue: 1, minValue: 0, maxValue: 1 }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      let cap = 64;
      while (cap < sr * 0.125 + 64) cap <<= 1;
      this._cap = cap;
      this._mask = cap - 1;
      // One grain delay ring + shifter phase + formant SVF states per channel.
      this._ring = [new Float32Array(cap), new Float32Array(cap)];
      this._write = [0, 0];
      this._phi = [0, 0.5];
      this._lpState = [0, 0];
      this._svf = [
        new Float32Array(12),
        new Float32Array(12),
      ];
      this._meter = { ratio: 1, semis: 0, active: 0, lat: 20 };
      this._env = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = worklet.sampleRate || 48000;
      const cap = this._cap;
      const mask = this._mask;
      const p = this._parameterInterpolators;
      const v = (id) => p[id].values[startSample];
      const semitones = Math.round(v('semitones'));
      const cents = Math.max(-100, Math.min(100, v('cents')));
      const formant = Math.max(-6, Math.min(6, v('formant')));
      const formantLock = v('formantLock') >= 0.5;
      const smoothness = Math.max(0, Math.min(1, v('smoothness')));
      const mix = Math.max(0, Math.min(1, v('mix')));

      const totalSemis = semitones + cents / 100;
      const ratio = Math.pow(2, totalSemis / 12);
      const hasInput = Boolean(input && input.length > 0);
      const outChannels = Math.min(2, output.length);

      // Grain window: ~20 ms tight/glassy to ~90 ms smooth/choral (scaled by sample rate).
      const windowSamples = Math.max(64, Math.min(cap - 8, sr * (0.020 + smoothness * 0.070)));
      const dPhi = (1 - ratio) / windowSamples;

      // Formant-colour stage: three resonant bandpass formants (F1/F2/F3).
      // This is a compact formant-colour network, not a full LPC vocoder. With Formant Lock on,
      // the centers stay anchored near natural vocal frequencies; off, they follow the shift.
      const formantScale = Math.pow(2, (formant + (formantLock ? 0 : totalSemis)) / 12);
      const baseFreqs = [620, 1350, 2650];
      const weights = [0.62, 0.34, 0.2];
      const q = [3.2, 4.0, 4.6];
      const svfA1 = [0, 0, 0];
      const svfA2 = [0, 0, 0];
      const svfA3 = [0, 0, 0];
      const svfK = [0, 0, 0];
      for (let b = 0; b < 3; b++) {
        const freq = Math.max(60, Math.min(sr * 0.42, baseFreqs[b] * formantScale));
        const g = Math.tan((Math.PI * freq) / sr);
        const k = 1 / q[b];
        const a1 = 1 / (1 + g * (g + k));
        svfK[b] = k;
        svfA1[b] = a1;
        svfA2[b] = g * a1;
        svfA3[b] = g * g * a1;
      }
      const colourMix = formantLock || Math.abs(formant) > 0.01 ? 0.42 : 0.22;
      const colourGain = 1.7;
      // De-harsher: gentle one-pole low-pass on the wet path when shifting upward.
      const deHarshMix = ratio > 1.0001 ? Math.min(0.55, (ratio - 1) * 0.7) : 0;
      const lpCutoff = ratio > 1.0001
        ? Math.max(1200, Math.min(sr * 0.43, 9000 / Math.pow(ratio, 0.85)))
        : sr * 0.43;
      const lpCoef = 1 - Math.exp((-TAU * lpCutoff) / sr);

      let peak = 0;
      for (let c = 0; c < outChannels; c++) {
        const out = output[c];
        const src = hasInput ? input[Math.min(c, input.length - 1)] : null;
        const ring = this._ring[c];
        const svf = this._svf[c];
        let write = this._write[c];
        let phi = this._phi[c];
        let lp = this._lpState[c];
        let sumSq = 0;
        for (let n = startSample; n < endSample; n++) {
          const dry = src ? src[n] : 0;
          if (!Number.isFinite(dry)) {
            out[n] = 0;
            continue;
          }
          ring[write] = dry;

          // Tap A: delay phi * W. Tap B: delay (phi + 0.5 mod 1) * W.
          phi += dPhi;
          phi -= Math.floor(phi);
          const phiB = phi >= 0.5 ? phi - 0.5 : phi + 0.5;
          const gA = 0.5 - 0.5 * Math.cos(TAU * phi);
          const gB = 1 - gA;

          let posA = write - phi * windowSamples;
          const posB = write - phiB * windowSamples;
          let i0 = Math.floor(posA);
          let frac = posA - i0;
          const sA = ring[i0 & mask] * (1 - frac) + ring[(i0 + 1) & mask] * frac;
          let j0 = Math.floor(posB);
          frac = posB - j0;
          const sB = ring[j0 & mask] * (1 - frac) + ring[(j0 + 1) & mask] * frac;
          const shifted = sA * gA + sB * gB;

          // De-harsher smoothing on the shifted signal.
          lp += (shifted - lp) * lpCoef;
          let wetSignal = shifted * (1 - deHarshMix) + lp * deHarshMix;

          // Formant-colour resonators.
          let coloured = 0;
          for (let b = 0; b < 3; b++) {
            const o = b * 4;
            const ic1 = svf[o];
            const ic2 = svf[o + 1];
            const v3 = shifted - ic2;
            const v1 = svfA1[b] * ic1 + svfA2[b] * v3;
            const v2 = ic2 + svfA2[b] * ic1 + svfA3[b] * v3;
            svf[o] = 2 * v1 - ic1;
            svf[o + 1] = 2 * v2 - ic2;
            coloured += v1 * svfK[b] * weights[b];
          }
          wetSignal = wetSignal * (1 - colourMix) + coloured * colourGain * colourMix;

          let y = dry * (1 - mix) + wetSignal * mix;
          if (!Number.isFinite(y)) y = 0;
          if (y > 1.6) y = 1.6;
          else if (y < -1.6) y = -1.6;
          out[n] = y;
          if (Math.abs(y) > peak) peak = Math.abs(y);
          sumSq += y * y;

          write = (write + 1) & mask;
        }
        this._write[c] = write;
        this._phi[c] = phi;
        this._lpState[c] = lp;
        if (c === 0) this._lastRms = Math.sqrt(sumSq / Math.max(1, endSample - startSample));
      }

      // Unused channel gets silence.
      if (outChannels < output.length) {
        const extra = output[outChannels];
        for (let n = startSample; n < endSample; n++) extra[n] = 0;
      }

      const rms = this._lastRms || 0;
      this._env += (rms > this._env ? 0.4 : 0.08) * (rms - this._env);
      this._meter.ratio = ratio;
      this._meter.semis = totalSemis;
      this._meter.active = peak > 0.0008 || this._env > 0.0008 ? 1 : 0;
      this._meter.lat = (windowSamples / sr) * 1000;

      this._blocks++;
      if (this._blocks >= 8) {
        this._blocks = 0;
        try {
          this.port.postMessage({
            __ppMeter: {
              ratio: this._meter.ratio,
              semis: this._meter.semis,
              active: this._meter.active,
              lat: this._meter.lat,
            },
          });
        } catch (err) {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdClearShiftProcessor) {
    ModuleScope.PocketProdClearShiftProcessor = PocketProdClearShiftProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdClearShiftProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdClearShiftProcessor;
};

class PocketProdClearShiftNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getClearShiftProcessor, moduleId);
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
    this._meterState = { ratio: 1, semis: 0, active: 0, lat: 20 };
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

const GUI_TAU = 6.283185307179586;
function signed(value, digits) {
  const rounded = Math.abs(value) < 1e-9 ? 0 : value;
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(digits)}`;
}

export default class PocketProdClearShiftPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdClearShiftNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdClearShiftNode(this);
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
      console.warn('ClearShift GUI could not read parameters', err);
    }
    const infos = new Map();
    for (const info of Object.values(infoMap)) {
      if (!info || typeof info !== 'object') continue;
      const id = typeof info.id === 'string' && info.id ? info.id : '';
      if (id) infos.set(id, { ...info, id });
    }
    const initial = (id) => {
      const value = values[id]?.value;
      return Number.isFinite(value) ? value : infos.get(id)?.defaultValue ?? 0;
    };
    const send = (id, value) => {
      if (!infos.get(id)) return;
      Promise.resolve(node.setParameterValues({ [id]: { id, value, normalized: false } })).catch(() => undefined);
    };
    const sendMany = (payload) => Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
    const signed = (value, digits = 0) => `${value >= 0 ? '+' : ''}${Number(value).toFixed(digits)}`;
    const fmtPct = (value) => `${Math.round(value * 100)}%`;
    const fmtCt = (value) => `${signed(Math.round(value), 0)} ct`;
    const fmtSt = (value) => `${signed(value, 1)} st`;

    const plate = createFaceplate({
      title: 'ClearShift Vocal',
      subtitle: 'GRAIN PITCH SHIFTER',
      tagline: 'Overlap-add grain shifter. Keep the voice crisp while pitch and formant move.',
      accent: '#5ce1b9',
      variant: 'obsidian',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Deep Demon Formant (-5 st)', values: { semitones: -5, cents: 0, formant: -5, formantLock: 1, smoothness: 0.62, mix: 1 } },
        { name: 'Chipmunk Harmony (+7 st)', values: { semitones: 7, cents: 0, formant: 6, formantLock: 1, smoothness: 0.52, mix: 1 } },
        { name: 'Clean Pop Polish', values: { semitones: 0, cents: 6, formant: 0.5, formantLock: 1, smoothness: 0.78, mix: 0.35 } },
        { name: 'Natural Emo Rap', values: { semitones: 3, cents: 0, formant: 0, formantLock: 1, smoothness: 0.66, mix: 0.45 } },
        { name: 'Octave Down', values: { semitones: -12, cents: 0, formant: 0, formantLock: 1, smoothness: 0.58, mix: 1 } },
        { name: 'Octave Up', values: { semitones: 12, cents: 0, formant: 0, formantLock: 1, smoothness: 0.5, mix: 1 } },
        { name: 'Radio Voice', values: { semitones: 1, cents: 0, formant: 2, formantLock: 1, smoothness: 0.82, mix: 1 } },
        { name: 'Thick Double', values: { semitones: 0, cents: 12, formant: 0, formantLock: 1, smoothness: 0.7, mix: 0.5 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-cs');
    root.style.background = 'radial-gradient(120% 90% at 20% 0%, rgba(13,148,136,0.30), transparent 58%), linear-gradient(160deg, #071b1c 0%, #040d0e 52%, #08201f 100%)';
    root.style.borderColor = 'rgba(92,225,185,0.24)';
    root.style.setProperty('--wgk-ink', '#eafff9');
    root.style.setProperty('--wgk-ink-soft', '#8cb8ae');
    root.style.setProperty('--wgk-line', 'rgba(92,225,185,0.2)');
    root.style.setProperty('--wgk-inset', 'rgba(2,12,13,0.42)');

    ensureGuiStyles(
      'pp-cs-style',
      `.pp-cs::before{display:none !important;}
.pp-cs .pp-wgk-title-wrap{flex-basis:100%;}
.pp-cs .pp-wgk-subtitle{text-align:left;color:#5ce1b9;}
.pp-cs .pp-wgk-tagline{color:#8cb8ae;}
.pp-cs-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(92,225,185,0.22);background:#031012;box-shadow:inset 0 1px 0 rgba(255,255,255,0.06),0 8px 18px rgba(0,0,0,0.4);}
.pp-cs-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(92,225,185,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-cs-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#eafff9;letter-spacing:0.02em;}
.pp-cs-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#5ce1b9;letter-spacing:0.06em;}
.pp-cs-stepper{display:grid;grid-template-columns:44px minmax(0,1fr) 44px auto;gap:6px;align-items:stretch;min-width:0;}
.pp-cs-stepbtn{min-height:46px;padding:0;border-radius:10px;border:1px solid rgba(92,225,185,0.32);background:rgba(92,225,185,0.10);color:#b7f5e4;font-family:inherit;font-size:20px;font-weight:700;line-height:1;cursor:pointer;touch-action:manipulation;}
.pp-cs-stepbtn:disabled{opacity:0.35;}
.pp-cs-reset{min-height:46px;min-width:46px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#9fb5b0;font-family:inherit;font-size:10px;font-weight:700;cursor:pointer;touch-action:manipulation;}
.pp-cs-stepdisplay{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px 6px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.28);}
.pp-cs-stepvalue{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:19px;font-weight:700;color:#eafff9;letter-spacing:0.02em;line-height:1.2;white-space:nowrap;}
.pp-cs-stepsub{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;letter-spacing:0.06em;text-transform:uppercase;color:#7fa99e;line-height:1.25;white-space:nowrap;}
.pp-cs-lock{display:flex;align-items:center;justify-content:space-between;gap:9px;padding:8px 9px;}
.pp-cs-lockcopy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto;}
.pp-cs-locktitle{font-size:10px;font-weight:700;color:#eafff9;letter-spacing:0.02em;}
.pp-cs-lockhint{font-size:8.5px;line-height:1.3;color:#7fa99e;}
.pp-cs-lock .pp-wgk-switch{flex:0 0 auto;min-width:96px;max-width:122px;}
@media (max-width:350px){.pp-cs .pp-wgk-title{font-size:20px;letter-spacing:0.03em;}}`,
    );

    const state = {
      semitones: Math.max(-12, Math.min(12, Math.round(initial('semitones')))),
      cents: initial('cents'),
      formant: initial('formant'),
      formantLock: initial('formantLock') >= 0.5,
      smoothness: initial('smoothness'),
      mix: initial('mix'),
    };

    const strip = document.createElement('div');
    strip.className = 'pp-cs-strip';
    const stripMain = document.createElement('span');
    const stripRight = document.createElement('span');
    strip.append(stripMain, stripRight);
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 214;
    canvas.className = 'pp-cs-canvas';
    canvas.setAttribute('aria-label', 'ClearShift grain window visualizer');
    body.appendChild(canvas);

    // Semitone stepper keeps the fast one-tap workflow.
    const stepper = document.createElement('div');
    stepper.className = 'pp-cs-stepper';
    const makeStepBtn = (label, aria) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pp-cs-stepbtn';
      btn.textContent = label;
      btn.setAttribute('aria-label', aria);
      return btn;
    };
    const minusBtn = makeStepBtn('−', 'Semitone down');
    const plusBtn = makeStepBtn('+', 'Semitone up');
    const stepDisplay = document.createElement('div');
    stepDisplay.className = 'pp-cs-stepdisplay';
    const stepValue = document.createElement('span');
    stepValue.className = 'pp-cs-stepvalue';
    const stepSub = document.createElement('span');
    stepSub.className = 'pp-cs-stepsub';
    stepDisplay.append(stepValue, stepSub);
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'pp-cs-reset';
    resetBtn.textContent = 'Reset';
    resetBtn.setAttribute('aria-label', 'Reset pitch to zero');
    stepper.append(minusBtn, stepDisplay, plusBtn, resetBtn);
    body.appendChild(stepper);

    // Formant lock panel.
    const lockPanel = createPanel('pp-cs-lock');
    const lockCopy = document.createElement('div');
    lockCopy.className = 'pp-cs-lockcopy';
    const lockTitle = document.createElement('span');
    lockTitle.className = 'pp-cs-locktitle';
    lockTitle.textContent = 'Formant Anchor';
    const lockHint = document.createElement('span');
    lockHint.className = 'pp-cs-lockhint';
    lockHint.textContent = 'Anchor formants so high shifts stay natural.';
    lockCopy.append(lockTitle, lockHint);
    const lockSwitch = createSwitch('Formant Lock', ['Free', 'Locked'], state.formantLock ? 1 : 0, {
      accent: '#5ce1b9',
      ariaLabel: 'Formant lock',
      node,
      paramId: 'formantLock',
      defaultIndex: Math.round(infos.get('formantLock')?.defaultValue ?? 1),
      onChange: (index) => {
        state.formantLock = index === 1;
        send('formantLock', state.formantLock ? 1 : 0);
        paintReadout();
      },
    });
    lockPanel.append(lockCopy, lockSwitch.el);
    body.appendChild(lockPanel);

    let semiKnob = null;
    let centsKnob = null;
    let lastMain = '';
    let lastRight = '';

    const paintReadout = () => {
      const total = state.semitones + state.cents / 100;
      const main = `SHIFT ${signed(total, 2)} st · FORMANT ${signed(state.formant, 1)} st`;
      if (main !== lastMain) {
        lastMain = main;
        stripMain.textContent = main;
        stripMain.title = main;
      }
      const right = `${state.formantLock ? 'LOCKED' : 'FREE'} · MIX ${Math.round(state.mix * 100)}%`;
      if (right !== lastRight) {
        lastRight = right;
        stripRight.textContent = right;
      }
    };

    const paintStepper = () => {
      const semis = Math.round(state.semitones);
      const cts = Math.round(state.cents);
      stepValue.textContent = `${signed(semis, 0)} st`;
      stepSub.textContent = `SHIFT ${signed(semis + cts / 100, 2)} st`;
      minusBtn.disabled = semis <= -12;
      plusBtn.disabled = semis >= 12;
      minusBtn.style.opacity = minusBtn.disabled ? '0.35' : '1';
      plusBtn.style.opacity = plusBtn.disabled ? '0.35' : '1';
    };

    const setSemitones = (next) => {
      const value = Math.max(-12, Math.min(12, Math.round(next)));
      if (value === Math.round(state.semitones)) return;
      state.semitones = value;
      if (semiKnob) semiKnob.setFromCode(value);
      paintStepper();
      paintReadout();
      send('semitones', value);
    };

    minusBtn.addEventListener('click', () => setSemitones(state.semitones - 1));
    plusBtn.addEventListener('click', () => setSemitones(state.semitones + 1));
    resetBtn.addEventListener('click', () => {
      state.semitones = 0;
      state.cents = 0;
      if (semiKnob) semiKnob.setFromCode(0);
      if (centsKnob) centsKnob.setFromCode(0);
      paintStepper();
      paintReadout();
      sendMany({
        semitones: { id: 'semitones', value: 0, normalized: false },
        cents: { id: 'cents', value: 0, normalized: false },
      });
    });

    body.appendChild(createSectionTitle('Vocal Shifter'));
    const grid = createGrid(3, { gap: '10px 8px', narrowCols: 2 });
    const knobById = new Map();
    const controls = [];

    const handleChange = (id, rawValue) => {
      let value = rawValue;
      if (id === 'semitones') value = Math.max(-12, Math.min(12, Math.round(value)));
      if (id === 'cents') value = Math.max(-100, Math.min(100, value));
      if (id in state) state[id] = value;
      send(id, value);
      if (id === 'semitones' || id === 'cents') paintStepper();
      paintReadout();
    };

    const addKnob = (id, accent, format, cap = 'obsidian', size = 58, label) => {
      const info = infos.get(id);
      if (!info) return null;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size,
        cap,
        format,
        label,
        onInput: (value) => handleChange(id, value),
      });
      knobById.set(id, knob);
      controls.push(knob);
      grid.appendChild(knob.el);
      return knob;
    };

    semiKnob = addKnob('semitones', '#5ce1b9', (value) => `${signed(Math.round(value), 0)} st`, 'obsidian');
    centsKnob = addKnob('cents', '#5ce1b9', fmtCt, 'obsidian');
    addKnob('formant', '#8ab4ff', fmtSt, 'navy');
    addKnob('smoothness', '#fbbf24', fmtPct, 'aluminum', 58, 'Smoothness');
    addKnob('mix', '#f2ede2', fmtPct, 'bakelite');
    body.appendChild(grid);

    paintStepper();
    paintReadout();

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      if (data.id === 'formantLock') {
        state.formantLock = value >= 0.5;
        lockSwitch.setIndex(state.formantLock ? 1 : 0);
        paintReadout();
        return;
      }
      const knob = knobById.get(data.id);
      if (!knob) return;
      if (data.id === 'semitones') value = Math.max(-12, Math.min(12, Math.round(value)));
      knob.setFromCode(value);
      if (data.id in state) state[data.id] = value;
      if (data.id === 'semitones' || data.id === 'cents') paintStepper();
      paintReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let grainScroll = 0;

    const roundRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      paintReadout();
      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : {};
        const active = Boolean(meter.active);
        const lat = Number.isFinite(meter.lat) ? meter.lat : 20;
        const total = state.semitones + state.cents / 100;
        const ratio = Number.isFinite(meter.ratio) ? meter.ratio : Math.pow(2, total / 12);
        const shiftPos = Number.isFinite(meter.semis) ? meter.semis : total;
        ctx.save();
        ctx.clearRect(0, 0, w, h);

        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#061a1c');
        bg.addColorStop(0.55, '#031011');
        bg.addColorStop(1, '#082322');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const glow = ctx.createRadialGradient(w * 0.5, h * 0.36, 8, w * 0.5, h * 0.36, w * 0.64);
        glow.addColorStop(0, `rgba(92,225,185,${0.12 + 0.05 * Math.sin(t * 1.4)})`);
        glow.addColorStop(0.55, 'rgba(92,225,185,0.03)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Fine studio grid.
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(92,225,185,0.08)';
        for (let i = 1; i < 5; i++) {
          const y = (h / 5) * i;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        for (let x = 48; x < w; x += 96) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }

        // Scrolling overlapping Hann grain windows.
        grainScroll = (grainScroll + 0.28 + state.smoothness * 0.55) % 1;
        const spacing = 74;
        const grainW = 128;
        const baseY = 158;
        const offset = grainScroll * spacing * 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.clip();
        for (let k = -1; k < 9; k++) {
          const cx = k * spacing - offset + 44;
          ctx.beginPath();
          for (let i = 0; i <= 26; i++) {
            const u = i / 26;
            const x = cx - grainW / 2 + u * grainW;
            const win = 0.5 - 0.5 * Math.cos(Math.PI * 2 * u);
            const y = baseY - win * 40;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = 'rgba(92,225,185,0.30)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineTo(cx + grainW / 2, baseY);
          ctx.lineTo(cx - grainW / 2, baseY);
          ctx.closePath();
          ctx.fillStyle = 'rgba(92,225,185,0.045)';
          ctx.fill();
        }
        ctx.restore();

        ctx.strokeStyle = 'rgba(92,225,185,0.18)';
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        ctx.lineTo(w, baseY);
        ctx.stroke();

        // Central readout plate.
        roundRect(100, 37, w - 200, 88, 14);
        ctx.fillStyle = 'rgba(3,16,17,0.74)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(92,225,185,0.24)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 38px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = active ? '#eafff9' : '#cfe9e2';
        ctx.shadowColor = active ? 'rgba(92,225,185,0.55)' : 'rgba(92,225,185,0.2)';
        ctx.shadowBlur = 12;
        ctx.fillText(`${signed(total, 2)} st`, w / 2, 73);
        ctx.shadowBlur = 0;
        ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#7fc9b8';
        ctx.fillText(`${signed(Math.round(state.cents), 0)} ct  ·  ${ratio.toFixed(3)}×  ·  ${Math.round(lat)} ms`, w / 2, 104);

        // Corner tags.
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = active ? '#5ce1b9' : '#4e7a70';
        ctx.fillText(active ? '● SHIFTING' : '○ READY', 12, 19);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#567d74';
        ctx.fillText('GRAIN OLA · HANN', w - 12, 19);

        // Shift amount LED strip.
        const leds = 25;
        const stripW = 170;
        const x0 = w / 2 - stripW / 2;
        const y0 = h - 31;
        const pos = Math.max(-12, Math.min(12, shiftPos));
        for (let i = 0; i < leds; i++) {
          const on =
            pos >= 0
              ? i >= 12 && i <= 12 + Math.round((pos / 12) * 12)
              : i <= 12 && i >= 12 - Math.round((-pos / 12) * 12);
          const mid = i === 12;
          ctx.fillStyle = mid ? 'rgba(255,255,255,0.42)' : on ? (pos > 0 ? '#5ce1b9' : '#8ab4ff') : 'rgba(255,255,255,0.09)';
          if (on) {
            ctx.shadowColor = pos > 0 ? '#5ce1b9' : '#8ab4ff';
            ctx.shadowBlur = 5;
          }
          ctx.fillRect(x0 + i * 6.8, y0, 4.4, 6);
          ctx.shadowBlur = 0;
        }

        ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#567d74';
        ctx.fillText(`L / R · ${state.formantLock ? 'LOCKED' : 'FREE'}`, 12, h - 8);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(183,245,228,0.72)';
        ctx.fillText(`GLIDE ${Math.round(state.smoothness * 100)}% · MIX ${Math.round(state.mix * 100)}%`, w - 12, h - 8);
        ctx.restore();
      }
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
