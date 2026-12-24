/** Plain data helpers for WAM 2.0 parameters. Safe to use in UI code (no SDK import). */

export const AUTOMATION_RATES = [0.5, 1, 2, 4];

export interface WamRawParamInfo {
  id?: string;
  label?: string;
  type?: string;
  defaultValue?: number;
  minValue?: number;
  maxValue?: number;
  discreteStep?: number;
  exponent?: number;
  choices?: unknown;
  units?: string;
}

export interface WamParamSpec {
  id: string;
  label: string;
  type: string;
  min: number;
  max: number;
  defaultValue: number;
  discreteStep: number;
  exponent: number;
  choices: string[];
  units: string;
}

export type WamParamValueMap = Record<string, number>;

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function normExp(x: number, e: number): number {
  return e === 0 ? x : Math.pow(x, Math.pow(1.5, -e));
}

function denormExp(x: number, e: number): number {
  return e === 0 ? x : Math.pow(x, Math.pow(1.5, e));
}

/** Converts supported raw parameter info into clean specs. Degenerate entries are skipped. */
export function createParamSpecs(raw: Record<string, WamRawParamInfo> | null | undefined): WamParamSpec[] {
  if (!raw || typeof raw !== 'object') return [];
  const specs: WamParamSpec[] = [];
  for (const [key, info] of Object.entries(raw)) {
    if (!info || typeof info !== 'object') continue;
    const id = typeof info.id === 'string' && info.id ? info.id : key;
    if (!id) continue;
    const type = typeof info.type === 'string' ? info.type : 'float';
    const min = Number.isFinite(info.minValue) ? Number(info.minValue) : 0;
    const max = Number.isFinite(info.maxValue) ? Number(info.maxValue) : 1;
    if (!(max > min)) continue;
    let discreteStep = 0;
    if (Number.isFinite(info.discreteStep) && Number(info.discreteStep) > 0) discreteStep = Number(info.discreteStep);
    else if (type === 'boolean' || type === 'choice') discreteStep = 1;
    const exponent = Number.isFinite(info.exponent) ? Number(info.exponent) : 0;
    const choices = Array.isArray(info.choices)
      ? info.choices.filter((choice): choice is string => typeof choice === 'string').slice(0, 64)
      : [];
    const rawDefault = Number.isFinite(info.defaultValue) ? Number(info.defaultValue) : min;
    const defaultValue = Math.min(max, Math.max(min, rawDefault));
    const label = typeof info.label === 'string' && info.label.trim() ? info.label.trim().slice(0, 48) : id;
    const units = typeof info.units === 'string' ? info.units.slice(0, 12) : '';
    specs.push({ id: id.slice(0, 120), label, type, min, max, defaultValue, discreteStep, exponent, choices, units });
  }
  return specs;
}

export function sanitizeParamValue(spec: WamParamSpec, value: number): number {
  if (!Number.isFinite(value)) return spec.defaultValue;
  let next = Math.min(spec.max, Math.max(spec.min, value));
  if (spec.discreteStep > 0) {
    next = spec.min + Math.round((next - spec.min) / spec.discreteStep) * spec.discreteStep;
    next = Math.min(spec.max, Math.max(spec.min, next));
  }
  return Number(next.toFixed(6));
}

/** Value in [minValue, maxValue] to normalized [0, 1], matching the WAM SDK curve. */
export function paramNormalize(spec: WamParamSpec, value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (spec.min === 0 && spec.max === 1) return clamp01(normExp(value, spec.exponent));
  const scaled = (value - spec.min) / (spec.max - spec.min);
  return clamp01(normExp(Number.isFinite(scaled) ? scaled : 0, spec.exponent));
}

/** Normalized [0, 1] to a valid value in [minValue, maxValue], snapped for discrete parameters. */
export function paramDenormalize(spec: WamParamSpec, normalized: number): number {
  const n = clamp01(normalized);
  const raw =
    spec.min === 0 && spec.max === 1
      ? denormExp(n, spec.exponent)
      : denormExp(n, spec.exponent) * (spec.max - spec.min) + spec.min;
  return sanitizeParamValue(spec, raw);
}

export function formatParamValue(spec: WamParamSpec, value: number): string {
  if (spec.type === 'boolean') return value >= 0.5 ? 'On' : 'Off';
  if (spec.choices.length > 0) {
    const index = Math.round(value - spec.min);
    return spec.choices[index] ?? String(Math.round(value));
  }
  const range = spec.max - spec.min;
  const absValue = Math.abs(value);
  let decimals: number;
  if (range >= 500) decimals = 0;
  else if (range >= 20 || absValue >= 100) decimals = 1;
  else if (range >= 1) decimals = 2;
  else decimals = 3;
  let text = value.toFixed(decimals);
  if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '');
  return spec.units ? `${text} ${spec.units}` : text;
}

export function formatAutomationBars(bars: number): string {
  if (bars <= 0.5) return '½ bar';
  if (bars === 1) return '1 bar';
  return `${bars} bars`;
}

export function nextAutomationBars(bars: number): number {
  const index = AUTOMATION_RATES.findIndex((rate) => Math.abs(rate - bars) < 0.01);
  return AUTOMATION_RATES[(index + 1) % AUTOMATION_RATES.length];
}
