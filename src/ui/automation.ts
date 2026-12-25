import type { AutomationLane } from '../types';
import { evaluateAutomationPoints } from '../audio/automation';

/** High-DPI canvas renderer and touch hit testing for Arrangement automation lanes. */

export const AUTO_PAD_Y = 12;

const ORANGE = '#FF8800';
const ORANGE_LIGHT = '#FFB259';
const WHITE = '#FFFFFF';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function cssSize(canvas: HTMLCanvasElement): { width: number; height: number } {
  return { width: canvas.clientWidth, height: canvas.clientHeight };
}

function valueToY(value: number, height: number): number {
  const plot = Math.max(1, height - AUTO_PAD_Y * 2);
  return AUTO_PAD_Y + (1 - clamp(value, 0, 1)) * plot;
}

function yToValue(y: number, height: number): number {
  const plot = Math.max(1, height - AUTO_PAD_Y * 2);
  return clamp(1 - (y - AUTO_PAD_Y) / plot, 0, 1);
}

function curveGradient(ctx: CanvasRenderingContext2D, width: number): CanvasGradient {
  const gradient = ctx.createLinearGradient(0, 0, Math.max(1, width), 0);
  gradient.addColorStop(0, ORANGE_LIGHT);
  gradient.addColorStop(0.55, ORANGE);
  gradient.addColorStop(1, '#4ADE80');
  return gradient;
}

export interface AutomationDrawOptions {
  totalBeats: number;
  bypassed?: boolean;
  activePointId?: string | null;
}

/** Draws the envelope curve, grid guides and glowing breakpoints on the lane canvas. */
export function drawAutomationLane(canvas: HTMLCanvasElement, lane: AutomationLane, options: AutomationDrawOptions): void {
  const { width, height } = cssSize(canvas);
  if (width <= 0 || height <= 0) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pixelWidth = Math.max(1, Math.round(width * dpr));
  const pixelHeight = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const totalBeats = Math.max(0.25, options.totalBeats);
  const bypassed = Boolean(options.bypassed || lane.bypassed);
  const xForBeat = (beat: number): number => (clamp(beat, 0, totalBeats) / totalBeats) * width;

  // Guide lines: 25 / 50 / 75% plus bar lines across the timeline.
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
  for (const ratio of [0.25, 0.5, 0.75]) {
    const y = Math.round(AUTO_PAD_Y + ratio * (height - AUTO_PAD_Y * 2)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  for (let beat = 4; beat < totalBeats; beat += 4) {
    const x = Math.round(xForBeat(beat)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  if (lane.points.length === 0) {
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255, 136, 0, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const points = lane.points;
  const samples = Math.max(2, Math.min(1200, Math.round(width)));
  const yAtBeat = (beat: number): number => valueToY(evaluateAutomationPoints(points, beat) ?? 0.5, height);

  // Filled area under the curve.
  const fill = ctx.createLinearGradient(0, 0, 0, height);
  fill.addColorStop(0, bypassed ? 'rgba(160, 170, 178, 0.08)' : 'rgba(255, 136, 0, 0.22)');
  fill.addColorStop(1, 'rgba(255, 136, 0, 0)');
  ctx.beginPath();
  ctx.moveTo(0, yAtBeat(0));
  for (let i = 1; i <= samples; i++) {
    const beat = (i / samples) * totalBeats;
    ctx.lineTo((i / samples) * width, yAtBeat(beat));
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  // Glowing envelope curve.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, yAtBeat(0));
  for (let i = 1; i <= samples; i++) {
    const beat = (i / samples) * totalBeats;
    ctx.lineTo((i / samples) * width, yAtBeat(beat));
  }
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = bypassed ? 'rgba(160, 170, 178, 0.6)' : curveGradient(ctx, width);
  if (bypassed) ctx.setLineDash([6, 5]);
  ctx.shadowColor = bypassed ? 'rgba(0,0,0,0)' : 'rgba(255, 136, 0, 0.75)';
  ctx.shadowBlur = bypassed ? 0 : 10;
  ctx.stroke();
  ctx.restore();

  // Breakpoint dots.
  for (const point of points) {
    const x = xForBeat(point.beat);
    const y = valueToY(point.value, height);
    const active = point.id === options.activePointId;
    const radius = active ? 7.5 : 6;
    ctx.save();
    if (!bypassed) {
      ctx.shadowColor = 'rgba(74, 222, 128, 0.9)';
      ctx.shadowBlur = active ? 18 : 12;
    }
    const dot = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
    dot.addColorStop(0, bypassed ? '#A7B0B8' : ORANGE_LIGHT);
    dot.addColorStop(1, bypassed ? '#6B757D' : ORANGE);
    ctx.fillStyle = dot;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = active ? 2.2 : 1.4;
    ctx.strokeStyle = active ? WHITE : 'rgba(255, 255, 255, 0.82)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(x, y, active ? 2.2 : 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export interface AutomationHit {
  kind: 'point' | 'segment' | 'empty';
  pointId?: string;
  segmentIndex?: number;
  beat: number;
  value: number;
}

/** Finds a breakpoint, a curve segment or an empty spot at a lane-local point. */
export function hitTestAutomationLane(
  lane: AutomationLane,
  x: number,
  y: number,
  width: number,
  height: number,
  totalBeats: number,
  touch: boolean,
): AutomationHit {
  const beats = Math.max(0.25, totalBeats);
  const beatAtX = clamp(x / Math.max(1, width), 0, 1) * beats;
  const valueAtY = yToValue(y, height);
  const pointRadius = touch ? 20 : 11;
  let nearestId: string | null = null;
  let nearestDist = pointRadius;
  for (const point of lane.points) {
    const px = (clamp(point.beat, 0, beats) / beats) * width;
    const py = valueToY(point.value, height);
    const dist = Math.hypot(x - px, y - py);
    if (dist <= nearestDist) {
      nearestDist = dist;
      nearestId = point.id;
    }
  }
  if (nearestId) return { kind: 'point', pointId: nearestId, beat: beatAtX, value: valueAtY };

  const tolerance = touch ? 15 : 9;
  for (let i = 0; i < lane.points.length - 1; i++) {
    const a = lane.points[i];
    const b = lane.points[i + 1];
    const xa = (clamp(a.beat, 0, beats) / beats) * width;
    const xb = (clamp(b.beat, 0, beats) / beats) * width;
    if (x < Math.min(xa, xb) - tolerance || x > Math.max(xa, xb) + tolerance) continue;
    const span = b.beat - a.beat;
    const t = span <= 1e-9 ? 1 : clamp((beatAtX - a.beat) / span, 0, 1);
    let value: number;
    if (a.curve === 'step') value = beatAtX >= b.beat ? b.value : a.value;
    else if (a.curve === 'ease') value = a.value + (b.value - a.value) * (t * t * (3 - 2 * t));
    else value = a.value + (b.value - a.value) * t;
    const curveY = valueToY(value, height);
    if (Math.abs(y - curveY) <= tolerance) {
      return { kind: 'segment', segmentIndex: i, beat: beatAtX, value: valueAtY };
    }
  }
  return { kind: 'empty', beat: beatAtX, value: valueAtY };
}
