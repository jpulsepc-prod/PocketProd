/**
 * PocketProd VoxFront - local WAM 2.0 clean 3-slider vocal dynamics processor.
 * Gate, Comp with automatic makeup gain, and Gain ceiling with a center
 * attenuation meter. Green studio GUI. Source for /plugins/voxfront/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createFader, createKnob, createLedMeter, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#22c55e';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.voxfront',
  name: 'PocketProd VoxFront',
  vendor: 'PocketProd.',
  description: 'Clean 3-slider vocal dynamics processor with Gate, Comp and automatic makeup gain, Gain ceiling and center attenuation metering.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'vocal', 'compressor', 'gate', 'dynamics', 'r-vox', 'voice', 'mix'],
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
const getVoxfrontProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const dbToAmp = (db) => Math.pow(10, db / 20);

  class PocketProdVoxfrontProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        gate: new WamParameterInfo('gate', { type: 'float', label: 'Gate', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
        comp: new WamParameterInfo('comp', { type: 'float', label: 'Comp', defaultValue: 0.5, minValue: 0, maxValue: 1, units: '' }),
        gain: new WamParameterInfo('gain', { type: 'float', label: 'Gain', defaultValue: 8, minValue: 0, maxValue: 24, units: 'dB' }),
      };
    }

    _initialize() {
      super._initialize();
      this._env = 0;
      this._gateEnv = 0;
      this._gateGain = 1;
      this._meterGr = 0;
      this._meterGate = 0;
      this._meterLevel = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const gate = clampNum(at('gate'), 0, 1);
      const comp = clampNum(at('comp'), 0, 1);
      const gainDb = clampNum(at('gain'), 0, 24);
      const ceiling = dbToAmp(gainDb);
      const gateThrDb = -62 + gate * 40;
      const ratio = 1 + comp * 9;
      const compThrDb = -24;
      const makeupDb = comp * 10;
      const sr = worklet.sampleRate || 48000;
      const compAttC = Math.exp(-1 / (0.004 * sr));
      const compRelC = Math.exp(-1 / (0.12 * sr));
      const gateAttC = Math.exp(-1 / (0.002 * sr));
      const gateRelC = Math.exp(-1 / (0.15 * sr));
      const gateOpenC = 1 - Math.exp(-1 / (0.04 * sr));
      const gateCloseC = 1 - Math.exp(-1 / (0.003 * sr));
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let env = this._env;
      let gateEnv = this._gateEnv;
      let gateGain = this._gateGain;
      let maxGr = 0;
      let maxGateDb = 0;
      let maxLevel = 0;

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const l = Number.isFinite(rawL) ? rawL : 0;
        const r = Number.isFinite(rawR) ? rawR : 0;
        const d = Math.max(Math.abs(l), Math.abs(r));
        env = d > env ? d + (env - d) * compAttC : d + (env - d) * compRelC;
        gateEnv = d > gateEnv ? d + (gateEnv - d) * gateAttC : d + (gateEnv - d) * gateRelC;
        const gateEnvDb = 20 * Math.log10(gateEnv + 1e-9);
        const gateReductionDb = gateEnvDb < gateThrDb ? (gateThrDb - gateEnvDb) * 2.2 : 0;
        const targetGate = dbToAmp(-gateReductionDb);
        gateGain += (targetGate - gateGain) * (targetGate < gateGain ? gateCloseC : gateOpenC);
        if (gateReductionDb > maxGateDb) maxGateDb = gateReductionDb;
        const envDb = 20 * Math.log10(env * gateGain + 1e-9);
        const over = envDb - compThrDb;
        const gr = over > 0 ? over * (1 - 1 / ratio) : 0;
        if (gr > maxGr) maxGr = gr;
        const gain = dbToAmp(-gr + makeupDb) * gateGain;
        let yl = l * gain;
        let yr = r * gain;
        // Soft gain ceiling at the Gain slider level.
        const knee = ceiling * 0.7;
        const span = Math.max(1e-5, ceiling * 0.3);
        const al = Math.abs(yl);
        if (al > knee) yl = (yl < 0 ? -1 : 1) * (knee + span * Math.tanh((al - knee) / span));
        const ar = Math.abs(yr);
        if (ar > knee) yr = (yr < 0 ? -1 : 1) * (knee + span * Math.tanh((ar - knee) / span));
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        const lv = Math.max(Math.abs(yl), Math.abs(yr));
        if (lv > maxLevel) maxLevel = lv;
      }

      this._env = env;
      this._gateEnv = gateEnv;
      this._gateGain = gateGain;
      this._meterGr = this._meterGr * 0.72 + maxGr * 0.28;
      this._meterGate = this._meterGate * 0.72 + Math.min(30, maxGateDb) * 0.28;
      this._meterLevel = this._meterLevel * 0.7 + Math.min(1, maxLevel) * 0.3;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { gr: this._meterGr, gate: this._meterGate, level: this._meterLevel } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdVoxfrontProcessor) {
    ModuleScope.PocketProdVoxfrontProcessor = PocketProdVoxfrontProcessor;
    worklet.registerProcessor(moduleId, PocketProdVoxfrontProcessor);
  }
  return PocketProdVoxfrontProcessor;
};

class PocketProdVoxfrontNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getVoxfrontProcessor, moduleId);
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
    this._meterState = { gr: 0, gate: 0, level: 0 };
    this.port.addEventListener('message', (event) => {
      const data = event.data;
      if (data && data.__ppMeter) this._meterState = data.__ppMeter;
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

export default class PocketProdVoxfrontPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdVoxfrontNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdVoxfrontNode(this);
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
      console.warn('VoxFront GUI could not read parameters', err);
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

    ensureGuiStyles('pp-vox-gui-css', `
      .pp-vox-note { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:2px 8px; min-width:0; font-size:8px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:var(--wgk-ink-soft); }
      .pp-vox-note span:last-child { color:#4ade80; letter-spacing:0.08em; }
      .pp-vox-strip { display:grid; grid-template-columns:minmax(0,0.9fr) minmax(0,1.25fr) minmax(0,0.9fr); align-items:stretch; gap:7px; min-width:0; padding:9px 7px 8px; border-radius:13px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, rgba(44,54,67,0.9), rgba(13,18,25,0.98)); box-shadow:inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -2px 6px rgba(0,0,0,0.55), 0 5px 12px rgba(0,0,0,0.35); }
      .pp-vox-fader-col { display:flex; align-items:flex-start; justify-content:center; min-width:0; }
      .pp-vox-center { display:flex; flex-direction:column; align-items:center; gap:6px; min-width:0; padding:7px 4px 6px; border-radius:10px; border:1px solid rgba(255,255,255,0.08); background:linear-gradient(180deg, rgba(4,8,12,0.75), rgba(8,13,19,0.9)); box-shadow:inset 0 2px 7px rgba(0,0,0,0.62); }
      .pp-vox-center-title { max-width:100%; text-align:center; font-size:7px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#8fa2b8; line-height:1.3; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-vox-leds { display:flex; align-items:stretch; justify-content:center; gap:7px; min-width:0; }
      .pp-vox-db { display:flex; flex-direction:column; align-items:center; gap:2px; width:100%; min-width:0; font-family:"JetBrains Mono",ui-monospace,monospace; }
      .pp-vox-db-row { display:flex; align-items:baseline; justify-content:space-between; gap:4px; width:100%; min-width:0; font-size:7.5px; font-weight:700; }
      .pp-vox-db-row span:first-child { color:#7f93a9; letter-spacing:0.08em; }
      .pp-vox-db-row span:last-child { color:#dcfce7; white-space:nowrap; }
      .pp-vox-db-row.is-comp span:last-child { color:#fde68a; }
      .pp-vox-gain-row { display:flex; align-items:center; gap:11px; min-width:0; padding:8px 10px; border-radius:12px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, rgba(30,38,48,0.9), rgba(12,16,22,0.96)); box-shadow:inset 0 1px 0 rgba(255,255,255,0.07); }
      .pp-vox-gain-copy { display:flex; flex-direction:column; gap:2px; flex:1 1 auto; min-width:0; }
      .pp-vox-gain-copy strong { font-size:9px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#a7f3d0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-vox-gain-copy span { font-size:9px; line-height:1.35; color:var(--wgk-ink-soft); }
    `);

    const face = createFaceplate({
      title: 'VoxFront',
      subtitle: 'VOCAL DYNAMICS',
      tagline: 'Clean dark-slate console strip with dual vertical faders and a center attenuation meter.',
      variant: 'slate',
      accent: ACCENT,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Broadcast Voice', values: { gate: 0.35, comp: 0.45, gain: 12 } },
        { name: 'Tight Podcast', values: { gate: 0.55, comp: 0.65, gain: 10 } },
        { name: 'Soft Ballad', values: { gate: 0.2, comp: 0.3, gain: 6 } },
        { name: 'Loud Lead', values: { gate: 0.4, comp: 0.8, gain: 14 } },
        { name: 'Room Noise Clean', values: { gate: 0.7, comp: 0.4, gain: 9 } },
        { name: 'Smooth Lead Vocal', values: { gate: 0.3, comp: 0.55, gain: 11 } },
        { name: 'Rap Vocal Control', values: { gate: 0.45, comp: 0.82, gain: 15 } },
      ],
    });
    const root = face.root;
    root.style.minWidth = '0';

    const note = document.createElement('div');
    note.className = 'pp-vox-note';
    const noteLeft = document.createElement('span');
    noteLeft.textContent = 'GATE / COMP DUAL FADER';
    const noteRight = document.createElement('span');
    noteRight.textContent = 'AUTO MAKEUP';
    note.append(noteLeft, noteRight);
    face.body.appendChild(note);

    const strip = document.createElement('div');
    strip.className = 'pp-vox-strip';

    const gateFader = createFader(node, infos.get('gate'), initial('gate'), {
      accent: '#4ade80',
      height: 166,
      format: (v) => `${Math.round(v * 100)}%`,
    });
    const compFader = createFader(node, infos.get('comp'), initial('comp'), {
      accent: '#fbbf24',
      height: 166,
      format: (v) => `${Math.round(v * 100)}%`,
    });
    const gateCol = document.createElement('div');
    gateCol.className = 'pp-vox-fader-col';
    gateCol.appendChild(gateFader.el);
    const compCol = document.createElement('div');
    compCol.className = 'pp-vox-fader-col';
    compCol.appendChild(compFader.el);

    const center = document.createElement('div');
    center.className = 'pp-vox-center';
    const centerTitle = document.createElement('div');
    centerTitle.className = 'pp-vox-center-title';
    centerTitle.textContent = 'CENTER ATTENUATION';
    const leds = document.createElement('div');
    leds.className = 'pp-vox-leds';
    const gateMeter = createLedMeter({ segments: 18, orientation: 'vertical', width: 18, accent: '#4ade80', warn: '#fde047', hot: '#fb923c', label: 'GATE' });
    const compMeter = createLedMeter({ segments: 18, orientation: 'vertical', width: 18, accent: '#fbbf24', warn: '#fb923c', hot: '#f87171', label: 'COMP' });
    leds.append(gateMeter.el, compMeter.el);
    const dbWrap = document.createElement('div');
    dbWrap.className = 'pp-vox-db';
    const gateRow = document.createElement('div');
    gateRow.className = 'pp-vox-db-row';
    const gateLabel = document.createElement('span');
    gateLabel.textContent = 'GATE';
    const gateVal = document.createElement('span');
    gateVal.textContent = '-0.0 dB';
    gateRow.append(gateLabel, gateVal);
    const compRow = document.createElement('div');
    compRow.className = 'pp-vox-db-row is-comp';
    const compLabel = document.createElement('span');
    compLabel.textContent = 'COMP';
    const compVal = document.createElement('span');
    compVal.textContent = '-0.0 dB';
    compRow.append(compLabel, compVal);
    dbWrap.append(gateRow, compRow);
    center.append(centerTitle, leds, dbWrap);
    strip.append(gateCol, center, compCol);
    face.body.appendChild(strip);

    const gainRow = document.createElement('div');
    gainRow.className = 'pp-vox-gain-row';
    const gainKnob = createKnob(node, infos.get('gain'), initial('gain'), {
      size: 62,
      cap: 'green',
      accent: '#a7f3d0',
      format: (v) => `+${v.toFixed(1)} dB`,
      label: 'GAIN CEILING',
    });
    const gainCopy = document.createElement('div');
    gainCopy.className = 'pp-vox-gain-copy';
    const gainTitle = document.createElement('strong');
    gainTitle.textContent = 'Ceiling / Output Limit';
    const gainDesc = document.createElement('span');
    gainDesc.textContent = 'Automatic makeup follows the COMP fader. Set the final ceiling here.';
    gainCopy.append(gainTitle, gainDesc);
    gainRow.append(gainKnob.el, gainCopy);
    face.body.appendChild(gainRow);

    const controls = new Map([
      ['gate', gateFader],
      ['comp', compFader],
      ['gain', gainKnob],
    ]);

    const onAutomation = (event) => {
      const data = event && event.detail && event.detail.data;
      if (!data || !data.id) return;
      const info = infos.get(data.id);
      if (!info) return;
      let value = Number(data.value);
      if (!Number.isFinite(value)) return;
      if (data.normalized) value = info.minValue + value * (info.maxValue - info.minValue);
      const control = controls.get(data.id);
      if (control) control.setFromCode(value);
    };
    node.addEventListener('wam-automation', onAutomation);

    let raf = 0;
    let alive = true;
    let shownGate = 0;
    let shownGr = 0;
    let peakGate = 0;
    let peakComp = 0;

    const draw = () => {
      if (!alive) return;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { gr: 0, gate: 0, level: 0 };
      const gateDb = Math.max(0, Math.min(30, Number.isFinite(meter.gate) ? meter.gate : 0));
      const grDb = Math.max(0, Math.min(12, Number.isFinite(meter.gr) ? meter.gr : 0));
      shownGate += (gateDb - shownGate) * 0.2;
      shownGr += (grDb - shownGr) * 0.2;
      const gateNorm = Math.min(1, shownGate / 30);
      const compNorm = Math.min(1, shownGr / 12);
      peakGate = Math.max(gateNorm, peakGate * 0.985);
      peakComp = Math.max(compNorm, peakComp * 0.985);
      gateMeter.set(gateNorm, peakGate);
      compMeter.set(compNorm, peakComp);
      gateVal.textContent = `-${shownGate.toFixed(1)} dB`;
      compVal.textContent = `-${shownGr.toFixed(1)} dB`;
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
