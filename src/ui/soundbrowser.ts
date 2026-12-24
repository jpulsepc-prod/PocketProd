import { DRUM_KITS, SYNTH_PRESETS } from '../presets';
import { DRUM_VOICES } from '../types';
import { icon } from './icons';
import { escapeHtml } from './markup';

export type BrowserMainTab = 'sounds' | 'plugins';
export type BrowserRoot = 'stock' | 'library' | 'kits' | 'presets';
export type SoundPadMode = 'auto' | 'kick' | 'snare' | 'clap' | 'hat' | 'timeline';

export interface SoundItemView {
  id: string;
  name: string;
  folder: string;
  meta: string;
  duration?: number;
}

export interface SoundFolderView {
  name: string;
  count: number;
  extra: boolean;
}

export interface SoundBrowserView {
  root: BrowserRoot;
  folder: string | null;
  search: string;
  loading: boolean;
  error: string | null;
  libraryMode: 'folder' | 'files' | null;
  libraryName: string | null;
  permissionNeeded: boolean;
  folders: SoundFolderView[];
  sounds: SoundItemView[];
  totalCount: number;
  previewId: string | null;
  emptyHint: string;
  canAddFolder: boolean;
  addingFolder: boolean;
  addFolderDraft: string;
  addFolderError: string | null;
  libraryBusy: boolean;
  progress: { done: number; total: number } | null;
  confirm: string | null;
  collapsedFolders: ReadonlySet<string>;
}

const FOLDER_COLORS: Record<string, string> = {
  Kicks: '#A3E635',
  '808s': '#8B5CF6',
  Snares: '#FB923C',
  'Hi-Hats': '#22D3EE',
  'Claps & Percs': '#F472B6',
  'FX & Risers': '#8B5CF6',
  Unsorted: '#94A3B8',
};

export function folderColor(name: string): string {
  return FOLDER_COLORS[name] ?? '#22D3EE';
}

function soundRowMarkup(item: SoundItemView, playing: boolean): string {
  const id = escapeHtml(item.id);
  const name = escapeHtml(item.name);
  return `<div class="sound-row ${playing ? 'is-playing' : ''}" data-sound-id="${id}">
    <button type="button" class="sb-play" data-sb="preview" data-id="${id}" aria-label="Preview ${name}" aria-pressed="${playing}">${icon(playing ? 'pause' : 'play', 16)}</button>
    <button type="button" class="sound-main" data-sb="preview" data-id="${id}">
      <span class="sound-name">${name}</span>
      <span class="sound-meta">${escapeHtml(item.meta)}</span>
    </button>
    <button type="button" class="btn btn--sm sb-load" data-sb="load" data-id="${id}" title="Load into the selected track or the Arrangement timeline">+ Load</button>
  </div>`;
}

function folderTileMarkup(folder: SoundFolderView, useFolderIcon: boolean): string {
  const name = escapeHtml(folder.name);
  const count = `${folder.count} sound${folder.count === 1 ? '' : 's'}`;
  return `<button type="button" class="sb-folder" data-sb="open-folder" data-folder="${name}" style="--folder-color:${folderColor(folder.name)}">
    <span class="sb-folder-icon">${icon(useFolderIcon ? 'folder' : 'music', 18)}</span>
    <span class="sb-folder-text">
      <span class="sb-folder-name">${name}${folder.extra ? '<span class="sb-folder-tag">Custom</span>' : ''}</span>
      <span class="sb-folder-count">${count}</span>
    </span>
    ${icon('chevronRight', 16)}
  </button>`;
}

function libraryCtaMarkup(libraryBusy: boolean): string {
  return `<div class="sb-empty sb-empty--library">
    <span class="sb-empty-icon">${icon('folderPlus', 28)}</span>
    <strong>Add your own samples</strong>
    <span>Choose a folder on this device for your .wav, .mp3 and .ogg files. PocketProd. reads its subfolders and automatically creates empty Kicks, 808s, Snares, Hi-Hats, Claps &amp; Percs and FX &amp; Risers folders. No stock audio is copied into them.</span>
    <div class="sb-empty-actions">
      <button type="button" class="btn btn--accent" data-sb="pick-library" ${libraryBusy ? 'disabled' : ''}>${icon('folder', 16)}<span>Choose folder</span></button>
      <button type="button" class="btn btn--soft" data-sb="import-library" ${libraryBusy ? 'disabled' : ''}>${icon('upload', 16)}<span>Import folder</span></button>
      <button type="button" class="btn btn--soft" data-sb="pick-audio-files" ${libraryBusy ? 'disabled' : ''}>${icon('music', 16)}<span>Select audio files</span></button>
    </div>
    <small>On phones and Android WebViews, tap “Select audio files” to pick multiple .wav, .mp3 or .ogg files. “Import folder” copies a whole folder into this app’s IndexedDB library when folder access is blocked.</small>
  </div>`;
}

function kitPreview(steps: boolean[][]): string {
  return `<div class="kit-preview" aria-hidden="true">${DRUM_VOICES.map((voice, row) => {
    const cells = Array.from({ length: 16 }, (_, step) => `<i class="${steps[row]?.[step] ? 'is-on' : ''}"></i>`).join('');
    return `<span class="kit-row" style="--voice-color:${voice.color}">${cells}</span>`;
  }).join('')}</div>`;
}

function presetCard(kindLabel: string, preset: (typeof SYNTH_PRESETS)[number], confirm: string | null): string {
  const armed = confirm === `synth:${preset.id}`;
  return `<article class="preset-card preset-card--synth">
    <div class="preset-info">
      <span class="preset-kind">${kindLabel}</span>
      <span class="preset-name">${escapeHtml(preset.name)}</span>
      <span class="preset-desc">${escapeHtml(preset.description)}</span>
      <span class="preset-meta">${preset.notes.length} note${preset.notes.length === 1 ? '' : 's'} · 16-step riff</span>
    </div>
    <button type="button" class="btn btn--soft btn--sm ${armed ? 'is-armed' : ''}" data-browser="apply-synth" data-id="${escapeHtml(preset.id)}">${armed ? 'Replace?' : 'Apply'}</button>
  </article>`;
}

function folderHeadMarkup(folder: 'kits' | 'presets', title: string, note: string, collapsed: boolean): string {
  return `<button type="button" class="sb-folder-toggle" data-sb="toggle-preset-folder" data-folder="${folder}" aria-expanded="${!collapsed}" aria-controls="sbPresetFolderBody" title="Show or hide ${escapeHtml(title)}">
    <span class="sb-folder-toggle-icon">${icon(folder === 'kits' ? 'grid' : 'sliders', 17)}</span>
    <span class="sb-folder-toggle-text"><strong>${escapeHtml(title)}</strong><span>${note}</span></span>
    <span class="sb-folder-chevron" aria-hidden="true">${icon('chevronDown', 16)}</span>
  </button>`;
}

function kitsFolderMarkup(view: SoundBrowserView, query: string): string {
  const kits = DRUM_KITS.filter((kit) => !query || kit.name.toLowerCase().includes(query) || kit.description.toLowerCase().includes(query));
  const collapsed = view.collapsedFolders.has('kits');
  const count = `${kits.length} kit${kits.length === 1 ? '' : 's'}`;
  const note = `${count} · Apply loads into the Drums track`;
  const body = kits.length
    ? `<div class="kit-grid">${kits.map((kit) => {
        const armed = view.confirm === `kit:${kit.id}`;
        return `<article class="preset-card preset-card--kit">
          ${kitPreview(kit.steps)}
          <div class="preset-info">
            <span class="preset-name">${escapeHtml(kit.name)}</span>
            <span class="preset-desc">${escapeHtml(kit.description)}</span>
          </div>
          <button type="button" class="btn btn--soft btn--sm ${armed ? 'is-armed' : ''}" data-browser="apply-kit" data-id="${escapeHtml(kit.id)}">${armed ? 'Replace?' : 'Apply'}</button>
        </article>`;
      }).join('')}</div>`
    : `<div class="sb-empty sb-empty--small"><span class="sb-empty-icon">${icon('search', 24)}</span><strong>No drum kits found</strong><span>Try another name.</span></div>`;
  return `<section class="sb-folder-accordion ${collapsed ? '' : 'is-open'}" data-preset-folder="kits">
    ${folderHeadMarkup('kits', 'Drum Kits', escapeHtml(note), collapsed)}
    ${collapsed ? '' : `<div class="sb-folder-body" id="sbPresetFolderBody">${body}</div>`}
  </section>`;
}

function presetsFolderMarkup(view: SoundBrowserView, query: string): string {
  const presets = SYNTH_PRESETS.filter((preset) => !query || preset.name.toLowerCase().includes(query) || preset.description.toLowerCase().includes(query) || preset.kind.includes(query));
  const collapsed = view.collapsedFolders.has('presets');
  const count = `${presets.length} preset${presets.length === 1 ? '' : 's'}`;
  const note = `${count} · Apply replaces notes in Bass or Lead`;
  const groups = (['bass', 'lead'] as const)
    .map((kind) => {
      const items = presets.filter((preset) => preset.kind === kind);
      if (items.length === 0) return '';
      const label = kind === 'bass' ? 'Bass' : 'Lead';
      return `<div class="preset-group">
        <h4>${label}<span>${items.length}</span></h4>
        <div class="preset-list">${items.map((preset) => presetCard(label, preset, view.confirm)).join('')}</div>
      </div>`;
    })
    .join('');
  const body = presets.length
    ? `<div class="preset-groups">${groups}</div>`
    : `<div class="sb-empty sb-empty--small"><span class="sb-empty-icon">${icon('search', 24)}</span><strong>No synth presets found</strong><span>Try another name.</span></div>`;
  return `<section class="sb-folder-accordion ${collapsed ? '' : 'is-open'}" data-preset-folder="presets">
    ${folderHeadMarkup('presets', 'Synth Presets', escapeHtml(note), collapsed)}
    ${collapsed ? '' : `<div class="sb-folder-body" id="sbPresetFolderBody">${body}</div>`}
  </section>`;
}

function addFolderFormMarkup(view: SoundBrowserView): string {
  return `<div class="sb-new-folder">
    <input id="sbNewFolderName" class="text-input" type="text" maxlength="32" placeholder="New subfolder name" value="${escapeHtml(view.addFolderDraft)}" autocomplete="off" spellcheck="false" aria-label="New subfolder name" />
    <button type="button" class="btn btn--accent btn--sm" data-sb="create-folder">Add</button>
    <button type="button" class="btn btn--ghost btn--sm" data-sb="cancel-folder">Cancel</button>
    ${view.addFolderError ? `<span class="sb-form-error" role="alert">${escapeHtml(view.addFolderError)}</span>` : ''}
  </div>`;
}

export function soundBrowserMarkup(view: SoundBrowserView): string {
  const query = view.search.trim().toLowerCase();

  // Built-in folders inside the Sounds tab: Drum Kits and Synth Presets.
  if (view.root === 'kits') return kitsFolderMarkup(view, query);
  if (view.root === 'presets') return presetsFolderMarkup(view, query);

  // First launch: the stock WAV library is still generating locally.
  if (view.root === 'stock' && view.loading && view.totalCount === 0 && query.length === 0) {
    const done = view.progress?.done ?? 0;
    const total = view.progress?.total ?? 28;
    const pct = Math.round((done / Math.max(1, total)) * 100);
    return `<div class="sb-empty sb-empty--small sb-stock-loading">
      <span class="sb-empty-icon">${icon('disc', 26)}</span>
      <strong>Preparing stock sounds…</strong>
      <span>Generating ${total} ready-to-use WAV samples on this device. This happens once.</span>
      <div class="sb-progress" role="progressbar" aria-label="Stock sample generation" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i id="sbStockProgressBar" style="width:${pct}%"></i></div>
      <span id="sbStockProgressText" class="sb-progress-text">${done} / ${total} samples</span>
    </div>`;
  }

  // Search results across the active root.
  if (query.length > 0) {
    const head = `<div class="sb-section-head">
      <div class="sb-section-title"><strong>Search results</strong><span>${view.sounds.length} match${view.sounds.length === 1 ? '' : 'es'} for “${escapeHtml(view.search.trim())}” in ${view.root === 'stock' ? 'Stock Sounds' : 'My Library'}</span></div>
    </div>`;
    if (view.sounds.length === 0) {
      return `${head}<div class="sb-empty sb-empty--small"><span class="sb-empty-icon">${icon('search', 24)}</span><strong>No sounds found</strong><span>Try another name, switch folders, or check the other library tab.</span></div>`;
    }
    return `${head}<div class="sb-list">${view.sounds.map((item) => soundRowMarkup(item, view.previewId === item.id)).join('')}</div>`;
  }

  // My Library states before a folder is ready.
  if (view.root === 'library') {
    if (!view.libraryMode) return libraryCtaMarkup(view.libraryBusy);
    if (view.permissionNeeded) {
      return `<div class="sb-empty sb-empty--library">
        <span class="sb-empty-icon">${icon('folder', 28)}</span>
        <strong>Reconnect “${escapeHtml(view.libraryName ?? 'My Library')}”</strong>
        <span>Your browser needs permission again before PocketProd. can read this folder.</span>
        <div class="sb-empty-actions"><button type="button" class="btn btn--accent" data-sb="reconnect-library">${icon('folder', 16)}<span>Reconnect folder</span></button></div>
      </div>`;
    }
    if (view.loading) {
      return `<div class="sb-empty sb-empty--small"><span class="sb-empty-icon">${icon('loop', 24)}</span><strong>Reading folder…</strong><span>Looking for .wav, .mp3 and .ogg files.</span></div>`;
    }
    if (view.error) {
      return `<div class="sb-empty sb-empty--small"><span class="sb-empty-icon">${icon('folder', 24)}</span><strong>Could not read the folder</strong><span>${escapeHtml(view.error)}</span>        <div class="sb-empty-actions"><button type="button" class="btn btn--soft" data-sb="pick-library">${icon('folder', 16)}<span>Choose folder again</span></button><button type="button" class="btn btn--ghost" data-sb="import-library">${icon('upload', 16)}<span>Import folder</span></button><button type="button" class="btn btn--soft" data-sb="pick-audio-files">${icon('music', 16)}<span>Select audio files</span></button></div></div>`;
    }
  }

  // Folder browsing.
  if (view.folder === null) {
    const isLibrary = view.root === 'library';
    const title = isLibrary ? 'My Library' : 'Stock Sounds';
    const badge = isLibrary
      ? `<span class="sb-badge sb-badge--muted">${view.libraryMode === 'folder' ? 'Local folder' : 'Browser copy'}</span>`
      : `<span class="sb-badge">Built-in</span>`;
    const note = isLibrary
      ? `${escapeHtml(view.libraryName ?? 'My Library')} · ${view.totalCount} custom sound${view.totalCount === 1 ? '' : 's'}`
      : `${view.totalCount} ready-to-use WAV samples · generated on this device`;
    const tools = isLibrary
      ? `<div class="sb-root-actions">
          <button type="button" class="icon-btn" data-sb="refresh-library" title="Refresh folder" aria-label="Refresh folder">${icon('loop', 15)}</button>
          ${view.libraryMode === 'files' ? `<button type="button" class="btn btn--soft btn--sm" data-sb="pick-audio-files" title="Import multiple WAV, MP3 or OGG files">${icon('music', 15)}<span>Add audio files</span></button>` : ''}
          <button type="button" class="btn btn--soft btn--sm" data-sb="new-folder">${icon('folderPlus', 15)}<span>New folder</span></button>
        </div>`
      : '';
    return `<div class="sb-root-head">
        <div class="sb-root-title-wrap"><span class="sb-root-title">${title} ${badge}</span><span class="sb-root-note">${note}</span></div>
        ${tools}
      </div>
      ${view.addingFolder ? addFolderFormMarkup(view) : ''}
      <div class="sb-folders">${view.folders.map((folder) => folderTileMarkup(folder, isLibrary)).join('')}</div>`;
  }

  // One folder open.
  const heading = `<div class="sb-section-head">
    <button type="button" class="sb-back" data-sb="back-root">${icon('arrowLeft', 16)}<span>${view.root === 'library' ? 'My Library' : 'Stock Sounds'}</span></button>
    <div class="sb-section-title"><strong>${escapeHtml(view.folder)}</strong><span>${view.sounds.length} sound${view.sounds.length === 1 ? '' : 's'}</span></div>
    ${view.root === 'library' ? `<button type="button" class="icon-btn" data-sb="refresh-library" title="Refresh folder" aria-label="Refresh folder">${icon('loop', 15)}</button>` : ''}
  </div>`;
  if (view.sounds.length === 0) {
    return `${heading}<div class="sb-empty sb-empty--small"><span class="sb-empty-icon">${icon('music', 24)}</span><strong>This folder is empty</strong><span>${escapeHtml(view.emptyHint)}</span></div>`;
  }
  return `${heading}<div class="sb-list">${view.sounds.map((item) => soundRowMarkup(item, view.previewId === item.id)).join('')}</div>`;
}
