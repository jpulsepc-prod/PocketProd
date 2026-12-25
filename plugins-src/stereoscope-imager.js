/**
 * PocketProd StereoScope Imager - local WAM 2.0 mid/side stereo imager.
 * Mid/Side width control, phase-safe Stereoize micro-diffuser, output trim,
 * plus a real-time Lissajous vectorscope and correlation meter.
 * Source for /plugins/stereoscope-imager/index.js.
 */
import { WebAudioModule, WamNode, addFunctionModule } from '@webaudiomodules/sdk';
import { createFaceplate, createGrid, createKnob, createFader, createSwitch, createButtonRow, createSectionTitle, createPanel, createLedMeter, normalizeParam, formatParam, ensureGuiStyles } from '../src/audio/wamGuiKit.ts';

const ACCENT = '#2dd4bf';

const DESCRIPTOR = {
  identifier: 'com.riffbox.wam.stereoscope-imager',
  name: 'PocketProd StereoScope Imager',
  vendor: 'PocketProd.',
  description: 'Mid/Side stereo width controller with live Lissajous vectorscope, correlation meter and phase-safe Stereoize micro-diffuser.',
  version: '1.0.0',
  apiVersion: '2.0.0',
  thumbnail: '',
  keywords: ['effect', 'stereo', 'imaging', 'mid-side', 'vectorscope', 'width', 'correlation', 'mastering'],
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
const getStereoScopeImagerProcessor = (moduleId) => {
  const worklet = globalThis;
  const ModuleScope = worklet.webAudioModules.getModuleScope(moduleId);
  const { WamProcessor, WamParameterInfo } = ModuleScope;
  const TWO_PI = Math.PI * 2;
  const clampNum = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const AP_TIMES = [0.0053, 0.0079, 0.0113, 0.0161];
  const DIFF_HZ = 160;

  class PocketProdStereoScopeImagerProcessor extends WamProcessor {
    constructor(options) {
      super(options);
      this._blocks = 0;
    }

    _generateWamParameterInfo() {
      return {
        width: new WamParameterInfo('width', { type: 'float', label: 'Width', defaultValue: 1, minValue: 0, maxValue: 2, units: '%' }),
        stereoize: new WamParameterInfo('stereoize', { type: 'float', label: 'Stereoize', defaultValue: 0.25, minValue: 0, maxValue: 1 }),
        output: new WamParameterInfo('output', { type: 'float', label: 'Output', defaultValue: 0, minValue: -12, maxValue: 12, units: 'dB' }),
      };
    }

    _initialize() {
      super._initialize();
      const sr = worklet.sampleRate || 48000;
      this._apBuffers = [];
      this._apIdx = [];
      for (let i = 0; i < AP_TIMES.length; i++) {
        const len = Math.max(8, Math.round(AP_TIMES[i] * sr));
        this._apBuffers.push(new Float32Array(len));
        this._apIdx.push(0);
      }
      this._apG = 0.52;
      this._hpPrevIn = 0;
      this._hpPrevOut = 0;
      this._hpCoef = Math.exp((-TWO_PI * DIFF_HZ) / sr);
      this._widthSm = 1;
      this._stereoSm = 0.25;
      this._outSm = 1;
      this._corr = 0;
      this._mL = 0;
      this._mR = 0;
      this._mMid = 0;
      this._mSide = 0;
      this._points = [];
      this._blocks = 0;
      this._primed = false;
    }

    _process(startSample, endSample, inputs, outputs) {
      const input = inputs[0];
      const output = outputs[0];
      if (!output || output.length === 0) return;
      const p = this._parameterInterpolators;
      const at = (id) => p[id].values[startSample];
      const widthT = clampNum(at('width'), 0, 2);
      const stereoT = clampNum(at('stereoize'), 0, 1);
      const outDb = clampNum(at('output'), -12, 12);
      const outT = Math.pow(10, outDb / 20);
      const hasInput = Boolean(input && input.length > 0);
      const inL = hasInput ? input[0] : null;
      const inR = hasInput && input.length > 1 ? input[1] : inL;
      const outL = output[0];
      const outR = output.length > 1 ? output[1] : null;

      const apBuffers = this._apBuffers;
      const apIdx = this._apIdx;
      const apG = this._apG;
      const nAp = apBuffers.length;
      const hpCoef = this._hpCoef;
      let hpPrevIn = this._hpPrevIn;
      let hpPrevOut = this._hpPrevOut;
      let widthSm = this._widthSm;
      let stereoSm = this._stereoSm;
      let outSm = this._outSm;
      if (!this._primed) {
        widthSm = widthT;
        stereoSm = stereoT;
        outSm = outT;
        this._primed = true;
      }
      const smC = 0.008;

      let sumLR = 0;
      let sumL2 = 0;
      let sumR2 = 0;
      let sumM2 = 0;
      let sumS2 = 0;
      const blockLen = endSample - startSample;
      const stride = Math.max(1, Math.floor(blockLen / 16));

      for (let n = startSample; n < endSample; n++) {
        const rawL = inL ? inL[n] : 0;
        const rawR = inR ? inR[n] : rawL;
        const l = Number.isFinite(rawL) ? rawL : 0;
        const r = Number.isFinite(rawR) ? rawR : 0;
        widthSm += (widthT - widthSm) * smC;
        stereoSm += (stereoT - stereoSm) * smC;
        outSm += (outT - outSm) * smC;

        const mid = (l + r) * 0.5;
        const side = (l - r) * 0.5;

        // Phase-safe micro-diffuser: decorrelated, high-passed copy of mid
        // added only to the side signal, so the mono sum stays unchanged.
        let apOut = mid;
        for (let a = 0; a < nAp; a++) {
          const buf = apBuffers[a];
          const idx = apIdx[a];
          const delayed = buf[idx];
          const y = -apG * apOut + delayed;
          buf[idx] = apOut + apG * y;
          apIdx[a] = idx + 1 >= buf.length ? 0 : idx + 1;
          apOut = y;
        }
        const diffRaw = apOut - mid;
        const hpOut = hpCoef * (hpPrevOut + diffRaw - hpPrevIn);
        hpPrevIn = diffRaw;
        hpPrevOut = hpOut;
        const sideNew = side * widthSm + stereoSm * 0.44 * hpOut;

        let yl = (mid + sideNew) * outSm;
        let yr = (mid - sideNew) * outSm;
        if (!Number.isFinite(yl)) yl = 0;
        if (!Number.isFinite(yr)) yr = 0;
        outL[n] = yl;
        if (outR) outR[n] = yr;

        sumLR += yl * yr;
        sumL2 += yl * yl;
        sumR2 += yr * yr;
        sumM2 += mid * mid;
        sumS2 += sideNew * sideNew;

        if ((n - startSample) % stride === 0 && this._points.length < 64) {
          this._points.push(clampNum(yl, -2, 2), clampNum(yr, -2, 2));
        }
      }

      this._widthSm = widthSm;
      this._stereoSm = stereoSm;
      this._outSm = outSm;
      this._hpPrevIn = hpPrevIn;
      this._hpPrevOut = hpPrevOut;

      this._blocks++;
      const inv = 1 / Math.max(1, blockLen);
      const rmsL = Math.sqrt(sumL2 * inv);
      const rmsR = Math.sqrt(sumR2 * inv);
      const rmsM = Math.sqrt(sumM2 * inv);
      const rmsS = Math.sqrt(sumS2 * inv);
      this._mL = this._mL * 0.6 + rmsL * 0.4;
      this._mR = this._mR * 0.6 + rmsR * 0.4;
      this._mMid = this._mMid * 0.6 + rmsM * 0.4;
      this._mSide = this._mSide * 0.6 + rmsS * 0.4;
      if (sumL2 > 1e-12 && sumR2 > 1e-12) {
        const corr = clampNum(sumLR / Math.sqrt(sumL2 * sumR2), -1, 1);
        this._corr = this._corr * 0.7 + corr * 0.3;
      } else {
        this._corr *= 0.9;
      }

      if (this._blocks >= 2) {
        this._blocks = 0;
        const points = this._points;
        this._points = [];
        try {
          this.port.postMessage({
            __ppMeter: {
              points,
              corr: clampNum(this._corr, -1, 1),
              mid: this._mMid,
              side: this._mSide,
              l: this._mL,
              r: this._mR,
            },
          });
        } catch {
          // Port is closed.
        }
      }
    }
  }

  if (!ModuleScope.PocketProdStereoScopeImagerProcessor) {
    ModuleScope.PocketProdStereoScopeImagerProcessor = PocketProdStereoScopeImagerProcessor;
    worklet.registerProcessor(moduleId, PocketProdStereoScopeImagerProcessor);
  }
  return PocketProdStereoScopeImagerProcessor;
};

class PocketProdStereoScopeImagerNode extends WamNode {
  static async addModules(audioContext, moduleId) {
    await super.addModules(audioContext, moduleId);
    await addFunctionModule(audioContext.audioWorklet, getStereoScopeImagerProcessor, moduleId);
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
    this._meterState = { points: [], corr: 0, mid: 0, side: 0, l: 0, r: 0 };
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

export default class PocketProdStereoScopeImagerPlugin extends WebAudioModule {
  constructor(groupId, audioContext) {
    super(groupId, audioContext);
    Object.assign(this._descriptor, DESCRIPTOR);
  }

  async createAudioNode() {
    await PocketProdStereoScopeImagerNode.addModules(this.audioContext, this.moduleId);
    const node = new PocketProdStereoScopeImagerNode(this);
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
      console.warn('StereoScope Imager GUI could not read parameters', err);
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
    const clampSigned = (v) => Math.max(-1, Math.min(1, Number.isFinite(v) ? v : 0));

    const plate = createFaceplate({
      title: 'StereoScope',
      subtitle: 'IMAGER · VECTORSCOPE',
      tagline: 'Live phosphor-cyan stereo vectorscope with phase-safe width, correlation and Stereoize diffuser.',
      accent: ACCENT,
      variant: 'black',
      screws: true,
      presetId: DESCRIPTOR.identifier,
      presets: [
        { name: 'Natural Stereo', values: { width: 1, stereoize: 0.2, output: 0 } },
        { name: 'Wide Master', values: { width: 1.4, stereoize: 0.35, output: -0.5 } },
        { name: 'Mono Check', values: { width: 0, stereoize: 0, output: 0 } },
        { name: 'Ultra Wide', values: { width: 1.75, stereoize: 0.55, output: -1 } },
        { name: 'Club Safe', values: { width: 1.2, stereoize: 0.15, output: 0.5 } },
        { name: 'Vocal Width', values: { width: 1.3, stereoize: 0.3, output: 0 } },
        { name: 'Bass Mono', values: { width: 0.85, stereoize: 0.05, output: 0 } },
        { name: 'Podcast Focus', values: { width: 0.55, stereoize: 0, output: 0 } },
        { name: 'Airy Synth Width', values: { width: 1.6, stereoize: 0.45, output: -0.4 } },
      ],
    });
    const root = plate.root;
    const body = plate.body;
    root.style.background = 'radial-gradient(120% 90% at 22% 0%, rgba(45,212,191,0.2), transparent 56%), radial-gradient(90% 70% at 86% 0%, rgba(14,116,144,0.22), transparent 58%), linear-gradient(160deg, #06171a 0%, #020809 52%, #041214 100%)';
    root.style.borderColor = 'rgba(45,212,191,0.3)';

    ensureGuiStyles(
      'pp-ss-style',
      `.pp-ss-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(45,212,191,0.32);background:#020a0b;box-shadow:inset 0 0 24px rgba(45,212,191,0.14), inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.48);}
.pp-ss-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(45,212,191,0.24);background:rgba(1,10,11,0.54);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#99f6e4;letter-spacing:0.07em;}
.pp-ss-strip span:last-child{color:#5eead4;}`,
    );

    const strip = document.createElement('div');
    strip.className = 'pp-ss-strip';
    strip.innerHTML = '<span>PHOSPHOR LISSAJOUS · X/Y</span><span>MID / SIDE IMAGER</span>';
    body.appendChild(strip);

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 252;
    canvas.className = 'pp-ss-canvas';
    canvas.setAttribute('aria-label', 'StereoScope live phosphor-cyan Lissajous vectorscope');
    body.appendChild(canvas);

    body.appendChild(createSectionTitle('Stereo Imaging'));
    if (infos.get('width')) infos.get('width').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('stereoize')) infos.get('stereoize').format = (v) => `${Math.round(v * 100)}%`;
    if (infos.get('output')) infos.get('output').format = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;

    const grid = createGrid(3, { gap: '6px 8px', narrowCols: 3 });
    const rows = new Map();
    const controls = [];
    const addKnob = (id, label, accent) => {
      const info = infos.get(id);
      if (!info) return;
      const knob = createKnob(node, info, initial(id), { accent, size: 62, cap: 'obsidian', label });
      rows.set(id, knob);
      controls.push({ id, knob });
      grid.appendChild(knob.el);
    };
    addKnob('width', 'Width', '#2dd4bf');
    addKnob('stereoize', 'Stereoize', '#5eead4');
    addKnob('output', 'Output', '#99f6e4');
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
    };
    node.addEventListener('wam-automation', onAutomation);

    const ctx = canvas.getContext('2d');
    let raf = 0;
    let alive = true;
    let t = 0;
    let shownCorr = 0.6;
    let shownMid = 0.15;
    let shownSide = 0.12;
    const history = [];

    const draw = () => {
      if (!alive) return;
      t += 0.016;
      const meter = typeof node.getMeterState === 'function' ? node.getMeterState() : { points: [], corr: 0, mid: 0, side: 0, l: 0, r: 0 };
      const rawPts = Array.isArray(meter.points) ? meter.points : [];
      const widthVal = Math.max(0, Math.min(2, valueOf('width', 1)));
      const stereoVal = clamp01(valueOf('stereoize', 0.25));

      // Parse worklet points (flat array or [l,r] pairs).
      let added = 0;
      if (rawPts.length >= 2) {
        if (Array.isArray(rawPts[0])) {
          for (const pair of rawPts) {
            if (pair && Number.isFinite(pair[0]) && Number.isFinite(pair[1])) {
              history.push([pair[0], pair[1]]);
              added += 1;
            }
          }
        } else {
          for (let i = 0; i + 1 < rawPts.length; i += 2) {
            if (Number.isFinite(rawPts[i]) && Number.isFinite(rawPts[i + 1])) {
              history.push([rawPts[i], rawPts[i + 1]]);
              added += 1;
            }
          }
        }
      }
      if (added === 0) {
        // Idle live Lissajous figure so the phosphor scope breathes without audio.
        const idleCount = 42;
        const ratio = 1 + widthVal * 0.45 + stereoVal * 0.6;
        const amp = 0.34 + widthVal * 0.2;
        for (let i = 0; i < idleCount; i++) {
          const u = (i / idleCount) * Math.PI * 2 + t * 1.4;
          history.push([
            Math.sin(u) * amp + Math.sin(u * 2.3 + t * 0.7) * 0.06 * stereoVal,
            Math.sin(u * ratio + 0.7 + t * 0.25) * amp,
          ]);
        }
      }
      while (history.length > 300) history.shift();

      const rawCorr = clampSigned(Number.isFinite(meter.corr) && added > 0 ? meter.corr : 0.55 + Math.sin(t * 0.5) * 0.18);
      shownCorr += (rawCorr - shownCorr) * 0.14;
      const midTarget = clamp01(Number.isFinite(meter.mid) && meter.mid > 0 ? meter.mid : 0.24 + Math.sin(t * 1.6) * 0.08);
      const sideTarget = clamp01(Number.isFinite(meter.side) && meter.side > 0 ? meter.side : 0.16 + Math.cos(t * 1.3) * 0.07);
      shownMid += (midTarget - shownMid) * 0.13;
      shownSide += (sideTarget - shownSide) * 0.13;

      const w = canvas.width;
      const h = canvas.height;
      if (!ctx) { raf = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createRadialGradient(w * 0.34, h * 0.48, 10, w * 0.34, h * 0.48, w * 0.7);
      bg.addColorStop(0, '#051d1e');
      bg.addColorStop(0.55, '#020b0c');
      bg.addColorStop(1, '#010607');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Scope frame.
      const sx = 14;
      const sy = 14;
      const sw = 318;
      const sh = h - 28;
      const cx = sx + sw / 2;
      const cy = sy + sh / 2;
      const R = Math.min(sw, sh) * 0.44;

      ctx.fillStyle = 'rgba(2, 14, 15, 0.72)';
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(sx, sy, sw, sh, 10);
        ctx.fill();
      } else {
        ctx.fillRect(sx, sy, sw, sh);
      }
      ctx.strokeStyle = 'rgba(45,212,191,0.36)';
      ctx.lineWidth = 1;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(sx, sy, sw, sh, 10);
        ctx.stroke();
      } else {
        ctx.strokeRect(sx, sy, sw, sh);
      }

      // Graticule: circles, axes and diagonal stereo guides.
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx + 1, sy + 1, sw - 2, sh - 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(45,212,191,0.15)';
      ctx.lineWidth = 1;
      for (const f of [0.38, 0.72, 1]) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - R * 1.1, cy);
      ctx.lineTo(cx + R * 1.1, cy);
      ctx.moveTo(cx, cy - R * 1.1);
      ctx.lineTo(cx, cy + R * 1.1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(45,212,191,0.09)';
      ctx.setLineDash([4, 5]);
      for (const deg of [45, -45, 22.5, -22.5]) {
        const a = (deg * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * R * 1.12, cy - Math.sin(a) * R * 1.12);
        ctx.lineTo(cx + Math.cos(a) * R * 1.12, cy + Math.sin(a) * R * 1.12);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      const mapX = (l, r) => cx + (l - r) * 0.5 * R * 1.28;
      const mapY = (l, r) => cy - (l + r) * 0.5 * R * 1.28;

      // Phosphor persistence trails.
      const drawTrace = (pts, color, width, alpha) => {
        if (pts.length < 2) return;
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        let started = false;
        for (const p of pts) {
          const px = mapX(p[0], p[1]);
          const py = mapY(p[0], p[1]);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      };
      if (history.length >= 2) {
        const n = history.length;
        const oldPart = history.slice(0, Math.max(0, n - 150));
        const midPart = history.slice(Math.max(0, n - 150), Math.max(0, n - 54));
        const recent = history.slice(Math.max(0, n - 54));
        drawTrace(oldPart, '#2dd4bf', 1, 0.08);
        drawTrace(midPart, '#2dd4bf', 1.6, 0.3);
        ctx.save();
        ctx.shadowColor = 'rgba(45,212,191,0.9)';
        ctx.shadowBlur = 9;
        drawTrace(recent, '#5eead4', 2.2, 0.96);
        ctx.restore();
        const last = history[n - 1];
        const lx = mapX(last[0], last[1]);
        const ly = mapY(last[0], last[1]);
        ctx.beginPath();
        ctx.arc(lx, ly, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#ecfeff';
        ctx.shadowColor = 'rgba(94,234,212,0.9)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Axis labels.
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(153,246,228,0.6)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('L', sx + 10, sy + 8);
      ctx.textAlign = 'right';
      ctx.fillText('R', sx + sw - 10, sy + sh - 16);
      ctx.fillStyle = 'rgba(153,246,228,0.4)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('M+', cx, sy + 20);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('S+', sx + sw - 42, cy - 6);
      ctx.restore();

      // Scope header.
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#5eead4';
      ctx.fillText('PHOSPHOR VECTORSCOPE', sx + 10, sy + 24);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(153,246,228,0.8)';
      ctx.fillText(`WIDTH ${Math.round(widthVal * 100)}%`, sx + sw - 10, sy + 24);

      // Right telemetry panel.
      const px = 342;
      const pw = w - px - 14;
      ctx.fillStyle = 'rgba(2, 14, 15, 0.58)';
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(px, sy, pw, sh, 9);
        ctx.fill();
      } else {
        ctx.fillRect(px, sy, pw, sh);
      }
      ctx.strokeStyle = 'rgba(45,212,191,0.24)';
      ctx.lineWidth = 1;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(px, sy, pw, sh, 9);
        ctx.stroke();
      } else {
        ctx.strokeRect(px, sy, pw, sh);
      }

      ctx.font = '700 7.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#99f6e4';
      ctx.fillText('CORRELATION', px + 10, sy + 10);
      const corrColor = shownCorr < -0.1 ? '#f87171' : shownCorr < 0.45 ? '#fbbf24' : '#34d399';
      ctx.textAlign = 'right';
      ctx.fillStyle = corrColor;
      ctx.font = '800 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`${shownCorr >= 0 ? '+' : ''}${shownCorr.toFixed(2)}`, px + pw - 10, sy + 22);

      // Vertical correlation bar.
      const barX = px + 12;
      const barY = sy + 48;
      const barW = 14;
      const barH = 88;
      const corrGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
      corrGrad.addColorStop(0, '#34d399');
      corrGrad.addColorStop(0.5, '#fbbf24');
      corrGrad.addColorStop(1, '#f87171');
      ctx.fillStyle = corrGrad;
      ctx.globalAlpha = 0.38;
      ctx.fillRect(barX, barY, barW, barH);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(153,246,228,0.26)';
      ctx.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(barX, barY + barH / 2);
      ctx.lineTo(barX + barW, barY + barH / 2);
      ctx.stroke();
      const markerY = barY + ((1 - shownCorr) / 2) * barH;
      ctx.save();
      ctx.shadowColor = corrColor;
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(barX - 3, markerY - 1.5, barW + 6, 3);
      ctx.restore();
      ctx.font = '600 6.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(153,246,228,0.65)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('+1', barX + barW + 5, barY + 4);
      ctx.fillText('0', barX + barW + 5, barY + barH / 2);
      ctx.fillText('-1', barX + barW + 5, barY + barH - 4);

      // Phase / mode readout beside corr bar.
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(153,246,228,0.8)';
      ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(shownCorr < 0.1 ? 'WIDE' : shownCorr > 0.75 ? 'MONO' : 'STEREO', px + pw - 10, barY + 12);
      ctx.fillStyle = 'rgba(153,246,228,0.5)';
      ctx.fillText('ST-IZE', px + pw - 10, barY + 28);
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`${Math.round(stereoVal * 100)}%`, px + pw - 10, barY + 40);

      // Mid / Side meters.
      const drawHoriz = (label, value, color, y) => {
        ctx.font = '700 7px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(153,246,228,0.8)';
        ctx.fillText(label, px + 10, y);
        const bx = px + 40;
        const bw = pw - 52;
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(bx, y - 3, bw, 6);
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        ctx.fillStyle = color;
        ctx.fillRect(bx, y - 3, bw * clamp01(value), 6);
        ctx.restore();
      };
      drawHoriz('MID', shownMid, '#5eead4', sy + 158);
      drawHoriz('SIDE', shownSide, '#2dd4bf', sy + 176);
      drawHoriz('L', clampSigned(meter.l !== undefined ? Math.abs(meter.l) : shownMid * 0.9), '#99f6e4', sy + 194);
      drawHoriz('R', clampSigned(meter.r !== undefined ? Math.abs(meter.r) : shownMid * 0.9), '#99f6e4', sy + 212);

      // CRT scanlines.
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);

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
