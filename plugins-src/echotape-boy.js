/**
 * PocketProd EchoTape Boy - local WAM 2.0 stereo / ping-pong tape delay.
 * Tempo-synced note divisions, Tape Saturation, Wow/Flutter modulation,
 * Lo-Fi filter switch, Feedback and Mix. Warm amber studio GUI.
 * Source for /plugins/echotape-boy/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb923c';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.echotape-boy',
  name: 'PocketProd EchoTape Boy',
  vendor: 'PocketProd.',
  description: 'Stereo and ping-pong tempo-synced tape delay with note divisions, Tape Saturation, Wow/Flutter modulation, Lo-Fi filter switch, Feedback and Mix.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'delay', 'echo', 'tape', 'ping pong', 'echoboy', 'wow', 'flutter'],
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
const getEchoTapeBoyProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const TWO_PI = Math.PI * 2;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const DIV_BEATS = [0.25, 0.5, 1 / 3, 1, 1.5, 2, 4];
  const readDelay = (buf, w, delay, size) => {
    let pos = w - delay;
    while (pos < 0) pos += size;
    while (pos >= size) pos -= size;
    const i0 = Math.floor(pos);
    const frac = pos - i0;
    const i1 = i0 + 1 >= size ? 0 : i0 + 1;
    return buf[i0] + (buf[i1] - buf[i0]) * frac;
  };

  class PocketProdEchoTapeBoyProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        bpm: new WamParameterInfo('bpm', { type: 'float', label: 'BPM', defaultValue: 120, minValue: 40, maxValue: 240, units: 'BPM' }),
        division: new WamParameterInfo('division', { type: 'choice', label: 'Division', defaultValue: 3, minValue: 0, maxValue: 6, choices: ['1/16', '1/8', '1/8T', '1/4', '1/4 D', '1/2', '1/1'] }),
        feedback: new WamParameterInfo('feedback', { type: 'float', label: 'Feedback', defaultValue: 0.42, minValue: 0, maxValue: 0.92, units: '' }),
        saturation: new WamParameterInfo('saturation', { type: 'float', label: 'Tape Sat', defaultValue: 0.3, minValue: 0, maxValue: 1, units: '' }),
        wow: new WamParameterInfo('wow', { type: 'float', label: 'Wow', defaultValue: 0.2, minValue: 0, maxValue: 1, units: '' }),
        flutter: new WamParameterInfo('flutter', { type: 'float', label: 'Flutter', defaultValue: 0.15, minValue: 0, maxValue: 1, units: '' }),
        lofi: new WamParameterInfo('lofi', { type: 'choice', label: 'Lo-Fi Filter', defaultValue: 0, minValue: 0, maxValue: 1, choices: ['Hi-Fi', 'Lo-Fi'] }),
        pingpong: new WamParameterInfo('pingpong', { type: 'choice', label: 'Routing', defaultValue: 1, minValue: 0, maxValue: 1, choices: ['Stereo', 'Ping-Pong'] }),
        mix: new WamParameterInfo('mix', { type: 'float', label: 'Mix', defaultValue: 0.35, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      const size = Math.ceil(6.2 * sr) + 16;
      this._size = size;
      this._bufL = new Float32Array(size);
      this._bufR = new Float32Array(size);
      this._writePos = 0;
      this._delaySm = 0;
      this._delayInit = false;
      this._wowPhase = 0;
      this._flutterPhase = 0;
      this._tapeLpL = 0;
      this._tapeLpR = 0;
      this._lofiHpInL = 0; this._lofiHpOutL = 0;
      this._lofiHpInR = 0; this._lofiHpOutR = 0;
      this._lofiLpL = 0; this._lofiLpR = 0;
      this._holdL = 0; this._holdR = 0;
      this._holdCntL = 0; this._holdCntR = 0;
      this._meterLevel = 0;
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const sr = worklet.sampleRate || 48000;
      const bpm = clampNum(at('bpm'), 40, 240);
      const divIdx = Math.max(0, Math.min(6, Math.round(at('division'))));
      const feedback = clampNum(at('feedback'), 0, 0.92);
      const saturation = clampNum(at('saturation'), 0, 1);
      const wow = clampNum(at('wow'), 0, 1);
      const flutter = clampNum(at('flutter'), 0, 1);
      const lofi = Math.round(at('lofi')) >= 1;
      const pingpong = Math.round(at('pingpong')) >= 1;
      const mix = clampNum(at('mix'), 0, 1);
      const targetDelay = clampNum((60 / bpm) * (DIV_BEATS[divIdx] || 1), 0.008, 6.0) * sr;
      if (!this._delayInit) {
        this._delaySm = targetDelay;
        this._delayInit = true;
      }
      const smoothC = 1 - Math.exp(-1 / (0.04 * sr));
      const wowDepth = wow * 0.0045 * sr;
      const flutterDepth = flutter * 0.0007 * sr;
      const wowRate = 0.55;
      const flutterRate = 7.2;
      const satDrive = 1 + saturation * 6;
      const satNorm = 1 / Math.tanh(satDrive);
      const tapeC = 1 - Math.exp((-TWO_PI * (saturation > 0.01 ? 6500 : 17000)) / sr);
      const lofiHpC = Math.exp((-TWO_PI * 280) / sr);
      const lofiLpC = 1 - Math.exp((-TWO_PI * 3200) / sr);

      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      const bufL = this._bufL, bufR = this._bufR, size = this._size;
      let writePos = this._writePos;
      let delaySm = this._delaySm;
      let wowPhase = this._wowPhase;
      let flutterPhase = this._flutterPhase;
      let tapeLpL = this._tapeLpL, tapeLpR = this._tapeLpR;
      let lofiHpInL = this._lofiHpInL, lofiHpOutL = this._lofiHpOutL;
      let lofiHpInR = this._lofiHpInR, lofiHpOutR = this._lofiHpOutR;
      let lofiLpL = this._lofiLpL, lofiLpR = this._lofiLpR;
      let holdL = this._holdL, holdR = this._holdR;
      let holdCntL = this._holdCntL, holdCntR = this._holdCntR;
      let maxLevel = 0;

      const processFb = (x) => {
        // Tape saturation blended by amount: clean bypass at 0, soft tape compression above.
        const s = Math.tanh(x * satDrive) * satNorm;
        return x * (1 - saturation) + s * saturation * 0.85;
      };

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const l = Number.isFinite(rawL) ? rawL : 0;
        const r = Number.isFinite(rawR) ? rawR : 0;
        delaySm += (targetDelay - delaySm) * smoothC;
        wowPhase += wowRate / sr; if (wowPhase >= 1) wowPhase -= 1;
        flutterPhase += flutterRate / sr; if (flutterPhase >= 1) flutterPhase -= 1;
        const modW = Math.sin(TWO_PI * wowPhase) * wowDepth;
        const modF = Math.sin(TWO_PI * flutterPhase) * flutterDepth;
        const modL = modW + modF;
        const modR = Math.sin(TWO_PI * wowPhase + 0.8) * wowDepth * 0.85 + Math.sin(TWO_PI * flutterPhase + 0.9) * flutterDepth * 0.9;
        const wetL = readDelay(bufL, writePos, delaySm - modL, size);
        const wetR = readDelay(bufR, writePos, delaySm - modR, size);

        // Tape feedback path: saturation, head bump low-pass, optional Lo-Fi band + sample hold.
        let fbL = processFb(wetL);
        let fbR = processFb(wetR);
        tapeLpL += tapeC * (fbL - tapeLpL);
        tapeLpR += tapeC * (fbR - tapeLpR);
        fbL = tapeLpL;
        fbR = tapeLpR;
        if (lofi) {
          const hpL = lofiHpC * (lofiHpOutL + fbL - lofiHpInL);
          lofiHpInL = fbL; lofiHpOutL = hpL;
          lofiLpL += lofiLpC * (hpL - lofiLpL);
          const hpR = lofiHpC * (lofiHpOutR + fbR - lofiHpInR);
          lofiHpInR = fbR; lofiHpOutR = hpR;
          lofiLpR += lofiLpC * (hpR - lofiLpR);
          holdCntL++;
          if (holdCntL >= 4) { holdCntL = 0; holdL = Math.round(lofiLpL * 48) / 48; }
          holdCntR++;
          if (holdCntR >= 4) { holdCntR = 0; holdR = Math.round(lofiLpR * 48) / 48; }
          fbL = holdL;
          fbR = holdR;
        }

        let writeL, writeR;
        if (pingpong) {
          writeL = (l + r) * 0.5 + feedback * fbR;
          writeR = feedback * fbL;
        } else {
          writeL = l + feedback * fbL;
          writeR = r + feedback * fbR;
        }
        bufL[writePos] = writeL;
        bufR[writePos] = writeR;
        writePos = writePos + 1 >= size ? 0 : writePos + 1;

        let yl = l * (1 - mix) + wetL * mix;
        let yr = r * (1 - mix) + wetR * mix;
        if (yl > 1.4) yl = 1.4 + Math.tanh(yl - 1.4) * 0.1;
        else if (yl < -1.4) yl = -1.4 - Math.tanh(-yl - 1.4) * 0.1;
        if (yr > 1.4) yr = 1.4 + Math.tanh(yr - 1.4) * 0.1;
        else if (yr < -1.4) yr = -1.4 - Math.tanh(-yr - 1.4) * 0.1;
        outL[n] = Number.isFinite(yl) ? yl : 0;
        if (outR) outR[n] = Number.isFinite(yr) ? yr : 0;
        const lv = Math.max(Math.abs(yl), Math.abs(yr));
        if (lv > maxLevel) maxLevel = lv;
      }

      this._writePos = writePos;
      this._delaySm = delaySm;
      this._wowPhase = wowPhase;
      this._flutterPhase = flutterPhase;
      this._tapeLpL = tapeLpL; this._tapeLpR = tapeLpR;
      this._lofiHpInL = lofiHpInL; this._lofiHpOutL = lofiHpOutL;
      this._lofiHpInR = lofiHpInR; this._lofiHpOutR = lofiHpOutR;
      this._lofiLpL = lofiLpL; this._lofiLpR = lofiLpR;
      this._holdL = holdL; this._holdR = holdR;
      this._holdCntL = holdCntL; this._holdCntR = holdCntR;
      this._meterLevel = this._meterLevel * 0.76 + Math.min(1, maxLevel) * 0.24;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { level: this._meterLevel, delayMs: (delaySm / sr) * 1000 } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdEchoTapeBoyProcessor) {
    ModuleScope.PocketProdEchoTapeBoyProcessor = PocketProdEchoTapeBoyProcessor;
    worklet.registerProcessor(moduleId, PocketProdEchoTapeBoyProcessor);
  }
  return PocketProdEchoTapeBoyProcessor;
};

class PocketProdEchoTapeBoyNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getEchoTapeBoyProcessor, moduleId);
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
    this._meterState = { level: 0, delayMs: 0 };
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

export default class PocketProdEchoTapeBoyPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdEchoTapeBoyNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdEchoTapeBoyNode(this);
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
      console.warn('EchoTape Boy GUI could not read parameters', err);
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
    const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

    const DIV_LABELS = ['1/16', '1/8', '1/8T', '1/4', '1/4 D', '1/2', '1/1'];
    const DIV_BEATS_GUI = [0.25, 0.5, 1 / 3, 1, 1.5, 2, 4];
    let curDiv = Math.max(0, Math.min(6, Math.round(initial('division'))));
    let curLofi = Math.max(0, Math.min(1, Math.round(initial('lofi'))));
    let curPing = Math.max(0, Math.min(1, Math.round(initial('pingpong'))));

    const plate = createFaceplate({
      title: 'EchoTape Boy',
      subtitle: 'BRASS TAPE ECHO',
      tagline: 'Vintage British green and brass tape-echo box with glowing delay time readout.',
      accent: '#e0b45c',
      variant: 'console',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: '1/4 Slap Throw', values: { bpm: 120, division: 3, feedback: 0.16, saturation: 0.25, wow: 0.1, flutter: 0.06, lofi: 0, pingpong: 0, mix: 0.3 } },
        { name: 'Dark Tape Ping-Pong', values: { bpm: 120, division: 3, feedback: 0.55, saturation: 0.6, wow: 0.42, flutter: 0.3, lofi: 1, pingpong: 1, mix: 0.38 } },
        { name: 'Slapback', values: { bpm: 120, division: 0, feedback: 0.12, saturation: 0.2, wow: 0.08, flutter: 0.06, lofi: 0, pingpong: 0, mix: 0.28 } },
        { name: 'Ping-Pong 1/8', values: { bpm: 120, division: 1, feedback: 0.45, saturation: 0.3, wow: 0.15, flutter: 0.1, lofi: 0, pingpong: 1, mix: 0.38 } },
        { name: 'Warm Quarter', values: { bpm: 120, division: 3, feedback: 0.38, saturation: 0.45, wow: 0.38, flutter: 0.22, lofi: 1, pingpong: 1, mix: 0.35 } },
        { name: 'Dub Throw', values: { bpm: 120, division: 5, feedback: 0.82, saturation: 0.65, wow: 0.5, flutter: 0.35, lofi: 1, pingpong: 1, mix: 0.5 } },
        { name: 'Dotted Dream', values: { bpm: 120, division: 4, feedback: 0.6, saturation: 0.55, wow: 0.65, flutter: 0.4, lofi: 1, pingpong: 1, mix: 0.4 } },
        { name: 'Lo-Fi Echo', values: { bpm: 110, division: 2, feedback: 0.4, saturation: 0.7, wow: 0.55, flutter: 0.45, lofi: 1, pingpong: 0, mix: 0.34 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-etb');
    root.style.background = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, rgba(0,0,0,0.09) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(184,144,66,0.22), transparent 56%), linear-gradient(160deg, #1a4030 0%, #0b1f17 50%, #143326 100%)';
    root.style.borderColor = 'rgba(196,154,70,0.46)';
    root.style.setProperty('--wgk-ink', '#f8efd9');
    root.style.setProperty('--wgk-ink-soft', '#c9b98d');
    root.style.setProperty('--wgk-line', 'rgba(224,180,92,0.26)');
    root.style.setProperty('--wgk-inset', 'rgba(4,13,9,0.42)');

    ensureGuiStyles(
      'pp-etb-style',
      `.pp-etb-brass{height:5px;border-radius:4px;background:linear-gradient(90deg, #8f6b2d, #f0d189 24%, #b58d45 50%, #f5dc9a 76%, #8a662a);box-shadow:inset 0 1px 0 rgba(255,255,255,0.45), 0 1px 3px rgba(0,0,0,0.5);}
.pp-etb-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1.5px solid rgba(196,154,70,0.55);background:#07130d;box-shadow:inset 0 1px 0 rgba(255,255,255,0.1), 0 8px 22px rgba(0,0,0,0.48);}
.pp-etb-canvas{box-shadow:inset 0 0 0 1px rgba(255,222,150,0.12), 0 8px 22px rgba(0,0,0,0.5);}
.pp-etb-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(196,154,70,0.34);background:rgba(4,13,9,0.46);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#e0b45c;letter-spacing:0.08em;text-transform:uppercase;}
.pp-etb-strip span:last-child{color:#9fd3b4;}
@media (max-width:350px){.pp-etb .pp-wgk-title-wrap{flex-basis:100%;}.pp-etb .pp-wgk-subtitle{text-align:left;}}`,
    );

    const brass = document.createElement('div');
    brass.className = 'pp-etb-brass';
    body.appendChild(brass);

    const strip = document.createElement('div');
    strip.className = 'pp-etb-strip';
    strip.innerHTML = '<span>BRASS TAPE ECHO · TRUE BYPASS</span><span>STEREO / PING-PONG</span>';
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 220;
    canvas.className = 'pp-etb-canvas';
    canvas.setAttribute('aria-label', 'EchoTape Boy vintage tape echo with glowing delay time readout');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Delay Division'));
    const divRow = createButtonRow(DIV_LABELS, curDiv, {
      accent: '#e0b45c',
      variant: 'key',
      columns: 4,
      ariaLabel: 'Delay note division',
      node,
      paramId: 'division',
      defaultIndex: Math.round(infos.get('division')?.defaultValue ?? 3),
      onChange: (index) => {
        curDiv = index;
        send('division', index);
      },
    });
    body.appendChild(divRow.el);

    body.appendChild(createSectionTitle('Tape & Routing'));
    const switchGrid = createGrid(2, { gap: '6px 8px' });
    const lofiSwitch = createSwitch('Tape Character', ['Hi-Fi', 'Lo-Fi'], curLofi, {
      accent: '#e0b45c',
      ariaLabel: 'Lo-Fi filter',
      node,
      paramId: 'lofi',
      defaultIndex: Math.round(infos.get('lofi')?.defaultValue ?? 0),
      onChange: (index) => {
        curLofi = index;
        send('lofi', index);
      },
    });
    const pingSwitch = createSwitch('Echo Routing', ['Stereo', 'Ping-Pong'], curPing, {
      accent: '#9fd3b4',
      ariaLabel: 'Echo routing',
      node,
      paramId: 'pingpong',
      defaultIndex: Math.round(infos.get('pingpong')?.defaultValue ?? 1),
      onChange: (index) => {
        curPing = index;
        send('pingpong', index);
      },
    });
    switchGrid.append(lofiSwitch.el, pingSwitch.el);
    body.appendChild(switchGrid);

    if (infos.get('bpm')) infos.get('bpm').format = (v) => `${Math.round(v)} BPM`;
    if (infos.get('feedback')) infos.get('feedback').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('saturation')) infos.get('saturation').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('wow')) infos.get('wow').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('flutter')) infos.get('flutter').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('mix')) infos.get('mix').format = (v) => `${Math.round(v * 100)}%`;

    body.appendChild(createSectionTitle('Tape Transport'));
    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 3 });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, label, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), {
        accent,
        size: 54,
        cap: 'cream',
        label,
        pointerColor: '#203326',
      });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('bpm', 'BPM', '#e0b45c');
    addKnob('feedback', 'Feedback', '#e0b45c');
    addKnob('saturation', 'Tape Sat', '#f0c06a');
    addKnob('wow', 'Wow', '#9fd3b4');
    addKnob('flutter', 'Flutter', '#9fd3b4');
    addKnob('mix', 'Mix', '#f8efd9');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };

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
      if (data.id === 'division') {
        curDiv = Math.max(0, Math.min(6, Math.round(value)));
        divRow.setIndex(curDiv);
      } else if (data.id === 'lofi') {
        curLofi = Math.max(0, Math.min(1, Math.round(value)));
        lofiSwitch.setIndex(curLofi);
      } else if (data.id === 'pingpong') {
        curPing = Math.max(0, Math.min(1, Math.round(value)));
        pingSwitch.setIndex(curPing);
      }
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let reelL = 0;
    let reelR = 0;
    let shownLevel = 0.12;

    const drawReel = (cx, cy, radius, angle) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const body = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 2, 0, 0, radius);
      body.addColorStop(0, '#2b4a3a');
      body.addColorStop(0.6, '#13281e');
      body.addColorStop(1, '#08130d');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a35c';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      // Brass three-spoke hub.
      ctx.fillStyle = '#c9a35c';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b2f24';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.27, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e6c47f';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.4, Math.sin(a) * radius * 0.4);
        ctx.lineTo(Math.cos(a) * radius * 0.78, Math.sin(a) * radius * 0.78);
        ctx.stroke();
      }
      ctx.fillStyle = '#f4dc9c';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const bpm = Math.max(40, Math.min(240, valueOf('bpm', 120)));
      const feedback = clamp01(valueOf('feedback', 0.42));
      const saturation = clamp01(valueOf('saturation', 0.3));
      const wow = clamp01(valueOf('wow', 0.2));
      const flutter = clamp01(valueOf('flutter', 0.15));
      const mix = clamp01(valueOf('mix', 0.35));
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { level: 0, delayMs: 0 };
      const computedMs = (60000 / bpm) * (DIV_BEATS_GUI[curDiv] || 1);
      const delayMs = Number.isFinite(meter.delayMs) && meter.delayMs > 1 ? meter.delayMs : computedMs;
      const level = clamp01(meter.level);
      shownLevel += (Math.max(level, 0.08 + mix * 0.18 + Math.sin(t * 1.7) * 0.03) - shownLevel) * 0.16;

      const wowRate = 0.8 + wow * 2.6;
      reelL += 0.016 * (2.4 + Math.sin(t * wowRate) * wow * 0.9 + Math.sin(t * 7.5) * flutter * 0.35);
      reelR += 0.016 * (2.4 + Math.sin(t * wowRate + 0.7) * wow * 0.8 - Math.sin(t * 7.5) * flutter * 0.35);

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#132c20');
      bg.addColorStop(0.48, '#07130d');
      bg.addColorStop(1, '#0d2118');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Recessed brass bezel for the time display.
      const dispX = 16;
      const dispY = 20;
      const dispW = 258;
      const dispH = 144;
      ctx.fillStyle = 'rgba(3,10,7,0.9)';
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(dispX, dispY, dispW, dispH, 10);
        ctx.fill();
      } else {
        ctx.fillRect(dispX, dispY, dispW, dispH);
      }
      const bezel = ctx.createLinearGradient(dispX, dispY, dispX + dispW, dispY + dispH);
      bezel.addColorStop(0, '#d9b96f');
      bezel.addColorStop(0.35, '#7d5d29');
      bezel.addColorStop(0.65, '#e7c982');
      bezel.addColorStop(1, '#6d5124');
      ctx.strokeStyle = bezel;
      ctx.lineWidth = 2;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(dispX, dispY, dispW, dispH, 10);
        ctx.stroke();
      } else {
        ctx.strokeRect(dispX, dispY, dispW, dispH);
      }

      // Glowing time readout.
      const timeText = `${Math.round(delayMs)} ms`;
      ctx.save();
      ctx.font = '800 38px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const flicker = 0.9 + Math.sin(t * 23) * 0.025;
      ctx.shadowColor = 'rgba(255,178,56,0.95)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = `rgba(255,207,112,${flicker})`;
      const tx = dispX + dispW / 2;
      const ty = dispY + 66;
      ctx.fillText(timeText, tx, ty);
      // Text core highlight.
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff4d6';
      ctx.font = '700 37px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(timeText, tx, ty - 0.6);
      ctx.restore();

      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(224,180,92,0.82)';
      ctx.fillText('DELAY TIME', dispX + 12, dispY + 10);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e0b45c';
      ctx.fillText('ECHO TAPE', dispX + dispW - 12, dispY + 10);

      // Footer inside display.
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(159,211,180,0.88)';
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`${DIV_LABELS[curDiv]} · ${Math.round(bpm)} BPM`, dispX + 12, dispY + dispH - 12);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(224,180,92,0.85)';
      ctx.fillText(curLofi === 0 ? 'HI-FI' : 'LO-FI', dispX + dispW - 12, dispY + dispH - 12);

      // Divider tick marks along time display.
      ctx.strokeStyle = 'rgba(224,180,92,0.2)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        const x = dispX + 12 + (dispW - 24) * (i / 8);
        ctx.beginPath();
        ctx.moveTo(x, dispY + 100);
        ctx.lineTo(x, dispY + 108);
        ctx.stroke();
      }

      // Right: tape transport and echo pulses.
      const panelX = 290;
      const panelY = 20;
      const panelW = 174;
      const panelH = 144;
      ctx.fillStyle = 'rgba(4,14,10,0.72)';
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 10);
        ctx.fill();
      } else {
        ctx.fillRect(panelX, panelY, panelW, panelH);
      }
      ctx.strokeStyle = 'rgba(196,154,70,0.4)';
      ctx.lineWidth = 1;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 10);
        ctx.stroke();
      } else {
        ctx.strokeRect(panelX, panelY, panelW, panelH);
      }

      // Tape path between the two reels.
      ctx.strokeStyle = 'rgba(201,163,92,0.65)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(panelX + 42, panelY + 66);
      ctx.lineTo(panelX + panelW - 42, panelY + 66);
      ctx.stroke();
      drawReel(panelX + 42, panelY + 56, 21, reelL);
      drawReel(panelX + panelW - 42, panelY + 56, 21, reelR);

      // Echo pulses along the bottom with decaying feedback.
      const pulsePhase = (t * (bpm / 120) * 0.7) % 1;
      const taps = 5;
      for (let i = 0; i < taps; i++) {
        const px = panelX + 18 + ((i + pulsePhase) / taps) * (panelW - 36);
        const levelTap = Math.pow(feedback + 0.05, i * 0.9) * (0.42 + mix * 0.58);
        const alpha = Math.max(0.08, Math.min(1, levelTap));
        ctx.save();
        ctx.shadowColor = 'rgba(255,178,56,0.85)';
        ctx.shadowBlur = 8 * alpha;
        ctx.fillStyle = `rgba(255,191,84,${alpha})`;
        ctx.beginPath();
        ctx.arc(px, panelY + 106, 3.2 + alpha * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.font = '700 7.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(224,180,92,0.82)';
      ctx.fillText('TAPE PATH', panelX + 10, panelY + 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(159,211,180,0.85)';
      ctx.fillText(curPing === 0 ? 'STEREO' : 'PING-PONG', panelX + panelW - 10, panelY + 8);

      // Output glow bar.
      const barX = panelX + 10;
      const barW = panelW - 20;
      const barY = panelY + 126;
      ctx.fillStyle = 'rgba(224,180,92,0.16)';
      ctx.fillRect(barX, barY, barW, 5);
      ctx.save();
      ctx.shadowColor = 'rgba(255,178,56,0.8)';
      ctx.shadowBlur = 7;
      ctx.fillStyle = '#e0b45c';
      ctx.fillRect(barX, barY, barW * shownLevel, 5);
      ctx.restore();

      // Bottom brass status line.
      ctx.strokeStyle = 'rgba(196,154,70,0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16, 176);
      ctx.lineTo(w - 16, 176);
      ctx.stroke();
      ctx.font = '700 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(201,185,141,0.88)';
      ctx.fillText(`WOW ${Math.round(wow * 100)}% · FLUTTER ${Math.round(flutter * 100)}% · SAT ${Math.round(saturation * 100)}%`, 16, 184);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(224,180,92,0.9)';
      ctx.fillText(`FEEDBACK ${Math.round(feedback * 100)}% · MIX ${Math.round(mix * 100)}%`, w - 16, 184);
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(159,211,180,0.72)';
      ctx.fillText('VINTAGE GREEN / BRASS TAPE ECHO', 16, h - 8);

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
