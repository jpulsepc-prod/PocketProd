/**
 * PocketProd Knock Clipper - local WAM 2.0 2x oversampled soft-knee clipper.
 * Threshold + cubic/tanh soft-knee transfer curve with Threshold, Softness/Knee,
 * Input Drive and Ceiling. Orange studio GUI with a live transfer curve.
 * Source for /plugins/knock-clipper/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles, getReactiveAudio } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#fb923c';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.knock-clipper',
  name: 'PocketProd Knock Clipper',
  vendor: 'PocketProd.',
  description: 'Oversampled soft-knee clipper with Threshold, Softness/Knee, Input Drive and Ceiling plus a live transfer curve visualizer.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'clipper', 'soft clipper', 'saturation', 'soft knee', 'ceiling', 'drive', 'initial clipper'],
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
const getKnockClipperProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const dbToAmp = (db) => Math.pow(10, db / 20);

  const clipSample = (x, T, C, knee) => {
    const ax = x < 0 ? -x : x;
    if (ax <= T) return x;
    const H = Math.max(1e-4, C - T);
    const u = (ax - T) / H;
    const scale = 3.2 - knee * 2.4;
    const shaped = T + H * (Math.tanh(u * scale) / Math.tanh(scale));
    const y = shaped > C ? C : shaped;
    return x < 0 ? -y : y;
  };

  class PocketProdKnockClipperProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        threshold: new WamParameterInfo('threshold', { type: 'float', label: 'Threshold', defaultValue: -6, minValue: -24, maxValue: 0, units: 'dB' }),
        knee: new WamParameterInfo('knee', { type: 'float', label: 'Softness / Knee', defaultValue: 0.45, minValue: 0, maxValue: 1, units: '' }),
        drive: new WamParameterInfo('drive', { type: 'float', label: 'Input Drive', defaultValue: 6, minValue: 0, maxValue: 24, exponent: 0.5, units: 'dB' }),
        ceiling: new WamParameterInfo('ceiling', { type: 'float', label: 'Ceiling', defaultValue: 0, minValue: -12, maxValue: 0, units: 'dB' }),
      };
    }

    _initialize() {
      super._initialize();
      this._prevL = 0;
      this._prevR = 0;
      this._meter = { level: 0 };
      this._blocks = 0;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const threshold = clampNum(at('threshold'), -24, 0);
      const knee = clampNum(at('knee'), 0, 1);
      const driveDb = clampNum(at('drive'), 0, 24);
      const ceilingDb = clampNum(at('ceiling'), -12, 0);
      const T = dbToAmp(threshold);
      const C = Math.max(T * 1.02, dbToAmp(ceilingDb));
      const pre = dbToAmp(driveDb);
      const hasInput = Boolean(input && input.length > 0);
      const inCh = hasInput ? input.length : 0;
      const dryLeft = hasInput ? input[0] : null;
      const dryRight = hasInput && inCh > 1 ? input[1] : dryLeft;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;
      let prevL = this._prevL;
      let prevR = this._prevR;
      let levelPeak = 0;

      for (let n = startSample; n < endSample; n++) {
        const rawL = dryLeft ? dryLeft[n] : 0;
        const rawR = dryRight ? dryRight[n] : rawL;
        const dryL = Number.isFinite(rawL) ? rawL : 0;
        const dryR = Number.isFinite(rawR) ? rawR : 0;
        const inPeak = Math.max(Math.abs(dryL), Math.abs(dryR));
        if (inPeak > levelPeak) levelPeak = inPeak;

        // 2x oversampled waveshaping: linear interpolation, 2 shaper passes, average decimation.
        const dL = dryL * pre;
        const dR = dryR * pre;
        const mL = clipSample(0.5 * (prevL + dL), T, C, knee);
        const cL = clipSample(dL, T, C, knee);
        const mR = clipSample(0.5 * (prevR + dR), T, C, knee);
        const cR = clipSample(dR, T, C, knee);
        prevL = dL;
        prevR = dR;
        const yL = 0.5 * (mL + cL);
        const yR = 0.5 * (mR + cR);
        outL[n] = Number.isFinite(yL) ? yL : 0;
        if (outR) outR[n] = Number.isFinite(yR) ? yR : 0;
      }

      this._prevL = prevL;
      this._prevR = prevR;
      this._meter.level = this._meter.level * 0.72 + Math.min(1, levelPeak) * 0.28;
      this._blocks++;
      if (this._blocks >= 5) {
        this._blocks = 0;
        try {
          this.port.postMessage({ __ppMeter: { level: this._meter.level } });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdKnockClipperProcessor) {
    ModuleScope.PocketProdKnockClipperProcessor = PocketProdKnockClipperProcessor;
    try {
      worklet.registerProcessor(moduleId, PocketProdKnockClipperProcessor);
    } catch (error) {
      console.warn(error);
    }
  }
  return PocketProdKnockClipperProcessor;
};

class PocketProdKnockClipperNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getKnockClipperProcessor, moduleId);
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
    this._meterState = { level: 0 };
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

export default class PocketProdKnockClipperPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdKnockClipperNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdKnockClipperNode(this);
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
      console.warn('Knock Clipper GUI could not read parameters', err);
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
    const clampDb = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));

    const plate = createFaceplate({
      title: 'Knock Clipper',
      subtitle: '2× OVERSAMPLED',
      tagline: 'Real-time waveform clipper and transfer curve with glowing red clip ceilings.',
      accent: ACCENT,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Master Soft Clip', values: { threshold: -2.5, knee: 0.95, drive: 1.5, ceiling: -0.3 } },
        { name: 'Trunk Rattle 808', values: { threshold: -9, knee: 0.25, drive: 12, ceiling: -0.6 } },
        { name: '808 Clip', values: { threshold: -8, knee: 0.35, drive: 10, ceiling: -0.5 } },
        { name: 'Drum Punch', values: { threshold: -6, knee: 0.5, drive: 6, ceiling: -0.2 } },
        { name: 'Hard Ceiling', values: { threshold: -12, knee: 0.05, drive: 14, ceiling: -1 } },
        { name: 'Master Safety', values: { threshold: -1.5, knee: 0.9, drive: 0, ceiling: -0.1 } },
        { name: 'Soft Glue', values: { threshold: -3, knee: 0.85, drive: 2, ceiling: -0.3 } },
        { name: 'Vocal Clip', values: { threshold: -12, knee: 0.8, drive: 7, ceiling: -1.5 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.classList.add('pp-kc');
    root.style.background = 'radial-gradient(120% 90% at 22% 0%, rgba(234,88,12,0.22), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(239,68,68,0.16), transparent 58%), linear-gradient(160deg, #1b120c 0%, #080605 52%, #150d08 100%)';
    root.style.borderColor = 'rgba(251,146,60,0.26)';

    ensureGuiStyles(
      'pp-kc-style',
      `.pp-kc-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,146,60,0.24);background:rgba(0,0,0,0.32);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-kc-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#ffedd5;}
.pp-kc-tag{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fb923c;}
.pp-kc-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.24);background:#0b0604;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.42);}
.pp-kc-mascot{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.32);background:#120a05;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-kc-meter{display:flex;flex-direction:column;gap:4px;min-width:0;width:100%;}
.pp-kc-meter .pp-wgk-ledmeter{width:100%;align-items:stretch;}
.pp-kc-meter .pp-wgk-ledmeter-track{width:100%;}
.pp-kc-meter .pp-wgk-ledmeter-label{text-align:left;}
@media (max-width:350px){.pp-kc .pp-wgk-title-wrap{flex-basis:100%;}.pp-kc .pp-wgk-subtitle{text-align:left;}}`,
    );

    const readout = document.createElement('div');
    readout.className = 'pp-kc-readout';
    const readoutMain = document.createElement('span');
    readoutMain.className = 'pp-kc-main';
    const readoutTag = document.createElement('span');
    readoutTag.className = 'pp-kc-tag';
    readout.append(readoutMain, readoutTag);
    body.appendChild(readout);

    const mascotCanvas = document.createElement('canvas');
    mascotCanvas.width = 480;
    mascotCanvas.height = 246;
    mascotCanvas.className = 'pp-kc-mascot';
    mascotCanvas.setAttribute('aria-label', 'Knock Clipper boxing glove anvil character squashing on transient peaks');
    body.appendChild(mascotCanvas);
    const mctx = mascotCanvas.getContext('2d');

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 222;
    canvas.className = 'pp-kc-canvas';
    canvas.setAttribute('aria-label', 'Knock Clipper real-time waveform and transfer curve with red clip ceilings');
    body.appendChild(canvas);

    const meterPanel = createPanel('pp-kc-meter');
    const meterBar = createLedMeter({
      segments: 24,
      orientation: 'horizontal',
      height: 12,
      accent: '#fb923c',
      warn: '#f97316',
      hot: '#ef4444',
      label: 'Input Level',
    });
    meterPanel.appendChild(meterBar.el);
    body.appendChild(meterPanel);

    body.appendChild(createSectionTitle('Clipper'));
    if (infos.get('threshold')) infos.get('threshold').format = (v) => `${v.toFixed(1)} dB`;
    if (infos.get('knee')) infos.get('knee').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('drive')) infos.get('drive').format = (v) => `+${v.toFixed(1)} dB`;
    if (infos.get('ceiling')) infos.get('ceiling').format = (v) => `${v.toFixed(1)} dB`;

    const grid = createGrid(2, { gap: '6px 10px' });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { accent, size: 64, cap: 'obsidian' });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('threshold', '#fb923c');
    addKnob('knee', '#fdba74');
    addKnob('drive', '#f97316');
    addKnob('ceiling', '#ef4444');
    body.appendChild(grid);

    const valueOf = (id, fallback) => {
      const row = rows.get(id);
      return row && Number.isFinite(row.getValue()) ? row.getValue() : initial(id) || fallback;
    };
    const updateReadout = () => {
      const threshold = clampDb(valueOf('threshold', -6), -24, 0);
      const drive = Math.max(0, Math.min(24, valueOf('drive', 6)));
      const knee = clamp01(valueOf('knee', 0.45));
      const ceiling = clampDb(valueOf('ceiling', 0), -12, 0);
      readoutMain.textContent = `SOFT-KNEE CLIPPER · THR ${threshold.toFixed(1)} dB · CEIL ${ceiling.toFixed(1)} dB`;
      readoutTag.textContent = `KNEE ${Math.round(knee * 100)}% · DRIVE +${drive.toFixed(1)} dB`;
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
      updateReadout();
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownLevel = 0.25;
    let prevLevel = 0.25;
    let impact = 0;

    const mixColor = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * clamp01(k)));
    const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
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

    const drawMascot = (audio, forceImpact, rise) => {
      if (!mctx) return;
      const w = mascotCanvas.width;
      const h = mascotCanvas.height;
      const cx = w * 0.5;
      mctx.clearRect(0, 0, w, h);
      const bg = mctx.createRadialGradient(cx, h * 0.45, 12, cx, h * 0.45, w * 0.62);
      bg.addColorStop(0, `rgba(140,56,12,${0.45 + forceImpact * 0.3})`);
      bg.addColorStop(0.52, '#120a05');
      bg.addColorStop(1, '#070402');
      mctx.fillStyle = bg;
      mctx.fillRect(0, 0, w, h);

      // Impact speed lines.
      if (forceImpact > 0.04) {
        mctx.save();
        mctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + 0.15;
          const r0 = 118 + forceImpact * 20;
          const r1 = r0 + 24 + forceImpact * 54;
          mctx.strokeStyle = i % 2 ? `rgba(255,214,120,${0.3 + forceImpact * 0.45})` : `rgba(255,90,60,${0.25 + forceImpact * 0.4})`;
          mctx.lineWidth = 2 + forceImpact * 2;
          mctx.lineCap = 'round';
          mctx.beginPath();
          mctx.moveTo(cx + Math.cos(a) * r0, 128 + Math.sin(a) * r0 * 0.72);
          mctx.lineTo(cx + Math.cos(a) * r1, 128 + Math.sin(a) * r1 * 0.72);
          mctx.stroke();
        }
        mctx.restore();
      }

      // Shockwave rings from each heavy transient.
      if (forceImpact > 0.06) {
        for (let k = 0; k < 2; k++) {
          const rr = 64 + (1 - forceImpact) * 54 + k * 22;
          mctx.strokeStyle = `rgba(255,140,80,${forceImpact * (0.55 - k * 0.2)})`;
          mctx.lineWidth = 2 - k * 0.6;
          mctx.beginPath();
          mctx.ellipse(cx, 150, rr * 1.25, rr * 0.82, 0, 0, Math.PI * 2);
          mctx.stroke();
        }
      }

      // Squash-and-stretch and shake.
      const shakeX = Math.sin(t * 86) * forceImpact * 5.5;
      const shakeY = Math.cos(t * 73) * forceImpact * 2.2;
      const sx = 1 + forceImpact * 0.2 + Math.abs(Math.sin(t * 40)) * forceImpact * 0.03;
      const sy = 1 - forceImpact * 0.27;
      const steel = mixColor([88, 96, 108], [255, 42, 42], clamp01(forceImpact * 1.15 + audio.kick * 0.25));
      const dark = mixColor([36, 40, 48], [150, 14, 20], clamp01(forceImpact * 1.1));
      const light = mixColor([190, 200, 212], [255, 180, 160], clamp01(forceImpact));

      mctx.save();
      mctx.translate(cx + shakeX, 176 + shakeY);
      mctx.scale(sx, sy);
      mctx.translate(-cx, -176);

      // Anvil base and waist.
      const bodyGrad = mctx.createLinearGradient(cx - 90, 60, cx + 90, 220);
      bodyGrad.addColorStop(0, rgb(light));
      bodyGrad.addColorStop(0.28, rgb(steel));
      bodyGrad.addColorStop(0.72, rgb(dark));
      bodyGrad.addColorStop(1, rgb(steel));
      mctx.fillStyle = bodyGrad;
      mctx.strokeStyle = 'rgba(0,0,0,0.55)';
      mctx.lineWidth = 2.5;
      // Base.
      mRound(cx - 82, 198, 164, 28, 8);
      mctx.fill();
      mctx.stroke();
      // Waist.
      mctx.beginPath();
      mctx.moveTo(cx - 54, 142);
      mctx.lineTo(cx + 54, 142);
      mctx.lineTo(cx + 38, 198);
      mctx.lineTo(cx - 38, 198);
      mctx.closePath();
      mctx.fill();
      mctx.stroke();
      // Top block with anvil horn.
      mctx.beginPath();
      mctx.moveTo(cx - 92, 86);
      mctx.quadraticCurveTo(cx - 138, 86, cx - 142, 108);
      mctx.quadraticCurveTo(cx - 118, 104, cx - 94, 114);
      mctx.lineTo(cx + 88, 114);
      mctx.quadraticCurveTo(cx + 126, 116, cx + 118, 132);
      mctx.lineTo(cx + 62, 142);
      mctx.lineTo(cx - 86, 142);
      mctx.closePath();
      mctx.fill();
      mctx.stroke();
      // Highlight on top edge.
      mctx.strokeStyle = `rgba(255,255,255,${0.28 + forceImpact * 0.35})`;
      mctx.lineWidth = 2.4;
      mctx.beginPath();
      mctx.moveTo(cx - 88, 90);
      mctx.lineTo(cx + 78, 90);
      mctx.stroke();
      // Rivets.
      for (const rx of [cx - 66, cx + 66]) {
        mctx.fillStyle = 'rgba(20,20,24,0.65)';
        mctx.beginPath();
        mctx.arc(rx, 128, 3.4, 0, Math.PI * 2);
        mctx.fill();
      }

      // Face: angry eyes and gritted mouth.
      const eyeGlow = clamp01(0.35 + forceImpact * 0.9 + audio.level * 0.4);
      for (const [ex, dir] of [[cx - 28, -1], [cx + 28, 1]]) {
        const ey = 108;
        mctx.save();
        mctx.shadowColor = forceImpact > 0.25 ? '#ff3b3b' : '#fbbf24';
        mctx.shadowBlur = 4 + eyeGlow * 16;
        mctx.fillStyle = forceImpact > 0.35 ? '#fff1f1' : '#ffedd5';
        mctx.beginPath();
        mctx.ellipse(ex, ey, 12 + forceImpact * 2, 8 - forceImpact * 1.5, dir * 0.18, 0, Math.PI * 2);
        mctx.fill();
        mctx.restore();
        mctx.fillStyle = '#1c0d06';
        mctx.beginPath();
        mctx.arc(ex + dir * 2, ey + 0.5, 3.4, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = '#24140a';
        mctx.lineWidth = 4.2;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(ex - dir * 16, ey - 12);
        mctx.lineTo(ex + dir * 12, ey - 9);
        mctx.stroke();
      }
      // Mouth: gritted teeth, opening wider with level/impact.
      const mouthOpen = 4 + audio.level * 8 + forceImpact * 8;
      mctx.fillStyle = '#1a0b06';
      mRound(cx - 26, 148, 52, 10 + mouthOpen, 5);
      mctx.fill();
      mctx.fillStyle = '#fff7ed';
      for (let i = 0; i < 5; i++) {
        const tw = 8;
        mctx.fillRect(cx - 23 + i * 10, 150, tw, Math.min(6, mouthOpen * 0.55));
      }

      // Boxing glove arms raised at both sides.
      const punchLift = forceImpact * 18 + audio.spring * 5;
      for (const [side, dir] of [[cx - 118, -1], [cx + 118, 1]]) {
        const gy = 96 - punchLift + Math.sin(t * 24 + dir) * forceImpact * 2;
        // Arm.
        mctx.strokeStyle = rgb(dark);
        mctx.lineWidth = 13;
        mctx.lineCap = 'round';
        mctx.beginPath();
        mctx.moveTo(cx + dir * 64, 122);
        mctx.quadraticCurveTo(cx + dir * 88, 132 - punchLift * 0.4, side, gy + 18);
        mctx.stroke();
        mctx.strokeStyle = 'rgba(255,255,255,0.16)';
        mctx.lineWidth = 3;
        mctx.stroke();
        // Glove cuff.
        mctx.fillStyle = '#f8fafc';
        mRound(side - 22, gy + 16, 44, 16, 6);
        mctx.fill();
        mctx.fillStyle = '#dc2626';
        mctx.fillRect(side - 22, gy + 24, 44, 4);
        // Glove fist.
        const gg = mctx.createRadialGradient(side - 12, gy - 12, 3, side, gy, 40);
        gg.addColorStop(0, '#ff9b9b');
        gg.addColorStop(0.35, forceImpact > 0.35 ? '#ff2d2d' : '#e11d2e');
        gg.addColorStop(1, '#6e0a16');
        mctx.fillStyle = gg;
        mctx.strokeStyle = 'rgba(60,4,10,0.65)';
        mctx.lineWidth = 2;
        mctx.beginPath();
        mctx.ellipse(side, gy, 34 + forceImpact * 5, 29 + forceImpact * 4, dir * 0.24, 0, Math.PI * 2);
        mctx.fill();
        mctx.stroke();
        // Thumb.
        mctx.beginPath();
        mctx.ellipse(side - dir * 22, gy + 9, 14, 11, dir * 0.5, 0, Math.PI * 2);
        mctx.fill();
        mctx.stroke();
        // Glove shine and seam.
        mctx.fillStyle = 'rgba(255,255,255,0.42)';
        mctx.beginPath();
        mctx.ellipse(side - 10, gy - 11, 11, 6, -0.5, 0, Math.PI * 2);
        mctx.fill();
        mctx.strokeStyle = 'rgba(80,8,14,0.45)';
        mctx.lineWidth = 1.6;
        mctx.beginPath();
        mctx.arc(side, gy + 2, 24, 0.35, 1.15);
        mctx.stroke();
      }
      mctx.restore();

      // Impact stars around the gloves.
      if (forceImpact > 0.12) {
        mctx.save();
        mctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + t * 0.8;
          const sx2 = cx + Math.cos(a) * (150 + forceImpact * 18);
          const sy2 = 96 + Math.sin(a) * (86 + forceImpact * 10);
          const sr = 4 + forceImpact * 7;
          mctx.strokeStyle = `rgba(255,247,200,${0.45 + forceImpact * 0.4})`;
          mctx.lineWidth = 2;
          mctx.beginPath();
          mctx.moveTo(sx2 - sr, sy2);
          mctx.lineTo(sx2 + sr, sy2);
          mctx.moveTo(sx2, sy2 - sr);
          mctx.lineTo(sx2, sy2 + sr);
          mctx.stroke();
        }
        mctx.restore();
      }

      // Corner readouts.
      mctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      mctx.textBaseline = 'top';
      mctx.textAlign = 'left';
      mctx.fillStyle = '#fdba74';
      mctx.fillText('KNOCK CLIPPER · ANVIL CHAMP', 12, 9);
      mctx.textAlign = 'right';
      mctx.fillStyle = forceImpact > 0.3 ? '#ff6b6b' : 'rgba(253,186,116,0.8)';
      mctx.fillText(forceImpact > 0.3 ? 'HEAVY HIT!' : 'GUARD UP', w - 12, 9);
    };

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { level: 0 };
      const audio = getReactiveAudio(node);
      const level = clamp01(meter.level);
      shownLevel += (level - shownLevel) * 0.18;
      meterBar.set(Math.max(shownLevel, 0.03), shownLevel);
      const rise = Math.max(0, shownLevel - prevLevel);
      prevLevel = shownLevel;
      const heavy = clamp01(audio.kick * 0.85 + audio.transient * 0.7 + audio.spring * 0.38 + rise * 4.2);
      if (heavy > 0.12) impact = Math.max(impact, heavy);
      impact *= 0.9;
      drawMascot(audio, clamp01(impact), rise);

      const thresholdDb = clampDb(valueOf('threshold', -6), -24, 0);
      const knee = clamp01(valueOf('knee', 0.45));
      const driveDb = Math.max(0, Math.min(24, valueOf('drive', 6)));
      const ceilingDb = clampDb(valueOf('ceiling', 0), -12, 0);
      const T = Math.pow(10, thresholdDb / 20);
      const C = Math.max(T * 1.02, Math.pow(10, ceilingDb / 20));
      const pre = Math.pow(10, driveDb / 20);
      const H = Math.max(1e-4, C - T);
      const scale = 3.2 - knee * 2.4;
      const curve = (x) => {
        const d = x * pre;
        const ax = Math.abs(d);
        if (ax <= T) return d;
        const shaped = Math.min(C, T + H * (Math.tanh(((ax - T) / H) * scale) / Math.tanh(scale)));
        return d < 0 ? -shaped : shaped;
      };

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1a0f08');
      bg.addColorStop(0.55, '#0b0604');
      bg.addColorStop(1, '#140b07');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padT = 28;
      const padB = 24;
      const waveX = 22;
      const waveW = 282;
      const waveH = h - padT - padB;
      const waveMidY = padT + waveH / 2;
      const trX = 326;
      const trW = w - trX - 16;
      const trH = h - padT - padB;
      const trMidY = padT + trH / 2;
      const range = 1.24;

      const mapWaveY = (v) => waveMidY - (v / range) * (waveH / 2 - 6);
      const mapTrX = (v) => trX + ((v / range) + 1) * 0.5 * trW;
      const mapTrY = (v) => trMidY - (v / range) * (trH / 2 - 6);

      // Wave plot backdrop and grid.
      ctx.fillStyle = 'rgba(255,255,255,0.022)';
      ctx.fillRect(waveX, padT, waveW, waveH);
      ctx.strokeStyle = 'rgba(251,146,60,0.12)';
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

      // Transfer plot backdrop and grid.
      ctx.fillStyle = 'rgba(255,255,255,0.022)';
      ctx.fillRect(trX, padT, trW, trH);
      ctx.strokeStyle = 'rgba(251,146,60,0.1)';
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

      // Glowing red clip ceilings (waveform + transfer).
      ctx.save();
      ctx.strokeStyle = 'rgba(239,68,68,0.95)';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(239,68,68,0.95)';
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

      // Ceiling labels.
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = '#fca5a5';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`CEIL ${ceilingDb.toFixed(1)} dB`, waveX + waveW - 4, mapWaveY(C) - 2);
      ctx.textBaseline = 'top';
      ctx.fillText(`-${ceilingDb.toFixed(1)} dB`, waveX + waveW - 4, mapWaveY(-C) + 2);

      // Live clipped waveform (orange) over input waveform (dim).
      const amp = Math.max(0.16, Math.min(1.25, 0.18 + Math.max(shownLevel, 0.14) * 1.05));
      const samples = 112;
      const xs = [];
      const ins = [];
      const outs = [];
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const raw = (Math.sin(u * 22 + t * 3.1) * 0.52
          + Math.sin(u * 37 - t * 4.2) * 0.24
          + Math.sin(u * 59 + t * 5.6) * 0.13
          + Math.sin(u * 13 + t * 1.7) * 0.11) * amp;
        xs.push(waveX + u * waveW);
        ins.push(raw);
        outs.push(curve(raw));
      }
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const y = mapWaveY(ins[i]);
        if (i === 0) ctx.moveTo(xs[i], y);
        else ctx.lineTo(xs[i], y);
      }
      ctx.strokeStyle = 'rgba(251,146,60,0.34)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const y = mapWaveY(outs[i]);
        if (i === 0) ctx.moveTo(xs[i], y);
        else ctx.lineTo(xs[i], y);
      }
      ctx.strokeStyle = '#fdba74';
      ctx.lineWidth = 2.1;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Highlight clipped segments in glowing red.
      ctx.save();
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(239,68,68,0.9)';
      ctx.shadowBlur = 9;
      for (let i = 1; i <= samples; i++) {
        const y0 = outs[i - 1];
        const y1 = outs[i];
        if (Math.abs(y0) >= C * 0.975 || Math.abs(y1) >= C * 0.975) {
          ctx.beginPath();
          ctx.moveTo(xs[i - 1], mapWaveY(y0));
          ctx.lineTo(xs[i], mapWaveY(y1));
          ctx.stroke();
        }
      }
      ctx.restore();

      // Transfer curve.
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mapTrX(-range), mapTrY(-range));
      ctx.lineTo(mapTrX(range), mapTrY(range));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = (i / 100) * 2 * range - range;
        const y = curve(x);
        if (i === 0) ctx.moveTo(mapTrX(x), mapTrY(y));
        else ctx.lineTo(mapTrX(x), mapTrY(y));
      }
      ctx.save();
      ctx.shadowColor = 'rgba(251,146,60,0.75)';
      ctx.shadowBlur = 7;
      const grad = ctx.createLinearGradient(trX, 0, trX + trW, 0);
      grad.addColorStop(0, '#f97316');
      grad.addColorStop(0.55, '#fbbf24');
      grad.addColorStop(1, '#fde68a');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.1;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // Live input dot on transfer curve.
      const liveIn = Math.max(-range, Math.min(range, (shownLevel * 1.25) * (Math.sin(t * 2.2) > -0.2 ? 1 : -0.8)));
      const liveOut = curve(liveIn);
      ctx.beginPath();
      ctx.arc(mapTrX(liveIn), mapTrY(liveOut), 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7ed';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Plot labels.
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#fdba74';
      ctx.fillText('REAL-TIME WAVEFORM · CLIP', waveX, 8);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('TRANSFER', trX + trW, 8);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(253,186,116,0.76)';
      ctx.fillText(`DRIVE +${driveDb.toFixed(1)} dB`, waveX, h - 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,237,213,0.72)';
      ctx.fillText(`THR ${thresholdDb.toFixed(1)} dB · KNEE ${Math.round(knee * 100)}%`, waveX + waveW, h - 6);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(252,165,165,0.7)';
      ctx.fillText('IN → OUT', trX + trW / 2, h - 6);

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
