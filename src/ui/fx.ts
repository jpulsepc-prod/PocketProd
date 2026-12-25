import { INSERT_SLOTS, type InsertSlot, type Track } from '../types';
import { matchesWamQuery, type WamCatalogEntry } from '../audio/wam-registry';
import {
  formatAutomationBars,
  formatParamValue,
  paramNormalize,
  type WamParamSpec,
  type WamParamValueMap,
} from '../audio/wam-params';
import { escapeHtml } from './markup';
import { icon } from './icons';

/* ------------------------------------------------------------------ */
/* Mixer insert chips                                                  */
/* ------------------------------------------------------------------ */

export function insertSlotsMarkup(track: Track): string {
  const slots = track.inserts ?? [];
  const rows = Array.from({ length: INSERT_SLOTS }, (_, index) => {
    const slot = slots[index] ?? null;
    const num = index + 1;
    const classes = ['insert-chip', slot ? 'has-plugin' : '', slot?.bypassed ? 'is-bypassed' : '']
      .filter(Boolean)
      .join(' ');
    const label = slot
      ? `Insert ${num}: ${slot.name}${slot.bypassed ? ', bypassed' : ''}. Tap to open.`
      : `Insert ${num}: empty. Tap to load a plugin.`;
    const bypassLabel = slot
      ? `${slot.bypassed ? 'Enable' : 'Bypass'} ${slot.name} in insert ${num}`
      : `Insert ${num} bypass unavailable`;
    return `<div class="insert-slot ${slot ? 'has-plugin' : 'is-empty'} ${slot?.bypassed ? 'is-bypassed' : ''}" data-slot="${index}">
      <button type="button" class="${classes}" data-action="insert" data-slot="${index}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><span class="insert-num">${num}</span><span class="insert-name">${slot ? escapeHtml(slot.name) : '+'}</span></button>
      <button type="button" class="insert-bypass ${slot?.bypassed ? 'is-on' : ''}" data-action="insert-bypass" data-slot="${index}" aria-pressed="${slot ? slot.bypassed : false}" aria-label="${escapeHtml(bypassLabel)}" title="${escapeHtml(bypassLabel)}" ${slot ? '' : 'disabled'}>${icon('power', 12)}</button>
    </div>`;
  }).join('');
  return `<div class="inserts" id="inserts-${escapeHtml(track.id)}" role="group" aria-label="${escapeHtml(track.name)} insert slots, ${INSERT_SLOTS} slots">${rows}</div>`;
}

/* ------------------------------------------------------------------ */
/* Insert pop-up: empty slot chooser                                   */
/* ------------------------------------------------------------------ */

export interface FxChooserOptions {
  track: Track;
  slotIndex: number;
  plugins: WamCatalogEntry[];
  catalogState: 'idle' | 'loading' | 'ready' | 'error';
  busy: boolean;
  error: string | null;
  urlDraft: string;
  favorites: ReadonlySet<string>;
  downloadedIds: ReadonlySet<string>;
  search: string;
  folderOpen: Readonly<Record<string, boolean>>;
  urlOpen: boolean;
}

export type FxFolderId =
  | 'favorites'
  | 'vocal'
  | 'eq'
  | 'dynamics'
  | 'saturation'
  | 'timewarp'
  | 'delay'
  | 'instruments'
  | 'community';

export const FX_FOLDERS: { id: FxFolderId; label: string }[] = [
  { id: 'favorites', label: '★ Favorites' },
  { id: 'vocal', label: 'Pitch & Vocal' },
  { id: 'eq', label: 'EQ & Filters' },
  { id: 'dynamics', label: 'Dynamics & Compressors' },
  { id: 'saturation', label: 'Saturation & Clippers' },
  { id: 'timewarp', label: 'Time-Warp & Lo-Fi' },
  { id: 'delay', label: 'Delay & Reverb' },
  { id: 'instruments', label: 'Synths & Instruments' },
  { id: 'community', label: 'Downloaded Community WAMs' },
];

const TIMEWARP_IDS = new Set([
  'tape-break',
  'time-melt',
  'beatgate-matrix',
  'retro-colorist',
  'dusty-platter',
  'vhs-dream',
  'waveshaper-pro',
  'portal-grain',
  'sliceloop-16',
  'gritbox-vox',
]);

/** Assigns a catalog plugin to one insert-chooser folder. Favorites are layered on top separately. */
export function fxFolderForPlugin(
  plugin: WamCatalogEntry,
  downloadedIds: ReadonlySet<string>,
): Exclude<FxFolderId, 'favorites'> {
  if (!plugin.offline && downloadedIds.has(plugin.id)) return 'community';
  const category = plugin.category.toLowerCase();
  const keywords = plugin.keywords.join(' ').toLowerCase();
  const text = `${plugin.name} ${plugin.description} ${category} ${keywords} ${plugin.equivalents.join(' ')}`.toLowerCase();
  if (
    plugin.isInstrument ||
    /(instrument|synth|synthesi[sz]er|sampler|keyboard|piano)/.test(category) ||
    plugin.keywords.some((word) => /^(instrument|synth|synthesi[sz]er|sampler)$/i.test(word))
  ) {
    return 'instruments';
  }
  if (TIMEWARP_IDS.has(plugin.id)) return 'timewarp';
  if (/pitch|vocal/.test(category) && !/dynamic|compress|\beq\b|filter|saturat|delay|reverb|lo-?fi/.test(category)) return 'vocal';
  if (/(\beq\b|equaliz|filter|exciter|resonance|stereo|imaging)/.test(category)) return 'eq';
  if (/(saturat|clipper|distortion|\bamp\b|overdrive|\bdrive\b)/.test(category)) return 'saturation';
  if (/(dynamic|compress|limiter|mastering|transient|channel strip)/.test(category)) return 'dynamics';
  if (/(delay|reverb|echo|chorus|phaser|modulation)/.test(category)) return 'delay';
  if (/(lo-?fi|vinyl|vhs|tape|creative|granular|slicer|time)/.test(category)) return 'timewarp';
  if (/\b(auto-?tune|pitch|formant|vocal|voice|doubler|harmony)\b/.test(text) && !/\b(compressor|gate|limiter|de-?esser)\b/.test(keywords)) {
    return 'vocal';
  }
  if (/\b(eq|equalizer|equaliser|filter|low-?pass|high-?pass|bandpass|exciter|resonance)\b/.test(text)) return 'eq';
  if (/\b(delay|reverb|echo|chorus|phaser|flanger|shimmer|slapback)\b/.test(text)) return 'delay';
  if (/\b(compressor|compression|limiter|limiting|gate|expander|de-?esser|leveling|levelling|transient|dynamics|maximizer)\b/.test(text)) {
    return 'dynamics';
  }
  if (/\b(saturat\w*|distortion|overdrive|fuzz|amp|amplifier|clipper|warmth|tube|drive)\b/.test(text)) return 'saturation';
  return 'timewarp';
}

function fxHead(title: string, sub: string, color: string, extraButtons = '', className = ''): string {
  return `<header class="fx-head${className ? ` ${className}` : ''}">
    <div class="fx-heading">
      <span class="track-dot" style="background:${color}" aria-hidden="true"></span>
      <span class="fx-title" id="fxTitle">${escapeHtml(title)}</span>
      ${sub}
      ${extraButtons}
    </div>
    <div class="fx-head-btns">
      <button type="button" class="icon-btn fx-close" data-fx="close" aria-label="Close plugin window" title="Close (Esc)">${icon('x', 16)}</button>
    </div>
  </header>`;
}

function favoriteButtonMarkup(plugin: WamCatalogEntry, favorites: ReadonlySet<string>, action: 'fx' | 'browser' = 'fx'): string {
  const favorite = favorites.has(plugin.id);
  const id = escapeHtml(plugin.id);
  const name = escapeHtml(plugin.name);
  const label = favorite ? `Remove ${plugin.name} from favorites` : `Add ${plugin.name} to favorites`;
  const attr = action === 'fx' ? 'data-fx="toggle-favorite"' : 'data-browser="toggle-favorite"';
  return `<button type="button" class="${action === 'fx' ? 'fx-fav-btn' : 'plugin-fav-btn'} ${favorite ? 'is-fav' : ''}" ${attr} data-id="${id}" data-name="${name}" aria-pressed="${favorite}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${favorite ? '★' : '☆'}</button>`;
}

function fxPluginRowMarkup(plugin: WamCatalogEntry, options: FxChooserOptions): string {
  const id = escapeHtml(plugin.id);
  const name = escapeHtml(plugin.name);
  const subtitle = plugin.description || [plugin.vendor, plugin.category].filter(Boolean).join(' · ') || 'WAM 2.0 plugin';
  const titleParts = [
    plugin.name,
    plugin.vendor,
    plugin.category,
    plugin.equivalents.length ? `VST3: ${plugin.equivalents.join(', ')}` : '',
  ].filter(Boolean);
  const instrument = plugin.isInstrument;
  const loadTitle = instrument
    ? 'Synths and samplers load on Bass or Lead tracks from Sound Browser → Plugins.'
    : `Load ${plugin.name} into this insert`;
  return `<div class="fx-plugin-row" data-plugin-id="${id}">
    <div class="fx-plugin-info" title="${escapeHtml(titleParts.join(' · '))}">
      <span class="fx-plugin-name">${name}</span>
      <span class="fx-plugin-sub">${escapeHtml(subtitle)}</span>
    </div>
    ${favoriteButtonMarkup(plugin, options.favorites)}
    <button type="button" class="fx-load-pill" data-fx="load-local" data-id="${id}" ${options.busy || instrument ? 'disabled' : ''} title="${escapeHtml(loadTitle)}">Load</button>
  </div>`;
}

function fxFolderExpanded(id: FxFolderId, count: number, searching: boolean, overrides: Readonly<Record<string, boolean>>): boolean {
  const override = overrides[id];
  if (override !== undefined) return override;
  if (searching) return count > 0;
  if (id === 'favorites') return count > 0;
  return false;
}

export function fxChooserBodyMarkup(options: FxChooserOptions): string {
  const { plugins, catalogState, error, search, favorites, downloadedIds } = options;
  const errorBanner = error ? `<div class="fx-error fx-error-banner" role="alert">${escapeHtml(error)}</div>` : '';
  if (catalogState === 'idle' || catalogState === 'loading') {
    return `${errorBanner}<div class="fx-empty">Loading plugin registries…</div>`;
  }
  if (catalogState === 'error') {
    return `${errorBanner}<div class="fx-empty fx-empty--error">Plugins could not be listed. Check your connection and try Refresh in the Plugins tab.</div>`;
  }
  if (plugins.length === 0) {
    return `${errorBanner}<div class="fx-empty">No plugins are available yet.</div>`;
  }

  const query = search.trim();
  const searching = query.length > 0;
  const visible = searching ? plugins.filter((plugin) => matchesWamQuery(plugin, query)) : plugins;
  const favoritesAll = plugins.filter((plugin) => favorites.has(plugin.id));
  const favoritesVisible = visible.filter((plugin) => favorites.has(plugin.id));
  const grouped = new Map<Exclude<FxFolderId, 'favorites'>, WamCatalogEntry[]>();
  for (const folder of FX_FOLDERS) {
    if (folder.id !== 'favorites') grouped.set(folder.id, []);
  }
  for (const plugin of visible) {
    const folderId = fxFolderForPlugin(plugin, downloadedIds);
    grouped.get(folderId)?.push(plugin);
  }

  let anyVisible = false;
  const folderHtml = FX_FOLDERS.map((folder) => {
    const items = folder.id === 'favorites' ? favoritesVisible : grouped.get(folder.id) ?? [];
    const count = folder.id === 'favorites' && !searching ? favoritesAll.length : items.length;
    if (searching && count === 0) return '';
    anyVisible = true;
    const expanded = fxFolderExpanded(folder.id, count, searching, options.folderOpen);
    const rows = items.length
      ? items.map((plugin) => fxPluginRowMarkup(plugin, options)).join('')
      : `<div class="fx-folder-empty">${folder.id === 'favorites' ? 'Tap ☆ on any plugin to pin it here.' : 'No plugins in this folder yet.'}</div>`;
    return `<section class="fx-folder ${folder.id === 'favorites' ? 'fx-folder--fav' : ''} ${expanded ? 'is-open' : ''}" data-folder="${folder.id}">
      <button type="button" class="fx-folder-head" data-fx="toggle-folder" data-folder="${folder.id}" aria-expanded="${expanded}">
        <span class="fx-folder-caret" aria-hidden="true">${icon('chevronRight', 14)}</span>
        <span class="fx-folder-name">${escapeHtml(folder.label)}</span>
        <span class="fx-folder-badge">${count}</span>
      </button>
      ${expanded ? `<div class="fx-folder-list">${rows}</div>` : ''}
    </section>`;
  }).join('');

  const content = anyVisible
    ? folderHtml
    : `<div class="fx-empty">No plugins match “${escapeHtml(query)}”. Try a name, category, or counterpart tag like Auto-Tune, FabFilter, RC-20, or HalfTime.</div>`;
  return `${errorBanner}${content}`;
}

function fxUrlDockMarkup(options: FxChooserOptions): string {
  const open = options.urlOpen;
  const panel = open
    ? `<section class="fx-url-box" id="fxUrlPanel" aria-label="Load a plugin from a URL">
        <form class="fx-url-form" id="fxUrlForm" novalidate>
          <input class="fx-url-input" id="fxUrlInput" type="url" inputmode="url" placeholder="https://…/index.js" aria-label="WAM plugin URL" autocomplete="off" spellcheck="false" value="${escapeHtml(options.urlDraft)}" ${options.busy ? 'disabled' : ''} />
          <button type="submit" class="fx-load-btn fx-url-submit" ${options.busy ? 'disabled' : ''}>${options.busy ? 'Loading…' : 'Load URL'}</button>
        </form>
        <p class="fx-hint">Paste the address of a WAM 2.0 plugin <code>index.js</code> file. The server must allow cross-origin requests.</p>
      </section>`
    : '';
  return `<div class="fx-url-dock">
    <button type="button" class="fx-url-toggle ${open ? 'is-open' : ''}" data-fx="toggle-url" aria-expanded="${open}" aria-controls="fxUrlPanel">
      <span class="fx-url-toggle-sign" aria-hidden="true">${open ? '−' : '+'}</span>
      <span>Load External WAM URL</span>
    </button>
    ${panel}
  </div>`;
}

export function fxChooserMarkup(options: FxChooserOptions): string {
  const { track, slotIndex, search } = options;
  const clearHidden = search.length > 0 ? '' : 'hidden';
  return `${fxHead(`${track.name} · Insert ${slotIndex + 1}`, '<span class="fx-plugin">Load a plugin</span>', track.color, '', 'fx-head--chooser')}
    <div class="fx-chooser-shell">
      <div class="fx-chooser-search">
        <div class="fx-search">
          <span class="fx-search-icon" aria-hidden="true">${icon('search', 16)}</span>
          <input id="fxPluginSearch" class="fx-search-input" type="search" placeholder="Search plugins, Auto-Tune, FabFilter, RC-20…" autocomplete="off" spellcheck="false" aria-label="Search plugins" value="${escapeHtml(search)}" />
          <button type="button" class="fx-search-clear" id="fxSearchClear" data-fx="clear-search" aria-label="Clear plugin search" ${clearHidden}>${icon('x', 13)}</button>
        </div>
      </div>
      <div class="fx-chooser-scroll" id="fxChooserScroll">
        <div class="fx-chooser-list" id="fxChooserBody">${fxChooserBodyMarkup(options)}</div>
      </div>
      ${fxUrlDockMarkup(options)}
    </div>`;
}

/* ------------------------------------------------------------------ */
/* Insert pop-up: loaded plugin                                        */
/* ------------------------------------------------------------------ */

export function fxParamRowsMarkup(slot: InsertSlot, specs: WamParamSpec[], values: WamParamValueMap): string {
  if (specs.length === 0) {
    return '<div class="fx-empty">This plugin exposes no parameters.</div>';
  }
  return specs
    .map((spec) => {
      const value = values[spec.id] ?? spec.defaultValue;
      const normalized = paramNormalize(spec, value);
      const auto = slot.automation?.[spec.id];
      const range = spec.max - spec.min;
      const step = spec.discreteStep > 0 ? Math.max(0.001, Math.min(0.25, spec.discreteStep / Math.max(1e-9, range))) : 0.001;
      const label = escapeHtml(spec.label || spec.id);
      const paramAttr = escapeHtml(spec.id);
      const autoRow = auto
        ? `<div class="fx-auto-row">
            <button type="button" class="fx-rate-btn" data-fx="rate" data-param="${paramAttr}" title="Automation cycle length">${formatAutomationBars(auto.bars)}</button>
            <label class="fx-depth-label">Depth <input class="fx-depth-slider" type="range" min="0" max="1" step="0.05" value="${auto.depth}" data-fx-slider="depth" data-param="${paramAttr}" aria-label="${label} automation depth" /></label>
            <span class="fx-depth-value">${Math.round(auto.depth * 100)}%</span>
          </div>`
        : '';
      return `<div class="fx-param ${auto ? 'is-bound' : ''}" data-param="${paramAttr}">
        <div class="fx-param-top">
          <span class="fx-param-label" title="${label}">${label}</span>
          <span class="fx-param-value" data-role="value">${escapeHtml(formatParamValue(spec, value))}</span>
          <button type="button" class="fx-auto-btn ${auto ? 'is-on' : ''}" data-fx="auto" data-param="${paramAttr}" aria-pressed="${Boolean(auto)}" aria-label="Bind ${label} to automation" title="Bind ${label} to host automation">AUTO</button>
        </div>
        <input class="fx-param-slider" type="range" min="0" max="1" step="${step.toFixed(4)}" value="${normalized.toFixed(4)}" data-fx-slider="param" aria-label="${label}" />
        ${autoRow}
      </div>`;
    })
    .join('');
}

export interface FxLoadedOptions {
  track: Track;
  slotIndex: number;
  slot: InsertSlot;
  specs: WamParamSpec[];
  values: WamParamValueMap;
  loading: boolean;
  error: string | null;
  removeArmed: boolean;
  autoWrite?: boolean;
}

export function fxLoadedMarkup(options: FxLoadedOptions): string {
  const { track, slotIndex, slot, specs, values, loading, error, removeArmed } = options;
  const autoWrite = options.autoWrite === true;
  const extra = `<span class="fx-plugin" title="${escapeHtml(slot.name)}">${escapeHtml(slot.name)}</span>
    <span class="fx-badge" ${slot.bypassed ? '' : 'hidden'}>Bypassed</span>`;
  const headButtons = `
    ${error ? '<button type="button" class="fx-mini-btn" data-fx="retry" title="Try loading the plugin again">Retry</button>' : ''}
    <button type="button" class="fx-mini-btn fx-write-btn ${autoWrite ? 'is-on' : ''}" data-fx="auto-write" aria-pressed="${autoWrite}" title="Auto Write: record plugin knob moves into automation lanes (W)">${autoWrite ? 'W · Writing' : 'W · Write'}</button>
    <button type="button" class="fx-mini-btn ${slot.bypassed ? 'is-on' : ''}" data-fx="bypass" aria-pressed="${slot.bypassed}" title="Bypass this insert">${slot.bypassed ? 'Bypassed' : 'Bypass'}</button>
    <button type="button" class="fx-mini-btn fx-mini-btn--danger ${removeArmed ? 'is-armed' : ''}" data-fx="remove" title="Remove this plugin from the slot">${removeArmed ? 'Sure?' : 'Remove'}</button>
  `;
  let guiArea: string;
  if (error) {
    guiArea = `<div class="fx-error" role="alert">${escapeHtml(error)}</div>`;
  } else if (loading) {
    guiArea = '<div class="fx-loading">Starting plugin…</div>';
  } else {
    guiArea = '';
  }
  const paramArea = error
    ? '<div class="fx-empty">The plugin is not running. Retry, or remove it and pick another plugin.</div>'
    : fxParamRowsMarkup(slot, specs, values);
  return `<header class="fx-head">
      <div class="fx-heading">
        <span class="track-dot" style="background:${track.color}" aria-hidden="true"></span>
        <span class="fx-title" id="fxTitle">${escapeHtml(track.name)} · Insert ${slotIndex + 1}</span>
        ${extra}
      </div>
      <div class="fx-head-btns">
        ${headButtons}
        <button type="button" class="icon-btn fx-close" data-fx="close" aria-label="Close plugin window" title="Close (Esc)">${icon('x', 16)}</button>
      </div>
    </header>
    <div class="fx-body">
      <section class="fx-gui-col" aria-label="Plugin interface">
        <div class="fx-col-label">Plugin interface <span>createGui()</span></div>
        <div class="fx-gui-mount ${error || loading ? 'is-empty' : ''}" id="fxGuiMount">${guiArea}</div>
      </section>
      <section class="fx-param-col" aria-label="Host parameters and automation">
        <div class="fx-col-label">Parameters <span>Host controls</span></div>
        <div class="fx-params" id="fxParams">${paramArea}</div>
      </section>
    </div>
    <footer class="fx-foot">AUTO sweeps a bound parameter around its slider value while the song plays. Auto Write records knob and fader moves into automation lanes. WAV export renders automation lanes and plugins offline.</footer>`;
}
