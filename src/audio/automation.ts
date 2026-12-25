import type { AutomationCurve, AutomationLane, AutomationPoint } from '../types';

/** Plain helpers for Arrangement automation lanes. Safe in UI and audio code (no SDK import). */

export interface ParsedAutomationTarget {
  kind: 'volume' | 'pan' | 'insert';
  slotIndex: number;
  paramId: string;
}

export const AUTOMATION_CURVES: AutomationCurve[] = ['linear', 'ease', 'step'];
export const AUTOMATION_POINT_LIMIT = 256;

export function parseAutomationTarget(target: string): ParsedAutomationTarget | null {
  if (target === 'volume' || target === 'pan') return { kind: target, slotIndex: -1, paramId: '' };
  const match = /^insert:(\d{1,2}):(.{1,120})$/.exec(target);
  if (!match) return null;
  const slotIndex = Number(match[1]);
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex > 9) return null;
  return { kind: 'insert', slotIndex, paramId: match[2] };
}

export function normalizeAutomationTarget(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const parsed = parseAutomationTarget(value);
  if (!parsed) return null;
  if (parsed.kind === 'insert') return `insert:${parsed.slotIndex}:${parsed.paramId}`;
  return parsed.kind;
}

export function sortAutomationPoints(points: AutomationPoint[]): void {
  points.sort((a, b) => a.beat - b.beat);
}

/** Normalized value at one beat. Points must be sorted by beat. Empty lanes return null. */
export function evaluateAutomationPoints(points: AutomationPoint[], beat: number): number | null {
  if (points.length === 0) return null;
  if (beat <= points[0].beat) return points[0].value;
  const last = points[points.length - 1];
  if (beat >= last.beat) return last.value;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (beat < a.beat || beat > b.beat) continue;
    const span = b.beat - a.beat;
    if (span <= 1e-9) return b.value;
    const t = (beat - a.beat) / span;
    if (a.curve === 'step') return a.value;
    if (a.curve === 'ease') return a.value + (b.value - a.value) * (t * t * (3 - 2 * t));
    return a.value + (b.value - a.value) * t;
  }
  return last.value;
}

/** Normalized target value at one beat, or null when the lane is bypassed or empty. */
export function automationLaneValueAt(lane: AutomationLane, beat: number): number | null {
  if (lane.bypassed || lane.points.length === 0) return null;
  return evaluateAutomationPoints(lane.points, beat);
}

export function nextAutomationCurve(curve: AutomationCurve): AutomationCurve {
  const index = AUTOMATION_CURVES.indexOf(curve);
  return AUTOMATION_CURVES[(index + 1) % AUTOMATION_CURVES.length];
}

export function automationCurveLabel(curve: AutomationCurve): string {
  if (curve === 'ease') return 'Smooth Ease';
  if (curve === 'step') return 'Instant Step';
  return 'Linear';
}

/** Adds a point or updates the nearest existing point at the same beat. */
export function upsertAutomationPoint(
  lane: AutomationLane,
  beat: number,
  value: number,
  curve: AutomationCurve = 'linear',
  tolerance = 0.025,
): AutomationPoint {
  const safeBeat = Math.max(0, beat);
  const safeValue = Math.round(Math.min(1, Math.max(0, value)) * 1000) / 1000;
  let nearest: AutomationPoint | null = null;
  let nearestDist = Number.POSITIVE_INFINITY;
  for (const point of lane.points) {
    const dist = Math.abs(point.beat - safeBeat);
    if (dist < nearestDist) {
      nearest = point;
      nearestDist = dist;
    }
  }
  if (nearest && nearestDist <= tolerance) {
    nearest.beat = safeBeat;
    nearest.value = safeValue;
    nearest.curve = curve;
    sortAutomationPoints(lane.points);
    return nearest;
  }
  const point: AutomationPoint = { id: `apt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, beat: safeBeat, value: safeValue, curve };
  lane.points.push(point);
  sortAutomationPoints(lane.points);
  return point;
}

/** Drops interior points with the smallest shape error until the lane fits the limit. */
export function pruneAutomationPoints(lane: AutomationLane, maxPoints = AUTOMATION_POINT_LIMIT): void {
  if (lane.points.length <= maxPoints) return;
  sortAutomationPoints(lane.points);
  while (lane.points.length > maxPoints && lane.points.length > 2) {
    let dropIndex = 1;
    let dropScore = Number.POSITIVE_INFINITY;
    for (let i = 1; i < lane.points.length - 1; i++) {
      const prev = lane.points[i - 1];
      const cur = lane.points[i];
      const next = lane.points[i + 1];
      const span = next.beat - prev.beat;
      const t = span > 1e-9 ? (cur.beat - prev.beat) / span : 0.5;
      const expected = prev.value + (next.value - prev.value) * t;
      const score = Math.abs(cur.value - expected) + Math.min(1, span) * 0.001;
      if (score < dropScore) {
        dropScore = score;
        dropIndex = i;
      }
    }
    lane.points.splice(dropIndex, 1);
  }
}
