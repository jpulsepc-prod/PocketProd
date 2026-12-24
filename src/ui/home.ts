import { clearDraft, normalizeProject } from '../project';
import { renderProjectToWav } from '../audio/render';
import {
  compressCover,
  defaultCover,
  deleteCover,
  loadAlbumsData,
  loadCover,
  hydrateProjectAudio,
  loadLibraryData,
  loadStorageConfig,
  prepareProjectForStorage,
  saveAlbumsData,
  saveCover,
  saveLibraryData,
} from '../storage';
import { uid, type Album, type Project, type SavedProject } from '../types';
import { icon } from './icons';
import { escapeHtml, formatSavedDate } from './markup';

export interface HomeCallbacks {
  openProject(entry: SavedProject): void;
  newProject(albumId: string | null): void;
  importJson(): void;
  openSettings(): void;
  toast(message: string, kind?: 'info' | 'success' | 'error'): void;
}

export interface ProjectMeta {
  albumId: string | null;
  coverId: string | null;
}

type AlbumFilter = 'all' | 'none' | string;

interface AlbumDraft {
  id: string | null;
  coverData: string | null;
  coverId: string | null;
}

function formatEdited(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Edited earlier';
  const diff = Date.now() - date.getTime();
  if (diff >= 0 && diff < 60_000) return 'Edited just now';
  return `Edited ${formatSavedDate(iso)}`;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export class HomeScreen {
  library: SavedProject[] = [];
  albums: Album[] = [];

  private covers = new Map<string, string>();
  private albumFilter: AlbumFilter = 'all';
  private deleteArmed: string | null = null;
  private deleteTimer: number | null = null;
  private albumDraft: AlbumDraft | null = null;
  private albumDeleteArmed = false;
  private coverTarget: { kind: 'project' | 'album'; id: string } | null = null;

  // Mini-player preview state
  private previewId: string | null = null;
  private previewLoading = false;
  private previewPlaying = false;
  private previewToken = 0;
  private previewAudio: HTMLAudioElement | null = null;
  private previewCache: { key: string; url: string } | null = null;

  private root: HTMLElement;
  private grid!: HTMLElement;
  private albumRow!: HTMLElement;
  private projectsTitle!: HTMLElement;
  private projectsCount!: HTMLElement;
  private subtitle!: HTMLElement;
  private storageChip!: HTMLElement;
  private modal!: HTMLElement;
  private modalTitle!: HTMLElement;
  private modalName!: HTMLInputElement;
  private modalCoverImg!: HTMLImageElement;
  private modalSaveBtn!: HTMLButtonElement;
  private modalDeleteBtn!: HTMLButtonElement;
  private coverInput!: HTMLInputElement;
  private miniPlayer!: HTMLElement;
  private miniCover!: HTMLImageElement;
  private miniTitle!: HTMLElement;
  private miniSub!: HTMLElement;
  private miniPlay!: HTMLButtonElement;
  private miniSeek!: HTMLInputElement;
  private miniTime!: HTMLElement;
  private miniDur!: HTMLElement;

  constructor(root: HTMLElement, private cb: HomeCallbacks) {
    this.root = root;
    root.innerHTML = `
      <header class="home-top">
        <div class="home-brand">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <div class="home-brand-text">
            <span class="brand-name">PocketProd<span class="brand-dot">.</span></span>
            <span class="home-tagline">Pocket studio</span>
          </div>
        </div>
        <div class="home-top-actions">
          <span class="storage-chip" id="homeStorageChip"></span>
          <button type="button" class="btn btn--ghost" id="homeImportBtn" title="Import JSON backup" aria-label="Import JSON backup">${icon('upload', 16)}<span>Import JSON</span></button>
          <button type="button" class="btn btn--ghost home-settings-btn" id="homeSettingsBtn" title="Settings" aria-label="Settings">${icon('settings', 16)}<span>Settings</span></button>
        </div>
      </header>
      <div class="home-scroll" id="homeScroll">
        <section class="home-hero">
          <div class="home-hero-text">
            <span class="panel-kicker">Library</span>
            <h1>Your projects</h1>
            <p id="homeSubtitle">Pick up where you left off, or start something new.</p>
          </div>
          <button type="button" class="btn btn--accent btn--lg home-hero-new" id="homeNewProject">${icon('plus', 18)}<span>New Project</span></button>
        </section>
        <section class="home-section" aria-label="Albums and playlists">
          <div class="section-head">
            <h2>Albums &amp; playlists</h2>
            <button type="button" class="btn btn--soft btn--sm" id="homeNewAlbum">${icon('folderPlus', 15)}<span>New album</span></button>
          </div>
          <div class="album-row" id="albumRow"></div>
        </section>
        <section class="home-section" aria-label="Projects">
          <div class="section-head">
            <h2 id="projectsTitle">All projects</h2>
            <span class="section-count" id="projectsCount"></span>
          </div>
          <div class="project-grid" id="projectGrid"></div>
        </section>
      </div>
      <button type="button" class="home-fab" id="homeFab" aria-label="New Project" title="New Project">${icon('plus', 22)}<span>New Project</span></button>
      <aside class="mini-player" id="homeMiniPlayer" hidden aria-label="Track preview player">
        <img class="mini-cover" id="miniCover" alt="" draggable="false" />
        <div class="mini-meta">
          <strong id="miniTitle">Preview</strong>
          <span id="miniSub">Rendering preview…</span>
        </div>
        <button type="button" class="mini-btn mini-btn--play" id="miniPlay" aria-label="Pause preview" title="Play or pause preview">${icon('pause', 18)}</button>
        <div class="mini-progress">
          <input type="range" class="mini-seek" id="miniSeek" min="0" max="100" step="0.1" value="0" aria-label="Preview position" />
          <div class="mini-times"><span id="miniTime">0:00</span><span id="miniDur">0:00</span></div>
        </div>
        <button type="button" class="mini-btn" id="miniClose" aria-label="Close preview" title="Close preview">${icon('x', 17)}</button>
      </aside>
      <div class="modal-backdrop home-modal" id="albumModal" hidden>
        <section class="modal album-modal" role="dialog" aria-modal="true" aria-labelledby="albumModalTitle">
          <header class="modal-head">
            <div>
              <span class="panel-kicker">Collection</span>
              <h2 id="albumModalTitle">New album</h2>
            </div>
            <button type="button" class="icon-btn" id="albumClose" aria-label="Close album dialog">${icon('x', 18)}</button>
          </header>
          <div class="album-edit">
            <button type="button" class="cover-picker" id="albumCoverBtn" title="Choose a cover image" aria-label="Choose an album cover image">
              <img id="albumCoverImg" alt="" draggable="false" />
              <span class="cover-picker-badge">${icon('image', 15)}<span>Cover</span></span>
            </button>
            <div class="album-edit-fields">
              <label class="field-label" for="albumNameInput">Name</label>
              <input id="albumNameInput" class="text-input" type="text" maxlength="40" placeholder="Album or playlist name" autocomplete="off" spellcheck="false" />
              <div class="modal-actions">
                <button type="button" class="btn btn--accent" id="albumSaveBtn">Save album</button>
                <button type="button" class="btn btn--danger-soft" id="albumDeleteBtn" hidden>Delete album</button>
              </div>
            </div>
          </div>
          <footer class="modal-foot">Albums group your projects on the Home page. Deleting an album keeps its projects.</footer>
        </section>
      </div>
      <input type="file" id="homeCoverInput" accept="image/*" hidden />
    `;
    this.cache();
    this.bind();
  }

  private cache(): void {
    const el = <T extends HTMLElement>(id: string): T => {
      const node = this.root.querySelector<T>(`#${id}`);
      if (!node) throw new Error(`Missing home element #${id}`);
      return node;
    };
    this.grid = el('projectGrid');
    this.albumRow = el('albumRow');
    this.projectsTitle = el('projectsTitle');
    this.projectsCount = el('projectsCount');
    this.subtitle = el('homeSubtitle');
    this.storageChip = el('homeStorageChip');
    this.modal = el('albumModal');
    this.modalTitle = el('albumModalTitle');
    this.modalName = el<HTMLInputElement>('albumNameInput');
    this.modalCoverImg = el<HTMLImageElement>('albumCoverImg');
    this.modalSaveBtn = el<HTMLButtonElement>('albumSaveBtn');
    this.modalDeleteBtn = el<HTMLButtonElement>('albumDeleteBtn');
    this.coverInput = el<HTMLInputElement>('homeCoverInput');
    this.miniPlayer = el('homeMiniPlayer');
    this.miniCover = el<HTMLImageElement>('miniCover');
    this.miniTitle = el('miniTitle');
    this.miniSub = el('miniSub');
    this.miniPlay = el<HTMLButtonElement>('miniPlay');
    this.miniSeek = el<HTMLInputElement>('miniSeek');
    this.miniTime = el('miniTime');
    this.miniDur = el('miniDur');
  }

  private bind(): void {
    this.root.addEventListener('click', (event) => void this.onClick(event));
    this.root.addEventListener('change', (event) => void this.onChange(event));
    this.coverInput.addEventListener('change', () => void this.onCoverFile());
    this.miniSeek.addEventListener('input', () => {
      const audio = this.previewAudio;
      if (!audio || !Number.isFinite(audio.duration)) return;
      audio.currentTime = (Number(this.miniSeek.value) / 100) * audio.duration;
      this.updatePreviewProgress();
    });
    this.modalName.addEventListener('input', () => {
      if (this.albumDraft) this.albumDraft.coverData = this.albumDraft.coverData;
      this.modalSaveBtn.disabled = this.modalName.value.trim().length === 0;
    });
    this.modalName.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        void this.saveAlbum();
      }
    });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.modal.hidden) {
        event.preventDefault();
        this.closeAlbumModal();
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* Data                                                             */
  /* ---------------------------------------------------------------- */

  async init(): Promise<void> {
    this.library = await loadLibraryData();
    this.albums = await loadAlbumsData();
    await this.preloadCovers();
  }

  async refresh(): Promise<void> {
    this.library = await loadLibraryData();
    this.albums = await loadAlbumsData();
    await this.preloadCovers();
    this.render();
  }

  show(): void {
    this.render();
  }

  coverUrl(coverId: string | null | undefined, seed: string): string {
    if (coverId) {
      const data = this.covers.get(coverId);
      if (data) return data;
    }
    return defaultCover(seed);
  }

  findEntry(id: string): SavedProject | undefined {
    return this.library.find((entry) => entry.id === id);
  }

  private async preloadCovers(): Promise<void> {
    const ids = new Set<string>();
    for (const entry of this.library) if (entry.coverId) ids.add(entry.coverId);
    for (const album of this.albums) if (album.coverId) ids.add(album.coverId);
    for (const id of ids) {
      if (this.covers.has(id)) continue;
      const data = await loadCover(id);
      if (data) this.covers.set(id, data);
    }
  }

  private async releaseCover(coverId: string): Promise<void> {
    const usedByProject = this.library.some((entry) => entry.coverId === coverId);
    const usedByAlbum = this.albums.some((album) => album.coverId === coverId);
    if (usedByProject || usedByAlbum) return;
    this.covers.delete(coverId);
    await deleteCover(coverId);
  }

  async upsertProject(project: Project, meta: ProjectMeta): Promise<SavedProject> {
    const now = new Date().toISOString();
    // Store audio as IndexedDB blob references so the library document stays small.
    const data = await prepareProjectForStorage(project);
    let entry = this.library.find((item) => item.id === project.id);
    if (entry) {
      entry.name = project.name;
      entry.savedAt = now;
      entry.updatedAt = now;
      entry.albumId = meta.albumId;
      entry.coverId = meta.coverId;
      entry.data = data;
    } else {
      entry = {
        id: project.id,
        name: project.name,
        savedAt: now,
        updatedAt: now,
        albumId: meta.albumId,
        coverId: meta.coverId,
        data,
      };
      this.library.unshift(entry);
    }
    await saveLibraryData(this.library);
    return entry;
  }

  async setProjectCover(projectId: string, dataUrl: string): Promise<string | null> {
    const entry = this.findEntry(projectId);
    if (!entry) return null;
    const old = entry.coverId ?? null;
    const coverId = uid('cover');
    if (!(await saveCover(coverId, dataUrl))) return null;
    this.covers.set(coverId, dataUrl);
    entry.coverId = coverId;
    await saveLibraryData(this.library);
    if (old) await this.releaseCover(old);
    return coverId;
  }

  async clearProjectCover(projectId: string): Promise<void> {
    const entry = this.findEntry(projectId);
    if (!entry) return;
    const old = entry.coverId ?? null;
    entry.coverId = null;
    await saveLibraryData(this.library);
    if (old) await this.releaseCover(old);
  }

  /* ---------------------------------------------------------------- */
  /* Mini-player preview                                              */
  /* ---------------------------------------------------------------- */

  /** Stops the Home preview and hides the mini-player. */
  stopPreview(): void {
    this.previewToken += 1;
    this.previewLoading = false;
    this.previewPlaying = false;
    this.previewId = null;
    if (this.previewAudio) {
      this.previewAudio.pause();
      this.previewAudio.currentTime = 0;
    }
    this.syncPreviewUi();
  }

  private async togglePreview(entry: SavedProject): Promise<void> {
    const audio = this.previewAudio;
    if (this.previewId === entry.id && audio && !this.previewLoading) {
      if (this.previewPlaying) {
        audio.pause();
      } else {
        try {
          await audio.play();
        } catch {
          this.cb.toast('The browser blocked audio playback. Tap play again.', 'info');
        }
      }
      return;
    }
    await this.startPreview(entry);
  }

  private async startPreview(entry: SavedProject): Promise<void> {
    // Saved library entries keep audio as blob references; load the PCM before rendering.
    await hydrateProjectAudio(entry.data);
    const project = normalizeProject(entry.data);
    if (!project) {
      this.cb.toast('This project is damaged and cannot be previewed.', 'error');
      return;
    }
    if (this.previewAudio) {
      this.previewAudio.pause();
      this.previewAudio.currentTime = 0;
    }
    const token = ++this.previewToken;
    this.previewId = entry.id;
    this.previewLoading = true;
    this.previewPlaying = false;
    const cover = this.coverUrl(entry.coverId, `project:${entry.id}:${entry.name}`);
    this.miniCover.src = cover;
    this.miniTitle.textContent = entry.name || 'Untitled';
    this.miniSub.textContent = 'Rendering preview…';
    this.miniTime.textContent = '0:00';
    this.miniDur.textContent = '0:00';
    this.miniSeek.value = '0';
    this.syncPreviewUi();
    try {
      const key = `${entry.id}:${entry.updatedAt ?? entry.savedAt}:${entry.name}:${project.bpm}:${project.bars}`;
      let url = this.previewCache?.key === key ? this.previewCache.url : null;
      if (!url) {
        const wav = await renderProjectToWav(project, 44100);
        if (token !== this.previewToken) return;
        if (this.previewCache) URL.revokeObjectURL(this.previewCache.url);
        url = URL.createObjectURL(wav);
        this.previewCache = { key, url };
      }
      if (token !== this.previewToken) return;
      let audio = this.previewAudio;
      if (!audio) {
        audio = new Audio();
        this.previewAudio = audio;
        audio.addEventListener('play', () => {
          this.previewPlaying = true;
          this.syncPreviewUi();
        });
        audio.addEventListener('pause', () => {
          if (this.previewPlaying) {
            this.previewPlaying = false;
            this.syncPreviewUi();
          }
        });
        audio.addEventListener('ended', () => {
          if (audio) audio.currentTime = 0;
          this.previewPlaying = false;
          this.updatePreviewProgress();
          this.syncPreviewUi();
        });
        audio.addEventListener('timeupdate', () => this.updatePreviewProgress());
        audio.addEventListener('loadedmetadata', () => {
          if (audio && Number.isFinite(audio.duration)) this.miniDur.textContent = formatTime(audio.duration);
          this.updatePreviewProgress();
        });
      }
      audio.src = url;
      audio.currentTime = 0;
      this.previewLoading = false;
      this.miniSub.textContent = `${project.bpm} BPM · ${project.bars} bars`;
      await audio.play();
      if (token !== this.previewToken) return;
      this.previewPlaying = true;
      this.updatePreviewProgress();
      this.syncPreviewUi();
    } catch (err) {
      if (token !== this.previewToken) return;
      this.previewLoading = false;
      this.previewPlaying = false;
      this.previewId = null;
      this.syncPreviewUi();
      const message = err instanceof Error && err.message ? err.message : 'Could not render a preview for this project.';
      this.cb.toast(message, 'error');
    }
  }

  private updatePreviewProgress(): void {
    const audio = this.previewAudio;
    if (!audio) return;
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const current = Math.min(audio.currentTime, duration || audio.currentTime);
    this.miniTime.textContent = formatTime(current);
    if (duration > 0) {
      this.miniDur.textContent = formatTime(duration);
      this.miniSeek.value = String((current / duration) * 100);
      this.miniSeek.style.setProperty('--seek', `${(current / duration) * 100}%`);
    } else {
      this.miniSeek.value = '0';
      this.miniSeek.style.setProperty('--seek', '0%');
    }
  }

  /** Keeps mini-player buttons and cover play badges in sync with the audio state. */
  private syncPreviewUi(): void {
    const visible = this.previewId !== null;
    this.miniPlayer.hidden = !visible;
    this.root.classList.toggle('has-mini-player', visible);
    this.miniPlayer.classList.toggle('is-loading', this.previewLoading);
    this.miniPlayer.classList.toggle('is-playing', this.previewPlaying);
    this.miniPlay.innerHTML = icon(this.previewPlaying ? 'pause' : 'play', 18);
    this.miniPlay.disabled = this.previewLoading;
    this.miniPlay.setAttribute('aria-label', this.previewPlaying ? 'Pause preview' : 'Play preview');
    this.miniPlay.title = this.previewLoading ? 'Rendering preview…' : this.previewPlaying ? 'Pause preview' : 'Play preview';
    for (const btn of this.root.querySelectorAll<HTMLElement>('[data-home-action="preview"]')) {
      const active = btn.dataset.id === this.previewId;
      const playing = active && this.previewPlaying;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-pressed', String(playing));
      btn.innerHTML = icon(playing ? 'pause' : 'play', 18);
    }
    for (const card of this.root.querySelectorAll<HTMLElement>('[data-project-id]')) {
      card.classList.toggle('is-previewing', card.dataset.projectId === this.previewId);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Rendering                                                        */
  /* ---------------------------------------------------------------- */

  private sortedLibrary(): SavedProject[] {
    return [...this.library].sort((a, b) =>
      (b.updatedAt ?? b.savedAt).localeCompare(a.updatedAt ?? a.savedAt),
    );
  }

  private filteredProjects(): SavedProject[] {
    const list = this.sortedLibrary();
    if (this.albumFilter === 'all') return list;
    if (this.albumFilter === 'none') {
      return list.filter((entry) => !entry.albumId || !this.albums.some((album) => album.id === entry.albumId));
    }
    return list.filter((entry) => entry.albumId === this.albumFilter);
  }

  render(): void {
    if (this.albumFilter !== 'all' && this.albumFilter !== 'none' && !this.albums.some((a) => a.id === this.albumFilter)) {
      this.albumFilter = 'all';
    }
    const config = loadStorageConfig();
    if (config?.mode === 'folder' && config.folderName) {
      this.storageChip.innerHTML = `${icon('folder', 15)}<span>${escapeHtml(config.folderName)}/Exports</span>`;
      this.storageChip.title = `WAV exports and JSON backups save inside the “${config.folderName}” folder.`;
    } else {
      this.storageChip.innerHTML = `${icon('download', 15)}<span>Browser downloads</span>`;
      this.storageChip.title = 'WAV exports and JSON backups download through the browser.';
    }
    const count = this.library.length;
    this.subtitle.textContent =
      count === 0
        ? 'Start your first song. Projects are saved on this device automatically.'
        : `${count} project${count === 1 ? '' : 's'} · ${this.albums.length} album${this.albums.length === 1 ? '' : 's'} saved on this device.`;
    this.renderAlbums();
    this.renderProjects();
    this.syncPreviewUi();
  }

  private renderAlbums(): void {
    const parts: string[] = [];
    const total = this.library.length;
    parts.push(`<div class="album-card-wrap">
      <button type="button" class="album-card album-card--all ${this.albumFilter === 'all' ? 'is-active' : ''}" data-album-filter="all" aria-pressed="${this.albumFilter === 'all'}">
        <span class="album-cover album-cover--all">${icon('layers', 20)}</span>
        <span class="album-info"><span class="album-name">All projects</span><span class="album-count">${total} project${total === 1 ? '' : 's'}</span></span>
      </button>
    </div>`);
    for (const album of this.albums) {
      const albumCount = this.library.filter((entry) => entry.albumId === album.id).length;
      const active = this.albumFilter === album.id;
      parts.push(`<div class="album-card-wrap">
        <button type="button" class="album-card ${active ? 'is-active' : ''}" data-album-filter="${escapeHtml(album.id)}" aria-pressed="${active}">
          <span class="album-cover"><img src="${this.coverUrl(album.coverId, `album:${album.id}:${album.name}`)}" alt="" draggable="false" /></span>
          <span class="album-info"><span class="album-name">${escapeHtml(album.name)}</span><span class="album-count">${albumCount} project${albumCount === 1 ? '' : 's'}</span></span>
        </button>
        <button type="button" class="album-edit-btn" data-album-edit="${escapeHtml(album.id)}" aria-label="Edit album ${escapeHtml(album.name)}" title="Edit album">${icon('pencil', 14)}</button>
      </div>`);
    }
    const hasUnfiled = this.library.some((entry) => !entry.albumId || !this.albums.some((album) => album.id === entry.albumId));
    if (this.albums.length > 0 && hasUnfiled) {
      const unfiled = this.filteredCountFor('none');
      const active = this.albumFilter === 'none';
      parts.push(`<div class="album-card-wrap">
        <button type="button" class="album-card ${active ? 'is-active' : ''}" data-album-filter="none" aria-pressed="${active}">
          <span class="album-cover"><img src="${defaultCover('unfiled-collection')}" alt="" draggable="false" /></span>
          <span class="album-info"><span class="album-name">Unfiled</span><span class="album-count">${unfiled} project${unfiled === 1 ? '' : 's'}</span></span>
        </button>
      </div>`);
    }
    this.albumRow.innerHTML = parts.join('');
  }

  private filteredCountFor(filter: AlbumFilter): number {
    if (filter === 'all') return this.library.length;
    if (filter === 'none') {
      return this.library.filter((entry) => !entry.albumId || !this.albums.some((album) => album.id === entry.albumId)).length;
    }
    return this.library.filter((entry) => entry.albumId === filter).length;
  }

  private renderProjects(): void {
    const projects = this.filteredProjects();
    const album = this.albums.find((item) => item.id === this.albumFilter);
    if (this.albumFilter === 'all') {
      this.projectsTitle.textContent = 'All projects';
      this.projectsCount.textContent = `${projects.length} project${projects.length === 1 ? '' : 's'}`;
    } else if (this.albumFilter === 'none') {
      this.projectsTitle.textContent = 'Unfiled';
      this.projectsCount.textContent = `${projects.length} project${projects.length === 1 ? '' : 's'}`;
    } else {
      this.projectsTitle.textContent = album?.name ?? 'Album';
      this.projectsCount.textContent = `${projects.length} project${projects.length === 1 ? '' : 's'}`;
    }
    if (projects.length === 0) {
      if (this.library.length === 0) {
        this.grid.innerHTML = `<div class="home-empty">
          <span class="home-empty-icon">${icon('disc', 30)}</span>
          <strong>No projects yet</strong>
          <span>Tap New Project to start your first song. Every change is saved on this device.</span>
          <button type="button" class="btn btn--accent" data-home-action="new">${icon('plus', 16)}<span>New Project</span></button>
        </div>`;
      } else {
        this.grid.innerHTML = `<div class="home-empty home-empty--small">
          <span class="home-empty-icon">${icon('folder', 26)}</span>
          <strong>Nothing in this collection yet</strong>
          <span>Use the album menu on any project card to move it here, or create a new project while this album is selected.</span>
        </div>`;
      }
      return;
    }
    this.grid.innerHTML = projects.map((entry) => this.projectCard(entry)).join('');
  }

  private projectCard(entry: SavedProject): string {
    const data = entry.data;
    const bpm = Number.isFinite(data?.bpm) ? data.bpm : '–';
    const seed = `project:${entry.id}:${entry.name}`;
    const cover = this.coverUrl(entry.coverId, seed);
    const edited = formatEdited(entry.updatedAt ?? entry.savedAt);
    const armed = this.deleteArmed === entry.id;
    const name = escapeHtml(entry.name || 'Untitled');
    const id = escapeHtml(entry.id);
    const albumOptions = [
      `<option value="">No album</option>`,
      ...this.albums.map(
        (album) =>
          `<option value="${escapeHtml(album.id)}" ${entry.albumId === album.id ? 'selected' : ''}>${escapeHtml(album.name)}</option>`,
      ),
    ].join('');
    return `<article class="project-card" data-project-id="${id}">
      <div class="project-card-tools">
        <button type="button" class="icon-btn" data-home-action="cover" data-id="${id}" title="Change cover" aria-label="Change cover for ${name}">${icon('image', 16)}</button>
        ${
          armed
            ? `<button type="button" class="chip-btn chip-btn--danger is-armed" data-home-action="delete" data-id="${id}" title="Tap again to delete">Sure?</button>`
            : `<button type="button" class="icon-btn icon-btn--danger" data-home-action="delete" data-id="${id}" title="Delete project" aria-label="Delete ${name}">${icon('trash', 16)}</button>`
        }
      </div>
      <div class="project-art">
        <button type="button" class="project-cover" data-home-action="open" data-id="${id}" aria-label="Open ${name}">
          <img src="${cover}" alt="" draggable="false" />
        </button>
        <button type="button" class="project-preview-btn" data-home-action="preview" data-id="${id}" aria-label="Preview ${name}" aria-pressed="false" title="Preview ${name}">${icon('play', 18)}</button>
      </div>
      <div class="project-body">
        <button type="button" class="project-title" data-home-action="open" data-id="${id}">${name}</button>
        <span class="project-meta"><span class="project-bpm">${bpm} BPM</span> <span class="dot-sep">·</span> ${escapeHtml(edited)}</span>
        <div class="project-controls">
          <select class="album-select" data-home-album="${id}" aria-label="Album for ${name}">${albumOptions}</select>
        </div>
      </div>
    </article>`;
  }

  /* ---------------------------------------------------------------- */
  /* Events                                                           */
  /* ---------------------------------------------------------------- */

  private async onClick(event: MouseEvent): Promise<void> {
    const target = event.target as Element;
    if (target.closest('#miniPlay')) {
      const entry = this.previewId ? this.findEntry(this.previewId) : undefined;
      const audio = this.previewAudio;
      if (entry && audio) void this.togglePreview(entry);
      return;
    }
    if (target.closest('#miniClose')) {
      this.stopPreview();
      return;
    }
    const editAlbum = target.closest<HTMLElement>('[data-album-edit]');
    if (editAlbum?.dataset.albumEdit) {
      event.stopPropagation();
      this.openAlbumModal(editAlbum.dataset.albumEdit);
      return;
    }
    const filterBtn = target.closest<HTMLElement>('[data-album-filter]');
    if (filterBtn?.dataset.albumFilter) {
      this.albumFilter = filterBtn.dataset.albumFilter;
      this.deleteArmed = null;
      this.render();
      return;
    }
    if (target.closest('#homeNewProject') || target.closest('#homeFab')) {
      this.stopPreview();
      this.cb.newProject(this.albumFilter !== 'all' && this.albumFilter !== 'none' ? this.albumFilter : null);
      return;
    }
    if (target.closest('#homeNewAlbum')) {
      this.openAlbumModal(null);
      return;
    }
    if (target.closest('#homeImportBtn')) {
      this.cb.importJson();
      return;
    }
    if (target.closest('#homeSettingsBtn')) {
      this.stopPreview();
      this.cb.openSettings();
      return;
    }
    if (target.closest('#albumClose')) {
      this.closeAlbumModal();
      return;
    }
    if (target.closest('#albumSaveBtn')) {
      void this.saveAlbum();
      return;
    }
    if (target.closest('#albumDeleteBtn')) {
      void this.deleteAlbum();
      return;
    }
    if (target.closest('#albumCoverBtn')) {
      if (!this.albumDraft) return;
      this.coverTarget = { kind: 'album', id: this.albumDraft.id ?? 'draft' };
      this.coverInput.click();
      return;
    }
    const homeAction = target.closest<HTMLElement>('[data-home-action]');
    if (!homeAction) return;
    const action = homeAction.dataset.homeAction;
    const id = homeAction.dataset.id ?? '';
    if (action === 'new') {
      this.stopPreview();
      this.cb.newProject(this.albumFilter !== 'all' && this.albumFilter !== 'none' ? this.albumFilter : null);
    } else if (action === 'open') {
      const entry = this.findEntry(id);
      if (entry) {
        this.stopPreview();
        this.cb.openProject(entry);
      }
    } else if (action === 'preview') {
      const entry = this.findEntry(id);
      if (entry) void this.togglePreview(entry);
    } else if (action === 'cover') {
      if (!this.findEntry(id)) return;
      this.coverTarget = { kind: 'project', id };
      this.coverInput.click();
    } else if (action === 'delete') {
      await this.deleteProject(id);
    }
  }

  private async onChange(event: Event): Promise<void> {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const id = target.dataset.homeAlbum;
    if (!id) return;
    await this.moveProject(id, target.value || null);
  }

  private async moveProject(projectId: string, albumId: string | null): Promise<void> {
    const entry = this.findEntry(projectId);
    if (!entry) return;
    const next = albumId && this.albums.some((album) => album.id === albumId) ? albumId : null;
    if ((entry.albumId ?? null) === next) return;
    entry.albumId = next;
    const ok = await saveLibraryData(this.library);
    if (!ok) {
      this.cb.toast('Could not move the project. Device storage may be full.', 'error');
      return;
    }
    const album = this.albums.find((item) => item.id === next);
    this.cb.toast(next ? `Moved “${entry.name}” to ${album?.name ?? 'album'}.` : `Removed “${entry.name}” from its album.`, 'success');
    this.render();
  }

  private async deleteProject(id: string): Promise<void> {
    if (this.deleteArmed !== id) {
      this.deleteArmed = id;
      this.render();
      if (this.deleteTimer !== null) window.clearTimeout(this.deleteTimer);
      this.deleteTimer = window.setTimeout(() => {
        this.deleteTimer = null;
        if (this.deleteArmed === id) {
          this.deleteArmed = null;
          this.render();
        }
      }, 3000);
      return;
    }
    if (this.deleteTimer !== null) {
      window.clearTimeout(this.deleteTimer);
      this.deleteTimer = null;
    }
    const entry = this.findEntry(id);
    if (!entry) return;
    if (this.previewId === id) this.stopPreview();
    this.library = this.library.filter((item) => item.id !== id);
    this.deleteArmed = null;
    const ok = await saveLibraryData(this.library);
    if (!ok) {
      this.cb.toast('Could not delete the project. Device storage may be busy.', 'error');
      return;
    }
    clearDraft(id);
    if (entry.coverId) await this.releaseCover(entry.coverId);
    this.render();
    this.cb.toast(`Deleted “${entry.name}”.`, 'info');
  }

  private openAlbumModal(albumId: string | null): void {
    const album = albumId ? this.albums.find((item) => item.id === albumId) : null;
    this.albumDraft = {
      id: album?.id ?? null,
      coverData: null,
      coverId: album?.coverId ?? null,
    };
    this.albumDeleteArmed = false;
    this.modalTitle.textContent = album ? 'Edit album' : 'New album';
    this.modalName.value = album?.name ?? '';
    this.modalSaveBtn.textContent = album ? 'Save changes' : 'Create album';
    this.modalSaveBtn.disabled = false;
    this.modalDeleteBtn.hidden = !album;
    this.updateDeleteBtn();
    this.modalCoverImg.src = album
      ? this.coverUrl(album.coverId, `album:${album.id}:${album.name}`)
      : defaultCover(`new-album:${Date.now()}`);
    this.modal.hidden = false;
    window.setTimeout(() => this.modalName.focus({ preventScroll: true }), 30);
  }

  private closeAlbumModal(): void {
    this.modal.hidden = true;
    this.albumDraft = null;
    this.albumDeleteArmed = false;
  }

  private updateDeleteBtn(): void {
    this.modalDeleteBtn.classList.toggle('is-armed', this.albumDeleteArmed);
    this.modalDeleteBtn.textContent = this.albumDeleteArmed ? 'Tap again to delete' : 'Delete album';
  }

  private async saveAlbum(): Promise<void> {
    const draft = this.albumDraft;
    if (!draft) return;
    const name = this.modalName.value.trim().slice(0, 40);
    if (!name) {
      this.cb.toast('Enter an album name.', 'error');
      this.modalName.focus();
      return;
    }
    const now = new Date().toISOString();
    let coverId = draft.coverId;
    if (draft.coverData) {
      const newCoverId = uid('cover');
      if (!(await saveCover(newCoverId, draft.coverData))) {
        this.cb.toast('Could not save the album cover. Device storage may be full.', 'error');
        return;
      }
      this.covers.set(newCoverId, draft.coverData);
      if (coverId) await this.releaseCover(coverId);
      coverId = newCoverId;
      draft.coverData = null;
    }
    let message: string;
    if (draft.id) {
      const album = this.albums.find((item) => item.id === draft.id);
      if (!album) {
        this.closeAlbumModal();
        return;
      }
      album.name = name;
      album.coverId = coverId;
      album.updatedAt = now;
      message = `Updated album “${name}”.`;
    } else {
      this.albums.push({ id: uid('album'), name, coverId, createdAt: now, updatedAt: now });
      message = `Created album “${name}”.`;
    }
    if (!(await saveAlbumsData(this.albums))) {
      this.cb.toast('Could not save the album. Device storage may be full.', 'error');
      return;
    }
    this.closeAlbumModal();
    this.render();
    this.cb.toast(message, 'success');
  }

  private async deleteAlbum(): Promise<void> {
    const draft = this.albumDraft;
    if (!draft?.id) return;
    if (!this.albumDeleteArmed) {
      this.albumDeleteArmed = true;
      this.updateDeleteBtn();
      return;
    }
    const album = this.albums.find((item) => item.id === draft.id);
    if (!album) {
      this.closeAlbumModal();
      return;
    }
    this.albums = this.albums.filter((item) => item.id !== album.id);
    for (const entry of this.library) {
      if (entry.albumId === album.id) entry.albumId = null;
    }
    await saveAlbumsData(this.albums);
    await saveLibraryData(this.library);
    if (album.coverId) await this.releaseCover(album.coverId);
    if (this.albumFilter === album.id) this.albumFilter = 'all';
    this.closeAlbumModal();
    this.render();
    this.cb.toast(`Deleted album “${album.name}”. Its projects were kept.`, 'info');
  }

  private async onCoverFile(): Promise<void> {
    const file = this.coverInput.files?.[0];
    const target = this.coverTarget;
    this.coverInput.value = '';
    this.coverTarget = null;
    if (!file || !target) return;
    try {
      const dataUrl = await compressCover(file);
      if (target.kind === 'project') {
        const entry = this.findEntry(target.id);
        if (!entry) return;
        const old = entry.coverId ?? null;
        const coverId = uid('cover');
        if (!(await saveCover(coverId, dataUrl))) throw new Error('Could not save the cover. Device storage may be full.');
        this.covers.set(coverId, dataUrl);
        entry.coverId = coverId;
        await saveLibraryData(this.library);
        if (old) await this.releaseCover(old);
        this.render();
        this.cb.toast('Cover updated.', 'success');
      } else if (this.albumDraft && (this.albumDraft.id ?? 'draft') === target.id) {
        this.albumDraft.coverData = dataUrl;
        this.modalCoverImg.src = dataUrl;
      }
    } catch (err) {
      this.cb.toast(err instanceof Error ? err.message : 'Could not use that image.', 'error');
    }
  }
}
