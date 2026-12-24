/**
 * Shared compact dark-mode GUI pieces for the PocketProd studio WAM 2.0 plugins.
 * Plain DOM + inline styles, touch-friendly controls, no framework or external assets.
 */

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const normExp = (x, e) => (e === 0 ? x : Math.pow(x, Math.pow(1.5, -e)));
const denormExp = (x, e) => (e === 0 ? x : Math.pow(x, Math.pow(1.5, e)));

export function normalizeParam(info, value) {
  if (!Number.isFinite(value)) return 0;
  const exponent = Number.isFinite(info.exponent) ? info.exponent : 0;
  if (info.minValue === 0 && info.maxValue === 1) return clamp01(normExp(value, exponent));
  const scaled = (value - info.minValue) / (info.maxValue - info.minValue);
  return clamp01(normExp(Number.isFinite(scaled) ? scaled : 0, exponent));
}

export function denormalizeParam(info, normalized) {
  const n = clamp01(normalized);
  const exponent = Number.isFinite(info.exponent) ? info.exponent : 0;
  const raw =
    info.minValue === 0 && info.maxValue === 1
      ? denormExp(n, exponent)
      : denormExp(n, exponent) * (info.maxValue - info.minValue) + info.minValue;
  const step = Number.isFinite(info.discreteStep) && info.discreteStep > 0 ? info.discreteStep : 0;
  let value = raw;
  if (step > 0) {
    value = info.minValue + Math.round((raw - info.minValue) / step) * step;
  }
  return Math.min(info.maxValue, Math.max(info.minValue, value));
}

export function formatParam(info, value) {
  if (typeof info.format === 'function') return info.format(value);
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

/** Creates the outer dark panel shared by the new studio plugins. */
export function studioPanel(title, accent, tagline) {
  const root = document.createElement('div');
  root.className = 'pp-studio-gui';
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
  titleWrap.append(dot, document.createTextNode(title));
  const brand = document.createElement('span');
  brand.style.cssText = 'flex:none;font-size:8.5px;letter-spacing:0.12em;text-transform:uppercase;color:#7e8aa0;white-space:nowrap;';
  brand.textContent = 'PocketProd · WAM 2.0';
  header.append(titleWrap, brand);
  root.appendChild(header);
  if (tagline) {
    const line = document.createElement('div');
    line.style.cssText = 'margin-top:-3px;font-size:9.5px;line-height:1.3;color:#8d98ab;';
    line.textContent = tagline;
    root.appendChild(line);
  }
  return root;
}

export function sectionLabel(text, accent) {
  const el = document.createElement('div');
  el.style.cssText = `display:flex;align-items:center;gap:6px;margin-top:2px;font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${accent};`;
  el.textContent = text;
  return el;
}

/**
 * Compact labelled slider row bound to one WAM parameter.
 * Returns { el, setValue(value) }.
 */
export function sliderRow(node, info, initial, accent, options = {}) {
  const row = document.createElement('div');
  row.style.cssText = `display:flex;flex-direction:column;gap:3px;min-width:0;${options.grow ? 'flex:1 1 0;' : ''}`;
  const top = document.createElement('div');
  top.style.cssText = 'display:flex;align-items:baseline;justify-content:space-between;gap:6px;min-width:0;';
  const label = document.createElement('label');
  label.style.cssText = 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;font-weight:600;color:#f2ede2;';
  label.textContent = info.label || info.id;
  const valueEl = document.createElement('span');
  valueEl.style.cssText = 'flex:none;white-space:nowrap;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;color:#aab4c5;';
  valueEl.textContent = formatParam(info, initial);
  top.append(label, valueEl);
  const input = document.createElement('input');
  input.type = 'range';
  input.min = '0';
  input.max = '1';
  const step =
    Number.isFinite(info.discreteStep) && info.discreteStep > 0 && info.maxValue > info.minValue
      ? Math.max(0.001, Math.min(0.25, info.discreteStep / (info.maxValue - info.minValue)))
      : 0.001;
  input.step = String(step);
  input.value = String(normalizeParam(info, initial));
  input.setAttribute('aria-label', info.label || info.id);
  input.style.cssText = `width:100%;min-width:0;height:26px;margin:0;accent-color:${accent};cursor:pointer;touch-action:pan-y;`;
  const entry = { info, input, valueEl, value: initial };
  input.addEventListener('input', () => {
    const value = denormalizeParam(info, parseFloat(input.value) || 0);
    entry.value = value;
    valueEl.textContent = formatParam(info, value);
    const payload = { [info.id]: { id: info.id, value, normalized: false } };
    Promise.resolve(node.setParameterValues(payload)).catch(() => undefined);
  });
  row.append(top, input);
  return {
    el: row,
    entry,
    setValue(value) {
      if (!Number.isFinite(value)) return;
      entry.value = value;
      if (document.activeElement !== input) input.value = String(normalizeParam(info, value));
      valueEl.textContent = formatParam(info, value);
    },
  };
}

/** Touch-friendly segmented choice buttons. */
export function choiceRow(label, choices, activeIndex, accent, onPick) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:3px;min-width:0;';
  const head = document.createElement('span');
  head.style.cssText = 'font-size:10px;font-weight:600;color:#aab4c5;';
  head.textContent = label;
  wrap.appendChild(head);
  const group = document.createElement('div');
  group.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;min-width:0;';
  const buttons = [];
  choices.forEach((choice, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = choice;
    btn.style.cssText = [
      'flex:1 1 44px',
      'min-width:44px',
      'min-height:30px',
      'padding:0 8px',
      'border-radius:8px',
      'border:1px solid rgba(255,255,255,0.1)',
      'background:rgba(255,255,255,0.04)',
      'color:#aab4c5',
      'font-family:inherit',
      'font-size:10px',
      'font-weight:700',
      'cursor:pointer',
      'touch-action:manipulation',
    ].join(';');
    const paint = (on) => {
      btn.style.borderColor = on ? accent : 'rgba(255,255,255,0.1)';
      btn.style.background = on ? `color-mix(in srgb, ${accent} 22%, transparent)` : 'rgba(255,255,255,0.04)';
      btn.style.color = on ? '#fff' : '#aab4c5';
      btn.setAttribute('aria-pressed', String(on));
    };
    paint(index === activeIndex);
    btn.addEventListener('click', () => {
      buttons.forEach((item, i) => item.paint(i === index));
      onPick(index);
    });
    buttons.push({ btn, paint });
    group.appendChild(btn);
  });
  wrap.appendChild(group);
  return {
    el: wrap,
    setIndex(index) {
      buttons.forEach((item, i) => item.paint(i === index));
    },
  };
}

/**
 * Shared portrait-friendly tabbed synth panel.
 * Returns { root, addTab(index, el), activate(index) }.
 */
export function tabbedPanel(title, accent, tagline, tabs) {
  const root = studioPanel(title, accent, tagline);
  root.style.minWidth = '0';
  const bar = document.createElement('div');
  bar.setAttribute('role', 'tablist');
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;min-width:0;';
  const body = document.createElement('div');
  body.style.cssText = 'display:flex;flex-direction:column;gap:7px;min-width:0;';
  const buttons = [];
  const pages = [];
  let current = 0;
  const activate = (index) => {
    if (index < 0 || index >= tabs.length) return;
    current = index;
    buttons.forEach((btn, i) => {
      const on = i === index;
      btn.style.borderColor = on ? accent : 'rgba(255,255,255,0.1)';
      btn.style.background = on ? `color-mix(in srgb, ${accent} 24%, transparent)` : 'rgba(255,255,255,0.04)';
      btn.style.color = on ? '#fff' : '#aab4c5';
      btn.setAttribute('aria-selected', String(on));
      btn.tabIndex = on ? 0 : -1;
    });
    pages.forEach((page, i) => {
      if (page) page.style.display = i === index ? 'flex' : 'none';
    });
  };
  tabs.forEach((label, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.textContent = label;
    btn.style.cssText = [
      'flex:1 1 44px',
      'min-width:44px',
      'min-height:30px',
      'padding:0 7px',
      'border-radius:8px',
      'border:1px solid rgba(255,255,255,0.1)',
      'background:rgba(255,255,255,0.04)',
      'color:#aab4c5',
      'font-family:inherit',
      'font-size:9.5px',
      'font-weight:700',
      'letter-spacing:0.04em',
      'cursor:pointer',
      'touch-action:manipulation',
      'white-space:nowrap',
    ].join(';');
    btn.addEventListener('click', () => activate(index));
    bar.appendChild(btn);
    buttons.push(btn);
  });
  root.append(bar, body);
  activate(0);
  return {
    root,
    addTab(index, el) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:none;flex-direction:column;gap:7px;min-width:0;';
      if (el) wrap.appendChild(el);
      pages[index] = wrap;
      body.appendChild(wrap);
      activate(current);
      return wrap;
    },
    activate,
  };
}
