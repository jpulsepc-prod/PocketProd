/**
 * Shared GUI helper for the local Riffbox WAM 2.0 plugins.
 * It builds plain DOM controls (sliders) for the plugin parameters and keeps them in sync with
 * host automation events. No framework and no external assets, so it works offline.
 */

export const WAM_ACCENT = '#22d3ee';

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const normExp = (x, e) => (e === 0 ? x : Math.pow(x, Math.pow(1.5, -e)));
const denormExp = (x, e) => (e === 0 ? x : Math.pow(x, Math.pow(1.5, e)));

function normalizeParam(info, value) {
  if (!Number.isFinite(value)) return 0;
  const exponent = Number.isFinite(info.exponent) ? info.exponent : 0;
  if (info.minValue === 0 && info.maxValue === 1) return clamp01(normExp(value, exponent));
  const scaled = (value - info.minValue) / (info.maxValue - info.minValue);
  return clamp01(normExp(Number.isFinite(scaled) ? scaled : 0, exponent));
}

function denormalizeParam(info, normalized) {
  const n = clamp01(normalized);
  const exponent = Number.isFinite(info.exponent) ? info.exponent : 0;
  const raw = info.minValue === 0 && info.maxValue === 1
    ? denormExp(n, exponent)
    : denormExp(n, exponent) * (info.maxValue - info.minValue) + info.minValue;
  const step = Number.isFinite(info.discreteStep) && info.discreteStep > 0 ? info.discreteStep : 0;
  if (step > 0) {
    const snapped = info.minValue + Math.round((raw - info.minValue) / step) * step;
    return Math.min(info.maxValue, Math.max(info.minValue, snapped));
  }
  return Math.min(info.maxValue, Math.max(info.minValue, raw));
}

function formatValue(info, value) {
  if (info.type === 'boolean') return value >= 0.5 ? 'On' : 'Off';
  if (Array.isArray(info.choices) && info.choices.length > 0) {
    return info.choices[Math.round(value - info.minValue)] ?? String(Math.round(value));
  }
  const range = info.maxValue - info.minValue;
  const absValue = Math.abs(value);
  let decimals = 2;
  if (range >= 500) decimals = 0;
  else if (range >= 20 || absValue >= 100) decimals = 1;
  else if (range >= 1) decimals = 2;
  else decimals = 3;
  let text = value.toFixed(decimals);
  if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '');
  return info.units ? `${text} ${info.units}` : text;
}

/**
 * @param {any} plugin - initialized WebAudioModule instance
 * @param {{ title: string, accent?: string, tagline?: string }} options
 * @returns {Promise<HTMLElement>}
 */
export async function buildPluginGui(plugin, options) {
  const node = plugin.audioNode;
  const accent = options.accent || WAM_ACCENT;
  let infoMap = {};
  let currentValues = {};
  try {
    const [rawInfo, rawValues] = await Promise.all([node.getParameterInfo(), node.getParameterValues(false)]);
    infoMap = rawInfo || {};
    currentValues = rawValues || {};
  } catch (err) {
    console.warn('Riffbox WAM GUI could not read parameters', err);
  }

  const root = document.createElement('div');
  root.className = 'riffbox-wam-gui';
  root.style.cssText = [
    'display:flex',
    'flex-direction:column',
    'gap:8px',
    'width:100%',
    'min-width:0',
    'padding:10px 11px 11px',
    'border-radius:11px',
    'border:1px solid rgba(255,255,255,0.09)',
    'background:linear-gradient(180deg, rgba(33,42,58,0.96), rgba(17,23,33,0.98))',
    'box-shadow:inset 0 1px 0 rgba(255,255,255,0.06), 0 6px 16px rgba(0,0,0,0.28)',
    'color:#f2ede2',
    'font-family:"Space Grotesk","Segoe UI",system-ui,sans-serif',
    'box-sizing:border-box',
  ].join(';');

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px;min-width:0;';
  const titleWrap = document.createElement('span');
  titleWrap.style.cssText = `display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${accent};white-space:nowrap;`;
  const dot = document.createElement('span');
  dot.style.cssText = `width:6px;height:6px;border-radius:50%;background:${accent};box-shadow:0 0 8px ${accent};flex:none;`;
  titleWrap.append(dot, document.createTextNode(options.title));
  const brand = document.createElement('span');
  brand.style.cssText = 'flex:none;font-size:8.5px;letter-spacing:0.12em;text-transform:uppercase;color:#7e8aa0;white-space:nowrap;';
  brand.textContent = 'Riffbox · WAM 2.0';
  header.append(titleWrap, brand);
  root.appendChild(header);

  if (options.tagline) {
    const tagline = document.createElement('div');
    tagline.style.cssText = 'margin-top:-3px;font-size:9.5px;line-height:1.3;color:#8d98ab;';
    tagline.textContent = options.tagline;
    root.appendChild(tagline);
  }

  const entries = new Map();
  const grid = document.createElement('div');
  grid.className = 'pp-param-grid';
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:5px 8px;min-width:0;align-items:start;';
  let index = 0;
  for (const info of Object.values(infoMap)) {
    if (!info || typeof info !== 'object') continue;
    const id = typeof info.id === 'string' && info.id ? info.id : `param-${index}`;
    const entry = { info: { ...info, id }, input: null, valueEl: null };
    const initial = Number.isFinite(currentValues[id]?.value) ? currentValues[id].value : info.defaultValue;

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:column;gap:3px;min-width:0;';

    const top = document.createElement('div');
    top.style.cssText = 'display:flex;align-items:baseline;justify-content:space-between;gap:6px;min-width:0;';
    const label = document.createElement('label');
    label.style.cssText = 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;font-weight:600;color:#f2ede2;';
    label.textContent = info.label || id;
    label.htmlFor = `riffbox-wam-${id}-${index}`;
    const valueEl = document.createElement('span');
    valueEl.style.cssText = 'flex:none;white-space:nowrap;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;color:#aab4c5;';
    valueEl.textContent = formatValue(entry.info, initial);
    top.append(label, valueEl);

    const input = document.createElement('input');
    input.type = 'range';
    input.id = label.htmlFor;
    input.min = '0';
    input.max = '1';
    const step = Number.isFinite(info.discreteStep) && info.discreteStep > 0 && info.maxValue > info.minValue
      ? Math.max(0.001, Math.min(0.25, info.discreteStep / (info.maxValue - info.minValue)))
      : 0.001;
    input.step = String(step);
    input.value = String(normalizeParam(entry.info, initial));
    input.setAttribute('aria-label', info.label || id);
    input.style.cssText = `width:100%;min-width:0;height:26px;margin:0;accent-color:${accent};cursor:pointer;touch-action:pan-y;`;
    input.addEventListener('input', () => {
      const value = denormalizeParam(entry.info, parseFloat(input.value) || 0);
      valueEl.textContent = formatValue(entry.info, value);
      const payload = { [id]: { id, value, normalized: false } };
      Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
    });

    entry.input = input;
    entry.valueEl = valueEl;
    entries.set(id, entry);
    row.append(top, input);
    grid.appendChild(row);
    index += 1;
  }

  if (entries.size === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'font-size:9.5px;color:#8d98ab;';
    empty.textContent = 'No controls for this plugin.';
    root.appendChild(empty);
  } else {
    root.appendChild(grid);
  }

  const onAutomation = (event) => {
    const data = event && event.detail && event.detail.data;
    if (!data || !entries.has(data.id)) return;
    const entry = entries.get(data.id);
    let value = Number(data.value);
    if (!Number.isFinite(value)) return;
    if (data.normalized) value = denormalizeParam(entry.info, value);
    if (document.activeElement !== entry.input) {
      entry.input.value = String(normalizeParam(entry.info, value));
    }
    entry.valueEl.textContent = formatValue(entry.info, value);
  };
  node.addEventListener('wam-automation', onAutomation);
  root.disconnectGui = () => {
    node.removeEventListener('wam-automation', onAutomation);
  };
  return root;
}
