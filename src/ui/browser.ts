import type { WamCatalogEntry, WamSourceStatus } from '../audio/wam-registry';
import { filterWamCatalog, formatWamBytes, matchesWamEquivalents } from '../audio/wam-registry';
import { INSERT_SLOTS, INSTRUMENT_IDS, type Project } from '../types';
import { fxFolderForPlugin } from './fx';
import { icon } from './icons';
import { escapeHtml } from './markup';

export interface BrowserTarget {
  trackId: string;
  slotIndex: number;
}

export interface BrowserOptions {
  project: Project;
  plugins: WamCatalogEntry[];
  catalogState: 'idle' | 'loading' | 'ready' | 'error';
  category: string;
  search: string;
  downloads: Record<string, { bytes: number; downloadedAt: number }>;
  downloadProgress: Record<string, { loaded: number; total: number }>;
  downloading: string[];
  sources: WamSourceStatus[];
  updatedAt: number;
  online: boolean;
  refreshing: boolean;
  /** True when the slim registry status pill is expanded. */
  registryOpen: boolean;
  /** True when the Active Channel Insert Rack outer accordion is open. */
  rackSectionOpen: boolean;
  target: BrowserTarget;
  /** Which two-step target picker is open in the Plugins tab. */
  targetPicker: 'track' | 'slot' | null;
  /** Plugin id that is loading right now, if any. */
  busy: string | null;
  /** Two-tap confirmation key, for example "kit:house-lights". */
  confirm: string | null;
  /** Two-tap remove key, "remove:<trackId>:<slotIndex>". */
  removeArmed: string | null;
  /** Channel ids whose insert-rack accordion is open. */
  rackOpen: ReadonlySet<string>;
  /** Favorite plugin ids synced with IndexedDB (kv/favoritePlugins). */
  favorites: ReadonlySet<string>;
  hasAudio: boolean;
}

export type BrowserPluginCategory = 'favorites' | 'all' | 'originals' | 'instruments' | 'eq' | 'dynamics' | 'saturation' | 'timewarp' | 'delay';

const PLUGIN_CATEGORIES: { id: BrowserPluginCategory; label: string }[] = [
  { id: 'favorites', label: '★ Favorites' },
  { id: 'all', label: 'All' },
  { id: 'originals', label: 'PocketProd Originals' },
  { id: 'instruments', label: 'Synths' },
  { id: 'eq', label: 'EQ' },
  { id: 'dynamics', label: 'Dynamics' },
  { id: 'saturation', label: 'Saturation' },
  { id: 'timewarp', label: 'Time-Warp' },
  { id: 'delay', label: 'Delay/Reverb' },
];

function normalizePluginCategory(category: string): BrowserPluginCategory {
  return PLUGIN_CATEGORIES.some((entry) => entry.id === category) ? (category as BrowserPluginCategory) : 'all';
}

function pluginMatchesCategory(
  plugin: WamCatalogEntry,
  category: BrowserPluginCategory,
  favorites: ReadonlySet<string>,
  downloadedIds: ReadonlySet<string>,
): boolean {
  if (category === 'all') return true;
  if (category === 'favorites') return favorites.has(plugin.id);
  if (category === 'originals') return plugin.origin === 'pocketprod';
  return fxFolderForPlugin(plugin, downloadedIds) === category;
}

function registryStatusPillMarkup(options: BrowserOptions): string {
  const online = options.online;
  return `<button type="button" class="wam-status-pill ${online ? 'is-online' : 'is-offline'} ${options.registryOpen ? 'is-open' : ''}" data-browser="toggle-registry" aria-expanded="${options.registryOpen}" aria-controls="wamRegistryDetails" title="${options.registryOpen ? 'Hide registry sources' : 'Show registry sources'}">
    <i class="wam-status-dot" aria-hidden="true"></i>
    <span class="wam-status-pill-text">${options.plugins.length} Plugins ${online ? 'Online' : 'Offline'}</span>
    <span class="wam-status-loop ${options.refreshing ? 'is-spinning' : ''}" aria-hidden="true">${icon('loop', 13)}</span>
  </button>`;
}

function registryDetailsMarkup(options: BrowserOptions): string {
  const sourceChips = options.sources
    .map((source) => {
      const stateLabel = source.state === 'loading' ? 'Syncing…' : source.state === 'offline' ? 'Offline' : source.state === 'error' ? 'Unavailable' : String(source.count);
      const title = source.note ? `${source.label}: ${source.note}` : source.label;
      return `<span class="wam-source wam-source--${source.state}" title="${escapeHtml(title)}"><i aria-hidden="true"></i>${escapeHtml(source.label)} <b>${escapeHtml(stateLabel)}</b></span>`;
    })
    .join('');
  const updated = options.updatedAt ? `Updated ${new Date(options.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '';
  return `<div class="wam-registry-details" id="wamRegistryDetails">
    <div class="wam-registry-row">
      <div class="wam-sources">${sourceChips || '<span class="wam-updated">No registry sources yet.</span>'}</div>
      <button type="button" class="btn btn--ghost btn--sm wam-refresh" data-browser="refresh-registry" ${options.refreshing ? 'disabled' : ''} title="Fetch the plugin registries again">${icon('loop', 13)}<span>${options.refreshing ? 'Syncing…' : 'Refresh'}</span></button>
    </div>
    ${updated ? `<span class="wam-updated">${escapeHtml(updated)}</span>` : ''}
  </div>`;
}

function categoryPillsMarkup(plugins: WamCatalogEntry[], active: BrowserPluginCategory, options: BrowserOptions): string {
  const downloadedIds = new Set(Object.keys(options.downloads));
  const counts = new Map<BrowserPluginCategory, number>();
  for (const entry of PLUGIN_CATEGORIES) {
    counts.set(entry.id, plugins.filter((plugin) => pluginMatchesCategory(plugin, entry.id, options.favorites, downloadedIds)).length);
  }
  return `<div class="wam-pills" role="tablist" aria-label="Plugin categories">${PLUGIN_CATEGORIES.map((cat) => {
    const selected = active === cat.id;
    return `<button type="button" class="wam-pill ${selected ? 'is-active' : ''}" role="tab" aria-selected="${selected}" data-browser="plugin-cat" data-cat="${cat.id}">${escapeHtml(cat.label)}<span>${counts.get(cat.id) ?? 0}</span></button>`;
  }).join('')}</div>`;
}

function pluginCardMarkup(plugin: WamCatalogEntry, options: BrowserOptions): string {
  const query = options.search.trim();
  const vstMatch = matchesWamEquivalents(plugin, query);
  const loading = options.busy === plugin.id;
  const downloaded = options.downloads[plugin.id];
  const progress = options.downloadProgress[plugin.id];
  const downloading = options.downloading.includes(plugin.id);
  const id = escapeHtml(plugin.id);
  const name = escapeHtml(plugin.name);
  const favorite = options.favorites.has(plugin.id);
  const favLabel = favorite ? `Remove ${plugin.name} from favorites` : `Add ${plugin.name} to favorites`;
  const desc = escapeHtml(plugin.description || plugin.vendor || 'WAM 2.0 plugin');
  const metaParts = [plugin.vendor, plugin.category, plugin.sourceLabel].filter(Boolean).map((part) => escapeHtml(part));
  const meta = ['WAM 2.0', ...metaParts].join(' · ');
  const categories = [plugin.origin === 'pocketprod' ? 'origin' : '', vstMatch ? 'is-vst-match' : ''].filter(Boolean).join(' ');
  const badge = vstMatch
    ? `<span class="plugin-vst-badge" title="Matches your search in VST3 counterparts: ${escapeHtml(plugin.equivalents.join(', '))}">VST3 Counterpart</span>`
    : '';
  const equivalents = plugin.equivalents.length
    ? `<span class="plugin-equivs" title="VST3 counterparts: ${escapeHtml(plugin.equivalents.join(', '))}">VST3: ${escapeHtml(plugin.equivalents.slice(0, 3).join(' · '))}</span>`
    : '';

  let downloadControl: string;
  if (plugin.offline) {
    downloadControl = `<span class="plugin-dl-state is-offline" title="Built into PocketProd and always available offline">${icon('check', 12)}<span>Offline</span></span>`;
  } else if (downloaded) {
    const downloadedTitle = plugin.isInstrument
      ? 'Stored in IndexedDB (downloadedWams). Saved for offline use.'
      : 'Stored in IndexedDB (downloadedWams). Loads offline in any insert slot.';
    downloadControl = `<span class="plugin-dl-state is-downloaded" title="${downloadedTitle}">${icon('check', 12)}<span>Downloaded · ${escapeHtml(formatWamBytes(downloaded.bytes))}</span></span>`;
  } else if (downloading) {
    const label = progress && progress.total > 0 ? `Downloading… ${progress.total} file${progress.total === 1 ? '' : 's'} · ${formatWamBytes(progress.loaded)}` : 'Preparing…';
    downloadControl = `<span class="plugin-dl-state is-downloading" data-dl-progress="${id}">${icon('loop', 12)}<span>${escapeHtml(label)}</span></span>`;
  } else {
    downloadControl = `<button type="button" class="btn btn--soft btn--sm plugin-dl-btn" data-browser="download-plugin" data-id="${id}" ${options.online && options.busy === null ? '' : 'disabled'} title="${options.online ? 'Download descriptor, modules and wasm for offline use' : 'Connect to the internet to download'}">${icon('download', 14)}<span>Download</span></button>`;
  }

  return `<article class="plugin-card ${categories}">
    <div class="plugin-info">
      <div class="plugin-name-row">
        <span class="plugin-name">${name}</span>
        ${badge}
        <button type="button" class="plugin-fav-btn ${favorite ? 'is-fav' : ''}" data-browser="toggle-favorite" data-id="${id}" data-name="${name}" aria-pressed="${favorite}" aria-label="${escapeHtml(favLabel)}" title="${escapeHtml(favLabel)}">${favorite ? '★' : '☆'}</button>
      </div>
      <span class="plugin-desc">${desc}</span>
      <span class="plugin-meta">${meta}</span>
      ${equivalents}
    </div>
    <div class="plugin-actions">
      <button type="button" class="btn btn--accent btn--sm" data-browser="load-plugin" data-id="${id}" ${options.busy !== null || (plugin.isInstrument && !INSTRUMENT_IDS.includes(plugin.id as (typeof INSTRUMENT_IDS)[number])) ? 'disabled' : ''} title="${plugin.isInstrument ? (INSTRUMENT_IDS.includes(plugin.id as (typeof INSTRUMENT_IDS)[number]) ? 'Load this built-in synth on the selected Bass or Lead track' : 'Synths and samplers can be downloaded here. Mixer insert slots take audio effects.') : 'Load into the target insert'}">${loading ? 'Loading…' : plugin.isInstrument ? 'Use Synth' : 'Load'}</button>
      ${downloadControl}
    </div>
  </article>`;
}

export function browserMarkup(options: BrowserOptions): string {
  const { project, plugins, catalogState, category, search, target, targetPicker, removeArmed, rackOpen, hasAudio } = options;

  const targetTrack = project.tracks.find((track) => track.id === target.trackId) ?? project.tracks[0] ?? null;
  const targetSlot = Math.min(INSERT_SLOTS - 1, Math.max(0, target.slotIndex));
  const targetSlots = targetTrack?.inserts ?? [];
  const targetMarkup = targetTrack
    ? `<div class="plugin-target">
        <span class="field-label">${icon('sliders', 15)}<span>Load into</span></span>
        <div class="sb-target-picker ${targetPicker ? 'is-open' : ''}" data-open="${targetPicker ?? ''}">
          <div class="sb-target-card">
            <button type="button" class="sb-pick-pill sb-pick-pill--track ${targetPicker === 'track' ? 'is-open' : ''}" data-browser="toggle-target-picker" data-picker="track" aria-haspopup="listbox" aria-expanded="${targetPicker === 'track'}" aria-controls="sbTrackPicker" title="Choose target track">
              <span class="track-dot" style="background:${escapeHtml(targetTrack.color)}" aria-hidden="true"></span>
              <span class="sb-pick-pill-text">${escapeHtml(targetTrack.name)}</span>
              <span class="sb-pick-caret" aria-hidden="true">${icon('chevronDown', 13)}</span>
            </button>
            <button type="button" class="sb-pick-pill sb-pick-pill--slot ${targetPicker === 'slot' ? 'is-open' : ''}" data-browser="toggle-target-picker" data-picker="slot" aria-haspopup="listbox" aria-expanded="${targetPicker === 'slot'}" aria-controls="sbSlotPicker" title="Choose target slot">
              <span class="sb-pick-pill-text">Slot ${targetSlot + 1}</span>
              <span class="sb-pick-caret" aria-hidden="true">${icon('chevronDown', 13)}</span>
            </button>
          </div>
          ${targetPicker ? `<button type="button" class="sb-picker-backdrop" data-browser="toggle-target-picker" data-picker="${targetPicker}" aria-label="Close picker" tabindex="-1"></button>` : ''}
          ${targetPicker === 'track'
            ? `<div class="sb-picker-popover sb-track-popover" id="sbTrackPicker" role="listbox" aria-label="Target track">
                ${project.tracks.map((track) => {
                  const active = track.id === targetTrack.id;
                  const occupied = (track.inserts ?? []).filter(Boolean).length;
                  return `<button type="button" class="sb-pick-track ${active ? 'is-active' : ''}" role="option" aria-selected="${active}" data-browser="pick-target-track" data-track="${escapeHtml(track.id)}">
                    <span class="track-dot" style="background:${escapeHtml(track.color)}" aria-hidden="true"></span>
                    <span class="sb-pick-track-name">${escapeHtml(track.name)}</span>
                    <span class="sb-pick-track-meta">${occupied}/${INSERT_SLOTS}</span>
                    ${active ? `<span class="sb-pick-check" aria-hidden="true">${icon('check', 14)}</span>` : ''}
                  </button>`;
                }).join('')}
              </div>`
            : ''}
          ${targetPicker === 'slot'
            ? `<div class="sb-picker-popover sb-slot-popover" id="sbSlotPicker" role="listbox" aria-label="Target slot">
                <div class="sb-slot-grid">
                  ${Array.from({ length: INSERT_SLOTS }, (_, index) => {
                    const slot = targetSlots[index] ?? null;
                    const active = index === targetSlot;
                    return `<button type="button" class="sb-slot-cell ${slot ? 'is-occupied' : 'is-empty'} ${active ? 'is-active' : ''}" role="option" aria-selected="${active}" data-browser="pick-target-slot" data-slot="${index}" title="Slot ${index + 1}: ${slot ? escapeHtml(slot.name) : 'Empty'}">
                      <span class="sb-slot-num">Slot ${index + 1}</span>
                      <span class="sb-slot-state"><i class="sb-slot-dot" aria-hidden="true"></i><span class="sb-slot-name">${slot ? escapeHtml(slot.name) : 'Empty'}</span></span>
                    </button>`;
                  }).join('')}
                </div>
              </div>`
            : ''}
        </div>
      </div>`
    : `<div class="plugin-target"><span class="field-label">${icon('sliders', 15)}<span>Load into</span></span><span class="page-sub">Add a track to choose an insert target.</span></div>`;

  const activeCategory = normalizePluginCategory(category);
  const downloadedIds = new Set(Object.keys(options.downloads));
  let pluginCards = '';
  if (catalogState === 'idle' || catalogState === 'loading') {
    pluginCards = '<div class="browser-empty">Loading plugin registries…</div>';
  } else if (catalogState === 'error') {
    pluginCards = '<div class="browser-empty browser-empty--error">No plugins are available yet. Check your connection, or open the Plugins tab again.</div>';
  } else {
    const filtered = filterWamCatalog(plugins, search, 'all').filter((plugin) => pluginMatchesCategory(plugin, activeCategory, options.favorites, downloadedIds));
    if (filtered.length === 0) {
      if (activeCategory === 'favorites' && !search.trim()) {
        pluginCards = '<div class="browser-empty">No favorite plugins yet. Tap ☆ on any plugin to add it here.</div>';
      } else {
        const catLabel = PLUGIN_CATEGORIES.find((entry) => entry.id === activeCategory)?.label ?? '';
        pluginCards = `<div class="browser-empty">No plugins match${search.trim() ? ` “${escapeHtml(search.trim())}”` : ''}${activeCategory !== 'all' ? ` in ${escapeHtml(catLabel)}` : ''}. Try another search, category, or Refresh.</div>`;
      }
    } else {
      pluginCards = filtered.map((plugin) => pluginCardMarkup(plugin, options)).join('');
    }
  }

  const rackCards = project.tracks
    .map((track) => {
      const trackId = escapeHtml(track.id);
      const trackName = escapeHtml(track.name);
      const open = rackOpen.has(track.id);
      const slots = track.inserts ?? [];
      const loadedCount = slots.filter(Boolean).length;
      const activeCount = slots.filter((slot) => slot && !slot.bypassed).length;
      const isTargetTrack = target.trackId === track.id;
      const countTitle = `${activeCount} active FX, ${loadedCount - activeCount} bypassed, ${INSERT_SLOTS} slots`;
      const rows = Array.from({ length: INSERT_SLOTS }, (_, index) => {
        const slot = slots[index] ?? null;
        const key = `${track.id}:${index}`;
        const isTarget = target.trackId === track.id && target.slotIndex === index;
        const armed = removeArmed === `remove:${key}`;
        const targetBtn = slot
          ? `<button type="button" class="chip-btn ${isTarget ? 'is-on' : ''}" data-browser="pick-target" data-track="${trackId}" data-slot="${index}" aria-pressed="${isTarget}" title="Set as target, then tap Load on a plugin to swap">${isTarget ? 'Swap target' : 'Swap'}</button>`
          : `<button type="button" class="chip-btn ${isTarget ? 'is-on' : ''}" data-browser="pick-target" data-track="${trackId}" data-slot="${index}" aria-pressed="${isTarget}" title="Set as target, then tap Load on a plugin">${isTarget ? 'Target' : 'Load'}</button>`;
        const actions = slot
          ? `${targetBtn}
             <button type="button" class="chip-btn" data-browser="open-insert" data-track="${trackId}" data-slot="${index}" title="Open plugin window">Open</button>
             <button type="button" class="chip-btn ${slot.bypassed ? 'is-on' : ''}" data-browser="bypass-insert" data-track="${trackId}" data-slot="${index}" aria-pressed="${slot.bypassed}">${slot.bypassed ? 'Enable' : 'Bypass'}</button>
             <button type="button" class="chip-btn chip-btn--danger ${armed ? 'is-armed' : ''}" data-browser="remove-insert" data-track="${trackId}" data-slot="${index}" title="Clear this insert slot">${armed ? 'Sure?' : 'Clear'}</button>`
          : targetBtn;
        return `<div class="rack-slot-row ${slot ? 'has-plugin' : ''} ${isTarget ? 'is-target' : ''} ${slot?.bypassed ? 'is-bypassed' : ''}" data-track="${trackId}" data-slot="${index}">
          <span class="rack-slot-label">Slot ${index + 1}</span>
          <span class="rack-slot-name">${slot ? `${escapeHtml(slot.name)}${slot.bypassed ? ' · bypassed' : ''}` : 'Empty'}</span>
          <div class="rack-slot-actions">${actions}</div>
        </div>`;
      }).join('');
      return `<article class="rack-card ${open ? 'is-open' : ''} ${isTargetTrack ? 'has-target' : ''}" style="--track-color:${escapeHtml(track.color)}">
        <button type="button" class="rack-card-head" data-browser="toggle-rack" data-track="${trackId}" aria-expanded="${open}" aria-controls="rackBody-${trackId}" title="Show or hide ${trackName} insert slots">
          <span class="track-dot" aria-hidden="true"></span>
          <span class="rack-card-title">${trackName}</span>
          <span class="rack-card-count" title="${escapeHtml(countTitle)}">${activeCount} active FX</span>
          <span class="rack-card-meta">${loadedCount}/${INSERT_SLOTS}</span>
          <span class="rack-card-chevron" aria-hidden="true">${icon('chevronDown', 15)}</span>
        </button>
        ${open ? `<div class="rack-card-body" id="rackBody-${trackId}" role="region" aria-label="${trackName} insert slots">${rows}</div>` : ''}
      </article>`;
    })
    .join('');

  const totalLoaded = project.tracks.reduce((sum, track) => sum + (track.inserts ?? []).filter(Boolean).length, 0);
  return `
    <section class="browser-section browser-section--plugins" aria-label="Plugins">
      <div class="browser-head browser-head--plugins">
        <div class="browser-head-text">
          <h3>Plugins</h3>
          <span>WAM 2.0 · ${plugins.length} plugin${plugins.length === 1 ? '' : 's'} · effects and instruments only${hasAudio ? '' : ' · audio starts on first load'}</span>
        </div>
        ${registryStatusPillMarkup(options)}
      </div>
      ${options.registryOpen ? registryDetailsMarkup(options) : ''}
      ${targetMarkup}
      ${categoryPillsMarkup(plugins, activeCategory, options)}
      <div class="plugin-grid" id="pluginGrid">${pluginCards}</div>
      <section class="rack-section ${options.rackSectionOpen ? 'is-open' : ''}" aria-label="Active Channel Insert Rack">
        <button type="button" class="rack-section-head" data-browser="toggle-rack-section" aria-expanded="${options.rackSectionOpen}" aria-controls="activeInsertRack" title="Show or hide the channel insert rack">
          <span class="rack-section-icon" aria-hidden="true">${icon('layers', 16)}</span>
          <span class="rack-section-title">Active Channel Insert Rack</span>
          <span class="rack-section-meta">${totalLoaded} FX · ${project.tracks.length} ch</span>
          <span class="rack-section-chevron" aria-hidden="true">${icon('chevronDown', 15)}</span>
        </button>
        ${options.rackSectionOpen ? `<div class="rack-section-body" id="activeInsertRack">
          <span class="rack-hint">${INSERT_SLOTS} slots per channel · tap a channel to inspect, open, bypass or clear its inserts</span>
          <div class="rack-accordion">${rackCards}</div>
        </div>` : ''}
      </section>
    </section>
  `;
}
