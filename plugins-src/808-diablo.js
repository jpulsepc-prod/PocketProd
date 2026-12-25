/**
 * PocketProd 808 Diablo - local WAM 2.0 dual-envelope transient designer
 * feeding a selectable Soft / Hard 808 clipper and Sub Boost. 2x oversampled
 * waveshaping, red studio GUI with a scrolling envelope display.
 * Source for /plugins/808-diablo/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#f43f5e';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.808-diablo',
  name: 'PocketProd 808 Diablo',
  vendor: 'PocketProd.',
  description: 'Dual-envelope transient designer with Punch attack boost, Sustain body, selectable Soft/Hard 808 clipper and Sub Boost.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', '808', 'transient', 'punch', 'sustain', 'clipper', 'sub', 'diablo'],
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
const get808DiabloProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const PI = Math.PI;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const softLimit = (x) => {
    if (x > 1) return 1 + Math.tanh(x - 1) * 0.15;
    if (x < -1) return -1 - Math.tanh(-x - 1) * 0.15;
    return x;
  };

  class PocketProd808DiabloProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        punch: new WamParameterInfo('punch', { type: 'float', label: 'Punch (Attack)', defaultValue: 5, minValue: -6, maxValue: 15, units: 'dB' }),
        sustain: new WamParameterInfo('sustain', { type: 'float', label: 'Sustain (Body)', defaultValue: 2, minValue: -12, maxValue: 12, units: 'dB' }),
        clipMode: new WamParameterInfo('clipMode', { type: 'choice', label: '808 Clipper', defaultValue: 0, minValue: 0, maxValue: 1, choices: ['Soft', 'Hard'] }),
        sub: new WamParameterInfo('sub', { type: 'float', label: 'Sub Boost', defaultValue: 0.25, minValue: 0, maxValue: 1, units: '' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._sr = sr;
      this._envFast = 0;
      this._envSlow = 0;
      this._prevL = 0;
      this._prevR = 0;
      this._subLpL = 0;
      this._subLpR = 0;
      this._meter = { fast: 0, slow: 0, transient: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const sr = this._sr || worklet.sampleRate || 48000;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const punch = clampNum(at('punch'), -6, 15);
      const sustain = clampNum(at('sustain'), -12, 12);
      const hard = Math.round(at('clipMode')) >= 1;
      const sub = clampNum(at('sub'), 0, 1);
      const atkFast = 1 - Math.exp(-1 / (0.0005 * sr));
      const relFast = 1 - Math.exp(-1 / (0.026 * sr));
      const atkSlow = 1 - Math.exp(-1 / (0.007 * sr));
      const relSlow = 1 - Math.exp(-1 / (0.14 * sr));
      const subCoef = 1 - Math.exp((-2 * PI * 95) / sr);
      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let envFast = this._envFast;
      let envSlow = this._envSlow;
      let prevL = this._prevL;
      let prevR = this._prevR;
      let subLpL = this._subLpL;
      let subLpR = this._subLpR;
      let lastTransient = 0;
      let x = 0;
      const drive = 1.9;

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;
        const peak = Math.max(Math.abs(dryL), Math.abs(dryR));
        envFast += (peak - envFast) * (peak > envFast ? atkFast : relFast);
        envSlow += (peak - envSlow) * (peak > envSlow ? atkSlow : relSlow);
        const transient = clampNum((envFast - envSlow) / (envFast + 0.05), 0, 1);
        const body = clampNum(envSlow / (envSlow + 0.1), 0, 1);
        lastTransient = transient;
        const gain = Math.pow(10, (punch * transient + sustain * body) / 20);
        const drivenL = dryL * gain;
        const drivenR = dryR * gain;

        // 2x oversampled Soft / Hard 808 clipping.
        const midL = 0.5 * (prevL + drivenL);
        const midR = 0.5 * (prevR + drivenR);
        let mL, cL, mR, cR;
        if (hard) {
          x = midL * drive; mL = x > 1 ? 1 : x < -1 ? -1 : x;
          x = drivenL * drive; cL = x > 1 ? 1 : x < -1 ? -1 : x;
          x = midR * drive; mR = x > 1 ? 1 : x < -1 ? -1 : x;
          x = drivenR * drive; cR = x > 1 ? 1 : x < -1 ? -1 : x;
        } else {
          mL = Math.tanh(midL * drive);
          cL = Math.tanh(drivenL * drive);
          mR = Math.tanh(midR * drive);
          cR = Math.tanh(drivenR * drive);
        }
        prevL = drivenL;
        prevR = drivenR;
        const clippedL = 0.5 * (mL + cL);
        const clippedR = 0.5 * (mR + cR);

        subLpL += subCoef * (clippedL - subLpL);
        subLpR += subCoef * (clippedR - subLpR);
        const yL = softLimit(clippedL + sub * 0.95 * subLpL);
        const yR = softLimit(clippedR + sub * 0.95 * subLpR);
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }

      this._envFast = envFast;
      this._envSlow = envSlow;
      this._prevL = prevL;
      this._prevR = prevR;
      this._subLpL = subLpL;
      this._subLpR = subLpR;
      this._meter.fast = envFast;
      this._meter.slow = envSlow;
      this._meter.transient = lastTransient;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { fast: envFast, slow: envSlow, transient: lastTransient } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProd808DiabloProcessor) {
    ModuleScope.PocketProd808DiabloProcessor = PocketProd808DiabloProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProd808DiabloProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProd808DiabloProcessor;
};

class PocketProd808DiabloNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, get808DiabloProcessor, moduleId);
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
    this._meterState = { fast: 0, slow: 0, transient: 0 };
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

export default class PocketProd808DiabloPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProd808DiabloNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProd808DiabloNode(this);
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
      console.warn('808 Diablo GUI could not read parameters', err);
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

    let curClip = Math.max(0, Math.min(1, Math.round(initial('clipMode'))));

    const plate = createFaceplate({
      title: '808 Diablo',
      subtitle: 'TRANSIENT SHAPER',
      tagline: 'Red-hot transient waveform and clip transfer display with glowing clip ceilings.',
      accent: ACCENT,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Trunk Rattle 808', values: { punch: 8, sustain: 8, clipMode: 1, sub: 0.9 } },
        { name: 'Master Soft Clip', values: { punch: 3, sustain: 1.5, clipMode: 0, sub: 0.1 } },
        { name: 'Club 808', values: { punch: 4, sustain: 6, clipMode: 1, sub: 0.55 } },
        { name: 'Tight Punch', values: { punch: 9, sustain: -2, clipMode: 0, sub: 0.15 } },
        { name: 'Diablo Mode', values: { punch: 13, sustain: 5, clipMode: 1, sub: 0.85 } },
        { name: 'Soft Boom', values: { punch: 1, sustain: 9, clipMode: 0, sub: 0.7 } },
        { name: 'Subtle Glue', values: { punch: 2, sustain: 1, clipMode: 0, sub: 0.1 } },
        { name: 'Hard Knock', values: { punch: 11, sustain: -4, clipMode: 1, sub: 0.2 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'radial-gradient(120% 90% at 22% 0%, rgba(244,63,94,0.26), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(239,68,68,0.16), transparent 58%), linear-gradient(160deg, #1d0b10 0%, #090507 52%, #16080c 100%)';
    root.style.borderColor = 'rgba(244,63,94,0.3)';

    ensureGuiStyles(
      'pp-808-style',
      `.pp-808-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:3px;border:1px solid #111315;background:#15181A;box-shadow:inset 0 1px 2px rgba(0,0,0,0.6);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-808-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#FFB259;}
.pp-808-tag{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#4ADE80;}
.pp-808-canvas{display:block;width:100%;height:auto;border-radius:3px;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}
.pp-808-mascot{display:block;width:100%;height:auto;border-radius:3px;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-808-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-808-main';
    const readoutTag = document.createElement('span');
    readoutTag.className = 'pp-808-tag';
    readout.append(readoutMain, readoutTag);
    body.appendChild(readout);

    const mascotCanvas = document.createElement('canvas');
    mascotCanvas.width = 480;
    mascotCanvas.height = 250;
    mascotCanvas.className = 'pp-808-mascot';
    mascotCanvas.setAttribute('aria-label', '808 Diablo fiery subwoofer demon mascot reacting to Punch and Clip');
    body.appendChild(mascotCanvas);
    const mctx = mascotCanvas.getContext('2d');

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 224;
    canvas.className = 'pp-808-canvas';
    canvas.setAttribute('aria-label', '808 Diablo transient waveform and clip transfer curve with red ceilings');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('808 Clipper'));
    const clipRow = createButtonRow(['Soft', 'Hard'], curClip, {
      accent: ACCENT,
      variant: 'push',
      columns: 2,
      ariaLabel: '808 clipper mode',
      node,
      paramId: 'clipMode',
      defaultIndex: Math.round(infos.get('clipMode')?.defaultValue ?? 0),
      onChange: (index) => {
        curClip = index;
        send('clipMode', index);
        updateReadout();
      },
    });
    body.appendChild(clipRow.el);

    if (infos.get('punch')) infos.get('punch').format = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;
    if (infos.get('sustain')) infos.get('sustain').format = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;
    if (infos.get('sub')) infos.get('sub').format = (v) => `${Math.round(v * 100)}%`;

    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 3 });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, label, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { accent, size: 58, cap: 'obsidian', label });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('punch', 'Punch', '#fb7185');
    addKnob('sustain', 'Sustain', '#f97316');
    addKnob('sub', 'Sub', '#f43f5e');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateReadout = () => {
      const punch = valueOf('punch', 5);
      const sustain = valueOf('sustain', 2);
      readoutMain.textContent = `808 TRANSIENT ${curClip === 0 ? 'SOFT CLIP' : 'HARD CLIP'} · PUNCH ${punch >= 0 ? '+' : ''}${punch.toFixed(1)} dB`;
      readoutTag.textContent = `SUSTAIN ${sustain >= 0 ? '+' : ''}${sustain.toFixed(1)} dB · SUB ${Math.round(clamp01(valueOf('sub', 0.25)) * 100)}%`;
    };
    updateReadout();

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
      if (data.id === 'clipMode') {
        curClip = Math.max(0, Math.min(1, Math.round(value)));
        clipRow.setIndex(curClip);
      }
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownFast = 0.2;
    let shownSlow = 0.2;
    let shownTrans = 0.1;

    const drawMascot = (audio, punchNorm, clipIntensity, cheekPuff, fireBoost) => {
      if (!mctx) return;
      const w = mascotCanvas.width;
      const h = mascotCanvas.height;
      const cx = w * 0.5;
      mctx.clearRect(0, 0, w, h);
      const bg = mctx.createRadialGradient(cx, h * 0.52, 12, cx, h * 0.52, w * 0.6);
      bg.addColorStop(0, `rgba(150,36,24,${0.42 + clipIntensity * 0.25})`);
      bg.addColorStop(0.52, '#151012');
      bg.addColorStop(1, '#0B0D0E');
      mctx.fillStyle = bg;
      mctx.fillRect(0, 0, w, h);

      // Floating embers behind the demon.
      mctx.save();
      mctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const seed = Math.sin(i * 47.3 + 1.9) * 9173.1;
        const ex = cx + (seed - Math.floor(seed) - 0.5) * w * 0.82;
        const ey = h - ((t * (18 + i * 1.3) + i * 37) % h);
        const flick = 0.4 + 0.6 * Math.abs(Math.sin(t * 3.4 + i));
        mctx.globalAlpha = (0.18 + fireBoost * 0.5) * flick;
        mctx.fillStyle = i % 3 === 0 ? '#fde68a' : '#fb7185';
        mctx.beginPath();
        mctx.arc(ex, ey, 1 + (i % 3), 0, Math.PI * 2);
        mctx.fill();
      }
      mctx.restore();

      mctx.save();
      const shake = audio.kick > 0.08 ? Math.sin(t * 78) * audio.kick * 2.6 : 0;
      mctx.translate(shake, shake * 0.35);
      const breathe = Math.sin(t * 2.1) * 1.6;

      // Horns emit animated flames as Punch and Clip intensity rise.
      const hornL = { x: cx - 60, y: 78 };
      const hornR = { x: cx + 60, y: 78 };
      mctx.save();
      mctx.globalCompositeOperation = 'lighter';
      const flameScale = 0.55 + fireBoost * 1.45;
      for (const [horn, dir] of [[hornL, -1], [hornR, 1]]) {
        for (let layer = 0; layer < 3; layer++) {
          const len = (24 + fireBoost * 50) * (1 - layer * 0.2);
          const sway = Math.sin(t * (8.5 + layer * 2.3) + dir * 1.4 + layer) * (5 + fireBoost * 7);
          const baseX = horn.x + dir * 4;
          const baseY = horn.y - 26;
          mctx.beginPath();
          mctx.moveTo(baseX - 11 * flameScale, baseY + 6);
          mctx.quadraticCurveTo(baseX - 15 + sway * 0.4, baseY - len * 0.55, baseX + sway, baseY - len);
          mctx.quadraticCurveTo(baseX + 15 + sway * 0.5, baseY - len * 0.5, baseX + 11 * flameScale, baseY + 6);
          mctx.closePath();
          mctx.fillStyle = layer === 0 ? 'rgba(239,68,68,0.62)' : layer === 1 ? 'rgba(251,146,60,0.78)' : 'rgba(254,240,138,0.9)';
          mctx.shadowColor = layer === 0 ? '#dc2626' : '#fb923c';
          mctx.shadowBlur = 12 + fireBoost * 16;
          mctx.fill();
        }
        // Rising flame sparks.
        for (let s = 0; s < 5; s++) {
          const ph = t * (5 + s * 1.4) + s * 2.2 + (dir > 0 ? 4 : 0);
          const rise = ((ph * 16 + fireBoost * 28) % 56);
          mctx.globalAlpha = Math.max(0, 1 - rise / 56) * (0.35 + fireBoost * 0.65);
          mctx.fillStyle = s % 2 ? '#fde68a' : '#fb923c';
          mctx.beginPath();
          mctx.arc(horn.x + dir * (10 + s * 3) + Math.sin(ph) * 6, horn.y - 34 - rise, 1.4 + (s % 2), 0, Math.PI * 2);
          mctx.fill();
        }
      }
      mctx.restore();

      // Puffed glowing cheeks behind the head silhouette.
      const puffR = 17 + cheekPuff * 26 + audio.spring * 6;
      for (const dir of [-1, 1]) {
        const chx = cx + dir * (70 + cheekPuff * 18);
        const chy = 137 + breathe * 0.4;
        const ch = mctx.createRadialGradient(chx - dir * 5, chy - 6, 2, chx, chy, puffR * 1.35);
        ch.addColorStop(0, `rgba(255,170,170,${0.5 + cheekPuff * 0.3})`);
        ch.addColorStop(0.55, 'rgba(220,38,38,0.75)');
        ch.addColorStop(1, 'rgba(80,10,18,0.92)');
        mctx.fillStyle = ch;
        mctx.beginPath();
        mctx.ellipse(chx, chy, puffR, puffR * 0.86, dir * 0.2, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = 'rgba(255,170,170,0.35)';
        mctx.lineWidth = 1.4;
        mctx.stroke();
        mctx.fillStyle = 'rgba(255,235,235,0.35)';
        mctx.beginPath();
        mctx.ellipse(chx - dir * 6, chy - 8, puffR * 0.25, puffR * 0.16, -0.4, 0, Math.PI * 2);
        mctx.fill();
      }

      // Demon head.
      const headGrad = mctx.createRadialGradient(cx - 26, 92, 8, cx, 122, 116);
      headGrad.addColorStop(0, '#7f1420');
      headGrad.addColorStop(0.55, '#360a12');
      headGrad.addColorStop(1, '#14060a');
      mctx.fillStyle = headGrad;
      mctx.beginPath();
      mctx.ellipse(cx, 123 + breathe * 0.3, 92, 80, 0, 0, Math.PI * 2);
      mctx.fill();
      mctx.strokeStyle = `rgba(255,90,90,${0.3 + clipIntensity * 0.5})`;
      mctx.lineWidth = 2;
      mctx.stroke();

      // Horns (base shapes under the flames).
      for (const [horn, dir] of [[hornL, -1], [hornR, 1]]) {
        const hg = mctx.createLinearGradient(horn.x, horn.y, horn.x + dir * 24, horn.y - 44);
        hg.addColorStop(0, '#5c0d16');
        hg.addColorStop(0.6, '#9f1b29');
        hg.addColorStop(1, '#f97316');
        mctx.fillStyle = hg;
        mctx.beginPath();
        mctx.moveTo(horn.x - dir * 20, horn.y + 12);
        mctx.quadraticCurveTo(horn.x + dir * 8, horn.y - 14, horn.x + dir * 26, horn.y - 38);
        mctx.quadraticCurveTo(horn.x + dir * 18, horn.y - 2, horn.x + dir * 18, horn.y + 16);
        mctx.closePath();
        mctx.fill();
        mctx.strokeStyle = 'rgba(253,186,116,0.5)';
        mctx.lineWidth = 1.4;
        mctx.stroke();
      }

      // Angry glowing eyes.
      const eyeGlow = clamp01(punchNorm * 0.7 + audio.level * 0.45 + clipIntensity * 0.35 + audio.spring * 0.3);
      const eyeR = 10 + eyeGlow * 3;
      for (const [ex, dir] of [[cx - 34, -1], [cx + 34, 1]]) {
        const ey = 112 + Math.sin(t * 2.3 + dir) * 1.2;
        const eg = mctx.createRadialGradient(ex - 2, ey - 2, 1, ex, ey, eyeR * 2.2);
        eg.addColorStop(0, '#fffbe6');
        eg.addColorStop(0.4, eyeGlow > 0.45 ? '#fde047' : '#fb923c');
        eg.addColorStop(1, 'rgba(220,38,38,0)');
        mctx.save();
        mctx.shadowColor = eyeGlow > 0.45 ? '#fde047' : '#f97316';
        mctx.shadowBlur = 6 + eyeGlow * 24 + audio.kick * 12;
        mctx.fillStyle = eg;
        mctx.beginPath();
        mctx.ellipse(ex, ey, eyeR * 2.1, eyeR * 1.5, 0, 0, Math.PI * 2);
        mctx.fill();
        mctx.fillStyle = '#fff7cc';
        mctx.beginPath();
        mctx.ellipse(ex, ey, eyeR, eyeR * 0.74, dir * 0.22, 0, Math.PI * 2);
        mctx.fill();
        mctx.fillStyle = '#2b0308';
        mctx.beginPath();
        mctx.ellipse(ex + dir * 1.5, ey, eyeR * 0.28, eyeR * 0.56, 0, 0, Math.PI * 2);
        mctx.fill();
        mctx.restore();
        // Angry brow.
        mctx.strokeStyle = '#1f0509';
        mctx.lineWidth = 5;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(ex - dir * 19, ey - 17);
        mctx.lineTo(ex + dir * 13, ey - 11);
        mctx.stroke();
      }

      // Subwoofer speaker mouth vibrating with audio and Punch.
      const mouthY = 176 + breathe * 0.5;
      const mouthR = 42 + punchNorm * 5 + audio.level * 5 + audio.kick * 5;
      const cone = mctx.createRadialGradient(cx - 8, mouthY - 10, 4, cx, mouthY, mouthR);
      cone.addColorStop(0, '#2b2b32');
      cone.addColorStop(0.45, '#121216');
      cone.addColorStop(0.85, '#050507');
      cone.addColorStop(1, '#2a0a0f');
      mctx.fillStyle = cone;
      mctx.beginPath();
      mctx.arc(cx, mouthY, mouthR, 0, Math.PI * 2);
      mctx.fill();
      mctx.strokeStyle = `rgba(244,63,94,${0.55 + audio.spring * 0.4})`;
      mctx.lineWidth = 3;
      mctx.shadowColor = '#f43f5e';
      mctx.shadowBlur = 8 + audio.spring * 16;
      mctx.stroke();
      mctx.shadowBlur = 0;
      // Speaker surround and vibrating cone ripples.
      for (let r = 1; r <= 3; r++) {
        const vib = Math.sin(t * (18 + r * 5) + r) * (0.8 + audio.level * 2.4 + audio.kick * 3);
        mctx.strokeStyle = `rgba(252,165,165,${0.35 - r * 0.07})`;
        mctx.lineWidth = 1.4;
        mctx.beginPath();
        mctx.arc(cx, mouthY, mouthR * (0.22 + r * 0.2) + vib, 0, Math.PI * 2);
        mctx.stroke();
      }
      const dustR = mouthR * 0.2 + Math.sin(t * 22) * (0.6 + audio.kick * 2.5);
      const dust = mctx.createRadialGradient(cx - 3, mouthY - 4, 1, cx, mouthY, dustR * 1.6);
      dust.addColorStop(0, '#fff1f2');
      dust.addColorStop(0.5, '#fb7185');
      dust.addColorStop(1, '#7f1d1d');
      mctx.fillStyle = dust;
      mctx.beginPath();
      mctx.arc(cx, mouthY, dustR, 0, Math.PI * 2);
      mctx.fill();

      // Red-hot clip aura arcs around the body.
      if (clipIntensity > 0.35) {
        mctx.save();
        mctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
          const a0 = t * (1.2 + i * 0.3) + i * 1.5;
          mctx.strokeStyle = `rgba(255,90,90,${0.15 + clipIntensity * 0.35})`;
          mctx.lineWidth = 1.6;
          mctx.shadowColor = '#ef4444';
          mctx.shadowBlur = 10;
          mctx.beginPath();
          mctx.arc(cx, 126, 108 + i * 5 + Math.sin(t * 5 + i) * 2, a0, a0 + 0.55);
          mctx.stroke();
        }
        mctx.restore();
      }
      mctx.restore();

      // Corner readouts.
      mctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      mctx.textBaseline = 'top';
      mctx.textAlign = 'left';
      mctx.fillStyle = '#FFB259';
      mctx.fillText('808 DIABLO · SUB DEMON', 12, 9);
      mctx.textAlign = 'right';
      mctx.fillStyle = curClip === 1 ? '#FF8800' : '#4ADE80';
      mctx.fillText(`${curClip === 1 ? 'HARD CLIP' : 'SOFT CLIP'} · FIRE ${Math.round(fireBoost * 100)}%`, w - 12, 9);
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { fast: 0, slow: 0, transient: 0 };
      const audio = getReactiveAudio(node);
      const punch = Math.max(-6, Math.min(15, valueOf('punch', 5)));
      const sustain = Math.max(-12, Math.min(12, valueOf('sustain', 2)));
      const sub = clamp01(valueOf('sub', 0.25));

      // Animated kick transient so the display stays alive in preview.
      const beat = (t * 0.62) % 1;
      const kickEnv = Math.exp(-6.5 * beat);
      const animFast = kickEnv * (0.55 + (punch + 6) / 21 * 0.35 + sub * 0.2);
      const animSlow = Math.exp(-2.2 * beat) * (0.35 + (sustain + 12) / 24 * 0.3);
      const fast = clamp01(Math.max(Number.isFinite(meter.fast) ? meter.fast : 0, animFast));
      const slow = clamp01(Math.max(Number.isFinite(meter.slow) ? meter.slow : 0, animSlow));
      const trans = clamp01(Math.max(Number.isFinite(meter.transient) ? meter.transient : 0, Math.max(0, 1 - beat * 7) * (0.5 + (punch + 6) / 21 * 0.5)));
      shownFast += (fast - shownFast) * 0.25;
      shownSlow += (slow - shownSlow) * 0.14;
      shownTrans += (trans - shownTrans) * 0.35;

      // Mascot reacts to Punch, Clip mode and live audio transients.
      const punchNorm = clamp01((punch + 6) / 21);
      const clipIntensity = clamp01(punchNorm * 0.72 + (curClip === 1 ? 0.42 : 0.12) + audio.spring * 0.45 + audio.transient * 0.35);
      const cheekPuff = clamp01(((sustain + 12) / 24) * 0.55 + punchNorm * 0.3 + audio.level * 0.42 + audio.spring * 0.3);
      const fireBoost = clamp01(punchNorm * 0.78 + clipIntensity * 0.42 + audio.peak * 0.5 + audio.spring * 0.42);
      drawMascot(audio, punchNorm, clipIntensity, cheekPuff, fireBoost);

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#171A1D');
      bg.addColorStop(0.55, '#0B0D0E');
      bg.addColorStop(1, '#121517');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padT = 28;
      const waveX = 22;
      const waveW = 278;
      const waveH = 146;
      const waveMidY = padT + waveH / 2;
      const trX = 322;
      const trW = w - trX - 16;
      const trH = 166;
      const trMidY = padT + trH / 2;
      const C = 0.84;
      const range = 1.15;
      const mapWaveY = (v) => waveMidY - (v / range) * (waveH / 2 - 5);
      const mapTrX = (v) => trX + ((v / range) + 1) * 0.5 * trW;
      const mapTrY = (v) => trMidY - (v / range) * (trH / 2 - 6);

      const amp = Math.max(0.35, Math.min(1.18, 0.4 + (punch + 6) / 21 * 0.38 + (sustain + 12) / 24 * 0.2 + sub * 0.18));
      const clipFn = (x) => {
        const z = x * amp;
        if (curClip === 1) return Math.max(-C, Math.min(C, z * 1.12));
        return Math.tanh(z * 1.35) * C * 0.99;
      };

      // Wave plot backdrop.
      ctx.fillStyle = 'rgba(255,255,255,0.018)';
      ctx.fillRect(waveX, padT, waveW, waveH);
      ctx.strokeStyle = 'rgba(255,136,0,0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const x = waveX + (waveW * i) / 4;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + waveH);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.moveTo(waveX, waveMidY);
      ctx.lineTo(waveX + waveW, waveMidY);
      ctx.stroke();

      // Transfer plot backdrop.
      ctx.fillStyle = 'rgba(255,255,255,0.018)';
      ctx.fillRect(trX, padT, trW, trH);
      ctx.strokeStyle = 'rgba(255,136,0,0.1)';
      for (let i = 0; i <= 2; i++) {
        const x = trX + (trW * i) / 2;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + trH);
        ctx.stroke();
      }
      for (let i = 0; i <= 4; i++) {
        const y = padT + (trH * i) / 4;
        ctx.beginPath();
        ctx.moveTo(trX, y);
        ctx.lineTo(trX + trW, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.moveTo(trX, trMidY);
      ctx.lineTo(trX + trW, trMidY);
      ctx.moveTo(trX + trW / 2, padT);
      ctx.lineTo(trX + trW / 2, padT + trH);
      ctx.stroke();

      // Glowing red clip ceilings.
      ctx.save();
      ctx.strokeStyle = '#FF4D3D';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255,77,61,0.9)';
      ctx.shadowBlur = 12;
      for (const sign of [1, -1]) {
        ctx.beginPath();
        ctx.moveTo(waveX, mapWaveY(sign * C));
        ctx.lineTo(waveX + waveW, mapWaveY(sign * C));
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(trX, mapTrY(sign * C));
        ctx.lineTo(trX + trW, mapTrY(sign * C));
        ctx.stroke();
      }
      ctx.restore();
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = '#FFB259';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('CLIP CEILING', waveX + waveW - 4, mapWaveY(C) - 2);

      // Kick transient waveform with red clipped portions.
      const samples = 120;
      const xs = [];
      const outs = [];
      const envs = [];
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const local = (u * 1.8 + t * 0.55) % 1;
        const env = Math.exp(-5.2 * local);
        const raw = (Math.sin(local * Math.PI * 2 * 2.4) * 0.72 + Math.sin(local * Math.PI * 2 * 5.2 + 0.5) * 0.2) * env + Math.sin(u * 28 + t * 2) * 0.04;
        xs.push(waveX + u * waveW);
        envs.push(env);
        outs.push(clipFn(raw));
      }
      // Body envelope line (subtle).
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const y = mapWaveY(envs[i] * 0.62);
        if (i === 0) ctx.moveTo(xs[i], y);
        else ctx.lineTo(xs[i], y);
      }
      ctx.strokeStyle = 'rgba(255,136,0,0.26)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const y = mapWaveY(outs[i]);
        if (i === 0) ctx.moveTo(xs[i], y);
        else ctx.lineTo(xs[i], y);
      }
      ctx.save();
      ctx.shadowColor = 'rgba(255,136,0,0.8)';
      ctx.shadowBlur = 7;
      ctx.strokeStyle = '#FFB259';
      ctx.lineWidth = 2.1;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = '#FF4D3D';
      ctx.lineWidth = 2.7;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255,77,61,0.9)';
      ctx.shadowBlur = 9;
      for (let i = 1; i <= samples; i++) {
        if (Math.abs(outs[i - 1]) >= C * 0.955 || Math.abs(outs[i]) >= C * 0.955) {
          ctx.beginPath();
          ctx.moveTo(xs[i - 1], mapWaveY(outs[i - 1]));
          ctx.lineTo(xs[i], mapWaveY(outs[i]));
          ctx.stroke();
        }
      }
      ctx.restore();

      // Transfer curve.
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(mapTrX(-range), mapTrY(-range));
      ctx.lineTo(mapTrX(range), mapTrY(range));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = (i / 100) * 2 * range - range;
        const y = clipFn(x);
        if (i === 0) ctx.moveTo(mapTrX(x), mapTrY(y));
        else ctx.lineTo(mapTrX(x), mapTrY(y));
      }
      ctx.save();
      ctx.shadowColor = curClip === 0 ? 'rgba(74,222,128,0.55)' : 'rgba(255,136,0,0.8)';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = curClip === 0 ? '#4ADE80' : '#FF8800';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // Transient meters below the waveform.
      const barY = 178;
      const barW = waveW - 10;
      const rowH = 12;
      const drawBar = (label, value, color, y) => {
        ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#9AA5AE';
        ctx.fillText(label, waveX, y + 3);
        const bx = waveX + 52;
        const bw = barW - 52;
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(bx, y, bw, 6);
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        ctx.fillStyle = color;
        ctx.fillRect(bx, y, bw * clamp01(value), 6);
        ctx.restore();
      };
      drawBar('FAST', shownFast, '#FF8800', barY);
      drawBar('SLOW', shownSlow, '#4ADE80', barY + 12);
      drawBar('TRANS', shownTrans, '#FF4D3D', barY + 24);

      // Labels.
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#FFB259';
      ctx.fillText('TRANSIENT WAVEFORM · 808', waveX, 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9AA5AE';
      ctx.fillText(curClip === 0 ? 'SOFT CURVE' : 'HARD CURVE', trX + trW, 8);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(154,165,174,0.8)';
      ctx.fillText('OUT', trX + trW / 2, h - 6);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#A7B0B8';
      ctx.fillText(`PUNCH ${punch >= 0 ? '+' : ''}${punch.toFixed(1)} · SUSTAIN ${sustain >= 0 ? '+' : ''}${sustain.toFixed(1)}`, waveX, h - 4);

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
