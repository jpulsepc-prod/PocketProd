import { AudioEngine, decodeAudioDataCompat } from './audio/engine';
import { renderProjectToWav } from './audio/render';
import {
  automationCurveLabel,
  nextAutomationCurve,
  parseAutomationTarget,
  pruneAutomationPoints,
  sortAutomationPoints,
  upsertAutomationPoint,
} from './audio/automation';
import { activeInsertTargets, trackAutomationValuesAt } from './audio/sequencer';
import { AUTO_PAD_Y, drawAutomationLane, hitTestAutomationLane } from './ui/automation';
import { describeWamError, loadLocalPluginCatalog, parsePluginUrl, pluginNameFromUrl, type WamRuntime } from './audio/wam';
import { CUSTOM_WAMS } from './audio/customWamsRegistry';
import {
  downloadWamPlugin,
  formatWamBytes,
  loadDownloadedWamSummaries,
  syncWamRegistry,
  type WamCatalogEntry,
  type WamSourceStatus,
} from './audio/wam-registry';
import {
  formatParamValue,
  nextAutomationBars,
  paramDenormalize,
  paramNormalize,
  type WamParamSpec,
  type WamParamValueMap,
} from './audio/wam-params';
import { bufferToMono, encodePcm16Base64, getMicSamples, micAudioFromBuffer, micAudioFromSamples, sliceMicAudio } from './audio/wav';
import {
  MAX_DRUM_SAMPLE_SECONDS,
  MAX_TIMELINE_SAMPLE_SECONDS,
  MAX_VIRTUAL_SAMPLE_SECONDS,
  SOUND_FOLDERS,
  STOCK_SAMPLE_COUNT,
  baseNameNoExt,
  fileExtension,
  formatBytes,
  formatDuration,
  generateStockLibrary,
  isAudioFileName,
  isStockRecord,
  matchCoreFolder,
  stockCacheBytes,
  type StockSampleRecord,
  type VirtualLibraryData,
  type VirtualSampleRecord,
} from './audio/soundLibrary';
import { DRUM_KITS } from './presets';
import {
  DEFAULT_APP_SETTINGS,
  clearCachedAudioData,
  compressCover,
  hydrateProjectAudio,
  loadAppSettings,
  loadFavoritePlugins as loadStoredFavoritePlugins,
  loadSoundDirHandle,
  loadSoundLibraryConfig,
  loadStockCache,
  loadStorageConfig,
  loadVirtualLibrary,
  pickDirectory,
  saveAppSettings,
  saveDraftProject,
  saveFavoritePlugins,
  saveFolderHandle,
  saveSoundDirHandle,
  saveSoundLibraryConfig,
  saveStockCache,
  saveStorageConfig,
  saveVirtualLibrary,
  writeToFolder,
  type AppSettings,
  type DirFileHandle,
  type DirHandle,
  type LatencyMode,
  type SoundLibraryConfig,
  type StorageConfig,
} from './storage';
import { browserMarkup, type BrowserTarget } from './ui/browser';
import { settingsTabMarkup, type SettingsTab, type SettingsViewState } from './ui/settings';
import {
  soundBrowserMarkup,
  type BrowserMainTab,
  type BrowserRoot,
  type SoundBrowserView,
  type SoundFolderView,
  type SoundItemView,
  type SoundPadMode,
} from './ui/soundbrowser';
import { fxChooserBodyMarkup, fxChooserMarkup, fxLoadedMarkup, fxParamRowsMarkup, insertSlotsMarkup, type FxChooserOptions } from './ui/fx';
import { HomeScreen, type ProjectMeta } from './ui/home';
import { icon } from './ui/icons';
import {
  arrangementToolsMarkup,
  clipMarkup,
  drumPadControlsMarkup,
  drumsBodyMarkup,
  drumsToolsMarkup,
  editorPadsMarkup,
  escapeHtml,
  formatPan,
  micEditorMarkup,
  pad2,
  padChordPitches,
  padsToggleMarkup,
  pianoBodyMarkup,
  pianoToolsMarkup,
  rackDialsMarkup,
  slugify,
  type ArrangementTool,
  type ChordMode,
  type PadsViewState,
  type ScaleName,
} from './ui/markup';
import {
  MAX_BARS,
  MAX_TRACKS,
  MIN_BARS,
  PAD_COLORS,
  barSeconds,
  clamp,
  clipLengthBars,
  createDefaultProject,
  createTrack,
  emptyDrumSteps,
  emptyPadSettings,
  formatClock,
  formatTime,
  isTrackAudible,
  loadDraft,
  normalizeProject,
  parseProjectJson,
  pitchName,
  serializeProject,
  volumeDb,
} from './project';
import {
  BEATS_PER_BAR,
  DRUM_VOICES,
  INSERT_SLOTS,
  INSTRUMENT_IDS,
  PIANO_HIGH,
  PIANO_LOW,
  PIANO_ROWS,
  STEP_BEATS,
  STEPS_PER_BAR,
  TRACK_STYLES,
  uid,
  type AutomationLane,
  type AutomationPoint,
  type Clip,
  type DrumVoice,
  type InsertSlot,
  type InstrumentId,
  type MicAudio,
  type Note,
  type Project,
  type SavedProject,
  type SynthKind,
  type Track,
  type TrackKind,
} from './types';

type TransportState = 'stopped' | 'playing' | 'paused' | 'recording';
type EditorMode = 'draw' | 'erase';
type ToastKind = 'info' | 'success' | 'error';
type ScreenName = 'setup' | 'home' | 'studio' | 'settings';
type StudioPage = 'arrangement' | 'editor' | 'mixer' | 'browser' | 'project';
type FlTab = 'playlist' | 'rack' | 'piano' | 'mixer' | 'browser' | 'projects';

const VIEW_LABELS: Record<StudioPage, string> = {
  arrangement: 'Playlist',
  editor: 'Editor',
  mixer: 'Mixer',
  browser: 'Browser',
  project: 'Projects',
};

/** FL Studio-style transport and window preferences, kept on this device. */
const FL_PREFS_KEY = 'pocketprod-fl-prefs';

/** Landscape screens this short use the per-strip Inserts drawer instead of an inline rack. */
const SHORT_LANDSCAPE_QUERY = '(orientation: landscape) and (max-height: 560px)';

interface SaveResult {
  destination: 'folder' | 'download';
  path?: string;
  note?: string;
}

interface DirSoundEntry {
  id: string;
  folder: string;
  name: string;
  ext: string;
  fileHandle: DirFileHandle;
}

const DEFAULT_PAD_BY_FOLDER: Record<string, DrumVoice> = {
  Kicks: 'kick',
  '808s': 'kick',
  Snares: 'snare',
  'Claps & Percs': 'clap',
  'Hi-Hats': 'hat',
};

interface RecordingSession {
  recorder: MediaRecorder;
  chunks: Blob[];
  startBeat: number;
  startedAt: number;
  ctx: AudioContext;
  mimeType: string;
}

interface AutomationWriteSession {
  trackId: string;
  laneId: string;
  target: string;
  label: string;
  lastBeat: number;
  lastValue: number;
  lastAt: number;
  writtenIds: Set<string>;
  snapshot: string;
  snapshotPushed: boolean;
}

export class App {
  private project: Project;
  private engine: AudioEngine;
  private transport: TransportState = 'stopped';
  private currentBeat = 0;

  private selectedTrackId = 'drums';
  private selectedClipId: string | null = null;
  private selectedNoteId: string | null = null;
  private editorMode: EditorMode = 'draw';
  private editorPads = false;
  private padsState: PadsViewState = {
    root: 0,
    scale: 'Minor',
    chordMode: 'single',
    selectedPad: 0,
    stepRecord: true,
  };
  private arrTool: ArrangementTool = 'move';
  private arrZoom = 1;
  private autoOpenTracks = new Set<string>();
  private lastAutoTap: { laneId: string; pointId: string; at: number } | null = null;
  private autoWrite = false;
  private automationUndoStack: string[] = [];
  private automationRedoStack: string[] = [];
  private automationWrite: AutomationWriteSession | null = null;
  private faderDragTrackId: string | null = null;
  private panDragTrackId: string | null = null;
  private autoRedrawRaf: number | null = null;
  private arrPinch: { dist: number; zoom: number } | null = null;
  private arrPointers = new Map<number, { x: number; y: number }>();
  private trackMenuId: string | null = null;
  private padSamplePad: number | null = null;
  private pianoScrollTop = 0;

  private recording: RecordingSession | null = null;
  private startingRecording = false;
  private recordRequest = 0;
  private micStream: MediaStream | null = null;
  private exporting = false;

  // App layers: first-run setup, Home library and the Studio workspace.
  private screen: ScreenName = 'setup';
  private page: StudioPage = 'arrangement';
  private storage: StorageConfig | null = null;
  private home!: HomeScreen;
  private bootDraft: Project | null = null;
  private projectMeta: ProjectMeta = { albumId: null, coverId: null };
  private loop = true;
  private patternMode: 'pat' | 'song' = 'song';
  private metronomeOn = false;
  private rackDialDrag: { trackId: string; kind: 'volume' | 'pan'; pointerId: number; startX: number; startY: number; startValue: number; moved: boolean } | null = null;
  private armedTrackId: string | null = 'mic';
  private chMeterState = new Map<string, number>();

  // Sound Browser & Plugins page.
  private browserTarget: BrowserTarget = { trackId: 'drums', slotIndex: 0 };
  private browserTargetPicker: 'track' | 'slot' | null = null;
  private registryOpen = false;
  private insertRackOpen = false;
  private browserPresetCollapsed = new Set<string>();
  private insertsRestoreCtx: AudioContext | null = null;
  private browserBusy: string | null = null;
  private browserConfirm: string | null = null;
  private browserConfirmTimer: number | null = null;
  private browserRemoveArmed: string | null = null;
  private browserRemoveTimer: number | null = null;
  private rackOpen = new Set<string>();

  // Sound Browser: two roots (Stock Sounds and My Library), preview and sample loading.
  private browserTab: BrowserMainTab = 'sounds';
  private browserRoot: BrowserRoot = 'stock';
  private browserFolder: string | null = null;
  private browserSearch = '';
  private browserPadMode: SoundPadMode = 'auto';
  private previewId: string | null = null;
  private previewToken = 0;
  private addingFolder = false;
  private addFolderDraft = '';
  private addFolderError: string | null = null;
  private stockSamples: StockSampleRecord[] = [];
  private stockPromise: Promise<StockSampleRecord[]> | null = null;
  private stockProgress: { done: number; total: number } | null = null;
  private stockFromCache = false;
  private stockEpoch = 0;
  private libraryConfig: SoundLibraryConfig | null = null;
  private soundDirHandle: DirHandle | null = null;
  private libraryPermissionNeeded = false;
  private libraryLoading = false;
  private libraryBusy = false;
  private libraryError: string | null = null;
  private libraryEntries: DirSoundEntry[] = [];
  private libraryExtraFolders: string[] = [];
  private libraryRootLoaded = false;
  private virtualLibrary: VirtualLibraryData | null = null;

  // Settings screen, audio devices, microphone meter and screen wake lock.
  private settings: AppSettings = { ...DEFAULT_APP_SETTINGS };
  private settingsTab: SettingsTab = 'folders';
  private settingsReturn: 'home' | 'studio' = 'home';
  private settingsInputs: MediaDeviceInfo[] = [];
  private settingsOutputs: MediaDeviceInfo[] = [];
  private settingsOutputSupported = false;
  private settingsMicStream: MediaStream | null = null;
  private settingsMicSource: MediaStreamAudioSourceNode | null = null;
  private settingsMicAnalyser: AnalyserNode | null = null;
  private settingsMicMonitorGain: GainNode | null = null;
  private settingsMicBuffer: Float32Array<ArrayBuffer> | null = null;
  private settingsMicRaf: number | null = null;
  private settingsMicToken = 0;
  private settingsMicActive = false;
  private settingsMicError: string | null = null;
  private wakeLockSentinel: { release: () => Promise<void> } | null = null;
  private wakeStatus = 'Off';
  private wakeSupported = false;
  private clearCacheArmed = false;
  private clearCacheTimer: number | null = null;

  // Insert plugin pop-up (WAM 2.0).
  private fxState: { trackId: string; slotIndex: number } | null = null;
  private fxCatalog: WamCatalogEntry[] = [];
  private fxCatalogState: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  private pluginCategory = 'all';
  private pluginDownloaded: Record<string, { bytes: number; downloadedAt: number }> = {};
  private pluginDownloadProgress: Record<string, { loaded: number; total: number }> = {};
  private pluginDownloading: string[] = [];
  private favoritePlugins = new Set<string>();
  private wamSources: WamSourceStatus[] = [];
  private wamUpdatedAt = 0;
  private wamRefreshing = false;
  private fxError: string | null = null;
  private fxBusy: string | null = null;
  private fxUrlDraft = '';
  private fxSearch = '';
  private fxFolderOpen: Record<string, boolean> = {};
  private fxUrlOpen = false;
  private fxRemoveArmed = false;
  private fxGui: Element | null = null;
  private fxValues: WamParamValueMap = {};
  private fxLoadToken = 0;
  private fxPollTimer: number | null = null;
  private fxDraggingParam: string | null = null;

  // Built-in synth instrument window.
  private synthBackdropEl!: HTMLElement;
  private synthGuiMountEl!: HTMLElement;
  private synthTitleEl!: HTMLElement;
  private synthCloseEl!: HTMLButtonElement;
  private synthGui: Element | null = null;
  private synthRuntime: WamRuntime | null = null;
  private synthToken = 0;
  private synthTrackId: string | null = null;

  private autosaveTimer: number | null = null;
  private autosaveWarned = false;
  private frameRaf: number | null = null;
  // IndexedDB library writes are debounced and serialized so edits never block the UI.
  private librarySaveTimer: number | null = null;
  private librarySaveChain: Promise<void> = Promise.resolve();
  // Responsive layout engine state.
  private layoutKey = '';
  private resizeObserver: ResizeObserver | null = null;
  private layoutMedia: MediaQueryList | null = null;
  /** Explicit open/closed choice for each track's insert drawer in landscape; unset follows the default. */
  private insertsOpenChoice = new Map<string, boolean>();
  // Render memoization: skip rebuilding heavy markup when its inputs did not change.
  private arrSig = '';
  private mixerSig = '';
  private editorSig = '';
  private editorTabsSig = '';
  private channelMeters: { id: string; el: HTMLElement }[] = [];
  // Last values written by the animation loop (direct DOM updates, no re-renders).
  private lastPlayheadLeft = '';
  private lastPosState = '';
  private lastMeterL = -1;
  private lastMeterR = -1;
  private recTimerEl: HTMLElement | null = null;
  // Double-tap on a clip opens it in the Editor.
  private lastClipTap: { clipId: string; trackId: string; at: number } | null = null;
  private lastClipOpenAt = 0;
  private clearArmedUntil = 0;
  private clearArmTimer: number | null = null;
  private toastTimer: number | null = null;

  private meterL = 0;
  private meterR = 0;
  private limiterHoldUntil = 0;
  private limiterLit = false;

  private lastEditorStep = -2;
  private cursorCellsByStep: HTMLElement[][] = [];
  private cursorHeadsByStep: HTMLElement[][] = [];
  private cursorEl: HTMLElement | null = null;
  private lastPosText = '';
  private isScrubbing = false;
  private scrubBeat = 0;
  private pendingGridCleanup: (() => void) | null = null;

  // Elements used by the animation loop or by several features.
  private playheadEl!: HTMLElement;
  private arrPosEl!: HTMLElement;
  private posReadoutEl!: HTMLElement;
  private meterLEl!: HTMLElement;
  private meterREl!: HTMLElement;
  private limiterBadgeEl!: HTMLElement;
  private mixerPanelEl!: HTMLElement;
  private editorBodyEl!: HTMLElement;
  private editorToolsEl!: HTMLElement;
  private arrInnerEl!: HTMLElement;
  private arrScrollEl!: HTMLElement;
  private arrLabelsEl!: HTMLElement;
  private trackMenuEl!: HTMLElement;
  private padSampleInputEl!: HTMLInputElement;
  private arrSubEl!: HTMLElement;
  private rulerEl!: HTMLElement;
  private editorDotEl!: HTMLElement;
  private editorTrackEl!: HTMLElement;
  private editorModeEl!: HTMLElement;
  private lanesEl!: HTMLElement;
  private channelsEl!: HTMLElement;
  private saveStateEl!: HTMLElement;
  private saveStateTextEl!: HTMLElement;
  private toastEl!: HTMLElement;
  private fxBackdropEl!: HTMLElement;
  private fxWinEl!: HTMLElement;
  private projectNameEl!: HTMLInputElement;
  private bpmSliderEl!: HTMLInputElement;
  private bpmValueEl!: HTMLOutputElement;
  private setupScreenEl!: HTMLElement;
  private homeRootEl!: HTMLElement;
  private studioScreenEl!: HTMLElement;
  private studioPagesEl!: HTMLElement;
  private viewMenuEl!: HTMLElement;
  private viewMenuBtnEl!: HTMLButtonElement;
  private viewMenuLabelEl!: HTMLElement;
  private edTabsEl!: HTMLElement;
  private browserBodyEl!: HTMLElement;
  private browserPanelEl!: HTMLElement;
  private sbTargetBarEl!: HTMLElement;
  private sbSearchEl!: HTMLInputElement;
  private sbSearchClearEl!: HTMLButtonElement;
  private settingsScreenEl!: HTMLElement;
  private settingsBodyEl!: HTMLElement;
  private settingsTabsEl!: HTMLElement;
  private soundDirInputEl!: HTMLInputElement;
  private soundAudioInputEl!: HTMLInputElement;
  private metaNameEl!: HTMLInputElement;
  private metaBpmEl!: HTMLElement;
  private barsValueEl!: HTMLElement;
  private barsDecEl!: HTMLButtonElement;
  private barsIncEl!: HTMLButtonElement;
  private ppCoverImgEl!: HTMLImageElement;
  private ppAlbumSelectEl!: HTMLSelectElement;
  private ppStatsEl!: HTMLElement;
  private ppStorageNoteEl!: HTMLElement;
  private ppWavBtnEl!: HTMLButtonElement;
  private ppCoverInputEl!: HTMLInputElement;
  private importInputEl!: HTMLInputElement;

  constructor() {
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      event.preventDefault();
    });
    this.buildShell();
    this.homeRootEl = this.el('homeScreen');
    this.home = new HomeScreen(this.homeRootEl, {
      openProject: (entry) => void this.openEntry(entry),
      newProject: (albumId) => this.createNewProject(albumId),
      importJson: () => this.importInputEl.click(),
      openSettings: () => this.openSettings('home'),
      toast: (message, kind) => this.showToast(message, kind ?? 'info'),
    });
    this.cacheElements();
    const draft = loadDraft();
    this.bootDraft = draft;
    const initial = draft ?? createDefaultProject();
    this.project = initial;
    this.resetSelection(initial);
    this.engine = new AudioEngine(initial);
    this.settings = loadAppSettings();
    this.loadFlPrefs();
    this.libraryConfig = loadSoundLibraryConfig();
    this.engine.setLatencyMode(this.settings.latencyMode);
    this.engine.setMetronomeVolume(this.settings.metronomeVolume);
    try {
      this.wakeSupported = 'wakeLock' in navigator;
    } catch {
      this.wakeSupported = false;
    }
    this.wakeStatus = !this.wakeSupported ? 'Not supported' : this.settings.wakeLock ? 'Starting…' : 'Off';
    this.bindEvents();
    this.initLayoutEngine();
    this.renderAll();
    this.updateAutomationHistoryButtons();
    this.setSaveState('Autosave ready', 'ok');
    this.requestFrame();
    window.addEventListener('pagehide', () => {
      this.stopPreview();
      this.stopSettingsMic();
      this.releaseMicStream();
      void this.flushAutosave();
      void this.persistCurrent();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        void this.flushAutosave();
        void this.persistCurrent();
      } else if (this.settings.wakeLock && !this.wakeLockSentinel) {
        void this.acquireWakeLock();
      }
    });
    void this.boot();
  }

  private el<T extends HTMLElement>(id: string): T {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing #${id}`);
    return node as T;
  }

  private cacheElements(): void {
    this.playheadEl = this.el('playhead');
    this.arrPosEl = this.el('arrPos');
    this.posReadoutEl = this.el('posReadout');
    this.meterLEl = this.el('meterL');
    this.meterREl = this.el('meterR');
    this.limiterBadgeEl = this.el('limiterBadge');
    this.mixerPanelEl = this.el('mixerPanel');
    this.editorBodyEl = this.el('editorBody');
    this.editorToolsEl = this.el('editorTools');
    this.arrInnerEl = this.el('arrInner');
    this.arrInnerEl.dataset.arrTool = this.arrTool;
    this.arrScrollEl = this.el('arrScroll');
    this.arrLabelsEl = this.el('arrLabels');
    this.trackMenuEl = this.el('trackMenu');
    this.padSampleInputEl = this.el<HTMLInputElement>('padSampleInput');
    this.arrSubEl = this.el('arrSub');
    this.rulerEl = this.el('ruler');
    this.editorDotEl = this.el('editorDot');
    this.editorTrackEl = this.el('editorTrack');
    this.editorModeEl = this.el('editorMode');
    this.lanesEl = this.el('lanes');
    this.channelsEl = this.el('channels');
    this.saveStateEl = this.el('saveState');
    this.saveStateTextEl = this.el('saveStateText');
    this.toastEl = this.el('toast');
    this.fxBackdropEl = this.el('fxBackdrop');
    this.fxWinEl = this.el('fxWin');
    this.synthBackdropEl = this.el('synthBackdrop');
    this.synthGuiMountEl = this.el('synthGuiMount');
    this.synthTitleEl = this.el('synthTitle');
    this.synthCloseEl = this.el<HTMLButtonElement>('synthClose');
    this.projectNameEl = this.el<HTMLInputElement>('projectName');
    this.bpmSliderEl = this.el<HTMLInputElement>('bpmSlider');
    this.bpmValueEl = this.el<HTMLOutputElement>('bpmValue');
    this.setupScreenEl = this.el('setupScreen');
    this.studioScreenEl = this.el('studioScreen');
    this.studioPagesEl = this.el('studioPages');
    this.viewMenuEl = this.el('viewMenu');
    this.viewMenuBtnEl = this.el<HTMLButtonElement>('viewMenuBtn');
    this.viewMenuLabelEl = this.el('viewMenuLabel');
    this.edTabsEl = this.el('edTabs');
    this.browserBodyEl = this.el('browserBody');
    this.browserPanelEl = this.el('browserPanel');
    this.sbTargetBarEl = this.el('sbTargetBar');
    this.sbSearchEl = this.el<HTMLInputElement>('sbSearch');
    this.sbSearchClearEl = this.el<HTMLButtonElement>('sbSearchClear');
    this.settingsScreenEl = this.el('settingsScreen');
    this.settingsBodyEl = this.el('settingsBody');
    this.settingsTabsEl = this.el('settingsTabs');
    this.soundDirInputEl = this.el<HTMLInputElement>('soundDirInput');
    this.soundAudioInputEl = this.el<HTMLInputElement>('soundAudioInput');
    this.metaNameEl = this.el<HTMLInputElement>('metaName');
    this.metaBpmEl = this.el('metaBpm');
    this.barsValueEl = this.el('barsValue');
    this.barsDecEl = this.el<HTMLButtonElement>('barsDec');
    this.barsIncEl = this.el<HTMLButtonElement>('barsInc');
    this.ppCoverImgEl = this.el<HTMLImageElement>('ppCoverImg');
    this.ppAlbumSelectEl = this.el<HTMLSelectElement>('ppAlbumSelect');
    this.ppStatsEl = this.el('ppStats');
    this.ppStorageNoteEl = this.el('ppStorageNote');
    this.ppWavBtnEl = this.el<HTMLButtonElement>('ppWavBtn');
    this.ppCoverInputEl = this.el<HTMLInputElement>('ppCoverInput');
    this.importInputEl = this.el<HTMLInputElement>('importInput');
  }

  private buildShell(): void {
    const root = document.getElementById('app');
    if (!root) throw new Error('Missing #app');
    root.innerHTML = `
      <section class="screen setup-screen" id="setupScreen" hidden>
        <div class="setup-card">
          <div class="setup-brand">
            <span class="brand-mark brand-mark--lg" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="brand-name brand-name--xl">PocketProd<span class="brand-dot">.</span></span>
          </div>
          <span class="setup-kicker">Pocket studio · unlimited tracks · beats, synths, mic</span>
          <h1>Welcome to your pocket studio</h1>
          <p class="setup-lead">Set where your songs export. WAV mixes and JSON backups save to a folder you choose. Projects, albums and covers stay on this device for offline use.</p>
          <div class="setup-actions">
            <button type="button" class="btn btn--accent btn--lg" id="setupChooseBtn">${icon('folder', 18)}<span>Set Exports Folder</span></button>
            <button type="button" class="btn btn--ghost btn--lg" id="setupSkipBtn">Skip / Use Browser Storage</button>
          </div>
          <div class="setup-step"><span class="setup-step-num">1</span><span><strong>Set Exports Folder</strong>WAV and JSON files save to <code>Exports</code> and <code>Projects</code> inside that folder.</span></div>
          <div class="setup-library">
            <div class="setup-library-text">
              <strong>${icon('music', 15)}<span>My Library (Custom Sounds)</span><em>Optional</em></strong>
              <span id="setupLibraryNote">Choose a folder for your own .wav, .mp3 and .ogg samples. Empty Kicks, 808s, Snares, Hi-Hats, Claps &amp; Percs and FX &amp; Risers subfolders are created automatically.</span>
            </div>
            <button type="button" class="btn btn--soft" id="setupSoundBtn">${icon('folderPlus', 15)}<span>Choose My Library folder</span></button>
          </div>
          <p class="setup-note" id="setupNote">On phones and tablets that block folder access, PocketProd. uses IndexedDB and normal browser downloads instead.</p>
          <div class="setup-features">
            <div class="setup-feature">${icon('download', 17)}<span><strong>Exports</strong>WAV and JSON files save to <code>Exports</code> and <code>Projects</code> inside your folder.</span></div>
            <div class="setup-feature">${icon('disc', 17)}<span><strong>Offline library</strong>Projects, albums and covers are saved in IndexedDB.</span></div>
            <div class="setup-feature">${icon('sliders', 17)}<span><strong>Change later</strong>Pick folders and audio devices in Settings.</span></div>
          </div>
        </div>
      </section>

      <section class="screen home-screen" id="homeScreen" hidden></section>

      <section class="screen studio-screen" id="studioScreen" hidden>
        <div class="studio-shell">
          <header class="studio-bar fl-topbar">
            <button type="button" class="bar-btn bar-btn--home bar-brand" id="homeBtn" title="Home / Projects (H)" aria-label="Back to Home">
              <b class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></b>
              <span class="brand-word">PocketProd<span class="brand-dot">.</span></span>
            </button>
            <div class="fl-mode" role="group" aria-label="Play mode">
              <button type="button" class="fl-mode-btn" id="patModeBtn" data-mode="pat" aria-pressed="false" title="Pattern mode: loop the selected clip or the current bar">PAT</button>
              <button type="button" class="fl-mode-btn is-on" id="songModeBtn" data-mode="song" aria-pressed="true" title="Song mode: play the whole playlist">SONG</button>
            </div>
            <div class="bar-transport" role="group" aria-label="Transport controls">
              <button type="button" class="tbtn tbtn--play" id="playBtn" title="Play or pause (Space)"></button>
              <button type="button" class="tbtn tbtn--stop" id="stopBtn" title="Stop and return to bar 1" aria-label="Stop">${icon('stop', 15)}<span>Stop</span></button>
              <button type="button" class="tbtn tbtn--rec" id="recBtn" title="Record microphone (R)"></button>
              <button type="button" class="tbtn tbtn--loop is-on" id="loopBtn" title="Loop playback" aria-pressed="true" aria-label="Loop">${icon('loop', 16)}<span>Loop</span></button>
              <button type="button" class="tbtn tbtn--metro" id="metroBtn" title="Metronome: click on every beat" aria-pressed="false" aria-label="Metronome">${icon('metro', 15)}<span class="tbtn-metro-label">Metro</span></button>
              <button type="button" class="tbtn tbtn--write" id="autoWriteBtn" title="Auto Write: record fader, pan and plugin knob moves into automation lanes (W)" aria-pressed="false" aria-label="Auto Write automation"><span class="tbtn-w">W</span><span>Write</span></button>
            </div>
            <div class="fl-lcd" role="group" aria-label="Tempo and position display">
              <div class="lcd-row lcd-bpm">
                <span class="lcd-tag">BPM</span>
                <button type="button" class="lcd-step" id="bpmDec" aria-label="Decrease tempo">−</button>
                <output id="bpmValue" for="bpmSlider">112</output>
                <button type="button" class="lcd-step" id="bpmInc" aria-label="Increase tempo">+</button>
              </div>
              <div class="lcd-row lcd-time">
                <span class="pos-dot" aria-hidden="true"></span>
                <span class="arr-pos" id="arrPos" title="Bar : Beat : Tick"><span id="posReadout">001:01:000</span></span>
              </div>
            </div>
            <div class="bar-title">
              <input id="projectName" class="project-name" type="text" maxlength="28" value="" aria-label="Project name" spellcheck="false" autocomplete="off" />
            </div>
            <div class="view-menu-wrap">
              <button type="button" class="view-btn" id="viewMenuBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="viewMenu" title="Windows and Settings">${icon('layers', 17)}<span id="viewMenuLabel">Playlist</span>${icon('chevronDown', 15)}</button>
              <div class="view-menu" id="viewMenu" role="menu" aria-label="Studio views" hidden>
                <button type="button" class="view-item is-active" role="menuitem" data-view="arrangement">${icon('grid', 19)}<span class="view-item-text"><strong>Playlist</strong><small>Timeline, clips and track headers</small></span></button>
                <button type="button" class="view-item" role="menuitem" data-view="editor">${icon('piano', 19)}<span class="view-item-text"><strong>Channel Rack / Piano Roll</strong><small>Step sequencer, pads and piano roll</small></span></button>
                <button type="button" class="view-item" role="menuitem" data-view="mixer">${icon('fader', 19)}<span class="view-item-text"><strong>Mixer</strong><small>Faders, pan, meters and insert FX</small></span></button>
                <button type="button" class="view-item" role="menuitem" data-view="browser">${icon('disc', 19)}<span class="view-item-text"><strong>Browser</strong><small>Stock sounds, My Library, plugins</small></span></button>
                <button type="button" class="view-item" role="menuitem" data-view="project">${icon('home', 19)}<span class="view-item-text"><strong>Projects</strong><small>Cover, album, shortcuts, WAV and JSON</small></span></button>
                <button type="button" class="view-item view-item--settings" role="menuitem" data-view="settings">${icon('settings', 19)}<span class="view-item-text"><strong>Settings</strong><small>Folders, audio, recording and screen</small></span></button>
              </div>
            </div>
          </header>
          <nav class="fl-tabs" id="flTabs" role="tablist" aria-label="Studio windows">
            <button type="button" class="fl-tab is-active" role="tab" data-fl-tab="playlist" aria-selected="true" title="Playlist (Arrangement)">${icon('grid', 15)}<span>Playlist</span></button>
            <button type="button" class="fl-tab" role="tab" data-fl-tab="rack" aria-selected="false" title="Channel Rack: step sequencer and 16 pads">${icon('sliders', 15)}<span>Channel Rack</span></button>
            <button type="button" class="fl-tab" role="tab" data-fl-tab="piano" aria-selected="false" title="Piano Roll">${icon('piano', 15)}<span>Piano Roll</span></button>
            <button type="button" class="fl-tab" role="tab" data-fl-tab="mixer" aria-selected="false" title="Mixer and insert FX rack">${icon('fader', 15)}<span>Mixer</span></button>
            <button type="button" class="fl-tab" role="tab" data-fl-tab="browser" aria-selected="false" title="Browser: sounds and plugins">${icon('disc', 15)}<span>Browser</span></button>
            <button type="button" class="fl-tab" role="tab" data-fl-tab="projects" aria-selected="false" title="Home and project settings">${icon('home', 15)}<span>Projects</span></button>
          </nav>

          <main class="studio-pages" id="studioPages">
            <section class="page page--arrangement is-active" data-page="arrangement" aria-label="Arrangement">
              <div class="page-head arr-toolsbar">
                <div class="arr-id"><span class="panel-kicker">Arrangement</span><span class="page-sub" id="arrSub"></span></div>
                <div class="arr-tools" role="group" aria-label="Arrangement actions">
                  <div class="add-track-wrap">
                    <button type="button" class="chip-btn chip-btn--accent" id="addTrackBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="addTrackMenu">${icon('plus', 14)}<span>Add Track</span></button>
                    <div class="add-track-menu" id="addTrackMenu" role="menu" aria-label="Track type" hidden>
                      <button type="button" role="menuitem" data-add-track="drums">${icon('grid', 14)}<span>Drum Track</span></button>
                      <button type="button" role="menuitem" data-add-track="bass">${icon('piano', 14)}<span>Bass Track</span></button>
                      <button type="button" role="menuitem" data-add-track="lead">${icon('piano', 14)}<span>Lead Synth Track</span></button>
                      <button type="button" role="menuitem" data-add-track="mic">${icon('mic', 14)}<span>Audio / Mic Track</span></button>
                    </div>
                  </div>
                  ${arrangementToolsMarkup('move')}
                  <div class="arr-history" role="group" aria-label="Automation history">
                    <button type="button" class="chip-btn" id="autoUndoBtn" disabled title="Undo automation edit (Ctrl+Z)">Undo</button>
                    <button type="button" class="chip-btn" id="autoRedoBtn" disabled title="Redo automation edit (Ctrl+Shift+Z)">Redo</button>
                  </div>
                  <button type="button" class="chip-btn" id="addClipBtn">${icon('plus', 14)}<span>Clip</span></button>
                  <button type="button" class="chip-btn" id="dupClipBtn">${icon('copy', 14)}<span>Duplicate</span></button>
                  <button type="button" class="chip-btn chip-btn--danger" id="delClipBtn">${icon('trash', 14)}<span>Delete</span></button>
                  <div class="arr-zoom" role="group" aria-label="Timeline zoom">
                    <button type="button" class="chip-btn" id="arrZoomOut" aria-label="Zoom out" title="Zoom out">−</button>
                    <button type="button" class="chip-btn" id="arrZoomFit" title="Fit timeline to screen">Fit</button>
                    <button type="button" class="chip-btn" id="arrZoomIn" aria-label="Zoom in" title="Zoom in">+</button>
                  </div>
                </div>
              </div>
              <div class="arr-body panel">
                <div class="arr-labels" id="arrLabels"></div>
                <div class="arr-scroll" id="arrScroll">
                  <div class="arr-inner" id="arrInner">
                    <div class="ruler" id="ruler" title="Tap or drag to move the playhead"></div>
                    <div class="lanes" id="lanes"></div>
                    <div class="playhead" id="playhead" aria-hidden="true"><span class="playhead-cap"></span></div>
                  </div>
                </div>
                <div class="arr-extend" id="arrExtend" role="group" aria-label="Extend timeline">
                  <button type="button" class="chip-btn" data-bars-add="4">+4 Bars</button>
                  <button type="button" class="chip-btn" data-bars-add="8">+8 Bars</button>
                </div>
              </div>
            </section>

            <section class="page page--editor" data-page="editor" aria-label="Editor">
              <div class="ed-tabs" id="edTabs" role="group" aria-label="Choose track to edit"></div>
              <section class="panel editor">
                <div class="panel-head editor-head">
                  <div class="editor-id">
                    <span class="track-dot" id="editorDot"></span>
                    <span class="editor-track" id="editorTrack">Drums</span>
                    <span class="editor-mode" id="editorMode">Step sequencer</span>
                  </div>
                  <div class="editor-tools" id="editorTools"></div>
                </div>
                <div class="editor-body editor-body--drums" id="editorBody"></div>
              </section>
            </section>

            <section class="page page--mixer" data-page="mixer" aria-label="Mixer and FX rack">
              <section class="panel mixer" id="mixerPanel">
                <div class="panel-head mixer-head">
                  <span class="panel-kicker">Mixer &amp; FX Rack</span>
                  <span class="page-sub">Tap an insert slot to load or edit a plugin</span>
                  <span class="limiter-badge" id="limiterBadge" title="The master limiter and soft clipper stop loud peaks from clipping the output"><span class="limiter-led"></span>Limiter</span>
                </div>
                <div class="mixer-body">
                  <div class="channels" id="channels"></div>
                  <div class="master" aria-label="Master output meter">
                    <span class="master-label">Master</span>
                    <div class="master-meter" aria-hidden="true">
                      <div class="meter-bar"><i id="meterL"></i></div>
                      <div class="meter-bar"><i id="meterR"></i></div>
                    </div>
                    <span class="master-ceiling" title="Output ceiling of the master soft clipper">-0.4 dB</span>
                  </div>
                </div>
              </section>
            </section>

            <section class="page page--browser" data-page="browser" aria-label="Sound browser and plugins">
              <section class="panel browser-panel" id="browserPanel" data-tab="sounds">
                <div class="sb-header">
                  <div class="sb-title-row">
                    <div class="sb-title-text">
                      <span class="panel-kicker">Sound Browser &amp; Plugins</span>
                      <span class="page-sub" id="sbSub">Preview sounds, then load them into your track</span>
                    </div>
                    <div class="sb-main-tabs" role="tablist" aria-label="Browser section">
                      <button type="button" class="sb-main-tab is-active" role="tab" aria-selected="true" data-sb-tab="sounds">Sounds</button>
                      <button type="button" class="sb-main-tab" role="tab" aria-selected="false" data-sb-tab="plugins">Plugins</button>
                    </div>
                  </div>
                  <div class="sb-search" id="sbSearchWrap">
                    <span class="sb-search-icon">${icon('search', 17)}</span>
                    <input id="sbSearch" class="sb-search-input" type="search" placeholder="Search sounds and folders…" autocomplete="off" spellcheck="false" aria-label="Search sounds" />
                    <button type="button" class="sb-search-clear" id="sbSearchClear" aria-label="Clear search" hidden>${icon('x', 15)}</button>
                  </div>
                  <div class="sb-root-tabs" id="sbRootTabs" role="tablist" aria-label="Sound library">
                    <button type="button" class="sb-root-tab is-active" role="tab" aria-selected="true" data-sb-root="stock">${icon('disc', 15)}<span>Stock Sounds</span></button>
                    <button type="button" class="sb-root-tab" role="tab" aria-selected="false" data-sb-root="library">${icon('folder', 15)}<span>My Library</span></button>
                    <button type="button" class="sb-root-tab" role="tab" aria-selected="false" data-sb-root="kits">${icon('grid', 15)}<span>Drum Kits</span></button>
                  </div>
                  <div class="sb-target-bar" id="sbTargetBar"></div>
                </div>
                <div class="browser-scroll browser-scroll--sounds" id="browserBody"></div>
              </section>
            </section>

            <section class="page page--project" data-page="project" aria-label="Project and export">
              <div class="project-page-scroll">
                <div class="pp-grid">
                  <section class="pp-card pp-card--art">
                    <h3>Cover &amp; album</h3>
                    <div class="pp-cover-row">
                      <button type="button" class="pp-cover" id="ppCoverBtn" title="Change cover" aria-label="Change project cover">
                        <img id="ppCoverImg" alt="" draggable="false" />
                        <span class="pp-cover-badge">${icon('image', 15)}<span>Change</span></span>
                      </button>
                      <div class="pp-cover-actions">
                        <div class="pp-btn-row">
                          <button type="button" class="btn btn--soft btn--sm" id="ppCoverUpload">${icon('upload', 15)}<span>Upload cover</span></button>
                          <button type="button" class="btn btn--ghost btn--sm" id="ppCoverRemove">Remove cover</button>
                        </div>
                        <label class="field-label" for="ppAlbumSelect">Album / playlist</label>
                        <select id="ppAlbumSelect" class="select"></select>
                        <span class="page-sub">Group this song with others on the Home page.</span>
                      </div>
                    </div>
                  </section>

                  <section class="pp-card">
                    <h3>Project details</h3>
                    <label class="field-label" for="metaName">Title</label>
                    <input id="metaName" class="text-input" type="text" maxlength="28" value="" aria-label="Project title" spellcheck="false" autocomplete="off" />
                    <label class="field-label" for="bpmSlider">Tempo <span class="pp-inline-value" id="metaBpm">112</span> BPM</label>
                    <input id="bpmSlider" class="pp-range" type="range" min="60" max="180" step="1" value="112" aria-label="Tempo in beats per minute" />
                    <div class="pp-field-row">
                      <div>
                        <span class="field-label">Bars</span>
                        <div class="stepper">
                          <button type="button" class="step-btn" id="barsDec" aria-label="Fewer bars">−</button>
                          <span class="stepper-value" id="barsValue">8</span>
                          <button type="button" class="step-btn" id="barsInc" aria-label="More bars">+</button>
                        </div>
                      </div>
                    </div>
                    <dl class="pp-stats" id="ppStats"></dl>
                  </section>

                  <section class="pp-card pp-card--export">
                    <h3>Export &amp; backup</h3>
                    <p class="pp-storage" id="ppStorageNote"></p>
                    <button type="button" class="btn btn--accent btn--lg pp-wide" id="ppWavBtn">${icon('download', 18)}<span>Export WAV</span></button>
                    <button type="button" class="btn btn--soft pp-wide" id="ppJsonBtn">${icon('save', 16)}<span>Download JSON backup</span></button>
                    <div class="pp-btn-row">
                      <button type="button" class="btn btn--ghost btn--sm" id="ppImportBtn">${icon('upload', 15)}<span>Import JSON</span></button>
                      <button type="button" class="btn btn--ghost btn--sm" id="ppStorageBtn">${icon('folder', 15)}<span>Change storage folder</span></button>
                    </div>
                    <span class="page-sub">WAV export renders the song offline, including insert plugins.</span>
                  </section>

                  <section class="pp-card pp-card--keys">
                    <h3>Shortcuts cheat-sheet</h3>
                    <div class="cheat-grid">
                      <div class="cheat-item"><span class="cheat-keys"><kbd>Space</kbd></span><span>Play or stop</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>←</kbd><kbd>→</kbd></span><span>Move playhead by one step</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>Shift</kbd><kbd>←</kbd><kbd>→</kbd></span><span>Move playhead by one bar</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>↑</kbd><kbd>↓</kbd></span><span>Select previous or next track</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>1</kbd>–<kbd>4</kbd></span><span>Select Drums, Bass, Lead or Mic</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>Home</kbd></span><span>Return playhead to bar 1</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>R</kbd></span><span>Record or finish mic take</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>M</kbd></span><span>Mute selected track</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>S</kbd></span><span>Solo selected track</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>E</kbd></span><span>Switch piano roll draw / erase</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>+</kbd><kbd>−</kbd></span><span>Tempo up or down by 1 BPM</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>Delete</kbd></span><span>Delete selected note</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>H</kbd></span><span>Back to Home</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>Ctrl</kbd><kbd>S</kbd></span><span>Save project now</span></div>
                      <div class="cheat-item"><span class="cheat-keys"><kbd>Esc</kbd></span><span>Close menu or plugin window</span></div>
                    </div>
                  </section>
                </div>
              </div>
            </section>
          </main>

          <footer class="statusbar">
            <div class="shortcut-hints" aria-label="Keyboard shortcuts">
              <span><kbd>Space</kbd> Play / Stop</span>
              <span><kbd>←</kbd><kbd>→</kbd> Beat</span>
              <span><kbd>R</kbd> Record</span>
              <span><kbd>H</kbd> Home</span>
              <span><kbd>Ctrl</kbd>+<kbd>S</kbd> Save</span>
            </div>
            <div class="save-state" id="saveState" data-state="ok"><span class="save-state-dot"></span><span id="saveStateText">Autosave ready</span></div>
          </footer>
        </div>
      </section>

      <section class="screen settings-screen" id="settingsScreen" hidden aria-label="Settings">
        <div class="settings-shell">
          <header class="settings-top">
            <button type="button" class="icon-btn settings-back" id="settingsBackBtn" aria-label="Back" title="Back">${icon('arrowLeft', 19)}</button>
            <div class="settings-title">
              <span class="panel-kicker">PocketProd<span class="brand-dot">.</span></span>
              <h1>Settings</h1>
            </div>
          </header>
          <nav class="settings-tabs" id="settingsTabs" role="tablist" aria-label="Settings sections">
            <button type="button" class="settings-tab is-active" role="tab" aria-selected="true" data-settings-tab="folders">Folders &amp; Storage</button>
            <button type="button" class="settings-tab" role="tab" aria-selected="false" data-settings-tab="audio" tabindex="-1">Audio I/O &amp; Engine</button>
            <button type="button" class="settings-tab" role="tab" aria-selected="false" data-settings-tab="recording" tabindex="-1">Recording &amp; Metronome</button>
            <button type="button" class="settings-tab" role="tab" aria-selected="false" data-settings-tab="general" tabindex="-1">General &amp; Screen</button>
          </nav>
          <div class="settings-body" id="settingsBody"></div>
        </div>
      </section>

      <div class="toast" id="toast" role="status" aria-live="polite"></div>
      <div class="fx-backdrop" id="fxBackdrop" hidden>
        <section class="fx-win" id="fxWin" role="dialog" aria-modal="true" aria-label="Insert plugin window"></section>
      </div>
      <div class="fx-backdrop synth-backdrop" id="synthBackdrop" hidden>
        <section class="fx-win synth-win" role="dialog" aria-modal="true" aria-label="Synth instrument window">
          <header class="fx-head">
            <div class="fx-heading">
              <span class="fx-title">Synth</span>
              <span class="fx-plugin" id="synthTitle">Instrument</span>
            </div>
            <div class="fx-head-btns">
              <button type="button" class="icon-btn fx-close" id="synthClose" aria-label="Close synth window" title="Close (Esc)">${icon('x', 16)}</button>
            </div>
          </header>
          <div class="synth-gui-scroll" id="synthGuiMount"></div>
        </section>
      </div>
      <div class="track-menu" id="trackMenu" role="dialog" aria-label="Track options" hidden></div>
      <input type="file" id="importInput" accept=".json,application/json" hidden />
      <input type="file" id="ppCoverInput" accept="image/*" hidden />
      <input type="file" id="soundDirInput" webkitdirectory multiple hidden />
      <input type="file" id="soundAudioInput" accept="audio/*" multiple hidden />
      <input type="file" id="padSampleInput" accept="audio/*" hidden />
    `;
  }

  private bindEvents(): void {
    this.el('setupChooseBtn').addEventListener('click', () => void this.onChooseFolder(true));
    this.el('setupSoundBtn').addEventListener('click', () => void this.onPickSoundLibraryFolder());
    this.el('setupSkipBtn').addEventListener('click', () => this.onSkipSetup());
    this.el('homeBtn').addEventListener('click', () => void this.goHome());
    this.el('playBtn').addEventListener('click', () => void this.togglePlayButton());
    this.el('stopBtn').addEventListener('click', () => this.stopAll());
    this.el('recBtn').addEventListener('click', () => void this.toggleRecord());
    this.el('loopBtn').addEventListener('click', () => this.toggleLoop());
    this.el('autoWriteBtn').addEventListener('click', () => this.toggleAutoWrite());
    this.el('patModeBtn').addEventListener('click', () => this.setPatternMode('pat'));
    this.el('songModeBtn').addEventListener('click', () => this.setPatternMode('song'));
    this.el('metroBtn').addEventListener('click', () => this.toggleMetronome());
    this.el('flTabs').addEventListener('click', (event) => {
      const btn = (event.target as Element).closest<HTMLElement>('[data-fl-tab]');
      if (btn?.dataset.flTab) this.openFlTab(btn.dataset.flTab as FlTab);
    });
    this.el('autoUndoBtn').addEventListener('click', () => this.undoAutomation());
    this.el('autoRedoBtn').addEventListener('click', () => this.redoAutomation());
    window.addEventListener('pointerup', () => this.finishAutomationWrite());
    window.addEventListener('pointercancel', () => this.finishAutomationWrite());
    this.el('bpmDec').addEventListener('click', () => this.setBpm(this.project.bpm - 1));
    this.el('bpmInc').addEventListener('click', () => this.setBpm(this.project.bpm + 1));
    this.el('addClipBtn').addEventListener('click', () => this.addClip());
    this.el('dupClipBtn').addEventListener('click', () => this.duplicateClip());
    this.el('delClipBtn').addEventListener('click', () => this.deleteClip());
    this.el('addTrackBtn').addEventListener('click', (event) => {
      event.stopPropagation();
      this.toggleAddTrackMenu();
    });
    this.el('addTrackMenu').addEventListener('click', (event) => {
      const btn = (event.target as Element).closest<HTMLElement>('[data-add-track]');
      const kind = btn?.dataset.addTrack as TrackKind | undefined;
      if (kind === 'drums' || kind === 'bass' || kind === 'lead' || kind === 'mic') this.addTrack(kind);
    });
    this.el('arrZoomOut').addEventListener('click', () => this.setArrZoom(this.arrZoom / 1.25));
    this.el('arrZoomIn').addEventListener('click', () => this.setArrZoom(this.arrZoom * 1.25));
    this.el('arrZoomFit').addEventListener('click', () => this.fitArrangementZoom());
    this.el('arrExtend').addEventListener('click', (event) => {
      const btn = (event.target as Element).closest<HTMLElement>('[data-bars-add]');
      const amount = Number(btn?.dataset.barsAdd);
      if (amount === 4 || amount === 8) this.addBars(amount);
    });
    this.arrScrollEl.addEventListener('scroll', () => {
      if (this.arrLabelsEl.scrollTop !== this.arrScrollEl.scrollTop) this.arrLabelsEl.scrollTop = this.arrScrollEl.scrollTop;
    });
    this.arrLabelsEl.addEventListener('scroll', () => {
      if (this.arrScrollEl.scrollTop !== this.arrLabelsEl.scrollTop) this.arrScrollEl.scrollTop = this.arrLabelsEl.scrollTop;
    });
    this.arrScrollEl.addEventListener(
      'wheel',
      (event) => {
        if (!event.ctrlKey && !event.metaKey) return;
        event.preventDefault();
        const factor = Math.exp(-event.deltaY * 0.0022);
        this.setArrZoom(this.arrZoom * factor, event.clientX);
      },
      { passive: false },
    );
    this.arrScrollEl.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch') return;
      this.arrPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    });
    this.arrScrollEl.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'touch' || !this.arrPointers.has(event.pointerId)) return;
      this.arrPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const points = [...this.arrPointers.values()];
      if (points.length !== 2) return;
      const dx = points[0].x - points[1].x;
      const dy = points[0].y - points[1].y;
      const dist = Math.hypot(dx, dy);
      const midX = (points[0].x + points[1].x) / 2;
      if (!this.arrPinch) {
        this.arrPinch = { dist: Math.max(1, dist), zoom: this.arrZoom };
        return;
      }
      this.setArrZoom(this.arrPinch.zoom * (dist / this.arrPinch.dist), midX);
    });
    const endArrPointer = (event: PointerEvent): void => {
      if (event.pointerType !== 'touch') return;
      this.arrPointers.delete(event.pointerId);
      if (this.arrPointers.size < 2) this.arrPinch = null;
    };
    this.arrScrollEl.addEventListener('pointerup', endArrPointer);
    this.arrScrollEl.addEventListener('pointercancel', endArrPointer);
    this.trackMenuEl.addEventListener('input', (event) => this.onTrackMenuInput(event));
    this.trackMenuEl.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeTrackMenu();
      } else if (event.key === 'Enter' && (event.target as HTMLElement).id === 'trackMenuName') {
        event.preventDefault();
        (event.target as HTMLElement).blur();
      }
    });
    this.trackMenuEl.addEventListener('click', (event) => this.onTrackMenuClick(event));
    this.padSampleInputEl.addEventListener('change', (event) => void this.onPadSampleFile(event));
    this.el('arrToolSeg').addEventListener('click', (event) => {
      const btn = (event.target as Element).closest<HTMLElement>('[data-arr-tool]');
      if (!btn?.dataset.arrTool) return;
      this.setArrTool(btn.dataset.arrTool as ArrangementTool);
    });

    this.viewMenuBtnEl.addEventListener('click', (event) => {
      event.stopPropagation();
      this.toggleViewMenu();
    });
    this.viewMenuEl.addEventListener('click', (event) => {
      const btn = (event.target as Element).closest<HTMLElement>('[data-view]');
      if (!btn?.dataset.view) return;
      if (btn.dataset.view === 'settings') {
        this.openSettings('studio');
        return;
      }
      this.setPage(btn.dataset.view as StudioPage);
    });
    document.addEventListener('pointerdown', (event) => {
      const target = event.target as Node;
      if (!this.viewMenuEl.hidden && !this.viewMenuEl.contains(target) && !this.viewMenuBtnEl.contains(target)) {
        this.closeViewMenu();
      }
      const addMenu = document.getElementById('addTrackMenu');
      const addBtn = document.getElementById('addTrackBtn');
      if (addMenu && !addMenu.hidden && !addMenu.contains(target) && !addBtn?.contains(target)) this.closeAddTrackMenu();
      if (!this.trackMenuEl.hidden && !this.trackMenuEl.contains(target)) this.closeTrackMenu();
      const targetEl = event.target instanceof Element ? event.target : null;
      if (this.browserTargetPicker !== null && (!targetEl || !targetEl.closest('.sb-target-picker'))) {
        this.browserTargetPicker = null;
        if (this.screen === 'studio' && this.page === 'browser' && this.browserTab === 'plugins') this.renderBrowser();
      }
    });

    this.bpmSliderEl.addEventListener('input', () => this.setBpm(parseInt(this.bpmSliderEl.value, 10)));
    this.projectNameEl.addEventListener('input', () => {
      this.project.name = this.projectNameEl.value.slice(0, 28);
      if (document.activeElement !== this.metaNameEl) this.metaNameEl.value = this.project.name;
      this.markDirty();
    });
    this.projectNameEl.addEventListener('blur', () => this.finishProjectNameEdit());
    this.projectNameEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault();
        this.projectNameEl.blur();
      }
    });
    this.metaNameEl.addEventListener('input', () => {
      this.project.name = this.metaNameEl.value.slice(0, 28);
      if (document.activeElement !== this.projectNameEl) this.projectNameEl.value = this.project.name;
      this.markDirty();
    });
    this.metaNameEl.addEventListener('blur', () => this.finishProjectNameEdit());
    this.metaNameEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault();
        this.metaNameEl.blur();
      }
    });
    this.barsDecEl.addEventListener('click', () => this.setBars(this.project.bars - 1));
    this.barsIncEl.addEventListener('click', () => this.setBars(this.project.bars + 1));

    this.arrLabelsEl.addEventListener('click', (event) => {
      const target = event.target as Element;
      const autoBtn = target.closest<HTMLElement>('[data-auto-action]');
      if (autoBtn) {
        const action = autoBtn.dataset.autoAction;
        const autoTrack = autoBtn.dataset.autoTrack ?? '';
        const laneId = autoBtn.dataset.autoLane ?? '';
        if (action === 'add-lane') this.addAutomationLane(autoTrack);
        else if (action === 'bypass') this.toggleAutomationBypass(autoTrack, laneId);
        else if (action === 'clear') this.clearAutomationLane(autoTrack, laneId);
        else if (action === 'remove-lane') this.removeAutomationLane(autoTrack, laneId);
        return;
      }
      const actionBtn = target.closest<HTMLElement>('[data-tr-action]');
      if (actionBtn) {
        const trackId = actionBtn.dataset.track ?? '';
        const action = actionBtn.dataset.trAction;
        if (action === 'mute') this.toggleTrackFlag(trackId, 'muted');
        else if (action === 'solo') this.toggleTrackFlag(trackId, 'soloed');
        else if (action === 'auto') this.toggleAutomationLanes(trackId);
        else if (action === 'arm') this.toggleArm(trackId);
        else if (action === 'menu') this.openTrackMenu(trackId, actionBtn);
        return;
      }
      const button = target.closest<HTMLElement>('[data-track-id]');
      if (button?.dataset.trackId) this.selectTrack(button.dataset.trackId);
    });
    this.arrLabelsEl.addEventListener('change', (event) => {
      const select = event.target;
      if (!(select instanceof HTMLSelectElement) || !select.classList.contains('auto-target')) return;
      this.setAutomationTarget(select.dataset.autoTrack ?? '', select.dataset.autoLane ?? '', select.value);
    });
    this.arrLabelsEl.addEventListener('contextmenu', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('.track-head');
      const label = (event.target as Element).closest<HTMLElement>('[data-track-id]');
      if (!button || !label?.dataset.trackId) return;
      event.preventDefault();
      this.openTrackMenu(label.dataset.trackId, button);
    });
    this.arrInnerEl.addEventListener('pointerdown', (event) => this.onArrangementPointerDown(event));
    this.arrInnerEl.addEventListener('dblclick', (event) => {
      if (this.arrTool === 'split') return;
      const clipEl = (event.target as Element).closest<HTMLElement>('.clip');
      const trackId = clipEl?.dataset.trackId;
      const clipId = clipEl?.dataset.clipId;
      if (trackId && clipId) this.openClipInEditor(trackId, clipId);
    });
    this.arrInnerEl.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const clipEl = (event.target as Element).closest<HTMLElement>('.clip');
      if (!clipEl) return;
      event.preventDefault();
      event.stopPropagation();
      if (clipEl.dataset.trackId && clipEl.dataset.clipId) {
        this.selectClip(clipEl.dataset.trackId, clipEl.dataset.clipId);
      }
    });

    this.edTabsEl.addEventListener('click', (event) => {
      const btn = (event.target as Element).closest<HTMLElement>('[data-ed-tab]');
      const trackId = btn?.dataset.edTab;
      if (trackId) this.selectTrack(trackId);
    });
    this.editorToolsEl.addEventListener('click', (event) => this.onEditorToolClick(event));
    this.editorToolsEl.addEventListener('change', (event) => this.onEditorToolChange(event));
    this.editorToolsEl.addEventListener('pointerdown', (event) => this.onRackDialPointerDown(event));
    this.editorToolsEl.addEventListener('keydown', (event) => this.onRackDialKeyDown(event));
    this.editorBodyEl.addEventListener('click', (event) => this.onEditorClick(event));
    this.editorBodyEl.addEventListener('pointerdown', (event) => this.onEditorPointerDown(event));
    this.editorBodyEl.addEventListener('input', (event) => this.onEditorInput(event));
    this.editorBodyEl.addEventListener('change', (event) => this.onEditorChange(event));

    this.channelsEl.addEventListener('click', (event) => this.onChannelClick(event));
    this.channelsEl.addEventListener('input', (event) => this.onChannelInput(event));
    this.channelsEl.addEventListener('pointerdown', (event) => this.onFaderPointerDown(event));
    this.channelsEl.addEventListener('pointerdown', (event) => this.onPanPointerDown(event));
    this.channelsEl.addEventListener('keydown', (event) => this.onFaderKeyDown(event));
    this.channelsEl.addEventListener('wheel', (event) => this.onChannelsWheel(event), { passive: false });

    this.browserPanelEl.addEventListener('click', (event) => this.onBrowserClick(event));
    this.browserPanelEl.addEventListener('change', (event) => this.onBrowserChange(event));
    this.browserPanelEl.addEventListener('keydown', (event) => this.onBrowserKeyDown(event));
    this.sbSearchEl.addEventListener('input', () => {
      this.browserSearch = this.sbSearchEl.value;
      this.sbSearchClearEl.hidden = this.browserSearch.length === 0;
      if (this.browserTab === 'plugins') this.renderBrowser();
      else this.renderBrowserBody();
    });
    this.sbSearchClearEl.addEventListener('click', () => {
      this.browserSearch = '';
      this.sbSearchEl.value = '';
      this.sbSearchClearEl.hidden = true;
      if (this.browserTab === 'plugins') this.renderBrowser();
      else this.renderBrowserBody();
      this.sbSearchEl.focus({ preventScroll: true });
    });

    this.settingsScreenEl.addEventListener('click', (event) => this.onSettingsClick(event));
    this.settingsScreenEl.addEventListener('change', (event) => this.onSettingsChange(event));
    this.settingsScreenEl.addEventListener('input', (event) => this.onSettingsInput(event));
    this.soundDirInputEl.addEventListener('change', (event) => void this.onSoundDirInputChange(event));
    this.soundAudioInputEl.addEventListener('change', (event) => void this.onSoundDirInputChange(event));
    navigator.mediaDevices?.addEventListener?.('devicechange', () => {
      if (this.screen === 'settings' && this.settingsTab === 'audio') void this.refreshSettingsDevices();
    });

    this.ppWavBtnEl.addEventListener('click', () => void this.exportWav());
    this.el('ppJsonBtn').addEventListener('click', () => void this.backupCurrentJson());
    this.el('ppImportBtn').addEventListener('click', () => this.importInputEl.click());
    this.el('ppStorageBtn').addEventListener('click', () => void this.onChooseFolder(false));
    const pickCover = (): void => {
      this.ppCoverInputEl.click();
    };
    this.el('ppCoverBtn').addEventListener('click', pickCover);
    this.el('ppCoverUpload').addEventListener('click', pickCover);
    this.el('ppCoverRemove').addEventListener('click', () => void this.onPpCoverRemove());
    this.ppCoverInputEl.addEventListener('change', () => void this.onPpCoverFile());
    this.ppAlbumSelectEl.addEventListener('change', () => void this.onPpAlbumChange());
    this.importInputEl.addEventListener('change', (event) => void this.onImportFile(event));

    this.fxWinEl.addEventListener('click', (event) => this.onFxClick(event));
    this.fxWinEl.addEventListener('input', (event) => this.onFxInput(event));
    this.fxWinEl.addEventListener('pp-wgk-preset', () => void this.syncFxAfterPluginPreset());
    this.fxWinEl.addEventListener('pp-wgk-input', (event) => this.onFxGuiParamInput(event));
    this.synthGuiMountEl.addEventListener('pp-wgk-preset', () => void this.syncSynthAfterPluginPreset());
    this.fxWinEl.addEventListener('change', (event) => {
      if (event.target instanceof HTMLInputElement && event.target.type === 'range') {
        this.fxDraggingParam = null;
        this.finishAutomationWrite();
      }
    });
    this.fxWinEl.addEventListener('submit', (event) => this.onFxSubmit(event));
    this.fxBackdropEl.addEventListener('pointerdown', (event) => {
      if (event.target === this.fxBackdropEl) this.closeFxPopup();
    });
    this.synthCloseEl.addEventListener('click', () => this.closeSynthGui());
    this.synthBackdropEl.addEventListener('pointerdown', (event) => {
      if (event.target === this.synthBackdropEl) this.closeSynthGui();
    });

    window.addEventListener('online', () => {
      if (this.fxCatalogState === 'ready') void this.refreshWamRegistry(false);
      else this.renderPluginsIfVisible();
    });
    window.addEventListener('offline', () => {
      this.renderPluginsIfVisible();
    });
    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    // Passive first-gesture listeners: create the AudioContext and call resume()
    // synchronously inside the gesture, before async AudioWorklet setup starts.
    const unlockAudio = (): void => {
      this.engine.unlockAudio();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true, capture: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true, capture: true });
  }

  /* ---------------------------------------------------------------- */
  /* State helpers and rendering                                      */
  /* ---------------------------------------------------------------- */

  private totalBeats(): number {
    return this.project.bars * BEATS_PER_BAR;
  }

  private isTransportActive(): boolean {
    return this.transport === 'playing' || this.transport === 'recording';
  }

  private resetSelection(project: Project): void {
    this.clearAutomationHistory();
    this.finishAutomationWrite(true);
    const first = project.tracks[0];
    this.selectedTrackId = first?.id ?? '';
    this.selectedClipId = first?.clips[0]?.id ?? null;
    this.selectedNoteId = null;
    this.editorMode = 'draw';
    this.editorPads = false;
    this.padsState.selectedPad = 0;
    this.pianoScrollTop = 0;
    this.armedTrackId = project.tracks.find((track) => track.kind === 'mic')?.id ?? null;
    this.autoOpenTracks = new Set(project.tracks.filter((track) => (track.automationLanes?.length ?? 0) > 0).map((track) => track.id));
    this.lastAutoTap = null;
  }

  private selectedTrack(): Track {
    return this.project.tracks.find((track) => track.id === this.selectedTrackId) ?? this.project.tracks[0];
  }

  private selectedClipForTrack(track: Track): Clip | null {
    return track.clips.find((clip) => clip.id === this.selectedClipId) ?? null;
  }

  private selectedClip(): Clip | null {
    return this.selectedClipForTrack(this.selectedTrack());
  }

  private selectTrack(trackId: string, focusPiano = true): void {
    const changed = this.selectedTrackId !== trackId;
    this.selectedTrackId = trackId;
    const track = this.selectedTrack();
    if (!track) return;
    this.selectedClipId = (track.kind === 'mic' ? track.clips[track.clips.length - 1]?.id : track.clips[0]?.id) ?? null;
    if (changed) {
      this.selectedNoteId = null;
      this.editorMode = 'draw';
      this.disarmClear();
    }
    this.renderArrangement();
    this.renderEditor({ focusPiano: focusPiano && (changed || track.kind === 'bass' || track.kind === 'lead') });
    this.renderMixer();
    this.updateBrowserTargetBar();
  }

  private selectClip(trackId: string, clipId: string): void {
    const changed = this.selectedTrackId !== trackId;
    this.selectedTrackId = trackId;
    this.selectedClipId = clipId;
    if (changed) {
      this.selectedNoteId = null;
      this.editorMode = 'draw';
      this.disarmClear();
    }
    this.renderArrangement();
    this.renderEditor({ focusPiano: false });
    this.renderMixer();
    this.updateBrowserTargetBar();
  }

  private selectNote(noteId: string | null): void {
    this.selectedNoteId = noteId;
    for (const noteEl of this.editorBodyEl.querySelectorAll<HTMLElement>('.pr-note')) {
      noteEl.classList.toggle('is-selected', noteEl.dataset.noteId === noteId);
    }
  }

  private renderAll(): void {
    this.engine.setProject(this.project);
    if (document.activeElement !== this.projectNameEl) this.projectNameEl.value = this.project.name;
    if (document.activeElement !== this.metaNameEl) this.metaNameEl.value = this.project.name;
    this.renderBpm();
    this.renderArrangement();
    this.renderEditor({ focusPiano: true });
    this.renderMixer();
    this.renderTransport();
    this.renderProjectPage();
    this.renderBrowser();
    this.updatePlayheadUI(this.currentBeat, this.isTransportActive());
  }

  private renderBpm(): void {
    this.bpmValueEl.textContent = String(this.project.bpm);
    this.metaBpmEl.textContent = String(this.project.bpm);
    if (document.activeElement !== this.bpmSliderEl) this.bpmSliderEl.value = String(this.project.bpm);
    this.bpmSliderEl.disabled = this.transport === 'recording' || this.startingRecording;
  }

  private arrangementSignature(): string {
    const project = this.project;
    return JSON.stringify([
      project.bars,
      project.bpm,
      this.selectedTrackId,
      this.selectedClipId,
      this.armedTrackId,
      project.tracks.map((track) => [
        track.id,
        track.name,
        track.color,
        track.kind,
        track.muted,
        track.soloed,
        track.clips.map((clip) => [clip.id, clip.start, clip.length, clip.audio?.duration ?? 0]),
        track.drumSteps,
        track.notes?.map((note) => [note.step, note.length]),
        this.autoOpenTracks.has(track.id),
        (track.automationLanes ?? []).map((lane) => [
          lane.id,
          lane.target,
          lane.bypassed,
          lane.points.map((point) => [point.id, point.beat, point.value, point.curve]),
        ]),
        this.trackInsertSpecsSig(track),
      ]),
    ]);
  }

  /** Signature of the insert plugin parameters shown in automation target selectors. */
  private trackInsertSpecsSig(track: Track): string {
    return (track.inserts ?? [])
      .map((slot, index) => {
        if (!slot) return '';
        const live = this.engine.getInsert(track.id, index);
        const specs = live && live.source === slot.source ? live.specs.map((spec) => `${spec.id}:${spec.label}`).join(',') : '';
        return `${slot.source}|${slot.name}|${Object.keys(slot.params ?? {}).slice(0, 16).join(',')}|${specs}`;
      })
      .join('|');
  }

  private rulerBarsMarkup(bars: number): string {
    return Array.from({ length: bars }, (_, index) => `<div class="ruler-bar"><span class="bar-num">${index + 1}</span></div>`).join('');
  }

  /** Updates the timeline width from the bar count and zoom level. */
  private updateTimelineWidth(): void {
    const width = this.arrScrollEl?.clientWidth ?? 0;
    const base = Math.max(56, width > 0 ? width / 8 : 0);
    this.arrInnerEl.style.setProperty('--bar-px', `${(base * this.arrZoom).toFixed(2)}px`);
  }

  /** Keeps the track label column aligned with the lanes when a horizontal scrollbar is shown. */
  private syncArrLabelHeight(): void {
    const sb = Math.max(0, this.arrScrollEl.offsetHeight - this.arrScrollEl.clientHeight);
    this.arrLabelsEl.style.paddingBottom = sb > 0.5 ? `${sb}px` : '';
  }

  private setArrZoom(value: number, anchorClientX?: number): void {
    const next = clamp(value, 0.08, 4);
    if (Math.abs(next - this.arrZoom) < 0.0005) return;
    const scroll = this.arrScrollEl;
    const rect = scroll.getBoundingClientRect();
    const anchor = anchorClientX !== undefined ? anchorClientX - rect.left : scroll.clientWidth / 2;
    const oldBarPx = Math.max(1, this.arrInnerEl.getBoundingClientRect().width / Math.max(1, this.project.bars));
    const timeAtAnchor = (scroll.scrollLeft + anchor) / oldBarPx;
    this.arrZoom = next;
    this.updateTimelineWidth();
    const newBarPx = Math.max(1, this.arrInnerEl.getBoundingClientRect().width / Math.max(1, this.project.bars));
    scroll.scrollLeft = Math.max(0, timeAtAnchor * newBarPx - anchor);
    this.syncArrLabelHeight();
    this.redrawAutoCanvases();
  }

  private fitArrangementZoom(): void {
    const width = this.arrScrollEl.clientWidth;
    if (width <= 0) return;
    const base = Math.max(56, width / 8);
    this.arrZoom = clamp(width / this.project.bars / base, 0.08, 4);
    this.updateTimelineWidth();
    this.arrScrollEl.scrollLeft = 0;
  }

  /** Extends the timeline to cover a bar position (used for clips placed past the end). */
  private ensureBarsFor(endBars: number): boolean {
    const next = Math.min(MAX_BARS, Math.max(this.project.bars, Math.ceil(endBars - 1e-6)));
    if (next === this.project.bars) return false;
    this.project.bars = next;
    return true;
  }

  /** Lightweight bar growth during a drag or live recording: updates rulers and clip widths in place. */
  private growBarsLive(minBars: number): void {
    const next = Math.min(MAX_BARS, Math.max(this.project.bars, Math.ceil(minBars - 1e-6)));
    if (next === this.project.bars) return;
    this.project.bars = next;
    this.arrInnerEl.style.setProperty('--bars', String(next));
    const subText = `${next} bar${next === 1 ? '' : 's'} · ${this.project.tracks.length} track${this.project.tracks.length === 1 ? '' : 's'}`;
    if (this.arrSubEl.textContent !== subText) this.arrSubEl.textContent = subText;
    this.rulerEl.innerHTML = `<div class="ruler-bars">${this.rulerBarsMarkup(next)}</div>`;
    for (const clipEl of this.arrInnerEl.querySelectorAll<HTMLElement>('.clip')) {
      if (clipEl.classList.contains('is-dragging')) continue;
      const track = this.project.tracks.find((item) => item.id === clipEl.dataset.trackId);
      const clip = track?.clips.find((item) => item.id === clipEl.dataset.clipId);
      if (!clip) continue;
      const widthBars = clipLengthBars(clip, this.project.bpm);
      clipEl.style.left = `${Math.max(0, Math.min(1, clip.start / next)) * 100}%`;
      clipEl.style.width = `${Math.max(0.5, Math.min(1 - Math.min(1, clip.start / next), widthBars / next) * 100)}%`;
    }
    this.updateTimelineWidth();
    this.syncArrLabelHeight();
    this.redrawAutoCanvases();
    this.lastPlayheadLeft = '';
    this.updatePlayheadUI(this.currentBeat, this.isTransportActive());
  }

  /** Rebuilds the timeline only when its data, selection or patterns changed. */
  private renderArrangement(force = false): void {
    const project = this.project;
    this.arrInnerEl.style.setProperty('--bars', String(project.bars));
    this.updateTimelineWidth();
    const subText = `${project.bars} bar${project.bars === 1 ? '' : 's'} · ${project.tracks.length} track${project.tracks.length === 1 ? '' : 's'}`;
    if (this.arrSubEl.textContent !== subText) this.arrSubEl.textContent = subText;
    const sig = this.arrangementSignature();
    if (force || sig !== this.arrSig) {
      this.arrSig = sig;
      const labels: string[] = ['<div class="labels-spacer" aria-hidden="true"></div>'];
      const lanes: string[] = [];
      project.tracks.forEach((track) => {
        const selected = track.id === this.selectedTrackId;
        const audible = isTrackAudible(project, track.id);
        const armed = this.armedTrackId === track.id;
        const name = escapeHtml(track.name);
        const tid = escapeHtml(track.id);
        const autoOpen = this.autoOpenTracks.has(track.id);
        const autoLanes = track.automationLanes ?? [];
        labels.push(
          `<div class="track-head ${selected ? 'is-selected' : ''} ${audible ? '' : 'is-silenced'}" style="--track-color:${escapeHtml(track.color)}">
            <button type="button" class="track-label" data-track-id="${tid}" aria-pressed="${selected}" title="Edit ${name} track"><span class="track-dot"></span><span class="track-name">${name}</span></button>
            <div class="track-btns" role="group" aria-label="${name} track controls">
              <button type="button" class="tr-btn tr-btn--mute ${track.muted ? 'is-on' : ''}" data-tr-action="mute" data-track="${tid}" aria-pressed="${track.muted}" aria-label="Mute ${name}" title="Mute ${name} (M)">M</button>
              <button type="button" class="tr-btn tr-btn--solo ${track.soloed ? 'is-on' : ''}" data-tr-action="solo" data-track="${tid}" aria-pressed="${track.soloed}" aria-label="Solo ${name}" title="Solo ${name} (S)">S</button>
              <button type="button" class="tr-btn tr-btn--auto ${autoOpen ? 'is-on' : ''}" data-tr-action="auto" data-track="${tid}" aria-pressed="${autoOpen}" aria-expanded="${autoOpen}" aria-label="Automation for ${name}" title="Show or hide automation lanes">Auto</button>
              <button type="button" class="tr-btn tr-btn--arm ${armed ? 'is-on' : ''}" data-tr-action="arm" data-track="${tid}" aria-pressed="${armed}" aria-label="Arm ${name} for recording" title="Arm for recording">A</button>
              <button type="button" class="tr-btn tr-btn--menu" data-tr-action="menu" data-track="${tid}" aria-label="${name} track options" title="Rename, color, reorder or delete">⋯</button>
            </div>
          </div>`,
        );
        const clips = track.clips
          .map((clip) => clipMarkup(project, track, clip, selected && clip.id === this.selectedClipId))
          .join('');
        lanes.push(
          `<div class="lane ${selected ? 'is-selected' : ''} ${audible ? '' : 'is-silenced'}" data-lane="${tid}" style="--track-color:${escapeHtml(track.color)}">${clips}</div>`,
        );
        if (autoOpen) {
          const groups = this.automationTargetGroups(track);
          for (const lane of autoLanes) {
            labels.push(this.automationHeadMarkup(track, lane, groups));
            lanes.push(this.automationLaneMarkup(track, lane));
          }
          labels.push(
            `<div class="auto-add-row" data-auto-track="${tid}"><button type="button" class="auto-add-btn" data-auto-action="add-lane" data-auto-track="${tid}" aria-label="Add an automation lane to ${name}" title="Add another automation lane under ${name}">+ Add Lane</button></div>`,
          );
          lanes.push(`<div class="auto-add-lane" data-auto-track="${tid}" aria-hidden="true"></div>`);
        }
      });
      this.arrLabelsEl.innerHTML = labels.join('');
      this.rulerEl.innerHTML = `<div class="ruler-bars">${this.rulerBarsMarkup(project.bars)}</div>`;
      this.lanesEl.innerHTML = lanes.join('');
      this.lastEditorStep = -2;
      this.redrawAutoCanvases();
    }
    this.syncArrLabelHeight();
    window.requestAnimationFrame(() => {
      this.syncArrLabelHeight();
      this.redrawAutoCanvases();
    });
    this.arrLabelsEl.scrollTop = this.arrScrollEl.scrollTop;
    this.updateClipButtons();
    this.updatePlayheadUI(this.currentBeat, this.isTransportActive());
  }

  private updateClipButtons(): void {
    const track = this.selectedTrack();
    const clip = this.selectedClip();
    const mic = track.kind === 'mic';
    const add = this.el<HTMLButtonElement>('addClipBtn');
    const duplicate = this.el<HTMLButtonElement>('dupClipBtn');
    const remove = this.el<HTMLButtonElement>('delClipBtn');
    add.disabled = mic;
    add.title = mic ? 'Use REC to record a microphone take' : 'Add a clip for the selected track';
    duplicate.disabled = mic || !clip;
    duplicate.title = mic ? 'Mic takes cannot be duplicated' : clip ? 'Duplicate the selected clip' : 'Select a clip first';
    remove.disabled = !clip;
    remove.title = clip ? 'Delete the selected clip' : 'Select a clip first';
  }

  /* ---------------------------------------------------------------- */
  /* Arrangement automation lanes                                     */
  /* ---------------------------------------------------------------- */

  private trackById(trackId: string): Track | undefined {
    return this.project.tracks.find((track) => track.id === trackId);
  }

  private findAutomationLane(trackId: string, laneId: string): { track: Track; lane: AutomationLane } | null {
    const track = this.trackById(trackId);
    const lane = track?.automationLanes?.find((item) => item.id === laneId);
    return track && lane ? { track, lane } : null;
  }

  /** Target options grouped by track controls and each loaded insert slot. */
  private automationTargetGroups(track: Track): { label: string; options: { value: string; label: string }[] }[] {
    const groups: { label: string; options: { value: string; label: string }[] }[] = [
      {
        label: 'Track',
        options: [
          { value: 'volume', label: 'Track Volume' },
          { value: 'pan', label: 'Track Pan' },
        ],
      },
    ];
    for (let index = 0; index < INSERT_SLOTS; index++) {
      const slot = track.inserts?.[index] ?? null;
      if (!slot) continue;
      const live = this.engine.getInsert(track.id, index);
      const liveOk = Boolean(live && live.source === slot.source && live.specs.length > 0);
      const options: { value: string; label: string }[] = liveOk && live
        ? live.specs.map((spec) => ({ value: `insert:${index}:${spec.id}`, label: spec.label || spec.id }))
        : Object.keys(slot.params ?? {}).map((id) => ({ value: `insert:${index}:${id}`, label: id }));
      if (options.length > 0) groups.push({ label: `Slot ${index + 1}: ${slot.name}`, options });
    }
    return groups;
  }

  /** Normalized (0..1) manual value of a target before any lane curve is applied. */
  private laneBaseValue(track: Track, target: string): number {
    const parsed = parseAutomationTarget(target);
    if (!parsed) return 0.5;
    if (parsed.kind === 'volume') return clamp(track.volume, 0, 1);
    if (parsed.kind === 'pan') return clamp((track.pan + 1) / 2, 0, 1);
    const slot = track.inserts?.[parsed.slotIndex] ?? null;
    const live = this.engine.getInsert(track.id, parsed.slotIndex);
    const spec = live?.specById.get(parsed.paramId);
    if (spec) return paramNormalize(spec, slot?.params?.[parsed.paramId] ?? spec.defaultValue);
    const raw = slot?.params?.[parsed.paramId];
    return typeof raw === 'number' ? clamp(raw, 0, 1) : 0.5;
  }

  private nextAutomationTarget(track: Track): string {
    const used = new Set((track.automationLanes ?? []).map((lane) => lane.target));
    if (!used.has('volume')) return 'volume';
    if (!used.has('pan')) return 'pan';
    for (const group of this.automationTargetGroups(track)) {
      for (const option of group.options) {
        if (option.value.startsWith('insert:') && !used.has(option.value)) return option.value;
      }
    }
    return 'volume';
  }

  private createAutomationLane(track: Track, target?: string): AutomationLane {
    const total = Math.max(1, this.totalBeats());
    const chosen = target ?? this.nextAutomationTarget(track);
    const base = this.laneBaseValue(track, chosen);
    const lane: AutomationLane = {
      id: uid('lane'),
      target: chosen,
      bypassed: false,
      points: [
        { id: uid('apt'), beat: 0, value: base, curve: 'linear' },
        { id: uid('apt'), beat: total, value: base, curve: 'linear' },
      ],
    };
    track.automationLanes = track.automationLanes ?? [];
    track.automationLanes.push(lane);
    return lane;
  }

  private toggleAutomationLanes(trackId: string): void {
    const track = this.trackById(trackId);
    if (!track) return;
    if (this.autoOpenTracks.has(trackId)) {
      this.autoOpenTracks.delete(trackId);
    } else {
      this.autoOpenTracks.add(trackId);
      if ((track.automationLanes?.length ?? 0) === 0) {
        this.pushAutomationHistory(this.captureAutomationSnapshot());
        this.createAutomationLane(track);
        this.markDirty();
      }
    }
    this.lastAutoTap = null;
    this.renderArrangement(true);
    this.vibrate(5);
  }

  private addAutomationLane(trackId: string): void {
    const track = this.trackById(trackId);
    if (!track) return;
    this.autoOpenTracks.add(trackId);
    this.pushAutomationHistory(this.captureAutomationSnapshot());
    this.createAutomationLane(track);
    this.markDirty();
    this.renderArrangement(true);
    this.vibrate(5);
  }

  private removeAutomationLane(trackId: string, laneId: string): void {
    const found = this.findAutomationLane(trackId, laneId);
    if (!found) return;
    this.pushAutomationHistory(this.captureAutomationSnapshot());
    this.engine.previewAutomationLane(trackId, { ...found.lane, bypassed: true }, this.currentBeat);
    found.track.automationLanes = (found.track.automationLanes ?? []).filter((lane) => lane.id !== laneId);
    if (found.track.automationLanes.length === 0) delete found.track.automationLanes;
    this.lastAutoTap = null;
    this.markDirty();
    this.renderArrangement(true);
    this.vibrate(5);
  }

  private toggleAutomationBypass(trackId: string, laneId: string): void {
    const found = this.findAutomationLane(trackId, laneId);
    if (!found) return;
    this.pushAutomationHistory(this.captureAutomationSnapshot());
    found.lane.bypassed = !found.lane.bypassed;
    this.markDirty();
    this.previewAutomation(found.track, found.lane);
    this.renderArrangement(true);
    this.vibrate(5);
  }

  private clearAutomationLane(trackId: string, laneId: string): void {
    const found = this.findAutomationLane(trackId, laneId);
    if (!found) return;
    this.pushAutomationHistory(this.captureAutomationSnapshot());
    found.lane.points = [];
    this.lastAutoTap = null;
    this.markDirty();
    this.previewAutomation(found.track, found.lane);
    this.renderArrangement(true);
    this.vibrate(5);
  }

  private setAutomationTarget(trackId: string, laneId: string, target: string): void {
    const found = this.findAutomationLane(trackId, laneId);
    if (!found || found.lane.target === target) return;
    this.pushAutomationHistory(this.captureAutomationSnapshot());
    found.lane.target = target;
    this.markDirty();
    this.previewAutomation(found.track, found.lane);
    this.renderArrangement(true);
    this.vibrate(5);
  }

  private automationHeadMarkup(
    track: Track,
    lane: AutomationLane,
    groups: { label: string; options: { value: string; label: string }[] }[],
  ): string {
    const tid = escapeHtml(track.id);
    const lid = escapeHtml(lane.id);
    const name = escapeHtml(track.name);
    let known = false;
    const groupHtml = groups
      .map((group) => {
        const options = group.options
          .map((option) => {
            const selected = option.value === lane.target;
            if (selected) known = true;
            return `<option value="${escapeHtml(option.value)}" ${selected ? 'selected' : ''}>${escapeHtml(option.label)}</option>`;
          })
          .join('');
        return `<optgroup label="${escapeHtml(group.label)}">${options}</optgroup>`;
      })
      .join('');
    const fallback = known ? '' : `<option value="${escapeHtml(lane.target)}" selected>Unavailable target</option>`;
    return `<div class="auto-head ${lane.bypassed ? 'is-bypassed' : ''}" data-auto-track="${tid}" data-auto-lane="${lid}" style="--track-color:${escapeHtml(track.color)}">
      <select class="auto-target" data-auto-track="${tid}" data-auto-lane="${lid}" aria-label="Automation target for ${name}" title="Choose the automated target">${fallback}${groupHtml}</select>
      <div class="auto-actions">
        <button type="button" class="auto-btn auto-btn--bypass ${lane.bypassed ? 'is-on' : ''}" data-auto-action="bypass" data-auto-track="${tid}" data-auto-lane="${lid}" aria-pressed="${lane.bypassed}" aria-label="Bypass Lane" title="Bypass Lane">${lane.bypassed ? 'Bypassed' : 'Bypass'}</button>
        <button type="button" class="auto-btn auto-btn--clear" data-auto-action="clear" data-auto-track="${tid}" data-auto-lane="${lid}" aria-label="Clear Lane" title="Clear Lane">Clear</button>
        <button type="button" class="auto-btn auto-btn--remove" data-auto-action="remove-lane" data-auto-track="${tid}" data-auto-lane="${lid}" aria-label="Remove lane" title="Remove lane">×</button>
      </div>
    </div>`;
  }

  private automationLaneMarkup(track: Track, lane: AutomationLane): string {
    const tid = escapeHtml(track.id);
    const lid = escapeHtml(lane.id);
    const aria = 'Automation curve. Tap the line to add a breakpoint. Drag a breakpoint to change its value or timing. Double-tap a breakpoint to delete it. Tap a line segment to change its curve.';
    return `<div class="auto-lane ${lane.bypassed ? 'is-bypassed' : ''}" data-auto-track="${tid}" data-auto-lane="${lid}" style="--track-color:${escapeHtml(track.color)}">
      <canvas class="auto-canvas" data-auto-track="${tid}" data-auto-lane="${lid}" role="img" aria-label="${aria}"></canvas>
      <span class="auto-lane-readout" aria-hidden="true"></span>
    </div>`;
  }

  private redrawAutoCanvases(): void {
    const totalBeats = Math.max(1, this.totalBeats());
    for (const canvas of this.arrInnerEl.querySelectorAll<HTMLCanvasElement>('.auto-canvas')) {
      const found = this.findAutomationLane(canvas.dataset.autoTrack ?? '', canvas.dataset.autoLane ?? '');
      if (!found) continue;
      drawAutomationLane(canvas, found.lane, { totalBeats, bypassed: found.lane.bypassed });
    }
  }

  private previewAutomation(track: Track, lane: AutomationLane): void {
    if (this.transport === 'playing' || this.transport === 'recording') return;
    this.engine.previewAutomationLane(track.id, lane, this.currentBeat);
  }

  /* ---------------------------------------------------------------- */
  /* Automation history, Auto Write and live visuals                  */
  /* ---------------------------------------------------------------- */

  private captureAutomationSnapshot(): string {
    return JSON.stringify(this.project.tracks.map((track) => [track.id, track.automationLanes ?? null]));
  }

  private updateAutomationHistoryButtons(): void {
    const undo = document.getElementById('autoUndoBtn') as HTMLButtonElement | null;
    const redo = document.getElementById('autoRedoBtn') as HTMLButtonElement | null;
    if (undo) undo.disabled = this.automationUndoStack.length === 0;
    if (redo) redo.disabled = this.automationRedoStack.length === 0;
  }

  private clearAutomationHistory(): void {
    this.automationUndoStack = [];
    this.automationRedoStack = [];
    this.updateAutomationHistoryButtons();
  }

  private pushAutomationHistory(snapshot: string): void {
    const top = this.automationUndoStack[this.automationUndoStack.length - 1];
    if (top !== snapshot) {
      this.automationUndoStack.push(snapshot);
      if (this.automationUndoStack.length > 60) this.automationUndoStack.shift();
    }
    this.automationRedoStack = [];
    this.updateAutomationHistoryButtons();
  }

  private restoreAutomationSnapshot(snapshot: string): void {
    let parsed: unknown;
    try {
      parsed = JSON.parse(snapshot);
    } catch {
      return;
    }
    if (!Array.isArray(parsed)) return;
    const byTrack = new Map<string, AutomationLane[]>();
    for (const entry of parsed) {
      if (!Array.isArray(entry) || typeof entry[0] !== 'string') continue;
      if (Array.isArray(entry[1])) byTrack.set(entry[0], JSON.parse(JSON.stringify(entry[1])) as AutomationLane[]);
    }
    for (const track of this.project.tracks) {
      const lanes = byTrack.get(track.id);
      if (lanes && lanes.length > 0) track.automationLanes = lanes;
      else delete track.automationLanes;
    }
    this.lastAutoTap = null;
    this.arrSig = '';
    this.engine.refreshAutomationPreview(this.currentBeat);
    this.renderArrangement(true);
    this.markDirty();
  }

  private undoAutomation(): void {
    const previous = this.automationUndoStack.pop();
    if (previous === undefined) return;
    this.automationRedoStack.push(this.captureAutomationSnapshot());
    this.restoreAutomationSnapshot(previous);
    this.updateAutomationHistoryButtons();
    this.showToast('Undid automation edit.', 'info');
    this.vibrate(4);
  }

  private redoAutomation(): void {
    const next = this.automationRedoStack.pop();
    if (next === undefined) return;
    this.automationUndoStack.push(this.captureAutomationSnapshot());
    this.restoreAutomationSnapshot(next);
    this.updateAutomationHistoryButtons();
    this.showToast('Redid automation edit.', 'info');
    this.vibrate(4);
  }

  private toggleAutoWrite(): void {
    this.autoWrite = !this.autoWrite;
    this.renderTransport();
    this.updateFxAutoWriteDom();
    this.vibrate(5);
    this.showToast(
      this.autoWrite
        ? 'Auto Write on. Play or record, then drag a fader, pan slider or plugin knob.'
        : 'Auto Write off.',
      this.autoWrite ? 'success' : 'info',
    );
  }

  private updateFxAutoWriteDom(): void {
    const btn = this.fxWinEl.querySelector<HTMLButtonElement>('[data-fx="auto-write"]');
    if (!btn) return;
    btn.classList.toggle('is-on', this.autoWrite);
    btn.setAttribute('aria-pressed', String(this.autoWrite));
    btn.textContent = this.autoWrite ? 'W · Writing' : 'W · Write';
  }

  private automationTargetLabel(track: Track, target: string): string {
    const parsed = parseAutomationTarget(target);
    if (!parsed) return 'Automation';
    if (parsed.kind === 'volume') return 'Track Volume';
    if (parsed.kind === 'pan') return 'Track Pan';
    const slot = track.inserts?.[parsed.slotIndex] ?? null;
    const live = this.engine.getInsert(track.id, parsed.slotIndex);
    const spec = live?.specById.get(parsed.paramId);
    return `${slot?.name ?? `Slot ${parsed.slotIndex + 1}`} · ${spec?.label || parsed.paramId}`;
  }

  private currentWriteBeat(): number {
    if (this.engine.isRunning) return clamp(this.engine.getPositionBeats(), 0, Math.max(1, this.totalBeats()));
    return clamp(this.currentBeat, 0, Math.max(1, this.totalBeats()));
  }

  private scheduleAutoRedraw(): void {
    if (this.autoRedrawRaf !== null) return;
    this.autoRedrawRaf = window.requestAnimationFrame(() => {
      this.autoRedrawRaf = null;
      this.redrawAutoCanvases();
    });
  }

  /** Starts a write pass for one target. Returns null when Auto Write or playback is not active. */
  private beginAutomationWrite(trackId: string, target: string, initialValue: number): AutomationWriteSession | null {
    if (!this.autoWrite || !this.isTransportActive()) return null;
    const existing = this.automationWrite;
    if (existing && (existing.trackId !== trackId || existing.target !== target)) this.finishAutomationWrite();
    const track = this.trackById(trackId);
    if (!track) return null;
    const snapshot = this.captureAutomationSnapshot();
    let lane = (track.automationLanes ?? []).find((item) => item.target === target) ?? null;
    let layoutChanged = false;
    if (!lane) {
      lane = this.createAutomationLane(track, target);
      layoutChanged = true;
    }
    if (lane.bypassed) {
      lane.bypassed = false;
      layoutChanged = true;
    }
    if (!this.autoOpenTracks.has(trackId)) {
      this.autoOpenTracks.add(trackId);
      layoutChanged = true;
    }
    if (layoutChanged) {
      this.arrSig = '';
      this.renderArrangement(true);
    }
    const session: AutomationWriteSession = {
      trackId,
      laneId: lane.id,
      target,
      label: this.automationTargetLabel(track, target),
      lastBeat: this.currentWriteBeat(),
      lastValue: -1,
      lastAt: 0,
      writtenIds: new Set(),
      snapshot,
      snapshotPushed: false,
    };
    this.automationWrite = session;
    this.writeAutomationValue(trackId, target, initialValue, true);
    return this.automationWrite;
  }

  /** Records one thinned keyframe into the target lane while the song is playing. */
  private writeAutomationValue(trackId: string, target: string, value: number, force = false): void {
    if (!this.autoWrite || !this.isTransportActive()) return;
    const track = this.trackById(trackId);
    if (!track) return;
    let session = this.automationWrite;
    if (!session || session.trackId !== trackId || session.target !== target) {
      session = this.beginAutomationWrite(trackId, target, value);
      if (!session) return;
    }
    const lane = track.automationLanes?.find((item) => item.id === session.laneId);
    if (!lane) {
      this.automationWrite = null;
      return;
    }
    const beat = this.currentWriteBeat();
    const now = performance.now();
    const normalized = clamp(value, 0, 1);
    if (beat < session.lastBeat - 0.5) {
      // The loop wrapped: start a new write pass on the next pass.
      session.lastBeat = beat;
      session.lastValue = -1;
      session.lastAt = 0;
    }
    const totalBeats = Math.max(1, this.totalBeats());
    const minBeatGap = clamp(totalBeats / 220, 0.0625, 0.25);
    if (!force && session.lastValue >= 0) {
      const beatDelta = Math.max(0, beat - session.lastBeat);
      const valueDelta = Math.abs(normalized - session.lastValue);
      if (beatDelta < minBeatGap && valueDelta < 0.012) return;
      if (now - session.lastAt < 16 && valueDelta < 0.02) return;
    }
    if (!session.snapshotPushed) {
      session.snapshotPushed = true;
      this.pushAutomationHistory(session.snapshot);
    }
    if (beat >= session.lastBeat) {
      const low = session.lastBeat;
      const ids = session.writtenIds;
      lane.points = lane.points.filter((point) => ids.has(point.id) || point.beat <= low + 0.0005 || point.beat >= beat - 0.0005);
    }
    const point = upsertAutomationPoint(lane, beat, normalized, 'linear', 0.025);
    session.writtenIds.add(point.id);
    session.lastBeat = beat;
    session.lastValue = normalized;
    session.lastAt = now;
    pruneAutomationPoints(lane);
    this.scheduleAutoRedraw();
  }

  /** Ends the current write pass and saves the automation edit. */
  private finishAutomationWrite(silent = false): void {
    const session = this.automationWrite;
    if (!session) return;
    this.automationWrite = null;
    this.fxDraggingParam = null;
    if (silent || !session.snapshotPushed) {
      this.updateAutomationHistoryButtons();
      return;
    }
    const lane = this.trackById(session.trackId)?.automationLanes?.find((item) => item.id === session.laneId);
    if (lane) pruneAutomationPoints(lane);
    this.arrSig = '';
    this.renderArrangement(true);
    this.markDirty();
    this.updateAutomationHistoryButtons();
    this.showToast(`Automation written · ${session.label}`, 'success');
  }

  /** Direct DOM updates for mixer faders, pan sliders and open host plugin sliders during playback. */
  private updateAutomationVisuals(): void {
    if (!this.isTransportActive()) return;
    const beat = this.currentBeat;
    for (const track of this.project.tracks) {
      const values = trackAutomationValuesAt(track, beat);
      const volume = values.volume ?? track.volume;
      const pan = values.pan === null ? track.pan : clamp(values.pan * 2 - 1, -1, 1);
      if (this.screen === 'studio' && this.page === 'editor') {
        this.updateRackDialsDom(track, volume, pan);
      }
      if (this.screen === 'studio' && this.page === 'mixer') {
        const channel = this.channelsEl.querySelector<HTMLElement>(`.channel[data-track="${CSS.escape(track.id)}"]`);
        if (channel) {
          if (this.faderDragTrackId !== track.id) {
            const fader = channel.querySelector<HTMLElement>('.fader');
            if (fader) this.updateFaderDisplay(fader, volume);
          }
          if (this.panDragTrackId !== track.id) {
            const panInput = channel.querySelector<HTMLInputElement>('.pan-slider');
            if (panInput) {
              const next = String(Math.round(pan * 100) / 100);
              if (panInput.value !== next) panInput.value = next;
            }
            const panLabel = channel.querySelector<HTMLElement>('.pan-value');
            if (panLabel) panLabel.textContent = formatPan(pan);
          }
        }
      }
    }
    if (!this.fxBackdropEl.hidden) this.updateFxAutomationVisuals(beat);
  }

  private automationSnapBeat(beat: number, totalBeats: number): number {
    return clamp(Math.round(beat / STEP_BEATS) * STEP_BEATS, 0, totalBeats);
  }

  private automationSnapValue(value: number): number {
    return Math.round(clamp(value, 0, 1) * 100) / 100;
  }

  private automationReadout(beat: number, value: number): string {
    const bar = Math.min(this.project.bars, Math.floor(Math.max(0, beat) / BEATS_PER_BAR) + 1);
    const beatInBar = Math.min(BEATS_PER_BAR, Math.floor((Math.max(0, beat) % BEATS_PER_BAR) + 1e-6) + 1);
    return `Bar ${bar}.${beatInBar} · ${Math.round(clamp(value, 0, 1) * 100)}%`;
  }

  /** Touch and mouse editing for one automation canvas: add, drag, double-tap delete, segment tap. */
  private startAutomationPointer(event: PointerEvent, canvas: HTMLCanvasElement): void {
    const found = this.findAutomationLane(canvas.dataset.autoTrack ?? '', canvas.dataset.autoLane ?? '');
    if (!found) return;
    const { track, lane } = found;
    event.preventDefault();
    event.stopPropagation();
    const rect = canvas.getBoundingClientRect();
    const cssWidth = rect.width;
    const cssHeight = rect.height;
    if (cssWidth <= 0 || cssHeight <= 0) return;
    const totalBeats = Math.max(1, this.totalBeats());
    const pointerId = event.pointerId;
    const touch = event.pointerType !== 'mouse';
    const startX = event.clientX - rect.left;
    const startY = event.clientY - rect.top;
    const readout = canvas.parentElement?.querySelector<HTMLElement>('.auto-lane-readout') ?? null;
    const setReadout = (text: string): void => {
      if (readout) readout.textContent = text;
    };
    const draw = (activePointId: string | null): void => {
      drawAutomationLane(canvas, lane, { totalBeats, bypassed: lane.bypassed, activePointId });
    };
    const localPoint = (ev: PointerEvent): { x: number; y: number } => ({
      x: clamp(ev.clientX - rect.left, 0, cssWidth),
      y: clamp(ev.clientY - rect.top, 0, cssHeight),
    });
    const hit = hitTestAutomationLane(lane, startX, startY, cssWidth, cssHeight, totalBeats, touch);
    let dragId: string | null = null;
    let pendingSegment: number | null = null;
    let moved = false;
    let activeId: string | null = null;
    const beforeEdit = this.captureAutomationSnapshot();
    let historyPushed = false;
    const markEdit = (): void => {
      if (historyPushed) return;
      historyPushed = true;
      this.pushAutomationHistory(beforeEdit);
    };

    if (hit.kind === 'point' && hit.pointId) {
      dragId = hit.pointId;
      activeId = dragId;
      const point = lane.points.find((item) => item.id === dragId);
      if (point) setReadout(this.automationReadout(point.beat, point.value));
    } else if (hit.kind === 'segment' && hit.segmentIndex !== undefined) {
      pendingSegment = hit.segmentIndex;
    } else if (hit.kind === 'empty') {
      const point: AutomationPoint = {
        id: uid('apt'),
        beat: this.automationSnapBeat(hit.beat, totalBeats),
        value: this.automationSnapValue(hit.value),
        curve: 'linear',
      };
      markEdit();
      lane.points.push(point);
      sortAutomationPoints(lane.points);
      dragId = point.id;
      activeId = point.id;
      this.markDirty();
      setReadout(this.automationReadout(point.beat, point.value));
      this.previewAutomation(track, lane);
    }
    draw(activeId);

    const onMove = (ev: PointerEvent): void => {
      if (ev.pointerId !== pointerId) return;
      const pos = localPoint(ev);
      if (!moved && Math.hypot(pos.x - startX, pos.y - startY) > 5) moved = true;
      if (!moved || !dragId) return;
      const point = lane.points.find((item) => item.id === dragId);
      if (!point) return;
      pendingSegment = null;
      markEdit();
      point.beat = this.automationSnapBeat((pos.x / cssWidth) * totalBeats, totalBeats);
      point.value = this.automationSnapValue(1 - (pos.y - AUTO_PAD_Y) / Math.max(1, cssHeight - AUTO_PAD_Y * 2));
      sortAutomationPoints(lane.points);
      setReadout(this.automationReadout(point.beat, point.value));
      draw(dragId);
      this.previewAutomation(track, lane);
    };

    let cleaned = false;
    const cleanup = (): void => {
      if (cleaned) return;
      cleaned = true;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
    const onUp = (ev: PointerEvent): void => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      if (!moved && dragId && hit.kind === 'point') {
        const now = performance.now();
        const last = this.lastAutoTap;
        if (last && last.laneId === lane.id && last.pointId === dragId && now - last.at < 450) {
          markEdit();
          lane.points = lane.points.filter((item) => item.id !== dragId);
          this.lastAutoTap = null;
          this.markDirty();
          setReadout('Breakpoint deleted');
          draw(null);
          this.previewAutomation(track, lane);
          return;
        }
        this.lastAutoTap = { laneId: lane.id, pointId: dragId, at: now };
        return;
      }
      if (!moved && pendingSegment !== null) {
        const point = lane.points[pendingSegment];
        if (point) {
          markEdit();
          point.curve = nextAutomationCurve(point.curve);
          this.lastAutoTap = null;
          this.markDirty();
          setReadout(`Curve: ${automationCurveLabel(point.curve)}`);
          draw(null);
          this.previewAutomation(track, lane);
        }
        return;
      }
      if (moved && dragId) {
        this.lastAutoTap = null;
        this.markDirty();
        this.previewAutomation(track, lane);
      }
    };
    const onCancel = (ev: PointerEvent): void => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      draw(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  private renderEditorTabs(force = false): void {
    const sig = JSON.stringify(
      this.project.tracks.map((track) => [track.id, track.name, track.color, track.id === this.selectedTrackId]),
    );
    if (!force && sig === this.editorTabsSig) return;
    this.editorTabsSig = sig;
    this.edTabsEl.innerHTML = this.project.tracks
      .map((track) => {
        const active = track.id === this.selectedTrackId;
        const name = escapeHtml(track.name);
        return `<button type="button" class="ed-tab ${active ? 'is-active' : ''}" data-ed-tab="${escapeHtml(track.id)}" style="--track-color:${escapeHtml(track.color)}" aria-pressed="${active}">
          <span class="track-dot"></span><span>${name}</span>
        </button>`;
      })
      .join('');
  }

  private editorSignature(track: Track, armed: boolean): string {
    const kind = track.kind;
    const padsAvailable = kind !== 'mic';
    const padsActive = this.editorPads && padsAvailable;
    let body: unknown;
    if (padsActive) {
      body = [
        track.padSettings,
        track.drumPads ? Object.values(track.drumPads).map((sample) => sample.name) : null,
        track.drumSamples ? Object.values(track.drumSamples).map((sample) => sample?.name ?? '') : null,
      ];
    } else if (kind === 'drums') body = track.drumSteps;
    else if (kind === 'bass' || kind === 'lead') body = track.notes;
    else {
      const clip = this.selectedClipForTrack(track) ?? track.clips[track.clips.length - 1] ?? null;
      body = [track.clips.length, clip?.id ?? null, clip?.start ?? null, clip?.audio?.duration ?? null, this.transport === 'recording'];
    }
    return JSON.stringify([
      track.id,
      kind,
      track.name,
      track.color,
      this.selectedNoteId,
      this.editorMode,
      track.instrument ?? '',
      armed,
      padsActive,
      padsActive ? this.padsState : null,
      body,
    ]);
  }

  /** Rebuilds the editor body/tools only when the selected track, notes or tool changed. */
  private renderEditor(options: { focusPiano?: boolean } = {}, force = false): void {
    const track = this.selectedTrack();
    if (!track) return;
    const existingScroll = this.editorBodyEl.querySelector<HTMLElement>('.pr-scroll');
    if (existingScroll && existingScroll.dataset.track === track.id) this.pianoScrollTop = existingScroll.scrollTop;
    else this.pianoScrollTop = 0;
    this.renderEditorTabs();
    this.editorBodyEl.style.setProperty('--track-color', track.color);
    this.editorDotEl.style.background = track.color;
    if (this.editorTrackEl.textContent !== track.name) this.editorTrackEl.textContent = track.name;
    const padsAvailable = track.kind !== 'mic';
    const padsActive = this.editorPads && padsAvailable;
    const modeLabel = padsActive
      ? track.kind === 'drums'
        ? '16-Pad Sampler'
        : 'Scale Chord Pads'
      : TRACK_STYLES[track.kind].editor;
    if (this.editorModeEl.textContent !== modeLabel) this.editorModeEl.textContent = modeLabel;
    if (track.kind === 'mic') this.selectedNoteId = null;
    const armed = Date.now() < this.clearArmedUntil;
    const sig = this.editorSignature(track, armed);
    const synthKind = track.kind === 'bass' || track.kind === 'lead' ? track.kind : null;

    if (!force && sig === this.editorSig) {
      // Same inputs: keep the existing DOM (piano roll grid, step sequencer, waveform).
      if (options.focusPiano && synthKind && !padsActive) {
        const scroller = this.editorBodyEl.querySelector<HTMLElement>('.pr-scroll');
        if (scroller) scroller.scrollTop = this.computePianoFocusScroll(scroller, track);
      }
      this.updateEditorCursor(this.isTransportActive());
      return;
    }
    this.editorSig = sig;
    this.cancelPendingGridTap();

    let tools = '';
    let body = '';
    if (padsActive) {
      tools = `${padsToggleMarkup(true, true)}${rackDialsMarkup(track)}`;
      body = editorPadsMarkup(track, this.padsState);
      this.editorBodyEl.className = 'editor-body editor-body--pads';
    } else if (track.kind === 'drums') {
      tools = `${padsToggleMarkup(false, true)}${drumsToolsMarkup(armed, track)}`;
      body = drumsBodyMarkup(track);
      this.editorBodyEl.className = 'editor-body editor-body--drums';
    } else if (synthKind) {
      tools = `${padsToggleMarkup(false, true)}${pianoToolsMarkup(this.editorMode, armed, track.instrument)}`;
      body = pianoBodyMarkup(track, synthKind, this.selectedNoteId);
      this.editorBodyEl.className = 'editor-body editor-body--piano';
    } else {
      const clip = this.selectedClipForTrack(track) ?? track.clips[track.clips.length - 1] ?? null;
      const mic = micEditorMarkup(track, clip, this.transport === 'recording');
      tools = `${padsToggleMarkup(false, false)}${mic.tools}`;
      body = mic.body;
      this.editorBodyEl.className = 'editor-body editor-body--mic';
    }
    this.editorToolsEl.innerHTML = tools;
    this.editorBodyEl.innerHTML = body;
    this.recTimerEl = this.editorBodyEl.querySelector<HTMLElement>('#recTimer');
    this.cacheEditorCursorEls();

    if (synthKind && !padsActive) {
      const scroller = this.editorBodyEl.querySelector<HTMLElement>('.pr-scroll');
      if (scroller) {
        if (options.focusPiano) this.pianoScrollTop = this.computePianoFocusScroll(scroller, track);
        scroller.scrollTop = this.pianoScrollTop;
      }
    }
    this.lastEditorStep = -2;
    this.updateEditorCursor(this.isTransportActive());
    this.updateFlTabs();
  }

  /** Scroll position that centers the selected (or newest) note, or middle C when the pattern is empty. */
  private computePianoFocusScroll(scroller: HTMLElement, track: Track): number {
    const grid = scroller.querySelector<HTMLElement>('.pr-grid');
    if (!grid) return 0;
    const viewHeight = scroller.clientHeight;
    const rowHeight = grid.clientHeight / PIANO_ROWS;
    const notes = (track.notes ?? []).filter((note) => note.pitch >= PIANO_LOW && note.pitch <= PIANO_HIGH);
    const target = notes.find((note) => note.id === this.selectedNoteId) ?? notes[notes.length - 1] ?? null;
    const pitch = target ? target.pitch : 60;
    const row = PIANO_HIGH - pitch;
    const maxScroll = Math.max(0, scroller.scrollHeight - viewHeight);
    return clamp(row * rowHeight - viewHeight * 0.5 + rowHeight * 0.5, 0, maxScroll);
  }

  /** True while the viewport is wider than tall. */
  private isLandscape(): boolean {
    return document.documentElement.dataset.orientation === 'landscape';
  }

  /** Short landscape screens use the per-strip Inserts drawer; taller screens keep the rack inline. */
  private isShortLandscape(): boolean {
    return window.matchMedia(SHORT_LANDSCAPE_QUERY).matches;
  }

  /** Short landscape strips keep the fader visible and open the insert rack from the Inserts toggle. */
  private insertsExpanded(trackId: string): boolean {
    if (!this.isLandscape()) return true;
    const choice = this.insertsOpenChoice.get(trackId);
    return choice ?? !this.isShortLandscape();
  }

  private mixerSignature(): string {
    return JSON.stringify([
      this.selectedTrackId,
      this.isLandscape(),
      this.isShortLandscape(),
      this.project.tracks.map((track) => this.insertsExpanded(track.id)),
      this.project.tracks.map((track) => [
        track.id,
        track.name,
        track.color,
        track.kind,
        track.volume,
        track.pan,
        track.muted,
        track.soloed,
        (track.inserts ?? []).map((slot) => (slot ? [slot.source, slot.name, slot.bypassed] : null)),
      ]),
    ]);
  }

  /** Rebuilds mixer strips only when track settings, selection or inserts changed. */
  private renderMixer(force = false): void {
    const sig = this.mixerSignature();
    if (!force && sig === this.mixerSig) return;
    this.mixerSig = sig;
    const previousScrollLeft = this.channelsEl.scrollLeft;
    const rackScroll = new Map<string, number>();
    for (const channel of this.channelsEl.querySelectorAll<HTMLElement>('.channel[data-track]')) {
      const list = channel.querySelector<HTMLElement>('.inserts');
      const trackId = channel.dataset.track;
      if (list && trackId && list.scrollTop > 0) rackScroll.set(trackId, list.scrollTop);
    }
    this.channelsEl.innerHTML = this.project.tracks
      .map((track) => {
        const selected = track.id === this.selectedTrackId;
        const audible = isTrackAudible(this.project, track.id);
        const name = escapeHtml(track.name);
        const id = escapeHtml(track.id);
        const expanded = this.insertsExpanded(track.id);
        const loadedInserts = (track.inserts ?? []).filter(Boolean).length;
        const rackId = escapeHtml(`inserts-${track.id}`);
        return `<div class="channel ${selected ? 'is-selected' : ''} ${audible ? '' : 'is-silenced'} ${expanded ? '' : 'is-inserts-collapsed'}" data-track="${id}" style="--track-color:${escapeHtml(track.color)}">
          <div class="channel-head">
            <button type="button" class="channel-name" data-action="select-track" title="Edit ${name} track"><span class="ch-dot"></span><span>${name}</span></button>
            <button type="button" class="channel-menu" data-action="track-menu" aria-label="${name} track options" title="Rename, color, reorder or delete">⋯</button>
          </div>
          <button type="button" class="inserts-toggle" data-action="toggle-inserts" aria-expanded="${expanded}" aria-controls="${rackId}" title="${expanded ? 'Hide' : 'Show'} ${name} insert rack">
            <span class="inserts-toggle-label">Inserts</span>
            <span class="inserts-toggle-meta"><span class="inserts-toggle-count">${loadedInserts}/${INSERT_SLOTS}</span><span class="inserts-toggle-chevron" aria-hidden="true">▾</span></span>
          </button>
          ${insertSlotsMarkup(track)}
          <div class="channel-btns">
            <button type="button" class="ms-btn ms-btn--mute ${track.muted ? 'is-on' : ''}" data-action="mute" aria-pressed="${track.muted}" aria-label="Mute ${name}" title="Mute ${name} (M)">M</button>
            <button type="button" class="ms-btn ms-btn--solo ${track.soloed ? 'is-on' : ''}" data-action="solo" aria-pressed="${track.soloed}" aria-label="Solo ${name}" title="Solo ${name} (S)">S</button>
          </div>
          <div class="fader-row">
            <div class="ch-meter" aria-hidden="true"><i class="ch-meter-fill" data-ch-meter="${id}"></i></div>
            <div class="fader" role="slider" tabindex="0" data-track="${id}" style="--level:${track.volume}" aria-label="${name} volume" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(track.volume * 100)}" aria-valuetext="${volumeDb(track.volume)}" title="Drag to set ${name} volume">
              <div class="fader-rail"><div class="fader-fill"></div><div class="fader-thumb"></div></div>
            </div>
          </div>
          <span class="fader-db">${volumeDb(track.volume)}</span>
          <div class="pan-row">
            <input class="pan-slider" type="range" min="-1" max="1" step="0.02" value="${track.pan}" data-action="pan" aria-label="${name} pan" />
            <span class="pan-value">${formatPan(track.pan)}</span>
          </div>
        </div>`;
      })
      .join('');
    if (rackScroll.size > 0) {
      for (const channel of this.channelsEl.querySelectorAll<HTMLElement>('.channel[data-track]')) {
        const list = channel.querySelector<HTMLElement>('.inserts');
        const top = channel.dataset.track ? rackScroll.get(channel.dataset.track) : undefined;
        if (list && top) list.scrollTop = top;
      }
    }
    if (previousScrollLeft > 0) this.channelsEl.scrollLeft = previousScrollLeft;
    this.channelMeters = Array.from(this.channelsEl.querySelectorAll<HTMLElement>('[data-ch-meter]'))
      .map((el) => ({ id: el.dataset.chMeter ?? '', el }))
      .filter((item) => item.id !== '');
    this.chMeterState.clear();
  }

  private updateFaderDom(fader: HTMLElement, track: Track): void {
    this.updateFaderDisplay(fader, track.volume);
  }

  /** Direct DOM update of one mixer fader; does not change the saved manual value. */
  private updateFaderDisplay(fader: HTMLElement, value: number): void {
    const level = clamp(value, 0, 1);
    fader.style.setProperty('--level', String(level));
    fader.setAttribute('aria-valuenow', String(Math.round(level * 100)));
    const text = volumeDb(level);
    fader.setAttribute('aria-valuetext', text);
    const db = fader.closest('.channel')?.querySelector('.fader-db');
    if (db && db.textContent !== text) db.textContent = text;
  }

  /** Puts mixer faders and pan sliders back on their manual values after playback stops or pauses. */
  private syncMixerVisualsToProject(): void {
    if (!this.channelsEl) return;
    for (const track of this.project.tracks) {
      const channel = this.channelsEl.querySelector<HTMLElement>(`.channel[data-track="${CSS.escape(track.id)}"]`);
      if (!channel) continue;
      const fader = channel.querySelector<HTMLElement>('.fader');
      if (fader && this.faderDragTrackId !== track.id) this.updateFaderDisplay(fader, track.volume);
      const panInput = channel.querySelector<HTMLInputElement>('.pan-slider');
      if (panInput && this.panDragTrackId !== track.id) {
        const next = String(Math.round(track.pan * 100) / 100);
        if (panInput.value !== next) panInput.value = next;
      }
      const panLabel = channel.querySelector<HTMLElement>('.pan-value');
      if (panLabel) panLabel.textContent = formatPan(track.pan);
    }
  }

  private renderTransport(): void {
    const playBtn = this.el<HTMLButtonElement>('playBtn');
    const recBtn = this.el<HTMLButtonElement>('recBtn');
    const stopBtn = this.el<HTMLButtonElement>('stopBtn');
    const loopBtn = this.el<HTMLButtonElement>('loopBtn');
    const recording = this.transport === 'recording';
    const playing = this.transport === 'playing';
    const busy = this.startingRecording;
    const exporting = this.exporting;

    playBtn.innerHTML = `${icon(playing ? 'pause' : 'play', 16)}<span>${playing ? 'Pause' : 'Play'}</span>`;
    playBtn.disabled = recording || busy || exporting;
    playBtn.classList.toggle('is-active', playing);
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    playBtn.title = playing ? 'Pause playback (Space stops and returns to the start)' : 'Play from the playhead (Space)';
    stopBtn.title = 'Stop and return to bar 1';

    recBtn.innerHTML = `<span class="rec-dot"></span><span>${busy ? 'Mic…' : 'Rec'}</span>`;
    recBtn.classList.toggle('is-recording', recording);
    recBtn.classList.toggle('is-starting', busy);
    recBtn.disabled = exporting;
    recBtn.setAttribute('aria-pressed', String(recording));
    recBtn.setAttribute('aria-label', recording ? 'Finish microphone recording' : 'Start microphone recording');
    recBtn.title = recording ? 'Finish the take and keep playing (R)' : 'Record microphone from the playhead (R)';

    loopBtn.classList.toggle('is-on', this.loop);
    loopBtn.setAttribute('aria-pressed', String(this.loop));
    loopBtn.disabled = recording || busy;
    loopBtn.title = this.loop ? 'Loop is on. Tap to play once and stop at the end.' : 'Loop is off. Tap to repeat the song.';
    const writeBtn = this.el<HTMLButtonElement>('autoWriteBtn');
    writeBtn.classList.toggle('is-on', this.autoWrite);
    writeBtn.setAttribute('aria-pressed', String(this.autoWrite));
    writeBtn.title = this.autoWrite
      ? 'Auto Write is armed. Drag a fader, pan slider or plugin knob while the song plays (W).'
      : 'Auto Write: record fader, pan and plugin knob moves into automation lanes (W).';

    const patBtn = this.el<HTMLButtonElement>('patModeBtn');
    const songBtn = this.el<HTMLButtonElement>('songModeBtn');
    patBtn.classList.toggle('is-on', this.patternMode === 'pat');
    patBtn.setAttribute('aria-pressed', String(this.patternMode === 'pat'));
    songBtn.classList.toggle('is-on', this.patternMode === 'song');
    songBtn.setAttribute('aria-pressed', String(this.patternMode === 'song'));
    const metroBtn = this.el<HTMLButtonElement>('metroBtn');
    metroBtn.classList.toggle('is-on', this.metronomeOn);
    metroBtn.setAttribute('aria-pressed', String(this.metronomeOn));
    metroBtn.title = this.metronomeOn
      ? 'Metronome is on. Tap to mute the clicks.'
      : 'Metronome: click on every beat while playing or recording.';

    this.ppWavBtnEl.innerHTML = `${icon('download', 18)}<span>${exporting ? 'Rendering WAV…' : 'Export WAV'}</span>`;
    this.ppWavBtnEl.setAttribute('aria-label', exporting ? 'Rendering WAV' : 'Export WAV');
    this.ppWavBtnEl.disabled = exporting || recording || busy;
    this.ppWavBtnEl.title = recording || busy ? 'Finish the recording first' : 'Export the arrangement as a WAV file';

    const bpmDec = this.el<HTMLButtonElement>('bpmDec');
    const bpmInc = this.el<HTMLButtonElement>('bpmInc');
    bpmDec.disabled = recording || busy || this.project.bpm <= 60;
    bpmInc.disabled = recording || busy || this.project.bpm >= 180;
    this.renderBpm();
  }

  private updatePlayheadUI(beat: number, active: boolean): void {
    const total = this.totalBeats();
    const bounded = clamp(beat, 0, total);
    const left = `${total > 0 ? (bounded / total) * 100 : 0}%`;
    if (left !== this.lastPlayheadLeft) {
      this.lastPlayheadLeft = left;
      this.playheadEl.style.left = left;
    }
    const bar = Math.min(this.project.bars, Math.floor(Math.max(0, bounded) / BEATS_PER_BAR) + 1);
    const beatInBar = Math.min(BEATS_PER_BAR, Math.floor(((Math.max(0, bounded) % BEATS_PER_BAR) + 1e-6) % BEATS_PER_BAR) + 1);
    // FL-style BAR:BEAT:TICK timecode, with 960 ticks per beat.
    const fraction = Math.max(0, bounded) - Math.floor(Math.max(0, bounded));
    const tick = Math.min(959, Math.floor(fraction * 960 + 1e-6));
    const text = `${String(bar).padStart(3, '0')}:${pad2(beatInBar)}:${String(tick).padStart(3, '0')}`;
    if (text !== this.lastPosText) {
      this.lastPosText = text;
      this.posReadoutEl.textContent = text;
    }
    const state = this.transport === 'recording' ? 'recording' : this.transport === 'playing' ? 'playing' : 'idle';
    if (state !== this.lastPosState) {
      this.lastPosState = state;
      this.arrPosEl.classList.toggle('is-recording', state === 'recording');
      this.arrPosEl.classList.toggle('is-playing', state === 'playing');
    }
    this.updateEditorCursor(active && this.isTransportActive());
  }

  /** Caches editor cursor cells once per editor render instead of querying the DOM on every step. */
  private cacheEditorCursorEls(): void {
    const cells: HTMLElement[][] = Array.from({ length: STEPS_PER_BAR }, () => []);
    const heads: HTMLElement[][] = Array.from({ length: STEPS_PER_BAR }, () => []);
    for (const cell of this.editorBodyEl.querySelectorAll<HTMLElement>('.seq-cell')) {
      const step = Number(cell.dataset.step);
      if (Number.isInteger(step) && step >= 0 && step < STEPS_PER_BAR) cells[step].push(cell);
    }
    for (const head of this.editorBodyEl.querySelectorAll<HTMLElement>('.seq-head-step')) {
      const step = Number(head.dataset.step);
      if (Number.isInteger(step) && step >= 0 && step < STEPS_PER_BAR) heads[step].push(head);
    }
    this.cursorCellsByStep = cells;
    this.cursorHeadsByStep = heads;
    this.cursorEl = this.editorBodyEl.querySelector<HTMLElement>('.pr-cursor');
  }

  private updateEditorCursor(active: boolean): void {
    const beatInBar = ((this.currentBeat % BEATS_PER_BAR) + BEATS_PER_BAR) % BEATS_PER_BAR;
    const step = active ? Math.min(STEPS_PER_BAR - 1, Math.floor(beatInBar / STEP_BEATS + 1e-6)) : -1;
    if (step === this.lastEditorStep) return;
    const previous = this.lastEditorStep;
    this.lastEditorStep = step;
    if (previous >= 0 && previous < STEPS_PER_BAR) {
      for (const cell of this.cursorCellsByStep[previous] ?? []) cell.classList.remove('is-current');
      for (const head of this.cursorHeadsByStep[previous] ?? []) head.classList.remove('is-current');
    }
    if (step >= 0) {
      for (const cell of this.cursorCellsByStep[step] ?? []) cell.classList.add('is-current');
      for (const head of this.cursorHeadsByStep[step] ?? []) head.classList.add('is-current');
    }
    const cursor = this.cursorEl;
    if (cursor) {
      cursor.style.display = step >= 0 ? 'block' : 'none';
      if (step >= 0) cursor.style.left = `${(step / STEPS_PER_BAR) * 100}%`;
    }
  }

  private updateMeters(): void {
    const meter = this.engine.getMeter();
    this.meterL = Math.max(meter.left, this.meterL * 0.86);
    this.meterR = Math.max(meter.right, this.meterR * 0.86);
    if (this.meterL < 0.004) this.meterL = 0;
    if (this.meterR < 0.004) this.meterR = 0;
    const pctL = Math.round(this.meterL * 100);
    const pctR = Math.round(this.meterR * 100);
    if (pctL !== this.lastMeterL) {
      this.lastMeterL = pctL;
      this.meterLEl.style.setProperty('--meter', `${pctL}%`);
    }
    if (pctR !== this.lastMeterR) {
      this.lastMeterR = pctR;
      this.meterREl.style.setProperty('--meter', `${pctR}%`);
    }
    for (const { id, el } of this.channelMeters) {
      const raw = this.engine.getTrackLevel(id);
      const previous = this.chMeterState.get(id) ?? 0;
      let next = Math.max(raw, previous * 0.84);
      if (next < 0.004) next = 0;
      this.chMeterState.set(id, next);
      const pct = `${Math.round(next * 100)}%`;
      if (el.style.getPropertyValue('--meter') !== pct) el.style.setProperty('--meter', pct);
    }
    if (meter.reduction < -0.3) this.limiterHoldUntil = performance.now() + 180;
    const lit = performance.now() < this.limiterHoldUntil;
    if (lit !== this.limiterLit) {
      this.limiterLit = lit;
      this.limiterBadgeEl.classList.toggle('is-active', lit);
      this.mixerPanelEl.classList.toggle('is-limiting', lit);
    }
  }

  private finishPlayback(): void {
    this.finishAutomationWrite();
    this.engine.stop();
    this.transport = 'stopped';
    this.currentBeat = 0;
    this.isScrubbing = false;
    this.arrInnerEl.classList.remove('is-scrubbing');
    this.syncMixerVisualsToProject();
    this.renderTransport();
    this.updatePlayheadUI(0, false);
  }

  private frame = (): void => {
    if (this.isTransportActive()) {
      const raw = this.engine.getPositionBeats();
      if (this.transport === 'recording') {
        if (raw >= this.totalBeats() - 0.001) {
          // Recording past the end bar expands the timeline automatically (up to MAX_BARS).
          if (this.project.bars < MAX_BARS) this.growBarsLive(this.project.bars + 4);
          else this.autoFinishRecording();
        }
        if (this.transport === 'recording' && !this.isScrubbing) {
          this.currentBeat = raw;
          this.updatePlayheadUI(raw, true);
        }
        if (this.recording) {
          const text = `● ${formatClock((performance.now() - this.recording.startedAt) / 1000)}`;
          const timer = this.recTimerEl ?? (this.recTimerEl = this.editorBodyEl.querySelector<HTMLElement>('#recTimer'));
          if (timer && timer.textContent !== text) timer.textContent = text;
        }
      } else if (!this.isScrubbing) {
        if (this.patternMode === 'pat') {
          // PAT mode repeats the selected clip, or the bar under the playhead, without changing the engine.
          const region = this.patternRegion();
          if (raw >= region.end - 0.001 || raw < region.start - 0.001) {
            if (this.loop) {
              this.currentBeat = region.start;
              this.engine.seek(region.start);
              this.updatePlayheadUI(region.start, true);
            } else {
              this.finishPlayback();
            }
          } else {
            this.currentBeat = raw;
            this.updatePlayheadUI(raw, true);
          }
        } else if (!this.loop && raw >= this.totalBeats() - 0.001) {
          this.finishPlayback();
        } else {
          this.currentBeat = raw;
          this.updatePlayheadUI(raw, true);
        }
      }
    }
    // Animate automated faders, pan sliders and open plugin controls without re-rendering.
    if (this.isTransportActive()) this.updateAutomationVisuals();
    // Analysers and meter CSS variables are only updated on the visible Mixer page.
    if (this.screen === 'studio' && this.page === 'mixer') this.updateMeters();
    if (!this.fxBackdropEl.hidden && !this.isTransportActive()) this.updateFxLiveParams();
    this.frameRaf = null;
    if (this.shouldAnimate()) this.frameRaf = window.requestAnimationFrame(this.frame);
  };

  private requestFrame(): void {
    if (this.frameRaf !== null) return;
    this.frameRaf = window.requestAnimationFrame(this.frame);
  }

  /** Keeps the animation loop alive only for transport, live monitoring or meter decay. */
  private shouldAnimate(): boolean {
    if (this.isTransportActive() || this.settingsMicActive) return true;
    if (this.screen === 'studio' && this.page === 'mixer') {
      if (this.meterL > 0 || this.meterR > 0) return true;
      if (performance.now() < this.limiterHoldUntil) return true;
      for (const value of this.chMeterState.values()) if (value > 0) return true;
    }
    return false;
  }

  /* ---------------------------------------------------------------- */
  /* Arrangement interactions                                         */
  /* ---------------------------------------------------------------- */

  private onArrangementPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target as Element;
    const autoCanvas = target.closest<HTMLCanvasElement>('.auto-canvas');
    if (autoCanvas) {
      this.startAutomationPointer(event, autoCanvas);
      return;
    }
    const clipEl = target.closest<HTMLElement>('.clip');
    if (clipEl?.dataset.trackId && clipEl.dataset.clipId) {
      const track = this.project.tracks.find((item) => item.id === clipEl.dataset.trackId);
      const clip = track?.clips.find((item) => item.id === clipEl.dataset.clipId);
      if (track && clip) {
        this.startClipInteraction(event, track, clip, clipEl);
        return;
      }
    }
    this.startScrub(event);
  }

  private beatFromClientX(clientX: number): number {
    const rect = this.arrInnerEl.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    const total = this.totalBeats();
    let beat = Math.round((ratio * total) / STEP_BEATS) * STEP_BEATS;
    if (beat >= total) beat = Math.max(0, total - STEP_BEATS);
    return beat;
  }

  private startScrub(event: PointerEvent): void {
    if (this.transport === 'recording') {
      this.showToast('Stop recording to move the playhead.', 'info');
      return;
    }
    event.preventDefault();
    const pointerId = event.pointerId;
    const beforeBeat = this.currentBeat;
    this.isScrubbing = true;
    this.arrInnerEl.classList.add('is-scrubbing');
    this.scrubBeat = this.beatFromClientX(event.clientX);
    this.currentBeat = this.scrubBeat;
    this.updatePlayheadUI(this.scrubBeat, this.isTransportActive());

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      this.scrubBeat = this.beatFromClientX(ev.clientX);
      this.currentBeat = this.scrubBeat;
      this.updatePlayheadUI(this.scrubBeat, this.isTransportActive());
    };
    let cleanup: () => void = () => undefined;
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      this.movePlayhead(this.scrubBeat);
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      this.currentBeat = beforeBeat;
      this.updatePlayheadUI(beforeBeat, this.isTransportActive());
    };
    cleanup = () => {
      this.isScrubbing = false;
      this.arrInnerEl.classList.remove('is-scrubbing');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  private movePlayhead(beat: number): void {
    if (this.transport === 'recording') return;
    const total = this.totalBeats();
    const wrapped = ((beat % total) + total) % total;
    let snapped = Math.round(wrapped / STEP_BEATS) * STEP_BEATS;
    if (snapped >= total) snapped = 0;
    this.currentBeat = snapped;
    if (this.transport === 'playing') this.engine.seek(snapped);
    this.updatePlayheadUI(snapped, this.isTransportActive());
  }

  private setArrTool(tool: ArrangementTool): void {
    if (tool !== 'move' && tool !== 'resize' && tool !== 'split') return;
    this.arrTool = tool;
    this.arrInnerEl.dataset.arrTool = tool;
    this.lastClipTap = null;
    const seg = document.getElementById('arrToolSeg');
    if (!seg) return;
    for (const btn of seg.querySelectorAll<HTMLElement>('[data-arr-tool]')) {
      const active = btn.dataset.arrTool === tool;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  private startClipInteraction(event: PointerEvent, track: Track, clip: Clip, clipEl: HTMLElement): void {
    event.preventDefault();
    if (this.arrTool === 'split') {
      this.startClipSplit(event, track, clip, clipEl);
      return;
    }
    const pointerId = event.pointerId;
    const synth = track.kind !== 'mic';
    // The Resize tool resizes from anywhere on a synth clip, so narrow clips need no tiny edge handle.
    const mode: 'move' | 'resize' = synth && this.arrTool === 'resize' ? 'resize' : 'move';
    const arrRect = this.arrInnerEl.getBoundingClientRect();
    const barsPx = arrRect.width / this.project.bars;
    if (barsPx <= 0) return;
    const startX = event.clientX;
    const origStart = clip.start;
    const origLen = clip.length;
    const lengthBars = clipLengthBars(clip, this.project.bpm);
    const others = track.clips
      .filter((item) => item.id !== clip.id)
      .map((item) => ({ start: item.start, end: item.start + clipLengthBars(item, this.project.bpm) }));
    const prevEnd = Math.max(0, ...others.filter((item) => item.end <= origStart + 1e-6).map((item) => item.end));
    const nextStart = Math.min(
      MAX_BARS,
      ...others.filter((item) => item.start >= origStart + lengthBars - 1e-6).map((item) => item.start),
    );
    let pendingStart = origStart;
    let pendingLen = origLen;
    let pendingLenBars = lengthBars;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return;
      moved = true;
      clipEl.classList.add('is-dragging');
      const deltaBars = dx / barsPx;
      if (mode === 'resize') {
        const maxLen = Math.max(1, nextStart - origStart);
        pendingLen = clamp(origLen + Math.round(deltaBars), 1, maxLen);
        pendingLenBars = pendingLen;
      } else if (synth) {
        const maxStart = Math.max(prevEnd, nextStart - lengthBars);
        pendingStart = clamp(origStart + Math.round(deltaBars), prevEnd, maxStart);
        pendingLenBars = lengthBars;
      } else {
        const snapped = Math.round(deltaBars * STEPS_PER_BAR) / STEPS_PER_BAR;
        const maxStart = Math.max(prevEnd, nextStart - lengthBars);
        pendingStart = clamp(origStart + snapped, prevEnd, maxStart);
        pendingLenBars = lengthBars;
      }
      // Dragging past the current end bar expands the timeline automatically.
      this.growBarsLive(pendingStart + pendingLenBars);
      const widthPct = Math.max(0.5, Math.min(1 - Math.min(1, pendingStart / this.project.bars), pendingLenBars / this.project.bars) * 100);
      clipEl.style.left = `${Math.max(0, Math.min(1, pendingStart / this.project.bars)) * 100}%`;
      clipEl.style.width = `${widthPct}%`;
    };
    let cleanup: () => void = () => undefined;
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      if (!moved) {
        if (ev.pointerType !== 'mouse') {
          const now = performance.now();
          const last = this.lastClipTap;
          if (last && last.clipId === clip.id && last.trackId === track.id && now - last.at < 420) {
            this.lastClipTap = null;
            this.openClipInEditor(track.id, clip.id);
            return;
          }
          this.lastClipTap = { clipId: clip.id, trackId: track.id, at: now };
        }
        this.selectClip(track.id, clip.id);
        return;
      }
      this.lastClipTap = null;
      clip.start = pendingStart;
      clip.length = pendingLen;
      const changed = this.selectedTrackId !== track.id;
      this.selectedTrackId = track.id;
      this.selectedClipId = clip.id;
      if (changed) {
        this.selectedNoteId = null;
        this.editorMode = 'draw';
        this.disarmClear();
      }
      if (!synth && this.transport === 'playing') this.engine.seek(this.engine.getPositionBeats());
      this.renderArrangement();
      this.renderEditor({ focusPiano: false });
      this.renderMixer();
      this.markDirty();
      this.vibrate(6);
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      this.renderArrangement(true);
    };
    cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      clipEl.classList.remove('is-dragging');
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  /** Split tool: a tap inside a clip cuts it at that bar position. */
  private startClipSplit(event: PointerEvent, track: Track, clip: Clip, clipEl: HTMLElement): void {
    event.preventDefault();
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    let active = true;
    let cleanup: () => void = () => undefined;
    const onUp = (ev: PointerEvent) => {
      if (!active || ev.pointerId !== pointerId) return;
      active = false;
      cleanup();
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) return;
      const rect = this.arrInnerEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      const barPos = clamp(((ev.clientX - rect.left) / rect.width) * this.project.bars, 0, this.project.bars);
      this.splitClipAt(track, clip, barPos);
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      active = false;
      cleanup();
    };
    cleanup = () => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      clipEl.classList.remove('is-splitting');
    };
    clipEl.classList.add('is-splitting');
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  private splitClipAt(track: Track, clip: Clip, barPos: number): void {
    const bpm = this.project.bpm;
    const synthClip = track.kind !== 'mic' && !clip.audio;
    if (synthClip) {
      const clipEnd = clip.start + clip.length;
      const cut = Math.round(barPos);
      if (cut <= clip.start + 1e-6 || cut >= clipEnd - 1e-6) {
        this.showToast('Tap a bar line inside a clip with 2 or more bars to split it.', 'info');
        return;
      }
      const right: Clip = { id: uid('clip'), start: cut, length: clipEnd - cut };
      clip.length = cut - clip.start;
      track.clips.push(right);
      track.clips.sort((a, b) => a.start - b.start);
      this.selectedTrackId = track.id;
      this.selectedClipId = right.id;
      this.selectedNoteId = null;
      this.renderArrangement();
      this.renderEditor({ focusPiano: false });
      this.renderMixer();
      this.markDirty();
      this.vibrate(6);
      this.showToast('Clip split at the bar line.', 'success');
      return;
    }
    const audio = clip.audio;
    if (!audio) return;
    const barSec = barSeconds(bpm);
    const offsetBars = barPos - clip.start;
    const clipBars = audio.duration / barSec;
    if (offsetBars <= 0 || offsetBars >= clipBars) {
      this.showToast('Tap inside the take to split it.', 'info');
      return;
    }
    const samples = getMicSamples(audio);
    const rate = audio.sampleRate;
    const cutSample = Math.round(offsetBars * barSec * rate);
    const minSamples = Math.round(rate * 0.05);
    if (samples.length < minSamples * 2 || cutSample < minSamples || cutSample > samples.length - minSamples) {
      this.showToast('Split needs at least 0.05 seconds on each side.', 'info');
      return;
    }
    const leftAudio = micAudioFromSamples(samples.slice(0, cutSample), rate);
    const rightAudio = micAudioFromSamples(samples.slice(cutSample), rate);
    clip.audio = leftAudio;
    clip.length = leftAudio.duration / barSec;
    const right: Clip = {
      id: uid('mic'),
      start: clip.start + leftAudio.duration / barSec,
      length: rightAudio.duration / barSec,
      audio: rightAudio,
    };
    track.clips.push(right);
    track.clips.sort((a, b) => a.start - b.start);
    this.ensureBarsFor(right.start + right.length);
    this.selectedTrackId = track.id;
    this.selectedClipId = right.id;
    this.selectedNoteId = null;
    if (this.transport === 'playing') this.engine.seek(this.engine.getPositionBeats());
    this.renderArrangement();
    this.renderEditor({ focusPiano: false });
    this.renderMixer();
    this.markDirty();
    this.vibrate(6);
    this.showToast('Mic take split.', 'success');
  }

  /** Selects the clip's track and opens the Editor on that clip (double-tap or double-click). */
  private openClipInEditor(trackId: string, clipId: string): void {
    const track = this.project.tracks.find((item) => item.id === trackId);
    const clip = track?.clips.find((item) => item.id === clipId);
    if (!track || !clip) return;
    const now = performance.now();
    if (
      now - this.lastClipOpenAt < 350 &&
      this.page === 'editor' &&
      this.selectedTrackId === track.id &&
      this.selectedClipId === clip.id
    ) {
      return;
    }
    this.lastClipOpenAt = now;
    this.lastClipTap = null;
    const changed = this.selectedTrackId !== track.id;
    this.selectedTrackId = track.id;
    this.selectedClipId = clip.id;
    this.selectedNoteId = null;
    if (changed) {
      this.editorMode = 'draw';
      this.disarmClear();
    }
    this.renderArrangement();
    this.renderEditor({ focusPiano: track.kind === 'bass' || track.kind === 'lead' });
    this.renderMixer();
    if (this.page !== 'editor') this.setPage('editor');
    this.vibrate(8);
  }

  private findFreeSlot(track: Track, desiredStart: number): { start: number; length: number } | null {
    const limit = MAX_BARS;
    const occupied = track.clips.map((clip) => ({
      start: clip.start,
      end: clip.start + clipLengthBars(clip, this.project.bpm),
    }));
    const tryFrom = (from: number): { start: number; length: number } | null => {
      for (let start = Math.max(0, Math.floor(from)); start < limit; start++) {
        for (let length = Math.min(2, limit - start); length >= 1; length--) {
          const end = start + length;
          const hit = occupied.some((item) => start < item.end - 1e-6 && end > item.start + 1e-6);
          if (!hit) return { start, length };
        }
      }
      return null;
    };
    return tryFrom(desiredStart) ?? (desiredStart > 0 ? tryFrom(0) : null);
  }

  private addClip(): void {
    const track = this.selectedTrack();
    if (!track) return;
    if (track.kind === 'mic') {
      this.showToast('Use REC or load a sound to add an audio clip.', 'info');
      return;
    }
    const selected = this.selectedClip();
    const desired = selected ? selected.start + selected.length : Math.floor(this.currentBeat / BEATS_PER_BAR);
    const slot = this.findFreeSlot(track, desired);
    if (!slot) {
      this.showToast('No free space for another clip on this track. Move or delete a clip first.', 'info');
      return;
    }
    const newClip: Clip = { id: uid('clip'), start: slot.start, length: slot.length };
    track.clips.push(newClip);
    track.clips.sort((a, b) => a.start - b.start);
    this.ensureBarsFor(newClip.start + newClip.length);
    this.selectedClipId = newClip.id;
    this.renderArrangement();
    this.renderEditor({ focusPiano: false });
    this.markDirty();
    this.vibrate(6);
  }

  private duplicateClip(): void {
    const track = this.selectedTrack();
    const selected = this.selectedClip();
    if (!track) return;
    if (track.kind === 'mic') {
      this.showToast('Audio clips cannot be duplicated.', 'info');
      return;
    }
    if (!selected) {
      this.showToast('Select a clip to duplicate.', 'info');
      return;
    }
    const slot = this.findFreeSlot(track, selected.start + selected.length);
    if (!slot) {
      this.showToast('No free space for another clip on this track. Move or delete a clip first.', 'info');
      return;
    }
    const copy: Clip = { id: uid('clip'), start: slot.start, length: slot.length };
    track.clips.push(copy);
    track.clips.sort((a, b) => a.start - b.start);
    this.ensureBarsFor(copy.start + copy.length);
    this.selectedClipId = copy.id;
    this.renderArrangement();
    this.renderEditor({ focusPiano: false });
    this.markDirty();
    this.vibrate(6);
  }

  private deleteClip(): void {
    const track = this.selectedTrack();
    const clip = this.selectedClip();
    if (!clip) return;
    const wasMic = Boolean(clip.audio);
    const index = track.clips.findIndex((item) => item.id === clip.id);
    if (index < 0) return;
    track.clips.splice(index, 1);
    const nextClip = track.clips[Math.min(index, track.clips.length - 1)] ?? null;
    this.selectedClipId = nextClip?.id ?? null;
    this.selectedNoteId = null;
    if (wasMic && this.transport === 'playing') this.engine.seek(this.engine.getPositionBeats());
    this.renderArrangement();
    this.renderEditor({ focusPiano: false });
    this.renderMixer();
    this.markDirty();
  }

  /* ---------------------------------------------------------------- */
  /* Editor interactions                                              */
  /* ---------------------------------------------------------------- */

  private disarmClear(): void {
    this.clearArmedUntil = 0;
    if (this.clearArmTimer !== null) {
      window.clearTimeout(this.clearArmTimer);
      this.clearArmTimer = null;
    }
  }

  private onEditorToolClick(event: MouseEvent): void {
    const btn = (event.target as Element).closest<HTMLButtonElement>('[data-action]');
    if (!btn || btn.disabled) return;
    const action = btn.dataset.action;
    if (action === 'mode-draw' || action === 'mode-erase') {
      const mode: EditorMode = action === 'mode-draw' ? 'draw' : 'erase';
      if (this.editorMode === mode) return;
      this.editorMode = mode;
      this.renderEditor({ focusPiano: false });
      return;
    }
    if (action === 'toggle-pads') {
      const track = this.selectedTrack();
      if (!track || track.kind === 'mic') return;
      this.editorPads = !this.editorPads;
      this.disarmClear();
      this.cancelPendingGridTap();
      this.renderEditor({ focusPiano: false }, true);
      this.vibrate(4);
      return;
    }
    if (action === 'open-instrument') {
      void this.openSynthGui();
      return;
    }
    if (action === 'clear') this.handleClear();
  }

  private onEditorToolChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || target.dataset.synthSelect === undefined) return;
    const track = this.selectedTrack();
    if (!track || (track.kind !== 'bass' && track.kind !== 'lead')) return;
    const raw = target.value;
    const next = (INSTRUMENT_IDS as readonly string[]).includes(raw) ? (raw as InstrumentId) : undefined;
    if (track.instrument === next) return;
    if (next) {
      track.instrument = next;
      delete track.instrumentParams;
    } else {
      delete track.instrument;
      delete track.instrumentParams;
    }
    this.closeSynthGui();
    this.engine.setProject(this.project);
    this.markDirty();
    this.renderEditor({ focusPiano: false }, true);
    this.renderArrangement();
    const def = next ? CUSTOM_WAMS.find((item) => item.id === next) : null;
    this.showToast(next ? `${def?.name ?? 'Synth'} loaded on ${track.name}.` : `Classic synth loaded on ${track.name}.`, 'success');
    this.vibrate(6);
  }

  private async openSynthGui(): Promise<void> {
    const track = this.selectedTrack();
    if (!track || (track.kind !== 'bass' && track.kind !== 'lead') || !track.instrument) return;
    const token = ++this.synthToken;
    this.synthTrackId = track.id;
    try {
      await this.ensureAudio();
    } catch (err) {
      this.showToast(this.describeError(err, 'Audio is not available. Tap Play to unlock sound, then retry.'), 'error');
      return;
    }
    const runtime = this.engine.getInstrumentRuntime(track.id) ?? (await this.engine.ensureInstrument(track));
    if (!runtime || token !== this.synthToken) return;
    const def = CUSTOM_WAMS.find((item) => item.id === track.instrument);
    this.synthTitleEl.textContent = `${def?.name ?? 'Synth'} · ${track.name}`;
    this.cleanupSynthGui();
    this.synthBackdropEl.hidden = false;
    document.body.classList.add('fx-open');
    this.synthGuiMountEl.innerHTML = '<div class="fx-empty">Loading synth interface…</div>';
    let gui: Element | null | undefined = null;
    try {
      if (typeof runtime.module.createGui === 'function') gui = await runtime.module.createGui();
    } catch (err) {
      console.warn('Synth GUI could not be created', err);
    }
    if (token !== this.synthToken || this.synthBackdropEl.hidden || this.synthTrackId !== track.id) {
      if (gui && typeof runtime.module.destroyGui === 'function') {
        try {
          runtime.module.destroyGui(gui);
        } catch {
          // Ignore cleanup errors from third-party GUIs.
        }
      }
      return;
    }
    if (gui) {
      this.synthGui = gui;
      this.synthRuntime = runtime;
      this.synthGuiMountEl.innerHTML = '';
      this.synthGuiMountEl.appendChild(gui);
    } else {
      this.synthGuiMountEl.innerHTML = '<div class="fx-empty">This synth has no custom interface.</div>';
    }
  }

  private cleanupSynthGui(): void {
    const gui = this.synthGui;
    const runtime = this.synthRuntime;
    this.synthGui = null;
    this.synthRuntime = null;
    if (!gui) return;
    try {
      if (runtime && typeof runtime.module.destroyGui === 'function') runtime.module.destroyGui(gui);
    } catch {
      // Ignore GUI cleanup errors.
    }
    try {
      gui.remove();
    } catch {
      // Already removed.
    }
  }

  private closeSynthGui(): void {
    if (this.synthBackdropEl.hidden) return;
    this.synthToken++;
    this.cleanupSynthGui();
    this.synthBackdropEl.hidden = true;
    document.body.classList.remove('fx-open');
    this.synthTrackId = null;
  }

  private handleClear(): void {
    const track = this.selectedTrack();
    if (track.kind === 'mic') return;
    const now = Date.now();
    if (now < this.clearArmedUntil) {
      this.disarmClear();
      if (track.kind === 'drums') track.drumSteps = emptyDrumSteps();
      else track.notes = [];
      this.selectedNoteId = null;
      this.editorMode = 'draw';
      this.renderEditor({ focusPiano: false });
      this.renderArrangement();
      this.markDirty();
      this.vibrate(10);
      return;
    }
    this.clearArmedUntil = now + 2400;
    this.renderEditor({ focusPiano: false });
    const btn = this.editorToolsEl.querySelector<HTMLButtonElement>('.clear-btn');
    if (btn) {
      btn.textContent = 'Sure?';
      btn.classList.add('is-armed');
      btn.title = 'Tap again within 2 seconds to clear this pattern';
    }
    if (this.clearArmTimer !== null) window.clearTimeout(this.clearArmTimer);
    this.clearArmTimer = window.setTimeout(() => {
      this.clearArmTimer = null;
      if (Date.now() < this.clearArmedUntil) return;
      const current = this.editorToolsEl.querySelector<HTMLButtonElement>('.clear-btn');
      if (current) {
        current.textContent = 'Clear';
        current.classList.remove('is-armed');
      }
    }, 2400);
  }

  private onEditorClick(event: MouseEvent): void {
    const target = event.target as Element;
    const track = this.selectedTrack();
    if (!track) return;
    const padActionBtn = target.closest<HTMLButtonElement>('[data-pad-action]');
    if (padActionBtn) {
      const action = padActionBtn.dataset.padAction;
      if (action === 'step-rec') {
        this.padsState.stepRecord = !this.padsState.stepRecord;
        this.renderEditor({ focusPiano: false }, true);
        return;
      }
      if (action === 'load') {
        if (track.kind !== 'drums') return;
        this.padSamplePad = this.padsState.selectedPad;
        this.padSampleInputEl.value = '';
        this.padSampleInputEl.click();
        return;
      }
      if (action === 'clear') {
        if (track.kind !== 'drums' || !track.drumPads) return;
        const key = String(this.padsState.selectedPad);
        if (!track.drumPads[key]) return;
        delete track.drumPads[key];
        if (Object.keys(track.drumPads).length === 0) delete track.drumPads;
        this.markDirty();
        this.renderEditor({ focusPiano: false });
        this.showToast('Pad sample cleared.', 'info');
      }
      return;
    }
    const chordBtn = target.closest<HTMLButtonElement>('[data-chord-mode]');
    if (chordBtn?.dataset.chordMode) {
      const mode = chordBtn.dataset.chordMode as ChordMode;
      if (mode === 'single' || mode === 'triad' || mode === 'seventh') {
        this.padsState.chordMode = mode;
        this.renderEditor({ focusPiano: false }, true);
      }
      return;
    }
    const key = target.closest<HTMLButtonElement>('.pr-key');
    if (key) {
      const kind = track.kind;
      if (kind === 'bass' || kind === 'lead') {
        const pitch = Number(key.dataset.pitch);
        void this.withAudio(() => this.engine.previewNote(track.id, kind, pitch, 2));
        this.vibrate(4);
      }
      return;
    }
    const cell = target.closest<HTMLButtonElement>('.seq-cell');
    if (cell) {
      this.toggleStep(cell);
      return;
    }
    if (target.closest<HTMLElement>('.mic-rec-btn')) void this.toggleRecord();
  }

  /** Plays one pad immediately and, when Step Rec is on, writes its hit at the playhead step. */
  private triggerPad(index: number, padEl: HTMLElement): void {
    const track = this.selectedTrack();
    if (!track) return;
    const step = clamp(Math.floor(this.currentBeat / STEP_BEATS + 1e-6) % STEPS_PER_BAR, 0, STEPS_PER_BAR - 1);
    if (index !== this.padsState.selectedPad) {
      this.padsState.selectedPad = index;
      for (const el of this.editorBodyEl.querySelectorAll<HTMLElement>('.mpc-pad')) {
        const active = el.dataset.padIndex === String(index);
        el.classList.toggle('is-selected', active);
        if (el.classList.contains('mpc-pad--note')) el.setAttribute('aria-pressed', String(active));
      }
      if (track.kind === 'drums') this.updatePadControlsDom(track);
    }
    padEl.classList.add('is-hit');
    window.setTimeout(() => padEl.classList.remove('is-hit'), 140);
    if (track.kind === 'drums') {
      const row = Math.floor(index / 4);
      const voice = DRUM_VOICES[row]?.id ?? 'kick';
      const setting = track.padSettings?.[index] ?? { pitch: 0, trim: 0 };
      const sample = track.drumPads?.[String(index)]?.audio ?? null;
      this.engine.resumeIfSuspended();
      void this.withAudio(() => this.engine.previewDrum(track.id, voice, { pitch: setting.pitch, trim: setting.trim, sample }));
      if (this.padsState.stepRecord) {
        if (!track.drumSteps) track.drumSteps = emptyDrumSteps();
        const rowSteps = track.drumSteps[row];
        if (rowSteps && step < rowSteps.length) {
          rowSteps[step] = true;
          this.ensurePadClip(track);
          this.renderArrangement();
          this.markDirty();
        }
      }
      this.vibrate(4);
      return;
    }
    if (track.kind === 'bass' || track.kind === 'lead') {
      const baseMidi = track.kind === 'bass' ? 36 : 48;
      const pitches = padChordPitches(this.padsState.root, this.padsState.scale, this.padsState.chordMode, index, baseMidi);
      const synth = track.kind;
      this.engine.resumeIfSuspended();
      void this.withAudio(() => {
        for (const pitch of pitches) this.engine.previewNote(track.id, synth, pitch, 2);
      });
      if (this.padsState.stepRecord) {
        if (!track.notes) track.notes = [];
        for (const pitch of pitches) {
          const existing = track.notes.findIndex((note) => note.step === step && note.pitch === pitch);
          if (existing >= 0) track.notes.splice(existing, 1);
          track.notes.push({ id: uid('note'), step, length: 2, pitch });
        }
        this.ensurePadClip(track);
        this.renderArrangement();
        this.markDirty();
      }
      this.vibrate(4);
    }
  }

    /** Makes sure a 1-bar clip covers the playhead bar so step-recorded pad hits are audible. */
  private ensurePadClip(track: Track): void {
    const bar = clamp(Math.floor(this.currentBeat / BEATS_PER_BAR + 1e-6), 0, Math.max(0, this.project.bars - 1));
    const covered = track.clips.some((clip) => bar >= clip.start - 1e-6 && bar < clip.start + clipLengthBars(clip, this.project.bpm) - 1e-6);
    if (covered) return;
    const clip: Clip = { id: uid('clip'), start: bar, length: 1 };
    track.clips.push(clip);
    track.clips.sort((a, b) => a.start - b.start);
    if (!this.selectedClipId) this.selectedClipId = clip.id;
  }

  private updatePadControlsDom(track: Track): void {
    const current = this.editorBodyEl.querySelector<HTMLElement>('.pad-ctl');
    if (!current) return;
    const holder = document.createElement('div');
    holder.innerHTML = drumPadControlsMarkup(track, this.padsState.selectedPad);
    const next = holder.firstElementChild;
    if (next) current.replaceWith(next);
  }

  private onEditorInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const ctl = input.dataset.padCtl;
    if (!ctl) return;
    const track = this.selectedTrack();
    if (!track || track.kind !== 'drums') return;
    if (!track.padSettings) track.padSettings = emptyPadSettings();
    while (track.padSettings.length < 16) track.padSettings.push({ pitch: 0, trim: 0 });
    const slot = this.padsState.selectedPad;
    if (!track.padSettings[slot]) track.padSettings[slot] = { pitch: 0, trim: 0 };
    const setting = track.padSettings[slot];
    if (ctl === 'pitch') {
      setting.pitch = clamp(Math.round(parseFloat(input.value) || 0), -24, 24);
      const out = input.closest('.pad-ctl-field')?.querySelector<HTMLElement>('[data-pad-out="pitch"]');
      if (out) out.textContent = `${setting.pitch > 0 ? '+' : ''}${setting.pitch} st`;
      const padEl = this.editorBodyEl.querySelector<HTMLElement>(`.mpc-pad[data-pad-index="${slot}"]`);
      if (padEl && !padEl.classList.contains('has-sample')) {
        const sub = padEl.querySelector<HTMLElement>('.mpc-pad-sub');
        if (sub) sub.textContent = setting.pitch !== 0 ? `${setting.pitch > 0 ? '+' : ''}${setting.pitch}` : '\u00a0';
      }
    } else if (ctl === 'trim') {
      setting.trim = Math.round(clamp(parseFloat(input.value) || 0, 0, 0.75) * 100) / 100;
      const out = input.closest('.pad-ctl-field')?.querySelector<HTMLElement>('[data-pad-out="trim"]');
      if (out) out.textContent = `${Math.round(setting.trim * 100)}%`;
    }
    this.markDirty();
  }

  private onEditorChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const which = target.dataset.padsSelect;
    if (which === 'root') {
      const root = clamp(parseInt(target.value, 10) || 0, 0, 11);
      if (root === this.padsState.root) return;
      this.padsState.root = root;
      this.renderEditor({ focusPiano: false }, true);
    } else if (which === 'scale') {
      const allowed: ScaleName[] = ['Minor', 'Major', 'Dorian', 'Phrygian', 'Pentatonic'];
      const scale = target.value as ScaleName;
      if (!allowed.includes(scale) || scale === this.padsState.scale) return;
      this.padsState.scale = scale;
      this.renderEditor({ focusPiano: false }, true);
    }
  }

  private async onPadSampleFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const pad = this.padSamplePad ?? this.padsState.selectedPad;
    this.padSamplePad = null;
    if (!file) return;
    const track = this.selectedTrack();
    if (!track || track.kind !== 'drums') return;
    try {
      const ctx = await this.ensureAudio();
      const decoded = await decodeAudioDataCompat(ctx, await file.arrayBuffer());
      const audio = micAudioFromBuffer(decoded, MAX_DRUM_SAMPLE_SECONDS);
      if (!track.drumPads) track.drumPads = {};
      const name = baseNameNoExt(file.name).slice(0, 40) || 'Sample';
      track.drumPads[String(pad)] = { name, audio };
      this.padsState.selectedPad = pad;
      this.markDirty();
      this.renderEditor({ focusPiano: false }, true);
      this.showToast(`Loaded “${name}” into pad ${pad + 1}.`, 'success');
      this.vibrate(6);
    } catch (err) {
      console.warn('Pad sample load failed', err);
      this.showToast('Could not load that audio file.', 'error');
    }
  }

  private toggleStep(cell: HTMLButtonElement): void {
    const track = this.selectedTrack();
    if (track.kind !== 'drums') return;
    const voice = cell.dataset.voice as DrumVoice | undefined;
    const step = Number(cell.dataset.step);
    if (!voice || !Number.isInteger(step) || step < 0 || step >= STEPS_PER_BAR) return;
    const index = DRUM_VOICES.findIndex((item) => item.id === voice);
    const rows = track.drumSteps;
    if (index < 0 || !rows?.[index]) return;
    const next = !rows[index][step];
    rows[index][step] = next;
    cell.classList.toggle('is-on', next);
    cell.setAttribute('aria-pressed', String(next));
    if (next) {
      void this.withAudio(() => this.engine.previewDrum(track.id, voice));
      this.vibrate(5);
    }
    this.renderArrangement();
    this.markDirty();
  }

  private cancelPendingGridTap(): void {
    if (this.pendingGridCleanup) {
      const cleanup = this.pendingGridCleanup;
      this.pendingGridCleanup = null;
      cleanup();
    }
  }

  private onEditorPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target as Element;
    const track = this.selectedTrack();
    const kind = track.kind;
    const padEl = target.closest<HTMLElement>('.mpc-pad');
    if (padEl && this.editorPads && kind !== 'mic') {
      const index = Number(padEl.dataset.padIndex);
      if (Number.isInteger(index) && index >= 0 && index < 16) {
        event.preventDefault();
        this.triggerPad(index, padEl);
      }
      return;
    }
    if (kind !== 'bass' && kind !== 'lead') return;
    const grid = target.closest<HTMLElement>('.pr-grid');
    if (!grid) return;
    const noteEl = target.closest<HTMLElement>('.pr-note');
    if (noteEl) {
      const noteId = noteEl.dataset.noteId;
      const note = noteId ? (track.notes ?? []).find((item) => item.id === noteId) : undefined;
      if (!note || !noteId) return;
      event.preventDefault();
      if (this.editorMode === 'erase') {
        this.eraseNote(track, noteId);
        return;
      }
      this.handleNotePointerDown(event, noteEl, note, kind);
      return;
    }
    if (this.editorMode === 'erase') {
      this.selectNote(null);
      return;
    }
    this.handleGridPointerDown(event, grid, kind);
  }

  private eraseNote(track: Track, noteId: string): void {
    const notes = track.notes ?? [];
    const index = notes.findIndex((note) => note.id === noteId);
    if (index < 0) return;
    notes.splice(index, 1);
    track.notes = notes;
    if (this.selectedNoteId === noteId) this.selectedNoteId = null;
    this.renderEditor({ focusPiano: false });
    this.renderArrangement();
    this.markDirty();
    this.vibrate(6);
  }

  private deleteSelectedNote(): void {
    const track = this.selectedTrack();
    if (track.kind !== 'bass' && track.kind !== 'lead') return;
    if (!this.selectedNoteId) return;
    this.eraseNote(track, this.selectedNoteId);
  }

  private addNoteAt(kind: SynthKind, step: number, pitch: number): void {
    const track = this.selectedTrack();
    if (track.kind !== kind) return;
    if (!track.notes) track.notes = [];
    const length = Math.min(2, STEPS_PER_BAR - step);
    const note: Note = { id: uid('note'), step, length, pitch };
    track.notes.push(note);
    this.selectedNoteId = note.id;
    void this.withAudio(() => this.engine.previewNote(track.id, kind, pitch, length));
    this.renderEditor({ focusPiano: false });
    this.renderArrangement();
    this.markDirty();
    this.vibrate(6);
  }

  private handleGridPointerDown(event: PointerEvent, grid: HTMLElement, kind: SynthKind): void {
    const gridRect = grid.getBoundingClientRect();
    if (gridRect.width <= 0 || gridRect.height <= 0) return;
    const startX = event.clientX;
    const startY = event.clientY;
    const pointerId = event.pointerId;
    this.cancelPendingGridTap();
    let cleanup: () => void = () => undefined;
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) return;
      const x = ev.clientX - gridRect.left;
      const y = ev.clientY - gridRect.top;
      if (x < 0 || y < 0 || x > gridRect.width || y > gridRect.height) return;
      const step = clamp(Math.floor(x / (gridRect.width / STEPS_PER_BAR)), 0, STEPS_PER_BAR - 1);
      const row = clamp(Math.floor(y / (gridRect.height / PIANO_ROWS)), 0, PIANO_ROWS - 1);
      this.addNoteAt(kind, step, PIANO_HIGH - row);
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId === pointerId) cleanup();
    };
    cleanup = () => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (this.pendingGridCleanup === cleanup) this.pendingGridCleanup = null;
    };
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    this.pendingGridCleanup = cleanup;
  }

  private handleNotePointerDown(event: PointerEvent, noteEl: HTMLElement, note: Note, kind: SynthKind): void {
    const grid = noteEl.parentElement;
    if (!grid) return;
    const gridRect = grid.getBoundingClientRect();
    const colWidth = gridRect.width / STEPS_PER_BAR;
    const rowHeight = gridRect.height / PIANO_ROWS;
    if (colWidth <= 0 || rowHeight <= 0) return;
    const topPitch = PIANO_HIGH;
    this.cancelPendingGridTap();
    this.selectNote(note.id);
    const noteRect = noteEl.getBoundingClientRect();
    const resize = event.clientX >= noteRect.right - Math.min(11, Math.max(8, noteRect.width * 0.45));
    const mode: 'move' | 'resize' = resize ? 'resize' : 'move';
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    const orig = { step: note.step, length: note.length, pitch: note.pitch };
    const pending = { ...orig };
    let moved = false;
    let active = true;
    void this.withAudio(() => this.engine.previewNote(this.selectedTrackId, kind, orig.pitch, Math.min(orig.length, 4)));

    const onMove = (ev: PointerEvent) => {
      if (!active || ev.pointerId !== pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      noteEl.classList.add('is-dragging');
      if (mode === 'move') {
        pending.step = clamp(orig.step + Math.round(dx / colWidth), 0, STEPS_PER_BAR - orig.length);
        pending.pitch = clamp(orig.pitch - Math.round(dy / rowHeight), PIANO_LOW, PIANO_HIGH);
      } else {
        pending.length = clamp(orig.length + Math.round(dx / colWidth), 1, STEPS_PER_BAR - orig.step);
      }
      noteEl.style.setProperty('--step', String(pending.step));
      noteEl.style.setProperty('--len', String(pending.length));
      noteEl.style.setProperty('--row', String(topPitch - pending.pitch));
      const label = noteEl.querySelector<HTMLElement>('.pr-note-label');
      if (label) label.textContent = pending.length >= 2 ? pitchName(pending.pitch) : '';
    };
    let cleanup: () => void = () => undefined;
    const onUp = (ev: PointerEvent) => {
      if (!active || ev.pointerId !== pointerId) return;
      active = false;
      cleanup();
      noteEl.classList.remove('is-dragging');
      if (!moved) return;
      note.step = pending.step;
      note.length = pending.length;
      note.pitch = pending.pitch;
      this.renderEditor({ focusPiano: false });
      this.renderArrangement();
      this.markDirty();
      this.vibrate(5);
    };
    const onCancel = (ev: PointerEvent) => {
      if (!active || ev.pointerId !== pointerId) return;
      active = false;
      cleanup();
      this.renderEditor({ focusPiano: false }, true);
    };
    cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  /* ---------------------------------------------------------------- */
  /* Mixer interactions                                               */
  /* ---------------------------------------------------------------- */

  private onChannelClick(event: MouseEvent): void {
    const btn = (event.target as Element).closest<HTMLButtonElement>('button');
    if (!btn) return;
    const channel = btn.closest<HTMLElement>('.channel');
    const trackId = channel?.dataset.track;
    const action = btn.dataset.action;
    if (!trackId || !action) return;
    if (action === 'select-track') this.selectTrack(trackId);
    else if (action === 'track-menu') this.openTrackMenu(trackId, btn);
    else if (action === 'mute') this.toggleTrackFlag(trackId, 'muted');
    else if (action === 'solo') this.toggleTrackFlag(trackId, 'soloed');
    else if (action === 'insert') {
      const slotIndex = Number(btn.dataset.slot);
      if (Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex < INSERT_SLOTS) {
        this.openInsertPopup(trackId, slotIndex);
      }
    } else if (action === 'insert-bypass') {
      const slotIndex = Number(btn.dataset.slot);
      if (Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex < INSERT_SLOTS) {
        this.toggleRackBypass(trackId, slotIndex);
      }
    } else if (action === 'toggle-inserts') {
      const collapsed = channel.classList.toggle('is-inserts-collapsed');
      const expanded = !collapsed;
      this.insertsOpenChoice.set(trackId, expanded);
      btn.setAttribute('aria-expanded', String(expanded));
      btn.title = expanded ? 'Hide insert rack' : 'Show insert rack';
      this.vibrate(4);
    }
  }

  /** Landscape strips scroll sideways, so a vertical mouse wheel scrolls the channel row. */
  private onChannelsWheel(event: WheelEvent): void {
    if (!this.isLandscape()) return;
    const el = this.channelsEl;
    if (el.scrollWidth <= el.clientWidth + 1) return;
    // The insert rack and other inner panels keep their own vertical scrolling.
    if ((event.target as Element | null)?.closest?.('.inserts')) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1;
    const delta = Math.abs(event.deltaX) >= Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (delta === 0) return;
    event.preventDefault();
    el.scrollLeft += delta * unit;
  }

  private onChannelInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.dataset.action !== 'pan') return;
    const channel = input.closest<HTMLElement>('.channel');
    const track = this.project.tracks.find((item) => item.id === channel?.dataset.track);
    if (!track) return;
    track.pan = clamp(parseFloat(input.value) || 0, -1, 1);
    const label = channel?.querySelector('.pan-value');
    if (label) label.textContent = formatPan(track.pan);
    this.engine.applyMix();
    if (this.autoWrite && this.isTransportActive()) {
      this.writeAutomationValue(track.id, 'pan', clamp((track.pan + 1) / 2, 0, 1));
      if (this.panDragTrackId !== track.id) this.finishAutomationWrite();
    }
    this.scheduleAutosave();
  }

  /** Starts a pan write pass when the drag begins; keyboard moves write inside onChannelInput. */
  private onPanPointerDown(event: PointerEvent): void {
    const input = (event.target as Element).closest<HTMLInputElement>('.pan-slider');
    if (!input) return;
    const channel = input.closest<HTMLElement>('.channel');
    const track = this.project.tracks.find((item) => item.id === channel?.dataset.track);
    if (!track) return;
    this.panDragTrackId = track.id;
    if (this.autoWrite && this.isTransportActive()) {
      this.beginAutomationWrite(track.id, 'pan', clamp((track.pan + 1) / 2, 0, 1));
    }
    const clear = (): void => {
      if (this.panDragTrackId === track.id) this.panDragTrackId = null;
      window.removeEventListener('pointerup', clear);
      window.removeEventListener('pointercancel', clear);
    };
    window.addEventListener('pointerup', clear);
    window.addEventListener('pointercancel', clear);
  }

  private onFaderPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const fader = (event.target as Element).closest<HTMLElement>('.fader');
    if (!fader) return;
    const track = this.project.tracks.find((item) => item.id === fader.dataset.track);
    const rail = fader.querySelector<HTMLElement>('.fader-rail');
    if (!track || !rail) return;
    event.preventDefault();
    fader.focus({ preventScroll: true });
    const pointerId = event.pointerId;
    let moved = false;
    this.faderDragTrackId = track.id;
    const rectAtStart = rail.getBoundingClientRect();
    if (this.autoWrite && this.isTransportActive() && rectAtStart.height > 0) {
      const startValue = Math.round(clamp(1 - (event.clientY - rectAtStart.top) / rectAtStart.height, 0, 1) * 100) / 100;
      this.beginAutomationWrite(track.id, 'volume', startValue);
    }
    const setFromY = (clientY: number) => {
      const rect = rail.getBoundingClientRect();
      if (rect.height <= 0) return;
      const value = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
      const rounded = Math.round(value * 100) / 100;
      if (rounded === track.volume) return;
      track.volume = rounded;
      this.updateFaderDom(fader, track);
      this.engine.applyMix();
      this.writeAutomationValue(track.id, 'volume', rounded);
    };
    setFromY(event.clientY);
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      moved = true;
      setFromY(ev.clientY);
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      if (moved) this.scheduleAutosave();
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup();
      this.scheduleAutosave();
    };
    const cleanup = () => {
      if (this.faderDragTrackId === track.id) this.faderDragTrackId = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  private onFaderKeyDown(event: KeyboardEvent): void {
    const fader = (event.target as Element).closest<HTMLElement>('.fader');
    if (!fader) return;
    const track = this.project.tracks.find((item) => item.id === fader.dataset.track);
    if (!track) return;
    const key = event.key;
    let next: number | null = null;
    if (key === 'ArrowUp' || key === 'ArrowRight') next = track.volume + 0.02;
    else if (key === 'ArrowDown' || key === 'ArrowLeft') next = track.volume - 0.02;
    else if (key === 'PageUp') next = track.volume + 0.1;
    else if (key === 'PageDown') next = track.volume - 0.1;
    else if (key === 'Home') next = 0;
    else if (key === 'End') next = 1;
    if (next === null) return;
    event.preventDefault();
    event.stopPropagation();
    track.volume = clamp(Math.round(next * 100) / 100, 0, 1);
    this.updateFaderDom(fader, track);
    this.engine.applyMix();
    if (this.autoWrite && this.isTransportActive()) {
      this.writeAutomationValue(track.id, 'volume', track.volume);
      this.finishAutomationWrite();
    }
    this.scheduleAutosave();
  }

  private toggleTrackFlag(trackId: string, flag: 'muted' | 'soloed'): void {
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track) return;
    track[flag] = !track[flag];
    this.engine.applyMix();
    this.renderMixer();
    this.renderArrangement();
    this.markDirty();
    this.vibrate(5);
  }

  /* ---------------------------------------------------------------- */
  /* Unlimited tracks: add, rename, color, reorder and delete         */
  /* ---------------------------------------------------------------- */

  private toggleAddTrackMenu(): void {
    const menu = document.getElementById('addTrackMenu');
    const btn = document.getElementById('addTrackBtn');
    if (!menu) return;
    const open = menu.hidden;
    menu.hidden = !open;
    btn?.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector<HTMLElement>('[data-add-track]')?.focus({ preventScroll: true });
  }

  private closeAddTrackMenu(): void {
    const menu = document.getElementById('addTrackMenu');
    const btn = document.getElementById('addTrackBtn');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    btn?.setAttribute('aria-expanded', 'false');
  }

  private uniqueTrackName(kind: TrackKind): string {
    const base = TRACK_STYLES[kind].name;
    const taken = new Set(this.project.tracks.map((track) => track.name.toLowerCase()));
    if (!taken.has(base.toLowerCase())) return base;
    for (let index = 2; index < 1000; index++) {
      const candidate = `${base} ${index}`;
      if (!taken.has(candidate.toLowerCase())) return candidate;
    }
    return base;
  }

  private refreshAfterTrackEdit(): void {
    this.arrSig = '';
    this.mixerSig = '';
    this.editorSig = '';
    this.editorTabsSig = '';
    this.engine.setProject(this.project);
    this.renderArrangement();
    this.renderEditor({ focusPiano: false });
    this.renderMixer();
    this.updateBrowserTargetBar();
    if (this.screen === 'studio' && this.page === 'browser') this.renderBrowser();
    if (this.screen === 'studio' && this.page === 'project') this.renderProjectPage();
    this.markDirty();
  }

  private addTrack(kind: TrackKind): void {
    this.closeAddTrackMenu();
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording before adding a track.', 'info');
      return;
    }
    if (this.project.tracks.length >= MAX_TRACKS) {
      this.showToast(`This project has the maximum of ${MAX_TRACKS} tracks.`, 'info');
      return;
    }
    const track = createTrack(kind);
    track.name = this.uniqueTrackName(kind);
    const sameKind = this.project.tracks.filter((item) => item.kind === kind).length;
    if (sameKind > 0) {
      const fallback = PAD_COLORS.find((color) => !this.project.tracks.some((item) => item.color.toLowerCase() === color.toLowerCase()));
      if (fallback) track.color = fallback;
    }
    this.project.tracks.push(track);
    this.selectedTrackId = track.id;
    this.selectedClipId = null;
    this.selectedNoteId = null;
    this.editorPads = false;
    this.disarmClear();
    if (kind === 'mic') this.armedTrackId = track.id;
    this.refreshAfterTrackEdit();
    this.showToast(`Added ${track.name} track.`, 'success');
    this.vibrate(6);
  }

  private openTrackMenu(trackId: string, anchor: HTMLElement): void {
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track) return;
    this.trackMenuId = trackId;
    const index = this.project.tracks.findIndex((item) => item.id === trackId);
    const name = escapeHtml(track.name);
    const swatches = PAD_COLORS.map(
      (color) =>
        `<button type="button" class="track-swatch ${track.color.toLowerCase() === color.toLowerCase() ? 'is-active' : ''}" data-tm-color="${color}" style="--swatch:${color}" aria-label="Set color ${color}" aria-pressed="${track.color.toLowerCase() === color.toLowerCase()}"></button>`,
    ).join('');
    this.trackMenuEl.innerHTML = `
      <div class="track-menu-head"><span class="panel-kicker">Track · ${escapeHtml(TRACK_STYLES[track.kind].name)}</span><button type="button" class="icon-btn track-menu-close" data-tm="close" aria-label="Close track options">${icon('x', 14)}</button></div>
      <label class="field-label" for="trackMenuName">Name</label>
      <input id="trackMenuName" class="text-input" type="text" maxlength="28" value="${name}" spellcheck="false" autocomplete="off" />
      <span class="field-label">Color</span>
      <div class="track-swatches" role="group" aria-label="Track color">${swatches}</div>
      <div class="track-menu-actions">
        <button type="button" class="chip-btn" data-tm="up" ${index <= 0 ? 'disabled' : ''}>Move Up</button>
        <button type="button" class="chip-btn" data-tm="down" ${index >= this.project.tracks.length - 1 ? 'disabled' : ''}>Move Down</button>
        <button type="button" class="chip-btn chip-btn--danger" data-tm="delete" ${this.project.tracks.length <= 1 ? 'disabled' : ''}>Delete</button>
      </div>`;
    this.trackMenuEl.hidden = false;
    const rect = anchor.getBoundingClientRect();
    const menuW = this.trackMenuEl.offsetWidth || 236;
    const menuH = this.trackMenuEl.offsetHeight || 230;
    const left = clamp(rect.left, 8, Math.max(8, window.innerWidth - menuW - 8));
    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 8) top = Math.max(8, rect.top - menuH - 6);
    this.trackMenuEl.style.left = `${left}px`;
    this.trackMenuEl.style.top = `${top}px`;
    window.setTimeout(() => this.trackMenuEl.querySelector<HTMLInputElement>('#trackMenuName')?.focus({ preventScroll: true }), 20);
  }

  private closeTrackMenu(): void {
    if (this.trackMenuEl.hidden) return;
    this.trackMenuEl.hidden = true;
    this.trackMenuId = null;
  }

  private onTrackMenuInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.id !== 'trackMenuName' || !this.trackMenuId) return;
    const track = this.project.tracks.find((item) => item.id === this.trackMenuId);
    if (!track) return;
    track.name = input.value.slice(0, 28);
    this.arrSig = '';
    this.mixerSig = '';
    this.editorTabsSig = '';
    this.editorSig = '';
    this.renderArrangement();
    this.renderMixer();
    this.renderEditorTabs();
    if (this.editorTrackEl.textContent !== track.name) this.editorTrackEl.textContent = track.name || TRACK_STYLES[track.kind].name;
    this.updateBrowserTargetBar();
    this.markDirty();
  }

  private onTrackMenuClick(event: MouseEvent): void {
    const target = event.target as Element;
    const swatch = target.closest<HTMLElement>('[data-tm-color]');
    const trackId = this.trackMenuId;
    if (!trackId) return;
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track) return;
    if (swatch?.dataset.tmColor) {
      track.color = swatch.dataset.tmColor;
      for (const el of this.trackMenuEl.querySelectorAll<HTMLElement>('[data-tm-color]')) {
        const active = el.dataset.tmColor === track.color;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-pressed', String(active));
      }
      this.refreshAfterTrackEdit();
      return;
    }
    const btn = target.closest<HTMLElement>('[data-tm]');
    if (!btn || btn.hasAttribute('disabled')) return;
    const action = btn.dataset.tm;
    if (action === 'close') {
      this.finalizeTrackName(track);
      this.closeTrackMenu();
      return;
    }
    if (action === 'up' || action === 'down') {
      this.finalizeTrackName(track);
      const index = this.project.tracks.indexOf(track);
      const next = index + (action === 'up' ? -1 : 1);
      if (index < 0 || next < 0 || next >= this.project.tracks.length) return;
      this.project.tracks.splice(index, 1);
      this.project.tracks.splice(next, 0, track);
      this.closeTrackMenu();
      this.refreshAfterTrackEdit();
      this.vibrate(5);
      return;
    }
    if (action === 'delete') {
      this.deleteTrack(track);
    }
  }

  private finalizeTrackName(track: Track): void {
    const clean = track.name.trim().slice(0, 28) || TRACK_STYLES[track.kind].name;
    if (clean === track.name) return;
    track.name = clean;
    this.refreshAfterTrackEdit();
  }

  private deleteTrack(track: Track): void {
    if (this.project.tracks.length <= 1) {
      this.showToast('A project needs at least one track.', 'info');
      return;
    }
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording before deleting a track.', 'info');
      return;
    }
    const index = this.project.tracks.indexOf(track);
    if (index < 0) return;
    this.project.tracks.splice(index, 1);
    if (this.trackMenuId === track.id) this.closeTrackMenu();
    if (this.selectedTrackId === track.id) {
      const next = this.project.tracks[Math.min(index, this.project.tracks.length - 1)];
      this.selectedTrackId = next?.id ?? '';
      this.selectedClipId = next?.clips[0]?.id ?? null;
      this.selectedNoteId = null;
      this.editorPads = false;
    }
    if (this.armedTrackId === track.id) {
      this.armedTrackId = this.project.tracks.find((item) => item.kind === 'mic')?.id ?? null;
    }
    this.refreshAfterTrackEdit();
    this.showToast(`Deleted ${track.name} track.`, 'info');
    this.vibrate(6);
  }

  /** The microphone track that new takes are written to. */
  private micTrackForRecord(): Track | null {
    const armed = this.project.tracks.find((track) => track.id === this.armedTrackId && track.kind === 'mic');
    if (armed) return armed;
    return this.project.tracks.find((track) => track.kind === 'mic') ?? null;
  }

  /* ---------------------------------------------------------------- */
  /* Insert plugin pop-up (WAM 2.0)                                   */
  /* ---------------------------------------------------------------- */

  /** Creates the AudioContext on first use and starts restoring saved insert plugins. */
  private async ensureAudio(): Promise<AudioContext> {
    const ctx = await this.engine.ensureAudio();
    if (this.insertsRestoreCtx !== ctx) {
      this.insertsRestoreCtx = ctx;
      void this.restoreInserts();
    }
    return ctx;
  }

  private async restoreInserts(): Promise<void> {
    if (!this.engine.audioContext) return;
    const failures = await this.engine.syncInserts();
    this.renderMixer();
    this.renderArrangement();
    if (failures.length > 0) {
      console.warn('Restored insert plugins failed', failures);
      this.showToast(
        failures.length === 1
          ? 'One insert plugin could not be loaded. Open its slot to retry or change it.'
          : `${failures.length} insert plugins could not be loaded. Open their slots to retry or change them.`,
        'error',
      );
    }
  }

  private openInsertPopup(trackId: string, slotIndex: number): void {
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track) return;
    if (!this.fxBackdropEl.hidden) this.closeFxPopup();
    this.stopFxPolling();
    this.fxLoadToken++;
    this.fxState = { trackId, slotIndex };
    this.fxError = null;
    this.fxBusy = null;
    this.fxUrlDraft = '';
    this.fxSearch = '';
    this.fxFolderOpen = {};
    this.fxUrlOpen = false;
    this.fxRemoveArmed = false;
    this.fxGui = null;
    this.fxValues = {};
    this.fxDraggingParam = null;
    this.fxBackdropEl.hidden = false;
    document.body.classList.add('fx-open');
    const slot = track.inserts[slotIndex] ?? null;
    this.renderFxPopup();
    if (!slot) void this.ensureFxCatalog();
    else void this.prepareFxForOpen(trackId, slotIndex);
    window.requestAnimationFrame(() => {
      if (!this.fxBackdropEl.hidden) this.fxWinEl.querySelector<HTMLElement>('.fx-close')?.focus({ preventScroll: true });
    });
  }

  private async prepareFxForOpen(trackId: string, slotIndex: number): Promise<void> {
    try {
      await this.ensureAudio();
    } catch (err) {
      if (this.fxState?.trackId === trackId && this.fxState?.slotIndex === slotIndex) {
        this.fxError = this.describeError(err, 'Audio is not available. Tap Play to unlock sound, then retry.');
        this.renderFxPopup();
      }
      return;
    }
    if (this.fxState?.trackId !== trackId || this.fxState?.slotIndex !== slotIndex) return;
    await this.loadFxRuntimeForOpen(trackId, slotIndex);
  }

  private async loadFxRuntimeForOpen(trackId: string, slotIndex: number): Promise<void> {
    const token = ++this.fxLoadToken;
    const matches = () =>
      token === this.fxLoadToken && this.fxState?.trackId === trackId && this.fxState?.slotIndex === slotIndex;
    const track = this.project.tracks.find((item) => item.id === trackId);
    const slot = track?.inserts[slotIndex] ?? null;
    if (!track || !slot) return;
    let live = this.engine.getInsert(trackId, slotIndex) ?? null;
    if (!live || live.source !== slot.source) {
      try {
        live = await this.engine.ensureInsert(trackId, slotIndex, slot);
      } catch (err) {
        if (!matches()) return;
        this.fxError = describeWamError(err);
        this.fxBusy = null;
        this.renderFxPopup();
        return;
      }
    }
    if (!live || !matches()) return;
    if (live.runtime.name && slot.name !== live.runtime.name) {
      slot.name = live.runtime.name.slice(0, 48);
      this.markDirty();
    }
    const values = await live.runtime.readParams();
    if (!matches()) return;
    const merged: WamParamValueMap = {};
    const laneTargets = activeInsertTargets(track, slotIndex);
    const laneActive = this.isTransportActive();
    let changed = false;
    for (const spec of live.specs) {
      const keepBase = laneActive && laneTargets.has(spec.id) && Number.isFinite(slot.params[spec.id]);
      const current = !keepBase && Number.isFinite(values[spec.id])
        ? values[spec.id]
        : Number.isFinite(slot.params[spec.id])
          ? slot.params[spec.id]
          : spec.defaultValue;
      merged[spec.id] = current;
      if (slot.params[spec.id] !== current) {
        slot.params[spec.id] = current;
        changed = true;
      }
    }
    if (changed) this.markDirty();
    this.fxValues = merged;
    this.fxError = null;
    this.fxBusy = null;
    this.renderMixer();
    this.renderArrangement();
    this.renderFxPopup();
    this.startFxPolling();
  }

  private pluginsVisible(): boolean {
    return this.screen === 'studio' && this.page === 'browser' && this.browserTab === 'plugins';
  }

  private renderPluginsIfVisible(): void {
    if (this.pluginsVisible()) this.renderBrowser();
    this.renderFxChooserIfVisible();
  }

  private applyWamSnapshot(snapshot: { entries: WamCatalogEntry[]; sources: WamSourceStatus[]; updatedAt: number }): void {
    this.fxCatalog = snapshot.entries;
    this.wamSources = snapshot.sources;
    this.wamUpdatedAt = snapshot.updatedAt;
    this.fxCatalogState = snapshot.entries.length > 0 ? 'ready' : 'error';
    this.renderPluginsIfVisible();
  }

  private pluginLoadSource(plugin: WamCatalogEntry): { source: string; origin: 'local' | 'url' } {
    if (plugin.source.startsWith('local:')) return { source: plugin.source, origin: 'local' };
    if (this.pluginDownloaded[plugin.id]) return { source: `downloaded:${plugin.id}`, origin: 'url' };
    return { source: plugin.source, origin: 'url' };
  }

  private async loadFavoritePluginsFromStorage(): Promise<void> {
    try {
      const stored = await loadStoredFavoritePlugins();
      this.favoritePlugins = new Set(stored);
    } catch {
      this.favoritePlugins = new Set();
    }
    this.updateFavoriteButtons();
  }

  private updateFavoriteButtons(): void {
    for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-browser="toggle-favorite"], [data-fx="toggle-favorite"]')) {
      const id = btn.dataset.id || '';
      const favorite = this.favoritePlugins.has(id);
      btn.classList.toggle('is-fav', favorite);
      btn.textContent = favorite ? '★' : '☆';
      btn.setAttribute('aria-pressed', String(favorite));
      const name = btn.dataset.name || 'this plugin';
      const label = favorite ? `Remove ${name} from favorites` : `Add ${name} to favorites`;
      btn.setAttribute('aria-label', label);
      btn.title = label;
    }
  }

  private toggleFavoritePlugin(id: string): void {
    if (!id) return;
    if (this.favoritePlugins.has(id)) this.favoritePlugins.delete(id);
    else this.favoritePlugins.add(id);
    void saveFavoritePlugins([...this.favoritePlugins]);
    this.updateFavoriteButtons();
    this.renderFxChooserIfVisible();
    this.vibrate(5);
  }

  private buildFxChooserOptions(track: Track, slotIndex: number): FxChooserOptions {
    return {
      track,
      slotIndex,
      plugins: this.fxCatalog,
      catalogState: this.fxCatalogState,
      busy: this.fxBusy !== null,
      error: this.fxError,
      urlDraft: this.fxUrlDraft,
      favorites: this.favoritePlugins,
      downloadedIds: new Set(Object.keys(this.pluginDownloaded)),
      search: this.fxSearch,
      folderOpen: this.fxFolderOpen,
      urlOpen: this.fxUrlOpen,
    };
  }

  private renderFxChooserList(): void {
    const state = this.fxState;
    if (!state || this.fxBackdropEl.hidden) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    if (!track || track.inserts[state.slotIndex]) return;
    const body = this.fxWinEl.querySelector<HTMLElement>('#fxChooserBody');
    if (!body) {
      this.renderFxChooserIfVisible();
      return;
    }
    body.innerHTML = fxChooserBodyMarkup(this.buildFxChooserOptions(track, state.slotIndex));
  }

  private async ensureFxCatalog(): Promise<void> {
    if (this.wamRefreshing) return;
    if (this.fxCatalogState === 'ready' && this.fxCatalog.length > 0) {
      if (navigator.onLine) void this.refreshWamRegistry(false);
      else this.renderPluginsIfVisible();
      return;
    }
    if (this.fxCatalogState === 'loading') return;
    this.fxCatalogState = 'loading';
    this.renderPluginsIfVisible();
    await this.refreshWamRegistry(true);
  }

  private async refreshWamRegistry(showLoading = false): Promise<void> {
    if (this.wamRefreshing) return;
    this.wamRefreshing = true;
    if (showLoading && this.fxCatalog.length === 0) this.fxCatalogState = 'loading';
    this.renderPluginsIfVisible();
    try {
      const localPlugins = await loadLocalPluginCatalog();
      this.pluginDownloaded = await loadDownloadedWamSummaries();
      const snapshot = await syncWamRegistry({
        localPlugins,
        online: navigator.onLine,
        onUpdate: (update) => this.applyWamSnapshot(update),
      });
      this.applyWamSnapshot(snapshot);
    } catch (err) {
      console.warn('WAM registry sync failed', err);
      if (this.fxCatalog.length === 0) this.fxCatalogState = 'error';
    } finally {
      this.wamRefreshing = false;
      this.renderPluginsIfVisible();
    }
  }

  private async downloadPlugin(id: string): Promise<void> {
    const entry = this.fxCatalog.find((item) => item.id === id);
    if (!entry || !entry.downloadable || this.pluginDownloading.includes(id)) return;
    if (!navigator.onLine) {
      this.showToast('Connect to the internet to download this plugin.', 'info');
      return;
    }
    this.pluginDownloading = [...this.pluginDownloading, id];
    this.pluginDownloadProgress[id] = { loaded: 0, total: 0 };
    this.renderPluginsIfVisible();
    try {
      const record = await downloadWamPlugin(entry, (loaded, fileCount) => {
        this.pluginDownloadProgress[id] = { loaded, total: fileCount };
        const el = this.browserBodyEl.querySelector<HTMLElement>(`[data-dl-progress="${CSS.escape(id)}"] span`);
        if (el) el.textContent = `Downloading… ${fileCount} file${fileCount === 1 ? '' : 's'} · ${formatWamBytes(loaded)}`;
      });
      this.pluginDownloaded[id] = { bytes: record.bytes, downloadedAt: record.downloadedAt };
      const savedNote = entry.isInstrument ? 'Saved for offline use.' : 'It loads offline in any insert slot.';
      this.showToast(`Downloaded ${entry.name} (${formatWamBytes(record.bytes)}). ${savedNote}`, 'success');
      this.vibrate(8);
    } catch (err) {
      console.warn('Plugin download failed', entry.name, err);
      this.showToast(err instanceof Error && err.message ? err.message : 'The plugin could not be downloaded.', 'error');
    } finally {
      this.pluginDownloading = this.pluginDownloading.filter((item) => item !== id);
      delete this.pluginDownloadProgress[id];
      this.renderPluginsIfVisible();
    }
  }

  private renderFxChooserIfVisible(): void {
    const state = this.fxState;
    if (!state || this.fxBackdropEl.hidden) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    if (!track || track.inserts[state.slotIndex]) return;
    this.fxWinEl.classList.add('fx-win--chooser');
    const keepScroll = this.fxWinEl.querySelector<HTMLElement>('#fxChooserScroll')?.scrollTop ?? 0;
    this.fxWinEl.innerHTML = fxChooserMarkup(this.buildFxChooserOptions(track, state.slotIndex));
    const scroller = this.fxWinEl.querySelector<HTMLElement>('#fxChooserScroll');
    if (scroller) scroller.scrollTop = keepScroll;
  }

  private renderFxPopup(): void {
    const state = this.fxState;
    if (!state) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    if (!track) return;
    const slot = track.inserts[state.slotIndex] ?? null;
    if (!slot) {
      this.renderFxChooserIfVisible();
      return;
    }
    this.cleanupFxGui();
    this.fxWinEl.classList.remove('fx-win--chooser');
    const live = this.engine.getInsert(state.trackId, state.slotIndex);
    const ready = Boolean(live) && live?.source === slot.source;
    this.fxWinEl.innerHTML = fxLoadedMarkup({
      track,
      slotIndex: state.slotIndex,
      slot,
      specs: ready && live ? live.specs : [],
      values: this.fxValues,
      loading: !ready && this.fxError === null,
      error: this.fxError,
      removeArmed: this.fxRemoveArmed,
      autoWrite: this.autoWrite,
    });
    if (ready && live && this.fxError === null) void this.mountFxGui(this.fxLoadToken, state.trackId, state.slotIndex);
  }

  private async mountFxGui(token: number, trackId: string, slotIndex: number): Promise<void> {
    const state = this.fxState;
    if (!state || token !== this.fxLoadToken) return;
    const live = this.engine.getInsert(trackId, slotIndex);
    if (!live) return;
    let gui: Element | null | undefined = null;
    let failed = false;
    try {
      if (typeof live.runtime.module.createGui === 'function') gui = await live.runtime.module.createGui();
    } catch (err) {
      console.warn('WAM createGui failed', err);
      failed = true;
    }
    if (token !== this.fxLoadToken || this.fxState !== state) {
      if (gui && typeof live.runtime.module.destroyGui === 'function') {
        try {
          live.runtime.module.destroyGui(gui);
        } catch {
          // Ignore cleanup errors from third-party GUIs.
        }
      }
      return;
    }
    const mount = this.fxWinEl.querySelector<HTMLElement>('#fxGuiMount');
    if (!mount) return;
    if (gui) {
      this.fxGui = gui;
      mount.classList.remove('is-empty');
      mount.innerHTML = '';
      mount.appendChild(gui);
    } else {
      mount.innerHTML = failed
        ? '<div class="fx-empty">The plugin interface could not be shown. Use the host parameter controls.</div>'
        : '<div class="fx-empty">This plugin has no custom interface. Use the host parameter controls.</div>';
    }
  }

  private cleanupFxGui(): void {
    const gui = this.fxGui;
    this.fxGui = null;
    if (!gui) return;
    const state = this.fxState;
    if (state) {
      const live = this.engine.getInsert(state.trackId, state.slotIndex);
      try {
        if (live && typeof live.runtime.module.destroyGui === 'function') live.runtime.module.destroyGui(gui);
      } catch {
        // The plugin GUI needs no extra cleanup.
      }
    }
    try {
      gui.remove();
    } catch {
      // Already removed.
    }
  }

  private closeFxPopup(): void {
    if (this.fxBackdropEl.hidden) return;
    const state = this.fxState;
    this.fxLoadToken++;
    this.stopFxPolling();
    this.cleanupFxGui();
    this.fxBackdropEl.hidden = true;
    this.fxWinEl.classList.remove('fx-win--chooser');
    document.body.classList.remove('fx-open');
    this.fxState = null;
    this.fxError = null;
    this.fxBusy = null;
    this.fxRemoveArmed = false;
    this.fxUrlDraft = '';
    this.fxSearch = '';
    this.fxFolderOpen = {};
    this.fxUrlOpen = false;
    this.fxDraggingParam = null;
    if (state) {
      const chip = this.channelsEl.querySelector<HTMLElement>(
        `.channel[data-track="${state.trackId}"] .insert-chip[data-slot="${state.slotIndex}"]`,
      );
      chip?.focus({ preventScroll: true });
    }
  }

  private async loadFxFromSource(source: string, origin: 'local' | 'url', displayName: string): Promise<void> {
    const state = this.fxState;
    if (!state || this.fxBusy !== null) return;
    const { trackId, slotIndex } = state;
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track || track.inserts[slotIndex]) return;
    const stillOpen = () => this.fxState?.trackId === trackId && this.fxState?.slotIndex === slotIndex;
    this.fxBusy = source;
    this.fxError = null;
    this.renderFxChooserIfVisible();
    try {
      await this.ensureAudio();
    } catch (err) {
      this.fxBusy = null;
      const message = this.describeError(err, 'Audio is not available. Tap Play to unlock sound, then try again.');
      if (stillOpen()) {
        this.fxError = message;
        this.renderFxPopup();
      } else {
        this.showToast(message, 'error');
      }
      return;
    }
    if (track.inserts[slotIndex]) {
      this.fxBusy = null;
      return;
    }
    const provisional: InsertSlot = {
      source,
      origin,
      name: displayName.trim().slice(0, 48) || 'Plugin',
      bypassed: false,
      params: {},
      automation: {},
    };
    track.inserts[slotIndex] = provisional;
    this.renderMixer();
    if (stillOpen()) this.renderFxPopup();
    try {
      const live = await this.engine.ensureInsert(trackId, slotIndex, provisional);
      if (!live) throw new Error('The plugin load was cancelled.');
      if (live.runtime.name) provisional.name = live.runtime.name.slice(0, 48);
      const values = await live.runtime.readParams();
      for (const spec of live.specs) {
        provisional.params[spec.id] = Number.isFinite(values[spec.id]) ? values[spec.id] : spec.defaultValue;
      }
      this.fxBusy = null;
      this.markDirty();
      this.renderMixer();
      this.renderArrangement();
      this.showToast(`Loaded ${provisional.name} into ${track.name} insert ${slotIndex + 1}.`, 'success');
      this.vibrate(8);
      if (stillOpen()) await this.loadFxRuntimeForOpen(trackId, slotIndex);
    } catch (err) {
      console.warn('Insert plugin load failed', err);
      if (track.inserts[slotIndex] === provisional) track.inserts[slotIndex] = null;
      this.engine.removeInsert(trackId, slotIndex);
      this.fxBusy = null;
      this.markDirty();
      this.renderMixer();
      const message = describeWamError(err);
      if (stillOpen()) {
        this.fxError = message;
        this.renderFxPopup();
      } else {
        this.showToast(message, 'error');
      }
    }
  }

  private removeFxPlugin(trackId: string, slotIndex: number): void {
    const track = this.project.tracks.find((item) => item.id === trackId);
    const slot = track?.inserts[slotIndex] ?? null;
    if (!track || !slot) return;
    const name = slot.name;
    this.fxLoadToken++;
    this.stopFxPolling();
    this.cleanupFxGui();
    track.inserts[slotIndex] = null;
    this.engine.removeInsert(trackId, slotIndex);
    this.fxState = null;
    this.fxRemoveArmed = false;
    this.fxError = null;
    this.fxBusy = null;
    this.fxDraggingParam = null;
    this.fxBackdropEl.hidden = true;
    document.body.classList.remove('fx-open');
    this.markDirty();
    this.renderMixer();
    this.showToast(`Removed ${name} from ${track.name} insert ${slotIndex + 1}.`, 'info');
  }

  private onFxClick(event: MouseEvent): void {
    const btn = (event.target as Element).closest<HTMLElement>('[data-fx]');
    if (!btn || !this.fxWinEl.contains(btn)) return;
    const action = btn.dataset.fx;
    const state = this.fxState;
    if (!action || !state) return;
    if (action === 'close') {
      this.closeFxPopup();
      return;
    }
    if (action === 'auto-write') {
      this.toggleAutoWrite();
      return;
    }
    if (action === 'retry') {
      this.fxError = null;
      this.fxBusy = null;
      this.fxRemoveArmed = false;
      this.renderFxPopup();
      void this.prepareFxForOpen(state.trackId, state.slotIndex);
      return;
    }
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    if (!track) return;
    if (action === 'toggle-favorite') {
      this.toggleFavoritePlugin(btn.dataset.id || '');
      return;
    }
    if (action === 'toggle-folder') {
      const folder = btn.dataset.folder || '';
      if (!folder) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      this.fxFolderOpen = { ...this.fxFolderOpen, [folder]: !expanded };
      this.renderFxChooserList();
      return;
    }
    if (action === 'clear-search') {
      this.fxSearch = '';
      this.fxFolderOpen = {};
      const input = this.fxWinEl.querySelector<HTMLInputElement>('#fxPluginSearch');
      if (input) {
        input.value = '';
        input.focus({ preventScroll: true });
      }
      const clear = this.fxWinEl.querySelector<HTMLElement>('#fxSearchClear');
      if (clear) clear.hidden = true;
      this.renderFxChooserList();
      return;
    }
    if (action === 'toggle-url') {
      this.fxUrlOpen = !this.fxUrlOpen;
      this.renderFxChooserIfVisible();
      if (this.fxUrlOpen) {
        this.focusFxUrl();
      } else {
        window.requestAnimationFrame(() => {
          this.fxWinEl.querySelector<HTMLElement>('[data-fx="toggle-url"]')?.focus({ preventScroll: true });
        });
      }
      return;
    }
    if (action === 'load-local') {
      const id = btn.dataset.id || '';
      const plugin = this.fxCatalog.find((item) => item.id === id);
      if (!plugin) return;
      const loadInfo = this.pluginLoadSource(plugin);
      void this.loadFxFromSource(loadInfo.source, loadInfo.origin, plugin.name);
      return;
    }
    const slot = track.inserts[state.slotIndex] ?? null;
    if (!slot) return;
    if (action === 'bypass') {
      slot.bypassed = !slot.bypassed;
      this.markDirty();
      void this.engine.syncInserts();
      this.renderMixer();
      this.updateFxBypassDom();
      this.vibrate(5);
      return;
    }
    if (action === 'remove') {
      if (!this.fxRemoveArmed) {
        this.fxRemoveArmed = true;
        this.updateFxRemoveDom();
        const armedFor = state;
        window.setTimeout(() => {
          if (this.fxRemoveArmed && this.fxState?.trackId === armedFor.trackId && this.fxState?.slotIndex === armedFor.slotIndex) {
            this.fxRemoveArmed = false;
            this.updateFxRemoveDom();
          }
        }, 3000);
        return;
      }
      this.removeFxPlugin(state.trackId, state.slotIndex);
      return;
    }
    if (action === 'auto' || action === 'rate') {
      const paramId = btn.dataset.param || '';
      const live = this.engine.getInsert(state.trackId, state.slotIndex);
      const spec = live?.specById.get(paramId);
      if (!live || !spec) return;
      slot.automation = slot.automation ?? {};
      if (action === 'auto') {
        if (slot.automation[paramId]) {
          delete slot.automation[paramId];
          const center = slot.params[paramId] ?? spec.defaultValue;
          this.engine.setInsertParam(state.trackId, state.slotIndex, paramId, center);
        } else {
          slot.automation[paramId] = { bars: 1, depth: 0.6 };
        }
      } else if (slot.automation[paramId]) {
        slot.automation[paramId].bars = nextAutomationBars(slot.automation[paramId].bars);
      }
      this.markDirty();
      this.renderFxParams();
      this.vibrate(5);
    }
  }

  private onFxInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    if (input.id === 'fxPluginSearch') {
      this.fxSearch = input.value;
      this.fxFolderOpen = {};
      const clear = this.fxWinEl.querySelector<HTMLElement>('#fxSearchClear');
      if (clear) clear.hidden = this.fxSearch.length === 0;
      this.renderFxChooserList();
      return;
    }
    if (input.id === 'fxUrlInput') {
      this.fxUrlDraft = input.value;
      return;
    }
    const state = this.fxState;
    if (!state) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    const slot = track?.inserts[state.slotIndex] ?? null;
    if (!track || !slot) return;
    if (input.dataset.fxSlider === 'param') {
      const row = input.closest<HTMLElement>('.fx-param');
      const paramId = row?.dataset.param;
      const live = this.engine.getInsert(state.trackId, state.slotIndex);
      const spec = paramId ? live?.specById.get(paramId) : undefined;
      if (!row || !paramId || !live || !spec) return;
      const value = paramDenormalize(spec, clamp(parseFloat(input.value) || 0, 0, 1));
      slot.params[paramId] = value;
      this.fxValues[paramId] = value;
      this.fxDraggingParam = paramId;
      const valueEl = row.querySelector<HTMLElement>('[data-role="value"]');
      if (valueEl) valueEl.textContent = formatParamValue(spec, value);
      this.engine.setInsertParam(state.trackId, state.slotIndex, paramId, value);
      if (this.autoWrite && this.isTransportActive()) {
        this.writeAutomationValue(state.trackId, `insert:${state.slotIndex}:${paramId}`, clamp(parseFloat(input.value) || 0, 0, 1));
      }
      this.scheduleAutosave();
    } else if (input.dataset.fxSlider === 'depth') {
      const paramId = input.dataset.param || '';
      const binding = slot.automation?.[paramId];
      if (!binding) return;
      binding.depth = clamp(parseFloat(input.value) || 0, 0, 1);
      this.fxDraggingParam = paramId;
      const row = input.closest<HTMLElement>('.fx-param');
      const depthEl = row?.querySelector<HTMLElement>('.fx-depth-value');
      if (depthEl) depthEl.textContent = `${Math.round(binding.depth * 100)}%`;
      this.scheduleAutosave();
    }
  }

  /** A plugin GUI knob or fader moved. Mirror it in the host controls and record when Auto Write is armed. */
  private onFxGuiParamInput(event: Event): void {
    const state = this.fxState;
    if (!state) return;
    const detail = (event as CustomEvent<{ paramId?: unknown; value?: unknown }>).detail;
    const paramId = typeof detail?.paramId === 'string' ? detail.paramId : '';
    const value = Number(detail?.value);
    if (!paramId || !Number.isFinite(value)) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    const slot = track?.inserts[state.slotIndex] ?? null;
    const live = this.engine.getInsert(state.trackId, state.slotIndex);
    const spec = live?.specById.get(paramId);
    if (!track || !slot || !live || !spec) return;
    slot.params[paramId] = value;
    this.fxValues[paramId] = value;
    this.fxDraggingParam = paramId;
    this.updateFxParamDom(spec, value);
    if (this.autoWrite && this.isTransportActive()) {
      this.writeAutomationValue(track.id, `insert:${state.slotIndex}:${paramId}`, paramNormalize(spec, value));
    }
    this.scheduleAutosave();
  }

  private onFxSubmit(event: Event): void {
    const form = (event.target as Element).closest<HTMLFormElement>('#fxUrlForm');
    if (!form) return;
    event.preventDefault();
    const input = this.fxWinEl.querySelector<HTMLInputElement>('#fxUrlInput');
    const raw = input?.value.trim() ?? '';
    this.fxUrlDraft = raw;
    if (!raw) {
      this.fxError = 'Enter the URL of a WAM 2.0 plugin index.js file.';
      this.fxUrlOpen = true;
      this.renderFxChooserIfVisible();
      this.focusFxUrl();
      return;
    }
    const url = parsePluginUrl(raw);
    if (!url) {
      this.fxError = 'Enter a full http(s) URL to a WAM 2.0 plugin index.js file.';
      this.fxUrlOpen = true;
      this.renderFxChooserIfVisible();
      this.focusFxUrl();
      return;
    }
    void this.loadFxFromSource(url, 'url', pluginNameFromUrl(url));
  }

  private focusFxUrl(): void {
    window.requestAnimationFrame(() => {
      const input = this.fxWinEl.querySelector<HTMLInputElement>('#fxUrlInput');
      if (!input || this.fxBackdropEl.hidden) return;
      input.focus({ preventScroll: true });
      try {
        input.select();
      } catch {
        // Selection is a convenience only.
      }
    });
  }

  private updateFxBypassDom(): void {
    const state = this.fxState;
    if (!state) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    const slot = track?.inserts[state.slotIndex] ?? null;
    if (!slot) return;
    const btn = this.fxWinEl.querySelector<HTMLButtonElement>('[data-fx="bypass"]');
    if (btn) {
      btn.classList.toggle('is-on', slot.bypassed);
      btn.setAttribute('aria-pressed', String(slot.bypassed));
      btn.textContent = slot.bypassed ? 'Bypassed' : 'Bypass';
    }
    const badge = this.fxWinEl.querySelector<HTMLElement>('.fx-badge');
    if (badge) badge.hidden = !slot.bypassed;
  }

  private updateFxRemoveDom(): void {
    const btn = this.fxWinEl.querySelector<HTMLButtonElement>('[data-fx="remove"]');
    if (!btn) return;
    btn.classList.toggle('is-armed', this.fxRemoveArmed);
    btn.textContent = this.fxRemoveArmed ? 'Sure?' : 'Remove';
    btn.title = this.fxRemoveArmed ? 'Tap again to remove the plugin' : 'Remove this plugin from the slot';
  }

  private renderFxParams(): void {
    const state = this.fxState;
    if (!state) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    const slot = track?.inserts[state.slotIndex] ?? null;
    if (!slot) return;
    const paramsEl = this.fxWinEl.querySelector<HTMLElement>('#fxParams');
    if (!paramsEl) return;
    const live = this.engine.getInsert(state.trackId, state.slotIndex);
    paramsEl.innerHTML = fxParamRowsMarkup(slot, live?.specs ?? [], this.fxValues);
  }

  private startFxPolling(): void {
    this.stopFxPolling();
    this.fxPollTimer = window.setInterval(() => void this.pollFxValues(), 300);
  }

  private stopFxPolling(): void {
    if (this.fxPollTimer !== null) {
      window.clearInterval(this.fxPollTimer);
      this.fxPollTimer = null;
    }
  }

  /** Mirrors values changed inside the plugin's own GUI into the host sliders and the project. */
  private async pollFxValues(): Promise<void> {
    const state = this.fxState;
    if (!state || this.fxBackdropEl.hidden) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    const slot = track?.inserts[state.slotIndex] ?? null;
    const live = this.engine.getInsert(state.trackId, state.slotIndex);
    if (!track || !slot || !live) return;
    const values = await live.runtime.readParams();
    if (this.fxState?.trackId !== state.trackId || this.fxState?.slotIndex !== state.slotIndex) return;
    const active = this.isTransportActive();
    const laneTargets = activeInsertTargets(track, state.slotIndex);
    let changed = false;
    for (const spec of live.specs) {
      const bound = Boolean(slot.automation?.[spec.id]);
      if ((bound || laneTargets.has(spec.id)) && active) continue;
      const value = values[spec.id];
      if (!Number.isFinite(value)) continue;
      if (slot.params[spec.id] !== value) {
        slot.params[spec.id] = value;
        changed = true;
      }
      this.fxValues[spec.id] = value;
      if (this.fxDraggingParam !== spec.id) this.updateFxParamDom(spec, value);
    }
    if (changed) this.scheduleAutosave();
  }

  /** Copies a preset selected inside a plugin GUI straight into the mixer slot and host controls. */
  private async syncFxAfterPluginPreset(): Promise<void> {
    const state = this.fxState;
    if (!state || this.fxBackdropEl.hidden) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    const slot = track?.inserts[state.slotIndex] ?? null;
    const live = this.engine.getInsert(state.trackId, state.slotIndex);
    if (!track || !slot || !live) return;
    const values = await live.runtime.readParams();
    if (this.fxState?.trackId !== state.trackId || this.fxState?.slotIndex !== state.slotIndex) return;
    let changed = false;
    for (const spec of live.specs) {
      const value = values[spec.id];
      if (!Number.isFinite(value)) continue;
      if (slot.params[spec.id] !== value) {
        slot.params[spec.id] = value;
        changed = true;
      }
      this.fxValues[spec.id] = value;
      this.updateFxParamDom(spec, value);
    }
    if (changed) this.markDirty();
  }

  /** Stores a preset selected inside an instrument GUI in the track's saved synth state. */
  private async syncSynthAfterPluginPreset(): Promise<void> {
    const trackId = this.synthTrackId;
    if (!trackId) return;
    const track = this.project.tracks.find((item) => item.id === trackId);
    const runtime = this.synthRuntime ?? this.engine.getInstrumentRuntime(trackId);
    if (!track || !runtime) return;
    const values = await runtime.readParams();
    const params: Record<string, number> = { ...(track.instrumentParams ?? {}) };
    let changed = false;
    for (const [id, value] of Object.entries(values)) {
      if (!Number.isFinite(value)) continue;
      if (params[id] !== value) {
        params[id] = value;
        changed = true;
      }
    }
    if (!changed) return;
    track.instrumentParams = params;
    this.markDirty();
  }

  private updateFxParamDom(spec: WamParamSpec, value: number): void {
    const row = Array.from(this.fxWinEl.querySelectorAll<HTMLElement>('.fx-param')).find(
      (item) => item.dataset.param === spec.id,
    );
    if (!row) return;
    const slider = row.querySelector<HTMLInputElement>('.fx-param-slider');
    if (slider) {
      const next = paramNormalize(spec, value).toFixed(4);
      if (slider.value !== next) slider.value = next;
    }
    const valueEl = row.querySelector<HTMLElement>('[data-role="value"]');
    if (valueEl) valueEl.textContent = formatParamValue(spec, value);
  }

  /** Mirrors an automated value onto the matching rotary knob or fader inside the plugin GUI. */
  private setFxGuiParamVisual(paramId: string, value: number): void {
    const gui = this.fxWinEl.querySelector<HTMLElement>('#fxGuiMount');
    if (!gui) return;
    for (const control of gui.querySelectorAll<HTMLElement>('.pp-wgk-knob[data-param-id], .pp-wgk-fader[data-param-id]')) {
      if (control.dataset.paramId !== paramId) continue;
      const current = Number(control.querySelector('[role="slider"]')?.getAttribute('aria-valuenow'));
      if (Number.isFinite(current) && Math.abs(current - value) < 1e-6) continue;
      control.dispatchEvent(new CustomEvent('pp-wgk-host-set', { detail: { value } }));
    }
  }

  /** Shows live automated values on the open plugin host sliders and mirror state. */
  private updateFxAutomationVisuals(beat: number): void {
    const state = this.fxState;
    if (!state || !this.isTransportActive()) return;
    const track = this.project.tracks.find((item) => item.id === state.trackId);
    const slot = track?.inserts[state.slotIndex] ?? null;
    const live = this.engine.getInsert(state.trackId, state.slotIndex);
    if (!track || !slot || !live) return;
    const values = trackAutomationValuesAt(track, beat);
    for (const spec of live.specs) {
      if (this.fxDraggingParam === spec.id) continue;
      let value: number | null = null;
      const laneValue = values.inserts.get(`${state.slotIndex}:${spec.id}`);
      if (laneValue !== undefined) value = paramDenormalize(spec, laneValue);
      else if (slot.automation?.[spec.id]) value = this.engine.getAutomationValue(state.trackId, state.slotIndex, spec.id);
      if (value === null) continue;
      this.fxValues[spec.id] = value;
      this.updateFxParamDom(spec, value);
      this.setFxGuiParamVisual(spec.id, value);
    }
  }

  /** Kept as the old call site name for the animation loop. */
  private updateFxLiveParams(): void {
    if (this.isTransportActive()) this.updateFxAutomationVisuals(this.currentBeat);
  }

  /* ---------------------------------------------------------------- */
  /* Transport, microphone recording and WAV export                   */
  /* ---------------------------------------------------------------- */

  private async togglePlayButton(): Promise<void> {
    if (this.transport === 'recording' || this.startingRecording || this.exporting) return;
    if (this.transport === 'playing') {
      const pos = this.engine.getPositionBeats();
      this.finishAutomationWrite();
      this.engine.stop();
      this.transport = 'paused';
      this.currentBeat = pos;
      this.syncMixerVisualsToProject();
      this.renderTransport();
      this.updatePlayheadUI(pos, false);
      return;
    }
    try {
      await this.ensureAudio();
    } catch (err) {
      this.showToast(this.describeError(err, 'Audio is not available. Tap Play again to unlock sound.'), 'error');
      return;
    }
    let from = this.currentBeat;
    if (this.patternMode === 'pat') {
      const region = this.patternRegion();
      if (from < region.start - 1e-4 || from >= region.end - 1e-4) from = region.start;
    } else if (from >= this.totalBeats() - 1e-4) {
      from = 0;
    }
    this.engine.start(from, this.loop);
    this.engine.setMetronomeActive(this.metronomeOn);
    this.transport = 'playing';
    this.currentBeat = from;
    this.renderTransport();
    this.updatePlayheadUI(from, true);
    this.requestFrame();
  }

  private togglePlayStop(): void {
    if (this.transport === 'playing' || this.transport === 'recording') {
      this.stopAll();
      return;
    }
    void this.togglePlayButton();
  }

  private stopAll(): void {
    this.startingRecording = false;
    this.recordRequest++;
    this.finishAutomationWrite();
    const rec = this.recording;
    this.recording = null;
    this.engine.stop();
    this.transport = 'stopped';
    this.currentBeat = 0;
    this.isScrubbing = false;
    this.arrInnerEl.classList.remove('is-scrubbing');
    this.syncMixerVisualsToProject();
    this.renderTransport();
    if (this.selectedTrack().kind === 'mic') this.renderEditor({ focusPiano: false });
    this.updatePlayheadUI(0, false);
    if (rec) {
      const remaining = Math.max(0.05, ((this.totalBeats() - rec.startBeat) * 60) / this.project.bpm);
      this.showToast('Finishing take…', 'info');
      void this.finishTake(rec, remaining);
    }
  }

  /** Releases the cached recording stream, e.g. after an input device or raw-input change. */
  private releaseMicStream(): void {
    if (this.recording || this.startingRecording) return;
    const stream = this.micStream;
    this.micStream = null;
    if (!stream) return;
    for (const track of stream.getTracks()) {
      try {
        track.stop();
      } catch {
        // Already stopped.
      }
    }
  }

  private async getMicStream(): Promise<MediaStream> {
    if (this.micStream) {
      const live = this.micStream.getAudioTracks().some((track) => track.readyState === 'live');
      if (live) return this.micStream;
      this.micStream = null;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Microphone access needs HTTPS or localhost in a modern browser.');
    }
    const deviceId = this.settings.inputDeviceId;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: this.micConstraints(), video: false });
    } catch (err) {
      const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
      if (deviceId && (name === 'OverconstrainedError' || name === 'NotFoundError')) {
        this.settings.inputDeviceId = '';
        saveAppSettings(this.settings);
        stream = await navigator.mediaDevices.getUserMedia({
          audio: this.baseMicConstraints(),
          video: false,
        });
      } else {
        throw err;
      }
    }
    this.micStream = stream;
    return stream;
  }

  private describeMicError(err: unknown): string {
    if (err instanceof Error && err.message.startsWith('Microphone access needs')) return err.message;
    const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return 'Microphone permission was blocked. Allow mic access in the browser and try again.';
    }
    if (name === 'NotFoundError') return 'No microphone was found on this device.';
    if (name === 'NotReadableError') return 'The microphone is busy in another app.';
    return 'Could not start the microphone. Check that it is connected and try again.';
  }

  private describeError(err: unknown, fallback: string): string {
    if (
      err instanceof Error &&
      err.message &&
      (err.message.startsWith('Microphone') ||
        err.message.startsWith('That file') ||
        err.message.startsWith('Web Audio') ||
        err.message.startsWith('This browser'))
    ) {
      return err.message;
    }
    return fallback;
  }

  private beginMediaRecorder(stream: MediaStream, ctx: AudioContext, startBeat: number): void {
    if (typeof MediaRecorder === 'undefined') throw new Error('This browser cannot record microphone audio.');
    // Chrome and Firefox record WebM/Opus. iOS Safari records audio/mp4 (AAC); newer Safari
    // builds may also accept WebM. Pick the first format the browser says it supports.
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4;codecs=mp4a.40.2',
      'audio/mp4',
      'audio/aac',
    ];
    let mimeType = '';
    for (const candidate of candidates) {
      try {
        if (MediaRecorder.isTypeSupported(candidate)) {
          mimeType = candidate;
          break;
        }
      } catch {
        // Some Safari builds throw for unknown MIME types; try the next one.
      }
    }
    let recorder: MediaRecorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      // Fall back to the browser default when the requested MIME type is rejected.
      recorder = new MediaRecorder(stream);
    }
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) chunks.push(event.data);
    };
    const blobType = recorder.mimeType || mimeType || 'audio/webm';
    this.recording = { recorder, chunks, startBeat, startedAt: performance.now(), ctx, mimeType: blobType };
    recorder.start();
  }

  private async toggleRecord(): Promise<void> {
    if (this.exporting) return;
    if (this.transport === 'recording') {
      this.punchOutRecording();
      return;
    }
    if (this.startingRecording) return;
    const micTrack = this.micTrackForRecord();
    if (!micTrack) {
      this.showToast('Add an Audio/Mic track before recording.', 'info');
      return;
    }
    const wasPlaying = this.transport === 'playing';
    const request = ++this.recordRequest;
    this.startingRecording = true;
    this.renderTransport();
    let startedTransport = false;
    try {
      const ctx = await this.ensureAudio();
      const stream = await this.getMicStream();
      if (request !== this.recordRequest) return;
      // Optional count-in: clicks the selected number of bars before the transport starts.
      if (!wasPlaying && this.settings.countInBars > 0) {
        this.engine.setMetronomeVolume(this.settings.metronomeVolume);
        const waitMs = this.engine.scheduleCountIn(this.settings.countInBars, this.project.bpm);
        if (waitMs > 0) {
          this.showToast(`Count-in: ${this.settings.countInBars} bar${this.settings.countInBars === 1 ? '' : 's'}…`, 'info');
          await new Promise<void>((resolve) => window.setTimeout(resolve, Math.max(0, waitMs - 12)));
          if (request !== this.recordRequest || !this.startingRecording) return;
        }
      }
      this.engine.setMetronomeVolume(this.settings.metronomeVolume);
      this.engine.setMetronomeActive(true);
      let startBeat: number;
      const total = this.totalBeats();
      if (wasPlaying && this.transport === 'playing') {
        this.engine.setLoop(false);
        startBeat = this.engine.getPositionBeats();
        if (startBeat >= total - 0.05) {
          this.engine.stop();
          this.engine.start(0, false);
          startBeat = 0;
          startedTransport = true;
        }
      } else {
        this.engine.setProject(this.project);
        startBeat = this.currentBeat >= total - 0.05 || this.currentBeat < 0 ? 0 : this.currentBeat;
        this.engine.start(startBeat, false);
        startedTransport = true;
      }
      this.beginMediaRecorder(stream, ctx, startBeat);
      this.startingRecording = false;
      this.transport = 'recording';
      this.currentBeat = startBeat;
      this.requestFrame();
      if (this.armedTrackId !== micTrack.id) {
        this.armedTrackId = micTrack.id;
        this.renderArrangement();
      }
      this.renderTransport();
      this.renderEditor({ focusPiano: false });
      this.updatePlayheadUI(startBeat, true);
      this.vibrate([8, 20, 8]);
      this.showToast('Recording mic. Press Stop to finish, or REC to finish and keep playing.', 'info');
    } catch (err) {
      this.recording = null;
      this.startingRecording = false;
      this.engine.setMetronomeActive(false);
      if (request === this.recordRequest) {
        if (startedTransport) {
          this.engine.stop();
          this.transport = 'stopped';
          this.currentBeat = 0;
          this.updatePlayheadUI(0, false);
        } else if (wasPlaying && this.transport === 'playing') {
          this.engine.setLoop(this.loop);
        }
        this.showToast(this.describeMicError(err), 'error');
      }
      this.renderTransport();
      if (this.selectedTrack().kind === 'mic') this.renderEditor({ focusPiano: false });
    }
  }

  private punchOutRecording(): void {
    const rec = this.recording;
    if (!rec) return;
    this.recording = null;
    this.engine.setMetronomeActive(this.metronomeOn);
    this.engine.setLoop(this.loop);
    const pos = this.engine.getPositionBeats();
    this.transport = 'playing';
    this.currentBeat = pos;
    this.requestFrame();
    this.renderTransport();
    this.renderEditor({ focusPiano: false });
    this.showToast('Finishing take… keep playing.', 'info');
    const remaining = Math.max(0.05, ((this.totalBeats() - rec.startBeat) * 60) / this.project.bpm);
    void this.finishTake(rec, remaining);
  }

  private autoFinishRecording(): void {
    const rec = this.recording;
    if (!rec) return;
    this.finishAutomationWrite();
    this.recording = null;
    this.recordRequest++;
    this.engine.stop();
    this.transport = 'stopped';
    this.currentBeat = 0;
    this.syncMixerVisualsToProject();
    this.renderTransport();
    if (this.selectedTrack().kind === 'mic') this.renderEditor({ focusPiano: false });
    this.updatePlayheadUI(0, false);
    this.showToast('Reached the end of the song. Finishing take…', 'info');
    const remaining = Math.max(0.05, ((this.totalBeats() - rec.startBeat) * 60) / this.project.bpm);
    void this.finishTake(rec, remaining);
  }

  private async finishTake(rec: RecordingSession, maxSeconds: number): Promise<void> {
    const targetProject = this.project;
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        const finalize = () => resolve(new Blob(rec.chunks, { type: rec.recorder.mimeType || rec.mimeType || 'audio/webm' }));
        rec.recorder.onerror = () => reject(new Error('Recorder error'));
        rec.recorder.onstop = finalize;
        try {
          if (rec.recorder.state === 'inactive') finalize();
          else rec.recorder.stop();
        } catch (err) {
          reject(err);
        }
      });
      const data = await blob.arrayBuffer();
      if (data.byteLength === 0) throw new Error('Empty recording');
      const decoded = await decodeAudioDataCompat(rec.ctx, data);
      const maxSamples = Math.max(1, Math.floor(maxSeconds * decoded.sampleRate));
      const rawSamples = bufferToMono(decoded, maxSeconds);
      const samples = rawSamples.length > maxSamples ? rawSamples.subarray(0, maxSamples) : rawSamples;
      if (samples.length < decoded.sampleRate * 0.1) {
        this.showToast('Take was too short. Hold the recording a little longer.', 'error');
        return;
      }
      const pcm16 = encodePcm16Base64(samples);
      const audio = { sampleRate: decoded.sampleRate, pcm16, duration: samples.length / decoded.sampleRate };
      if (this.project !== targetProject) return;
      const barSec = barSeconds(targetProject.bpm);
      const clip: Clip = {
        id: uid('mic'),
        start: Math.max(0, rec.startBeat / BEATS_PER_BAR),
        length: audio.duration / barSec,
        audio,
      };
      const micTrack =
        targetProject.tracks.find((track) => track.kind === 'mic' && track.id === this.armedTrackId) ??
        targetProject.tracks.find((track) => track.kind === 'mic');
      if (!micTrack) {
        this.showToast('The Audio/Mic track was removed. Add one and record again.', 'error');
        return;
      }
      micTrack.clips.push(clip);
      this.ensureBarsFor(clip.start + clip.length);
      const changed = this.selectedTrackId !== micTrack.id;
      this.selectedTrackId = micTrack.id;
      this.selectedClipId = clip.id;
      if (changed) {
        this.selectedNoteId = null;
        this.editorMode = 'draw';
        this.disarmClear();
      }
      this.renderArrangement();
      this.renderEditor({ focusPiano: false });
      this.renderMixer();
      if (this.transport === 'playing' && this.engine.isRunning) this.engine.seek(this.engine.getPositionBeats());
      this.markDirty();
      this.vibrate([10, 30, 10]);
      this.showToast(`Mic take added · ${formatClock(audio.duration)}`, 'success');
    } catch (err) {
      console.error(err);
      this.showToast('Could not finish the microphone take. Check the mic and try again.', 'error');
    }
  }

  private async withAudio(action: () => void): Promise<void> {
    try {
      await this.ensureAudio();
      action();
    } catch (err) {
      this.showToast(this.describeError(err, 'Audio is not available. Tap again to unlock sound.'), 'error');
    }
  }

  private setBpm(value: number): void {
    if (this.transport === 'recording' || this.startingRecording) {
      this.bpmSliderEl.value = String(this.project.bpm);
      return;
    }
    const next = clamp(Math.round(value), 60, 180);
    if (next === this.project.bpm) {
      this.bpmSliderEl.value = String(next);
      return;
    }
    this.project.bpm = next;
    this.bpmSliderEl.value = String(next);
    this.bpmValueEl.textContent = String(next);
    this.engine.handleTempoChange();
    this.renderArrangement();
    this.scheduleAutosave();
  }

  private async exportWav(): Promise<void> {
    if (this.exporting || this.transport === 'recording' || this.startingRecording) return;
    this.exporting = true;
    this.renderTransport();
    this.showToast('Rendering WAV offline…', 'info');
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      const firstMic = this.project.tracks
        .find((track) => track.kind === 'mic')
        ?.clips.find((clip) => clip.audio)?.audio;
      const sampleRate = this.engine.audioContext?.sampleRate ?? firstMic?.sampleRate ?? 48000;
      const blob = await renderProjectToWav(this.project, Math.round(clamp(sampleRate, 8000, 96000)));
      const filename = `PocketProd-${slugify(this.project.name)}-${this.project.bpm}bpm.wav`;
      const result = await this.saveOutput('exports', filename, blob);
      const where =
        result.destination === 'folder' ? ` to ${result.path ?? 'the Exports folder'}` : result.note ? ` (${result.note})` : '';
      this.showToast(`Exported ${filename}${where}`, 'success');
    } catch (err) {
      console.error(err);
      this.showToast('WAV export failed. Close other tabs and try again.', 'error');
    } finally {
      this.exporting = false;
      this.renderTransport();
    }
  }

  private async triggerDownload(blob: Blob, filename: string): Promise<void> {
    const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
    const nav = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean;
      share?: (data?: ShareData) => Promise<void>;
    };
    let canShare = false;
    try {
      canShare = typeof nav.canShare === 'function' && Boolean(nav.canShare({ files: [file] }));
    } catch {
      canShare = false;
    }
    if (canShare && typeof nav.share === 'function') {
      try {
        await nav.share({ files: [file], title: filename });
        return;
      } catch (err) {
        const name = err instanceof DOMException || err instanceof Error ? err.name : '';
        if (name === 'AbortError') return;
        console.warn('Web Share failed; using browser download fallback.', err);
      }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }


  /* ---------------------------------------------------------------- */
  /* Autosave, screens and the Home library                           */
  /* ---------------------------------------------------------------- */

  private setSaveState(text: string, state: 'ok' | 'saving' | 'error'): void {
    this.saveStateEl.dataset.state = state;
    this.saveStateTextEl.textContent = text;
  }

  private finishProjectNameEdit(): void {
    const clean = this.project.name.trim().slice(0, 28) || 'Untitled';
    if (this.project.name !== clean) {
      this.project.name = clean;
      this.markDirty();
    }
    this.projectNameEl.value = clean;
    this.metaNameEl.value = clean;
  }

  private scheduleAutosave(): void {
    this.setSaveState('Saving…', 'saving');
    if (this.autosaveTimer !== null) window.clearTimeout(this.autosaveTimer);
    this.autosaveTimer = window.setTimeout(() => {
      this.autosaveTimer = null;
      void this.flushAutosave();
    }, 500);
  }

  /** Debounced IndexedDB library save: waits for a pause in edits before writing. */
  private scheduleLibrarySave(): void {
    if (this.librarySaveTimer !== null) return;
    this.librarySaveTimer = window.setTimeout(() => {
      this.librarySaveTimer = null;
      void this.persistCurrent();
    }, 1500);
  }

  /** Writes the localStorage draft now and queues a debounced IndexedDB library save. */
  private async flushAutosave(): Promise<void> {
    if (this.autosaveTimer !== null) {
      window.clearTimeout(this.autosaveTimer);
      this.autosaveTimer = null;
    }
    const saved = await saveDraftProject(this.project);
    if (saved) {
      this.autosaveWarned = false;
      this.setSaveState('Autosaved on this device', 'ok');
    } else {
      this.setSaveState('Autosave failed — use Save', 'error');
      if (!this.autosaveWarned) {
        this.autosaveWarned = true;
        this.showToast('Could not autosave. Device storage may be full. Save a JSON backup from Project & Export.', 'error');
      }
    }
    this.scheduleLibrarySave();
  }

  private async writeDraft(project: Project = this.project): Promise<boolean> {
    const saved = await saveDraftProject(project);
    if (saved) this.setSaveState('Autosaved on this device', 'ok');
    return saved;
  }

  private markDirty(): void {
    this.scheduleAutosave();
  }

  /** Writes the project to the IndexedDB library now; writes run one after another in order. */
  private persistCurrent(): Promise<void> {
    if (this.librarySaveTimer !== null) {
      window.clearTimeout(this.librarySaveTimer);
      this.librarySaveTimer = null;
    }
    this.librarySaveChain = this.librarySaveChain
      .then(() => this.home.upsertProject(this.project, this.projectMeta))
      .then(
        () => undefined,
        (err: unknown) => {
          console.warn('Library save failed', err);
        },
      );
    return this.librarySaveChain;
  }

  private saveProject(): void {
    if (this.screen !== 'studio') return;
    if (this.autosaveTimer !== null) {
      window.clearTimeout(this.autosaveTimer);
      this.autosaveTimer = null;
    }
    void (async () => {
      const saved = await saveDraftProject(this.project);
      this.setSaveState(saved ? 'Saved on this device' : 'Save failed — storage full', saved ? 'ok' : 'error');
      await this.persistCurrent();
      if (saved) {
        this.showToast(`Saved “${this.project.name.trim() || 'Untitled'}”.`, 'success');
        this.vibrate(8);
      } else {
        this.showToast('Could not save. Device storage may be full. Export a JSON backup instead.', 'error');
      }
    })();
  }

  /* ---------------------------------------------------------------- */
  /* First-run setup, screen switching and Home                       */
  /* ---------------------------------------------------------------- */

  private async boot(): Promise<void> {
    try {
      await this.loadFavoritePluginsFromStorage();
      if (this.bootDraft) {
        // Draft audio is stored as blob references; load it before the first render and save.
        await hydrateProjectAudio(this.bootDraft);
        if (this.project === this.bootDraft) {
          this.engine.setProject(this.project);
          this.arrSig = '';
          this.editorSig = '';
          this.renderAll();
        }
      }
      await this.home.init();
      if (this.bootDraft && !this.home.findEntry(this.bootDraft.id)) {
        await this.home.upsertProject(this.bootDraft, { albumId: null, coverId: null });
      }
      if (this.settings.wakeLock) void this.acquireWakeLock();
      // First launch: generate the built-in stock WAV library locally in the background.
      void this.ensureStockSamples();
      const config = loadStorageConfig();
      if (!config) {
        this.setScreen('setup');
        this.updateSetupLibraryNote();
        window.setTimeout(() => this.el('setupChooseBtn').focus({ preventScroll: true }), 60);
        return;
      }
      this.storage = config;
      await this.showHome();
    } catch (err) {
      console.error('Boot failed:', err);
      try {
        const config = this.storage ?? loadStorageConfig();
        this.setScreen(config ? 'home' : 'setup');
        if (config) this.home.show();
        else this.updateSetupLibraryNote();
      } catch (fallbackErr) {
        console.error('Boot fallback screen failed:', fallbackErr);
      }
      this.showToast('Startup hit a problem. Reload the page if something is missing.', 'error');
    }
  }

  private setScreen(screen: ScreenName): void {
    if (screen !== 'home') this.home.stopPreview();
    this.screen = screen;
    this.setupScreenEl.hidden = screen !== 'setup';
    this.homeRootEl.hidden = screen !== 'home';
    this.studioScreenEl.hidden = screen !== 'studio';
    this.settingsScreenEl.hidden = screen !== 'settings';
    document.body.dataset.screen = screen;
  }

  private async showHome(): Promise<void> {
    this.closeViewMenu();
    this.setScreen('home');
    await this.home.refresh();
    this.home.show();
  }

  private onSkipSetup(): void {
    this.storage = { mode: 'browser', setAt: new Date().toISOString() };
    saveStorageConfig(this.storage);
    this.showToast('Using browser storage and downloads.', 'info');
    void this.showHome();
  }

  private async onChooseFolder(fromSetup: boolean): Promise<void> {
    const result = await pickDirectory();
    if ('cancelled' in result) return;
    if ('fallback' in result) {
      this.storage = { mode: 'browser', setAt: new Date().toISOString() };
      saveStorageConfig(this.storage);
      this.showToast(`${result.fallback} Using IndexedDB and browser downloads.`, 'info');
    } else {
      const stored = await saveFolderHandle(result.handle);
      if (!stored) {
        this.storage = { mode: 'browser', setAt: new Date().toISOString() };
        saveStorageConfig(this.storage);
        this.showToast('This browser could not keep the folder for next time. Using browser storage and downloads.', 'error');
      } else {
        this.storage = { mode: 'folder', folderName: result.handle.name, setAt: new Date().toISOString() };
        saveStorageConfig(this.storage);
        this.showToast(
          `Folder ready. WAV exports save to ${result.handle.name}/Exports and JSON backups to ${result.handle.name}/Projects.`,
          'success',
        );
      }
    }
    if (fromSetup) {
      await this.showHome();
    } else {
      this.renderProjectPage();
      this.home.render();
      if (this.screen === 'settings') this.renderSettings();
    }
  }

  private uniqueProjectName(base: string): string {
    const taken = new Set(this.home.library.map((entry) => entry.name));
    if (!taken.has(base)) return base;
    for (let index = 2; index < 1000; index++) {
      const candidate = `${base} ${index}`;
      if (!taken.has(candidate)) return candidate;
    }
    return base;
  }

  private async openEntry(entry: SavedProject): Promise<void> {
    try {
      if (this.transport === 'recording' || this.startingRecording) {
        this.showToast('Finish the recording before opening another project.', 'info');
        return;
      }
      await hydrateProjectAudio(entry.data);
      if (this.startingRecording || (this.transport as TransportState) === 'recording') return;
      const project = normalizeProject(entry.data);
      if (!project) {
        this.showToast('That saved project is damaged and cannot be opened.', 'error');
        return;
      }
      this.projectMeta = { albumId: entry.albumId ?? null, coverId: entry.coverId ?? null };
      this.loadProject(project, '');
      this.enterStudio('arrangement');
      this.showToast(`Opened “${project.name}”.`, 'success');
    } catch (err) {
      console.error('Could not open project:', err);
      this.showToast(this.describeError(err, 'That saved project could not be opened.'), 'error');
    }
  }

  private createNewProject(albumId: string | null): void {
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording before starting another project.', 'info');
      return;
    }
    const project = createDefaultProject();
    project.id = uid('prj');
    project.name = this.uniqueProjectName('Untitled Song');
    this.projectMeta = { albumId, coverId: null };
    this.loadProject(project, '');
    this.enterStudio('arrangement');
    this.showToast('New project created. Every change saves automatically.', 'success');
  }

  private async goHome(): Promise<void> {
    if (this.screen !== 'studio') return;
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording before going Home.', 'info');
      return;
    }
    this.closeViewMenu();
    if (!this.fxBackdropEl.hidden) this.closeFxPopup();
    if (this.transport === 'playing' || this.transport === 'paused') {
      this.engine.stop();
      this.transport = 'stopped';
      this.currentBeat = 0;
      this.renderTransport();
      this.updatePlayheadUI(0, false);
    }
    this.stopPreview();
    if (document.activeElement === this.projectNameEl) this.projectNameEl.blur();
    if (document.activeElement === this.metaNameEl) this.metaNameEl.blur();
    if (this.autosaveTimer !== null) {
      window.clearTimeout(this.autosaveTimer);
      this.autosaveTimer = null;
    }
    await this.writeDraft();
    await this.persistCurrent();
    await this.home.refresh();
    this.setScreen('home');
    this.home.show();
  }

  /* ---------------------------------------------------------------- */
  /* Studio workspace: views, loop, arm, bars                         */
  /* ---------------------------------------------------------------- */

  private enterStudio(page: StudioPage): void {
    this.setPage(page);
    this.setScreen('studio');
    this.updateTimelineWidth();
    this.renderProjectPage();
    this.renderTransport();
    this.updatePlayheadUI(this.currentBeat, this.isTransportActive());
  }

  private setPage(page: StudioPage): void {
    if (this.page === 'browser' && page !== 'browser') this.stopPreview();
    this.page = page;
    this.viewMenuLabelEl.textContent = VIEW_LABELS[page];
    for (const item of this.viewMenuEl.querySelectorAll<HTMLElement>('[data-view]')) {
      const active = item.dataset.view === page;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    for (const section of this.studioPagesEl.querySelectorAll<HTMLElement>('.page')) {
      const active = section.dataset.page === page;
      section.classList.toggle('is-active', active);
      section.setAttribute('aria-hidden', String(!active));
    }
    this.closeViewMenu();
    if (page === 'browser') {
      this.renderBrowser();
      void this.ensureFxCatalog();
      void this.ensureStockSamples();
      this.ensureSoundLibraryLoaded();
    } else if (page === 'project') {
      this.renderProjectPage();
    } else if (page === 'arrangement') {
      this.updateTimelineWidth();
      this.syncArrLabelHeight();
      window.requestAnimationFrame(() => {
        this.syncArrLabelHeight();
        this.redrawAutoCanvases();
      });
      this.updatePlayheadUI(this.currentBeat, this.isTransportActive());
    } else if (page === 'mixer') {
      this.updateMeters();
      this.requestFrame();
    }
    this.updateFlTabs();
  }

  private toggleViewMenu(): void {
    const open = this.viewMenuEl.hidden;
    this.viewMenuEl.hidden = !open;
    this.viewMenuBtnEl.setAttribute('aria-expanded', String(open));
    this.viewMenuBtnEl.classList.toggle('is-open', open);
    if (open) {
      const current = this.viewMenuEl.querySelector<HTMLElement>('.view-item.is-active');
      window.setTimeout(() => current?.focus({ preventScroll: true }), 20);
    }
  }

  private closeViewMenu(): void {
    if (this.viewMenuEl.hidden) return;
    this.viewMenuEl.hidden = true;
    this.viewMenuBtnEl.setAttribute('aria-expanded', 'false');
    this.viewMenuBtnEl.classList.remove('is-open');
  }

  /* ---------------------------------------------------------------- */
  /* Responsive layout engine                                         */
  /* ---------------------------------------------------------------- */

  /** Watches real-time viewport size and orientation (ResizeObserver + orientation listeners). */
  private initLayoutEngine(): void {
    const apply = () => this.applyLayout();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(apply);
      this.resizeObserver.observe(document.documentElement);
      const app = document.getElementById('app');
      if (app) this.resizeObserver.observe(app);
    }
    window.addEventListener('resize', apply);
    window.addEventListener('orientationchange', apply);
    window.visualViewport?.addEventListener('resize', apply);
    if (typeof screen.orientation?.addEventListener === 'function') {
      screen.orientation.addEventListener('change', apply);
    }
    this.layoutMedia = window.matchMedia('(orientation: portrait)');
    this.layoutMedia.addEventListener?.('change', apply);
    window.matchMedia('(pointer: coarse)').addEventListener?.('change', apply);
    apply();
  }

  /** Sets orientation/size data attributes and CSS variables used by the responsive styles. */
  private applyLayout(): void {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const portrait = height > width;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const short = height <= 460;
    const size = width < 480 ? 'xs' : width < 760 ? 'sm' : width < 1100 ? 'md' : 'lg';
    const key = `${width}x${height}|${portrait ? 'p' : 'l'}|${size}|${coarse ? 'touch' : 'mouse'}`;
    if (key === this.layoutKey) return;
    this.layoutKey = key;
    const root = document.documentElement;
    root.dataset.orientation = portrait ? 'portrait' : 'landscape';
    root.dataset.layoutSize = size;
    root.dataset.pointer = coarse ? 'coarse' : 'fine';
    // Home grid columns follow the width; timeline labels widen on touch for 44px M/S/A buttons.
    root.style.setProperty('--grid-min', width < 420 ? '132px' : width < 700 ? '148px' : width < 1000 ? '168px' : '184px');
    root.style.setProperty('--arr-label-w', `${coarse ? (width < 480 ? 204 : 268) : width < 480 ? 196 : width < 760 ? 210 : 236}px`);
    // Piano roll row height keeps the 73-key range readable and usable on every screen.
    root.style.setProperty('--pr-row-h', `${coarse ? (short ? 30 : 40) : short ? 22 : 28}px`);
    // Faders need less vertical travel on short landscape screens.
    root.style.setProperty('--fader-min', `${height <= 380 || (short && coarse) ? 44 : short ? 56 : 96}px`);
    root.style.setProperty('--studio-pad-y', short ? '6px' : '8px');
    if (this.channelsEl && this.project) this.renderMixer();
    if (this.arrInnerEl) {
      this.updateTimelineWidth();
      this.syncArrLabelHeight();
      window.requestAnimationFrame(() => {
        this.syncArrLabelHeight();
        this.redrawAutoCanvases();
      });
    }
  }

  private toggleLoop(): void {
    if (this.transport === 'recording' || this.startingRecording) return;
    this.loop = !this.loop;
    if (this.transport === 'playing') this.engine.setLoop(this.loop);
    this.renderTransport();
    this.showToast(this.loop ? 'Loop on.' : 'Loop off. Playback stops at the end of the song.', 'info');
    this.vibrate(5);
  }

  private loadFlPrefs(): void {
    try {
      const raw = localStorage.getItem(FL_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { patternMode?: unknown; metronomeOn?: unknown };
      if (parsed.patternMode === 'pat' || parsed.patternMode === 'song') this.patternMode = parsed.patternMode;
      if (typeof parsed.metronomeOn === 'boolean') this.metronomeOn = parsed.metronomeOn;
    } catch {
      // Broken preferences fall back to the defaults.
    }
  }

  private saveFlPrefs(): void {
    try {
      localStorage.setItem(FL_PREFS_KEY, JSON.stringify({ patternMode: this.patternMode, metronomeOn: this.metronomeOn }));
    } catch {
      // Preferences are optional when storage is blocked.
    }
  }

  /** Pattern region: the selected clip, or the bar under the playhead. */
  private patternRegion(): { start: number; end: number } {
    const clip = this.selectedClip();
    if (clip) {
      const length = Math.max(1, clipLengthBars(clip, this.project.bpm));
      const start = clamp(clip.start, 0, Math.max(0, this.project.bars - 1)) * BEATS_PER_BAR;
      return { start, end: Math.min(this.totalBeats(), (clip.start + length) * BEATS_PER_BAR) };
    }
    const bar = clamp(Math.floor(Math.max(0, this.currentBeat) / BEATS_PER_BAR), 0, Math.max(0, this.project.bars - 1));
    return { start: bar * BEATS_PER_BAR, end: Math.min(this.totalBeats(), (bar + 1) * BEATS_PER_BAR) };
  }

  private setPatternMode(mode: 'pat' | 'song'): void {
    if (this.patternMode === mode) return;
    this.patternMode = mode;
    if (mode === 'pat' && this.transport === 'playing' && !this.isScrubbing) {
      const region = this.patternRegion();
      const pos = this.engine.getPositionBeats();
      if (pos < region.start - 1e-4 || pos >= region.end - 1e-4) {
        this.currentBeat = region.start;
        this.engine.seek(region.start);
        this.updatePlayheadUI(region.start, true);
      }
    }
    this.saveFlPrefs();
    this.renderTransport();
    this.vibrate(5);
    this.showToast(mode === 'pat' ? 'Pattern mode: loops the selected clip or bar.' : 'Song mode: plays the whole playlist.', 'info');
  }

  private toggleMetronome(): void {
    this.metronomeOn = !this.metronomeOn;
    if (this.isTransportActive()) {
      this.engine.setMetronomeVolume(this.settings.metronomeVolume);
      this.engine.setMetronomeActive(this.metronomeOn);
    }
    this.saveFlPrefs();
    this.renderTransport();
    this.vibrate(5);
    this.showToast(this.metronomeOn ? 'Metronome on: click on every beat.' : 'Metronome off.', 'info');
  }

  private activeFlTab(): FlTab {
    if (this.page === 'arrangement') return 'playlist';
    if (this.page === 'mixer') return 'mixer';
    if (this.page === 'browser') return 'browser';
    if (this.page === 'project') return 'projects';
    const track = this.selectedTrack();
    if (!track) return 'rack';
    if (this.editorPads && track.kind !== 'mic') return 'rack';
    return track.kind === 'bass' || track.kind === 'lead' ? 'piano' : 'rack';
  }

  private updateFlTabs(): void {
    const tabs = document.getElementById('flTabs');
    if (!tabs) return;
    const active = this.activeFlTab();
    for (const btn of tabs.querySelectorAll<HTMLElement>('[data-fl-tab]')) {
      const on = btn.dataset.flTab === active;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    }
  }

  /** Switches Studio windows from the FL-style mobile view tabs. */
  private openFlTab(tab: FlTab): void {
    this.closeTrackMenu();
    if (tab === 'playlist') {
      this.setPage('arrangement');
      return;
    }
    if (tab === 'mixer') {
      this.setPage('mixer');
      return;
    }
    if (tab === 'browser') {
      this.setPage('browser');
      return;
    }
    if (tab === 'projects') {
      this.setPage('project');
      return;
    }
    if (tab === 'rack') {
      const current = this.selectedTrack();
      if (!current || current.kind === 'mic') {
        const drums = this.project.tracks.find((track) => track.kind === 'drums');
        if (drums) this.selectTrack(drums.id, false);
      }
      this.setPage('editor');
      this.renderEditor({ focusPiano: false }, true);
      this.updateFlTabs();
      return;
    }
    // Piano Roll needs a Bass or Lead synth track.
    const current = this.selectedTrack();
    if (!current || (current.kind !== 'bass' && current.kind !== 'lead')) {
      const synth = this.project.tracks.find((track) => track.kind === 'bass' || track.kind === 'lead');
      if (!synth) {
        this.showToast('Add a Bass or Lead track to use the Piano Roll.', 'info');
        this.updateFlTabs();
        return;
      }
      this.selectTrack(synth.id, false);
    }
    this.editorPads = false;
    this.setPage('editor');
    this.renderEditor({ focusPiano: true }, true);
    this.updateFlTabs();
  }

  /* ---------------------------------------------------------------- */
  /* Channel Rack mini volume and pan dials                           */
  /* ---------------------------------------------------------------- */

  private onRackDialPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const knob = (event.target as Element).closest<HTMLElement>('[data-rack-dial]');
    if (!knob) return;
    const track = this.project.tracks.find((item) => item.id === knob.dataset.track);
    if (!track) return;
    event.preventDefault();
    knob.focus({ preventScroll: true });
    const kind: 'volume' | 'pan' = knob.dataset.rackDial === 'pan' ? 'pan' : 'volume';
    const pointerId = event.pointerId;
    const startValue = kind === 'volume' ? track.volume : track.pan;
    this.rackDialDrag = { trackId: track.id, kind, pointerId, startX: event.clientX, startY: event.clientY, startValue, moved: false };
    if (this.autoWrite && this.isTransportActive()) {
      this.beginAutomationWrite(track.id, kind, clamp(kind === 'volume' ? startValue : (startValue + 1) / 2, 0, 1));
    }
    const onMove = (ev: PointerEvent): void => {
      const drag = this.rackDialDrag;
      if (!drag || ev.pointerId !== pointerId) return;
      const dy = drag.startY - ev.clientY + (ev.clientX - drag.startX) * 0.35;
      if (Math.abs(dy) > 1) drag.moved = true;
      if (kind === 'volume') this.applyRackDial(track.id, 'volume', clamp(Math.round((drag.startValue + dy / 140) * 100) / 100, 0, 1));
      else this.applyRackDial(track.id, 'pan', clamp(Math.round((drag.startValue + dy / 90) * 50) / 50, -1, 1));
    };
    const cleanup = (): void => {
      const drag = this.rackDialDrag;
      if (drag && drag.pointerId === pointerId) this.rackDialDrag = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (drag?.moved) this.scheduleAutosave();
    };
    const onUp = (ev: PointerEvent): void => {
      if (ev.pointerId === pointerId) cleanup();
    };
    const onCancel = (ev: PointerEvent): void => {
      if (ev.pointerId === pointerId) cleanup();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  private onRackDialKeyDown(event: KeyboardEvent): void {
    const knob = (event.target as Element).closest<HTMLElement>('[data-rack-dial]');
    if (!knob) return;
    const track = this.project.tracks.find((item) => item.id === knob.dataset.track);
    if (!track) return;
    const kind: 'volume' | 'pan' = knob.dataset.rackDial === 'pan' ? 'pan' : 'volume';
    const key = event.key;
    let next: number | null = null;
    if (kind === 'volume') {
      if (key === 'ArrowUp' || key === 'ArrowRight') next = track.volume + 0.02;
      else if (key === 'ArrowDown' || key === 'ArrowLeft') next = track.volume - 0.02;
      else if (key === 'PageUp') next = track.volume + 0.1;
      else if (key === 'PageDown') next = track.volume - 0.1;
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = 1;
      if (next === null) return;
      event.preventDefault();
      event.stopPropagation();
      this.applyRackDial(track.id, 'volume', clamp(Math.round(next * 100) / 100, 0, 1));
    } else {
      if (key === 'ArrowUp' || key === 'ArrowRight') next = track.pan + 0.04;
      else if (key === 'ArrowDown' || key === 'ArrowLeft') next = track.pan - 0.04;
      else if (key === 'PageUp') next = track.pan + 0.2;
      else if (key === 'PageDown') next = track.pan - 0.2;
      else if (key === 'Home') next = -1;
      else if (key === 'End') next = 1;
      if (next === null) return;
      event.preventDefault();
      event.stopPropagation();
      this.applyRackDial(track.id, 'pan', clamp(Math.round(next * 50) / 50, -1, 1));
    }
    if (this.autoWrite && this.isTransportActive()) this.finishAutomationWrite();
    this.scheduleAutosave();
  }

  /** Applies a Channel Rack dial value to the track, the mixer strip and Auto Write. */
  private applyRackDial(trackId: string, kind: 'volume' | 'pan', value: number): void {
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track) return;
    if (kind === 'volume') {
      if (track.volume === value) return;
      track.volume = value;
    } else {
      if (track.pan === value) return;
      track.pan = value;
    }
    this.engine.applyMix();
    this.updateRackDialsDom(track);
    this.writeAutomationValue(track.id, kind, clamp(kind === 'volume' ? value : (value + 1) / 2, 0, 1));
    const channel = this.channelsEl?.querySelector<HTMLElement>(`.channel[data-track="${CSS.escape(track.id)}"]`);
    if (channel) {
      if (kind === 'volume') {
        const fader = channel.querySelector<HTMLElement>('.fader');
        if (fader) this.updateFaderDisplay(fader, value);
      } else {
        const panInput = channel.querySelector<HTMLInputElement>('.pan-slider');
        if (panInput) panInput.value = String(Math.round(value * 100) / 100);
        const panLabel = channel.querySelector<HTMLElement>('.pan-value');
        if (panLabel) panLabel.textContent = formatPan(value);
      }
    }
  }

  /** Mirrors volume and pan into the Channel Rack dials without a re-render. */
  private updateRackDialsDom(track: Track, volume = track.volume, pan = track.pan): void {
    if (!this.editorToolsEl) return;
    for (const knob of this.editorToolsEl.querySelectorAll<HTMLElement>('[data-rack-dial]')) {
      if (knob.dataset.track !== track.id) continue;
      const kind: 'volume' | 'pan' = knob.dataset.rackDial === 'pan' ? 'pan' : 'volume';
      const norm = kind === 'volume' ? clamp(volume, 0, 1) : clamp((pan + 1) / 2, 0, 1);
      const rot = `${(-135 + norm * 270).toFixed(1)}deg`;
      if (knob.style.getPropertyValue('--rot') !== rot) knob.style.setProperty('--rot', rot);
      const now = String(Math.round(norm * 200 - 100));
      if (knob.getAttribute('aria-valuenow') !== now) knob.setAttribute('aria-valuenow', now);
      const text = kind === 'volume' ? volumeDb(volume) : formatPan(pan);
      if (knob.getAttribute('aria-valuetext') !== text) knob.setAttribute('aria-valuetext', text);
      const out = knob.parentElement?.querySelector<HTMLElement>('[data-rack-out]');
      if (out && out.textContent !== text) out.textContent = text;
    }
  }

  private toggleArm(trackId: string): void {
    if (this.transport === 'recording' || this.startingRecording) return;
    this.armedTrackId = this.armedTrackId === trackId ? null : trackId;
    this.renderArrangement();
    this.vibrate(5);
  }

  private setBars(value: number): void {
    if (this.transport === 'recording' || this.startingRecording) return;
    const bars = clamp(Math.round(value), MIN_BARS, MAX_BARS);
    if (bars === this.project.bars) return;
    this.project.bars = bars;
    for (const track of this.project.tracks) {
      track.clips = track.clips.filter((clip) => clip.start < bars);
      for (const clip of track.clips) {
        if (clip.audio) continue;
        clip.length = Math.max(1, Math.min(clip.length, bars - clip.start));
      }
    }
    const total = this.totalBeats();
    if (this.currentBeat >= total) this.currentBeat = 0;
    if (this.transport === 'playing') this.engine.seek(this.currentBeat);
    this.renderAll();
    this.markDirty();
  }

  /** Quick timeline extender used by the +4 / +8 Bars buttons at the timeline edge. */
  private addBars(amount: number): void {
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Stop recording to change the timeline length.', 'info');
      return;
    }
    if (this.project.bars >= MAX_BARS) {
      this.showToast(`The timeline is at its maximum of ${MAX_BARS} bars.`, 'info');
      return;
    }
    this.setBars(Math.min(MAX_BARS, this.project.bars + amount));
    this.vibrate(4);
  }

  /* ---------------------------------------------------------------- */
  /* Project & Export page                                            */
  /* ---------------------------------------------------------------- */

  private formatEdited(iso: string | undefined): string {
    if (!iso) return 'Not saved yet';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return 'Earlier';
    try {
      return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return date.toISOString().slice(0, 16).replace('T', ' ');
    }
  }

  private renderProjectPage(): void {
    this.ppCoverImgEl.src = this.home.coverUrl(this.projectMeta.coverId, `project:${this.project.id}:${this.project.name}`);
    this.ppCoverImgEl.alt = `${this.project.name} cover`;
    const albums = this.home.albums;
    this.ppAlbumSelectEl.innerHTML = [
      '<option value="">No album</option>',
      ...albums.map(
        (album) =>
          `<option value="${escapeHtml(album.id)}" ${this.projectMeta.albumId === album.id ? 'selected' : ''}>${escapeHtml(album.name)}</option>`,
      ),
    ].join('');
    if (document.activeElement !== this.metaNameEl) this.metaNameEl.value = this.project.name;
    this.metaBpmEl.textContent = String(this.project.bpm);
    this.barsValueEl.textContent = String(this.project.bars);
    this.barsDecEl.disabled = this.transport === 'recording' || this.startingRecording || this.project.bars <= 1;
    this.barsIncEl.disabled = this.transport === 'recording' || this.startingRecording || this.project.bars >= MAX_BARS;
    const coverRemoveBtn = this.el<HTMLButtonElement>('ppCoverRemove');
    coverRemoveBtn.hidden = !this.projectMeta.coverId;
    coverRemoveBtn.disabled = !this.projectMeta.coverId;
    const duration = barSeconds(this.project.bpm) * this.project.bars;
    const clipCount = this.project.tracks.reduce((sum, track) => sum + track.clips.length, 0);
    const noteCount = this.project.tracks.reduce((sum, track) => sum + (track.notes?.length ?? 0), 0);
    const hitCount = this.project.tracks.reduce(
      (sum, track) => sum + (track.drumSteps?.reduce((total, row) => total + row.filter(Boolean).length, 0) ?? 0),
      0,
    );
    const insertCount = this.project.tracks.reduce(
      (sum, track) => sum + (track.inserts ?? []).filter(Boolean).length,
      0,
    );
    const entry = this.home.findEntry(this.project.id);
    const edited = this.formatEdited(entry?.updatedAt ?? entry?.savedAt);
    this.ppStatsEl.innerHTML = `
      <div><dt>Tempo</dt><dd>${this.project.bpm} BPM</dd></div>
      <div><dt>Length</dt><dd>${formatTime(duration)} · ${this.project.bars} bar${this.project.bars === 1 ? '' : 's'}</dd></div>
      <div><dt>Clips</dt><dd>${clipCount}</dd></div>
      <div><dt>Patterns</dt><dd>${noteCount} note${noteCount === 1 ? '' : 's'} · ${hitCount} drum hit${hitCount === 1 ? '' : 's'}</dd></div>
      <div><dt>Insert plugins</dt><dd>${insertCount}</dd></div>
      <div><dt>Last edited</dt><dd>${escapeHtml(edited)}</dd></div>
    `;
    if (this.storage?.mode === 'folder' && this.storage.folderName) {
      this.ppStorageNoteEl.textContent = `WAV exports save to ${this.storage.folderName}/Exports. JSON backups save to ${this.storage.folderName}/Projects. Projects, albums and covers stay in IndexedDB.`;
    } else {
      this.ppStorageNoteEl.textContent = 'WAV exports and JSON backups download through your browser. Projects, albums and covers stay in this device’s IndexedDB storage.';
    }
  }

  private async onPpCoverFile(): Promise<void> {
    try {
      const file = this.ppCoverInputEl.files?.[0];
      this.ppCoverInputEl.value = '';
      if (!file) return;
      const dataUrl = await compressCover(file);
      if (!this.home.findEntry(this.project.id)) await this.persistCurrent();
      const coverId = await this.home.setProjectCover(this.project.id, dataUrl);
      if (!coverId) throw new Error('Could not save the cover. Device storage may be full.');
      this.projectMeta.coverId = coverId;
      await this.persistCurrent();
      this.renderProjectPage();
      this.showToast('Cover updated.', 'success');
    } catch (err) {
      console.error('Cover upload failed:', err);
      this.ppCoverInputEl.value = '';
      this.showToast(err instanceof Error ? err.message : 'Could not use that image.', 'error');
    }
  }

  private async onPpCoverRemove(): Promise<void> {
    try {
      if (!this.projectMeta.coverId) {
        this.showToast('This project already uses the generated cover.', 'info');
        return;
      }
      await this.home.clearProjectCover(this.project.id);
      this.projectMeta.coverId = null;
      await this.persistCurrent();
      this.renderProjectPage();
      this.showToast('Cover reset to the generated art.', 'info');
    } catch (err) {
      console.error('Could not reset cover:', err);
      this.showToast('Could not reset the cover. Try again.', 'error');
    }
  }

  private async onPpAlbumChange(): Promise<void> {
    try {
      const value = this.ppAlbumSelectEl.value || null;
      const next = value && this.home.albums.some((album) => album.id === value) ? value : null;
      this.projectMeta.albumId = next;
      await this.persistCurrent();
      const album = this.home.albums.find((item) => item.id === next);
      this.showToast(next ? `Added to ${album?.name ?? 'album'}.` : 'Removed from its album.', 'success');
    } catch (err) {
      console.error('Could not update album:', err);
      this.showToast('Could not update the album. Try again.', 'error');
    }
  }

  /* ---------------------------------------------------------------- */
  /* Sound Browser & Plugins page                                     */
  /* ---------------------------------------------------------------- */

  private ensureSoundLibraryLoaded(): void {
    if (this.browserRoot !== 'library') return;
    if (this.libraryLoading) return;
    const mode = this.libraryConfig?.mode ?? null;
    if (mode === 'folder') {
      if (!this.libraryRootLoaded && !this.libraryError && !this.libraryPermissionNeeded) void this.refreshLibrarySounds();
    } else if (mode === 'files' && !this.virtualLibrary) {
      void this.loadVirtualLibraryData();
    }
  }

  private async loadVirtualLibraryData(): Promise<void> {
    if (this.libraryLoading) return;
    this.libraryLoading = true;
    this.afterSoundLibraryChange();
    try {
      const stored = await loadVirtualLibrary<VirtualLibraryData>();
      this.virtualLibrary = stored && typeof stored === 'object' && Array.isArray(stored.samples) ? stored : null;
    } catch {
      this.virtualLibrary = null;
    } finally {
      this.libraryLoading = false;
      this.afterSoundLibraryChange();
    }
  }

  /** Generates the 28 built-in stock WAV samples on first launch and caches them in IndexedDB. */
  private async ensureStockSamples(): Promise<StockSampleRecord[]> {
    if (this.stockSamples.length > 0) return this.stockSamples;
    if (this.stockPromise) return this.stockPromise;
    const epoch = this.stockEpoch;
    this.stockPromise = (async () => {
      try {
        const cached = await loadStockCache<unknown>();
        if (Array.isArray(cached) && cached.length > 0 && cached.every(isStockRecord)) {
          if (epoch === this.stockEpoch) {
            this.stockSamples = cached;
            this.stockFromCache = true;
          }
        } else {
          this.stockProgress = { done: 0, total: STOCK_SAMPLE_COUNT };
          if (this.screen === 'studio' && this.page === 'browser' && this.browserTab === 'sounds' && !this.browserFolder && !this.browserSearch.trim()) {
            this.renderBrowserBody();
          }
          const generated = await generateStockLibrary((done, total) => {
            this.stockProgress = { done, total };
            if (this.screen === 'studio' && this.page === 'browser' && this.browserTab === 'sounds' && !this.browserFolder && !this.browserSearch.trim()) {
              this.updateStockProgressUI();
            }
          });
          if (epoch === this.stockEpoch) {
            this.stockSamples = generated;
            this.stockFromCache = false;
            await saveStockCache(generated);
          }
        }
      } catch (err) {
        console.warn('Stock sounds could not be prepared', err);
      } finally {
        if (epoch === this.stockEpoch) {
          this.stockProgress = null;
          this.stockPromise = null;
        }
      }
      if (this.screen === 'studio' && this.page === 'browser' && this.browserTab === 'sounds') this.renderBrowserBody();
      if (this.screen === 'settings') this.renderSettings();
      return this.stockSamples;
    })();
    return this.stockPromise;
  }

  private updateStockProgressUI(): void {
    if (!this.stockProgress) return;
    const text = this.browserBodyEl.querySelector<HTMLElement>('#sbStockProgressText');
    if (text) text.textContent = `${this.stockProgress.done} / ${this.stockProgress.total} samples`;
    const bar = this.browserBodyEl.querySelector<HTMLElement>('#sbStockProgressBar');
    if (bar) bar.style.width = `${Math.round((this.stockProgress.done / Math.max(1, this.stockProgress.total)) * 100)}%`;
  }

  private switchBrowserTab(tab: BrowserMainTab): void {
    if (tab === this.browserTab) return;
    this.stopPreview();
    this.browserTab = tab;
    this.browserTargetPicker = null;
    if (tab === 'plugins') this.normalizeBrowserTarget();
    this.addingFolder = false;
    this.addFolderError = null;
    this.browserSearch = '';
    this.sbSearchEl.value = '';
    this.sbSearchClearEl.hidden = true;
    this.renderBrowser();
    this.browserBodyEl.scrollTop = 0;
    if (tab === 'sounds') {
      if (this.browserRoot === 'stock') void this.ensureStockSamples();
      else if (this.browserRoot === 'library') this.ensureSoundLibraryLoaded();
    } else {
      void this.ensureFxCatalog();
    }
  }

  private switchBrowserRoot(root: BrowserRoot): void {
    if (root === this.browserRoot) return;
    this.stopPreview();
    this.browserRoot = root;
    this.browserFolder = null;
    this.browserSearch = '';
    this.addingFolder = false;
    this.addFolderDraft = '';
    this.addFolderError = null;
    this.renderBrowser();
    this.browserBodyEl.scrollTop = 0;
    if (root === 'stock') {
      void this.ensureStockSamples();
    } else {
      this.ensureSoundLibraryLoaded();
    }
  }

  private renderBrowser(): void {
    if (!this.browserPanelEl) return;
    this.browserPanelEl.dataset.tab = this.browserTab;
    this.browserPanelEl.dataset.root = this.browserRoot;
    for (const tab of this.browserPanelEl.querySelectorAll<HTMLElement>('[data-sb-tab]')) {
      const active = tab.dataset.sbTab === this.browserTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    }
    for (const tab of this.browserPanelEl.querySelectorAll<HTMLElement>('[data-sb-root]')) {
      const active = tab.dataset.sbRoot === this.browserRoot;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    }
    this.updateBrowserTargetBar();
    if (this.sbSearchEl.value !== this.browserSearch) this.sbSearchEl.value = this.browserSearch;
    this.sbSearchClearEl.hidden = this.browserSearch.length === 0;
    if (this.browserTab === 'plugins') {
      this.sbSearchEl.placeholder = 'Search plugins, VST3 counterparts…';
      this.sbSearchEl.setAttribute('aria-label', 'Search plugins');
      this.browserBodyEl.className = 'browser-scroll browser-scroll--plugins';
      this.browserBodyEl.innerHTML = browserMarkup({
        project: this.project,
        plugins: this.fxCatalog,
        catalogState: this.fxCatalogState,
        category: this.pluginCategory,
        search: this.browserSearch,
        downloads: this.pluginDownloaded,
        downloadProgress: this.pluginDownloadProgress,
        downloading: this.pluginDownloading,
        sources: this.wamSources,
        updatedAt: this.wamUpdatedAt,
        online: navigator.onLine,
        refreshing: this.wamRefreshing,
        registryOpen: this.registryOpen,
        rackSectionOpen: this.insertRackOpen,
        target: this.browserTarget,
        targetPicker: this.browserTargetPicker,
        busy: this.browserBusy,
        confirm: this.browserConfirm,
        removeArmed: this.browserRemoveArmed,
        rackOpen: this.rackOpen,
        favorites: this.favoritePlugins,
        hasAudio: Boolean(this.engine.audioContext),
      });
      return;
    }
    this.sbSearchEl.placeholder = this.browserRoot === 'kits' ? 'Search drum kits…' : 'Search sounds and folders…';
    this.sbSearchEl.setAttribute('aria-label', this.browserRoot === 'kits' ? 'Search drum kits' : 'Search sounds');
    this.browserBodyEl.className = 'browser-scroll browser-scroll--sounds';
    this.ensureSoundLibraryLoaded();
    this.renderBrowserBody();
  }

  private renderBrowserBody(): void {
    if (!this.browserBodyEl || this.browserTab !== 'sounds') return;
    this.browserBodyEl.innerHTML = soundBrowserMarkup(this.buildSoundBrowserView());
  }

  private firstEmptySlotIndex(track: Project['tracks'][number], fallback = 0): number {
    const slots = track.inserts ?? [];
    for (let index = 0; index < INSERT_SLOTS; index++) {
      if (!slots[index]) return index;
    }
    return clamp(fallback, 0, INSERT_SLOTS - 1);
  }

  private normalizeBrowserTarget(): void {
    const track = this.project.tracks.find((item) => item.id === this.browserTarget.trackId) ?? this.project.tracks[0];
    if (!track) {
      this.browserTarget = { trackId: '', slotIndex: 0 };
      return;
    }
    let slotIndex = clamp(this.browserTarget.slotIndex, 0, INSERT_SLOTS - 1);
    if (track.inserts?.[slotIndex]) slotIndex = this.firstEmptySlotIndex(track, slotIndex);
    this.browserTarget = { trackId: track.id, slotIndex };
  }

  private updateBrowserTargetBar(): void {
    if (!this.sbTargetBarEl) return;
    const track = this.selectedTrack();
    let padSelect = '';
    if (track.kind === 'drums') {
      const options: { value: SoundPadMode; label: string }[] = [
        { value: 'auto', label: 'Auto (match folder)' },
        { value: 'kick', label: 'Kick pad' },
        { value: 'snare', label: 'Snare pad' },
        { value: 'clap', label: 'Clap pad' },
        { value: 'hat', label: 'Hi-Hat pad' },
        { value: 'timeline', label: 'Arrangement timeline' },
      ];
      padSelect = `<label class="sb-target-pad"><span>Pad</span><select id="sbPadSelect" class="select" aria-label="Drum pad target">${options
        .map((option) => `<option value="${option.value}" ${this.browserPadMode === option.value ? 'selected' : ''}>${option.label}</option>`)
        .join('')}</select></label>`;
    }
    const tail = track.kind === 'drums' ? '' : ' · Arrangement timeline';
    this.sbTargetBarEl.innerHTML = `<span class="sb-target-label">${icon('plus', 13)}<span>Load to <strong>${escapeHtml(track.name)}</strong>${tail}</span></span>${padSelect}`;
  }

  private buildSoundBrowserView(): SoundBrowserView {
    const root = this.browserRoot;
    const query = this.browserSearch.trim().toLowerCase();
    const coreFolders = [...SOUND_FOLDERS];
    let folders: SoundFolderView[] = [];
    let baseSounds: SoundItemView[] = [];
    let totalCount = 0;
    let loading = false;
    let error: string | null = null;
    let permissionNeeded = false;
    let emptyHint = '';
    let canAddFolder = false;
    let libraryMode: 'folder' | 'files' | null = this.libraryConfig?.mode ?? null;
    const libraryName: string | null = this.libraryConfig?.folderName ?? null;

    if (root === 'kits') {
      return {
        root,
        folder: null,
        search: this.browserSearch,
        loading: false,
        error: null,
        libraryMode: null,
        libraryName: null,
        permissionNeeded: false,
        folders: [],
        sounds: [],
        totalCount: 0,
        previewId: this.previewId,
        emptyHint: '',
        canAddFolder: false,
        addingFolder: false,
        addFolderDraft: '',
        addFolderError: null,
        libraryBusy: false,
        progress: null,
        confirm: this.browserConfirm,
        collapsedFolders: this.browserPresetCollapsed,
      };
    }

    if (root === 'stock') {
      const stock = this.stockSamples;
      loading = stock.length === 0;
      totalCount = stock.length;
      folders = coreFolders.map((name) => ({ name, count: stock.filter((item) => item.folder === name).length, extra: false }));
      baseSounds = stock.map((item) => ({
        id: item.id,
        name: item.name,
        folder: item.folder,
        meta: `WAV · ${formatDuration(item.duration)}`,
        duration: item.duration,
      }));
      emptyHint = 'Stock sounds are still generating.';
    } else if (libraryMode === 'folder') {
      loading = this.libraryLoading;
      error = this.libraryError;
      permissionNeeded = this.libraryPermissionNeeded;
      const entries = this.libraryEntries;
      totalCount = entries.length;
      const names = [...coreFolders, ...this.libraryExtraFolders.filter((name) => !(SOUND_FOLDERS as readonly string[]).includes(name))];
      folders = names.map((name) => ({
        name,
        count: entries.filter((item) => item.folder === name).length,
        extra: !(SOUND_FOLDERS as readonly string[]).includes(name),
      }));
      baseSounds = entries.map((item) => ({
        id: item.id,
        name: item.name,
        folder: item.folder,
        meta: `${item.ext} · local file`,
      }));
      emptyHint = `Add .wav, .mp3 or .ogg files to “${libraryName ?? 'My Library'}/${this.browserFolder ?? ''}” in your folder, then tap Refresh.`;
      canAddFolder = true;
    } else if (libraryMode === 'files') {
      const lib = this.virtualLibrary;
      if (!lib) {
        loading = this.libraryLoading;
        if (!this.libraryLoading) libraryMode = null;
      } else {
        totalCount = lib.samples.length;
        const extras = lib.folders.filter((name) => !matchCoreFolder(name));
        const names = [...coreFolders, ...Array.from(new Set(extras))];
        folders = names.map((name) => ({
          name,
          count: lib.samples.filter((item) => item.folder === name).length,
          extra: !(SOUND_FOLDERS as readonly string[]).includes(name),
        }));
        baseSounds = lib.samples.map((item) => ({
          id: item.id,
          name: item.name,
          folder: item.folder,
          meta: `${item.ext} · ${formatDuration(item.duration)}`,
          duration: item.duration,
        }));
        emptyHint = 'This subfolder is empty. Import a folder with audio files in this subfolder, or choose a local folder on desktop to read files directly.';
        canAddFolder = true;
      }
    }

    const searchPool = baseSounds.map((item) => ({ ...item, meta: `${item.folder} · ${item.meta}` }));
    const sounds = query.length > 0
      ? searchPool.filter((item) => item.name.toLowerCase().includes(query) || item.folder.toLowerCase().includes(query))
      : this.browserFolder
        ? baseSounds.filter((item) => item.folder === this.browserFolder)
        : [];

    return {
      root,
      folder: this.browserFolder,
      search: this.browserSearch,
      loading,
      error,
      libraryMode,
      libraryName,
      permissionNeeded,
      folders,
      sounds,
      totalCount,
      previewId: this.previewId,
      emptyHint,
      canAddFolder,
      addingFolder: this.addingFolder,
      addFolderDraft: this.addFolderDraft,
      addFolderError: this.addFolderError,
      libraryBusy: this.libraryBusy,
      progress: this.stockProgress,
      confirm: this.browserConfirm,
      collapsedFolders: this.browserPresetCollapsed,
    };
  }

  private onBrowserClick(event: MouseEvent): void {
    const target = event.target as Element;
    const mainTab = target.closest<HTMLElement>('[data-sb-tab]');
    if (mainTab?.dataset.sbTab) {
      this.switchBrowserTab(mainTab.dataset.sbTab as BrowserMainTab);
      return;
    }
    const rootTab = target.closest<HTMLElement>('[data-sb-root]');
    if (rootTab?.dataset.sbRoot) {
      this.switchBrowserRoot(rootTab.dataset.sbRoot as BrowserRoot);
      return;
    }
    const sbBtn = target.closest<HTMLElement>('[data-sb]');
    if (sbBtn && !(sbBtn as HTMLButtonElement).disabled) {
      const action = sbBtn.dataset.sb;
      const soundId = sbBtn.dataset.id;
      if (action === 'preview' && soundId) {
        void this.previewSound(soundId);
        return;
      }
      if (action === 'load' && soundId) {
        void this.loadSoundToSelected(soundId);
        return;
      }
      if (action === 'open-folder' && sbBtn.dataset.folder) {
        this.browserFolder = sbBtn.dataset.folder;
        this.addingFolder = false;
        this.addFolderError = null;
        this.stopPreview();
        this.renderBrowserBody();
        this.browserBodyEl.scrollTop = 0;
        return;
      }
      if (action === 'back-root') {
        this.browserFolder = null;
        this.addingFolder = false;
        this.addFolderError = null;
        this.stopPreview();
        this.renderBrowserBody();
        this.browserBodyEl.scrollTop = 0;
        return;
      }
      if (action === 'pick-library') {
        void this.onPickSoundLibraryFolder();
        return;
      }
      if (action === 'import-library') {
        this.soundDirInputEl.click();
        return;
      }
      if (action === 'pick-audio-files') {
        this.soundAudioInputEl.click();
        return;
      }
      if (action === 'reconnect-library') {
        void this.reconnectSoundLibrary();
        return;
      }
      if (action === 'refresh-library') {
        void this.refreshLibrarySounds();
        return;
      }
      if (action === 'new-folder') {
        this.addingFolder = true;
        this.addFolderDraft = '';
        this.addFolderError = null;
        this.renderBrowserBody();
        window.setTimeout(() => this.browserBodyEl.querySelector<HTMLInputElement>('#sbNewFolderName')?.focus({ preventScroll: true }), 30);
        return;
      }
      if (action === 'cancel-folder') {
        this.addingFolder = false;
        this.addFolderDraft = '';
        this.addFolderError = null;
        this.renderBrowserBody();
        return;
      }
      if (action === 'create-folder') {
        void this.createLibraryFolder();
        return;
      }
      if (action === 'toggle-preset-folder' && sbBtn.dataset.folder) {
        const folder = sbBtn.dataset.folder;
        if (this.browserPresetCollapsed.has(folder)) this.browserPresetCollapsed.delete(folder);
        else this.browserPresetCollapsed.add(folder);
        this.renderBrowserBody();
        return;
      }
    }

    // Plugins tab actions.
    const btn = target.closest<HTMLButtonElement>('[data-browser]');
    if (!btn || btn.disabled) return;
    const action = btn.dataset.browser;
    const id = btn.dataset.id;
    if (action === 'toggle-favorite' && id) {
      this.toggleFavoritePlugin(id);
      return;
    }
    if (action === 'apply-kit' && id) {
      this.applyKit(id);
      return;
    }
    if (action === 'load-plugin' && id) {
      void this.loadPluginIntoTarget(id);
      return;
    }
    if (action === 'plugin-cat') {
      this.pluginCategory = btn.dataset.cat || 'all';
      this.renderBrowser();
      return;
    }
    if (action === 'toggle-registry') {
      this.registryOpen = !this.registryOpen;
      this.renderBrowser();
      return;
    }
    if (action === 'refresh-registry') {
      void this.refreshWamRegistry(false);
      return;
    }
    if (action === 'toggle-rack-section') {
      this.insertRackOpen = !this.insertRackOpen;
      this.renderBrowser();
      return;
    }
    if (action === 'download-plugin' && id) {
      void this.downloadPlugin(id);
      return;
    }
    if (action === 'toggle-rack') {
      const rackTrackId = btn.dataset.track;
      if (rackTrackId) {
        if (this.rackOpen.has(rackTrackId)) this.rackOpen.delete(rackTrackId);
        else this.rackOpen.add(rackTrackId);
        this.renderBrowser();
      }
      return;
    }
    if (action === 'toggle-target-picker') {
      const picker = btn.dataset.picker === 'slot' ? 'slot' : 'track';
      this.browserTargetPicker = this.browserTargetPicker === picker ? null : picker;
      this.renderBrowser();
      return;
    }
    if (action === 'pick-target-track') {
      const pickedTrackId = btn.dataset.track;
      const track = this.project.tracks.find((item) => item.id === pickedTrackId);
      if (!track) return;
      this.browserTarget = { trackId: track.id, slotIndex: this.firstEmptySlotIndex(track, this.browserTarget.slotIndex) };
      this.browserTargetPicker = null;
      this.renderBrowser();
      return;
    }
    if (action === 'pick-target-slot') {
      const pickedSlot = Number(btn.dataset.slot);
      const track = this.project.tracks.find((item) => item.id === this.browserTarget.trackId) ?? this.project.tracks[0];
      if (!track || !Number.isInteger(pickedSlot) || pickedSlot < 0 || pickedSlot >= INSERT_SLOTS) return;
      this.browserTarget = { trackId: track.id, slotIndex: pickedSlot };
      this.browserTargetPicker = null;
      this.renderBrowser();
      return;
    }
    const trackId = btn.dataset.track;
    const slotIndex = Number(btn.dataset.slot);
    if (!trackId || !Number.isInteger(slotIndex)) return;
    if (action === 'pick-target') {
      this.browserTarget = { trackId, slotIndex };
      this.browserTargetPicker = null;
      this.renderBrowser();
    } else if (action === 'open-insert') {
      this.openInsertPopup(trackId, slotIndex);
    } else if (action === 'bypass-insert') {
      this.toggleRackBypass(trackId, slotIndex);
    } else if (action === 'remove-insert') {
      void this.removeRackInsert(trackId, slotIndex);
    }
  }

  private onBrowserKeyDown(event: Event): void {
    const keyEvent = event as KeyboardEvent;
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (keyEvent.key === 'Escape' && this.browserTargetPicker !== null) {
      keyEvent.preventDefault();
      this.browserTargetPicker = null;
      this.renderBrowser();
      return;
    }
    if (target.id === 'sbNewFolderName') {
      if (keyEvent.key === 'Enter') {
        keyEvent.preventDefault();
        void this.createLibraryFolder();
      } else if (keyEvent.key === 'Escape') {
        keyEvent.preventDefault();
        this.addingFolder = false;
        this.addFolderDraft = '';
        this.addFolderError = null;
        this.renderBrowserBody();
      }
    }
  }

  private onBrowserChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.id === 'sbPadSelect') {
      const value = target.value as SoundPadMode;
      if (['auto', 'kick', 'snare', 'clap', 'hat', 'timeline'].includes(value)) this.browserPadMode = value;
    }
  }

  /* ---------------------------------------------------------------- */
  /* Sound preview and + Load                                         */
  /* ---------------------------------------------------------------- */

  private stopPreview(): void {
    this.previewToken++;
    this.previewId = null;
    this.engine.stopSamplePreview();
    this.updateSoundPlaybackUI();
  }

  private onPreviewEnded(token: number): void {
    if (token !== this.previewToken) return;
    this.previewId = null;
    this.updateSoundPlaybackUI();
  }

  private updateSoundPlaybackUI(): void {
    if (!this.browserBodyEl) return;
    for (const row of this.browserBodyEl.querySelectorAll<HTMLElement>('.sound-row')) {
      const id = row.dataset.soundId ?? '';
      const playing = id === this.previewId;
      if (row.classList.contains('is-playing') === playing) continue;
      row.classList.toggle('is-playing', playing);
      const playBtn = row.querySelector<HTMLElement>('.sb-play');
      if (playBtn) {
        playBtn.setAttribute('aria-pressed', String(playing));
        playBtn.innerHTML = icon(playing ? 'pause' : 'play', 16);
      }
    }
  }

  private async previewSound(id: string): Promise<void> {
    if (this.previewId === id) {
      this.stopPreview();
      return;
    }
    this.stopPreview();
    const token = ++this.previewToken;
    this.previewId = id;
    this.updateSoundPlaybackUI();
    const onEnded = (): void => this.onPreviewEnded(token);
    const fail = (): void => {
      if (token !== this.previewToken) return;
      this.previewToken++;
      this.previewId = null;
      this.engine.stopSamplePreview();
      this.updateSoundPlaybackUI();
      this.showToast('Could not play this sound. Check that the file is a valid .wav, .mp3 or .ogg audio file.', 'error');
    };
    try {
      if (id.startsWith('stock:')) {
        await this.ensureStockSamples();
        const record = this.stockSamples.find((item) => item.id === id);
        if (!record) throw new Error('Sound missing');
        if (token !== this.previewToken) return;
        await this.engine.previewPcm({ sampleRate: record.sampleRate, pcm16: record.pcm16, duration: record.duration }, onEnded);
      } else if (this.libraryConfig?.mode === 'files') {
        const record = this.virtualLibrary?.samples.find((item) => item.id === id);
        if (!record) throw new Error('Sound missing');
        if (token !== this.previewToken) return;
        await this.engine.previewPcm({ sampleRate: record.sampleRate, pcm16: record.pcm16, duration: record.duration }, onEnded);
      } else {
        const entry = this.libraryEntries.find((item) => item.id === id);
        if (!entry) throw new Error('Sound missing');
        const file = await entry.fileHandle.getFile?.();
        if (!file) throw new Error('File missing');
        const data = await file.arrayBuffer();
        if (token !== this.previewToken) return;
        await this.engine.previewEncoded(data, onEnded);
      }
    } catch (err) {
      console.warn('Sound preview failed', err);
      fail();
    }
  }

  private soundFolderFor(id: string): string | null {
    if (id.startsWith('stock:')) return this.stockSamples.find((item) => item.id === id)?.folder ?? null;
    if (this.libraryConfig?.mode === 'files') return this.virtualLibrary?.samples.find((item) => item.id === id)?.folder ?? null;
    return this.libraryEntries.find((item) => item.id === id)?.folder ?? null;
  }

  private async soundAudioForLoad(id: string, maxSeconds: number): Promise<{ name: string; folder: string; audio: MicAudio }> {
    if (id.startsWith('stock:')) {
      await this.ensureStockSamples();
      const record = this.stockSamples.find((item) => item.id === id);
      if (!record) throw new Error('That sound is no longer available.');
      const audio: MicAudio = { sampleRate: record.sampleRate, pcm16: record.pcm16, duration: record.duration };
      return { name: record.name, folder: record.folder, audio: sliceMicAudio(audio, maxSeconds) };
    }
    if (this.libraryConfig?.mode === 'files') {
      const record = this.virtualLibrary?.samples.find((item) => item.id === id);
      if (!record) throw new Error('That sound is no longer in My Library.');
      const audio: MicAudio = { sampleRate: record.sampleRate, pcm16: record.pcm16, duration: record.duration };
      return { name: record.name, folder: record.folder, audio: sliceMicAudio(audio, maxSeconds) };
    }
    const entry = this.libraryEntries.find((item) => item.id === id);
    if (!entry) throw new Error('That sound is no longer in the folder. Tap Refresh and try again.');
    const file = await entry.fileHandle.getFile?.();
    if (!file) throw new Error('That file could not be read.');
    const ctx = await this.ensureAudio();
    const decoded = await decodeAudioDataCompat(ctx, await file.arrayBuffer());
    const audio = micAudioFromBuffer(decoded, maxSeconds);
    return { name: entry.name, folder: entry.folder, audio };
  }

  private async loadSoundToSelected(id: string): Promise<void> {
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording before loading sounds.', 'info');
      return;
    }
    try {
      const track = this.selectedTrack();
      if (!track) return;
      const folder = this.soundFolderFor(id);
      let padVoice: DrumVoice | null = null;
      if (track.kind === 'drums') {
        if (this.browserPadMode === 'auto') padVoice = folder ? DEFAULT_PAD_BY_FOLDER[folder] ?? null : null;
        else if (this.browserPadMode !== 'timeline') padVoice = this.browserPadMode;
      }
      const maxSeconds = padVoice ? MAX_DRUM_SAMPLE_SECONDS : MAX_TIMELINE_SAMPLE_SECONDS;
      const { name, audio } = await this.soundAudioForLoad(id, maxSeconds);
      if (padVoice) {
        const drums = track;
        drums.drumSamples = { ...(drums.drumSamples ?? {}), [padVoice]: { name: name.slice(0, 40) || 'Sample', audio } };
        const label = DRUM_VOICES.find((voice) => voice.id === padVoice)?.label ?? padVoice;
        this.markDirty();
        if (this.selectedTrackId === drums.id && this.page === 'editor') this.renderEditor({ focusPiano: false });
        this.showToast(`Loaded “${name}” into the ${label} pad on ${drums.name}.`, 'success');
      } else {
        let micTrack: Track | undefined = track.kind === 'mic' ? track : this.project.tracks.find((item) => item.kind === 'mic');
        if (!micTrack) {
          micTrack = createTrack('mic');
          micTrack.name = this.uniqueTrackName('mic');
          this.project.tracks.push(micTrack);
          this.engine.setProject(this.project);
          this.arrSig = '';
          this.mixerSig = '';
          this.editorTabsSig = '';
        }
        const barSec = barSeconds(this.project.bpm);
        const startBar = clamp(Math.floor(this.currentBeat / BEATS_PER_BAR + 1e-6), 0, Math.max(0, this.project.bars - 1));
        const clip: Clip = { id: uid('mic'), start: startBar, length: Math.max(0.05, audio.duration / barSec), audio };
        micTrack.clips.push(clip);
        this.ensureBarsFor(clip.start + clip.length);
        this.renderArrangement();
        this.renderMixer();
        if (this.selectedTrackId === micTrack.id) this.renderEditor({ focusPiano: false });
        this.markDirty();
        this.showToast(`Inserted “${name}” on the Arrangement timeline at bar ${startBar + 1} (${micTrack.name}).`, 'success');
      }
      this.vibrate(6);
    } catch (err) {
      console.warn('Sound load failed', err);
      this.showToast(err instanceof Error && err.message ? err.message : 'Could not load this sound.', 'error');
    }
  }

  /* ---------------------------------------------------------------- */
  /* My Library: folder scaffolding, directory reading, fallback import */
  /* ---------------------------------------------------------------- */

  private async ensureDirPermission(handle: DirHandle, mode: 'read' | 'readwrite'): Promise<boolean> {
    try {
      if (handle.queryPermission) {
        let state = await handle.queryPermission({ mode });
        if (state === 'granted') return true;
        if (handle.requestPermission) state = await handle.requestPermission({ mode });
        return state === 'granted';
      }
      return true;
    } catch {
      return false;
    }
  }

  private async onPickSoundLibraryFolder(): Promise<void> {
    const picker = (window as Window & { showDirectoryPicker?: (options?: { id?: string; mode?: 'read' | 'readwrite' }) => Promise<DirHandle> }).showDirectoryPicker;
    if (typeof picker !== 'function') {
      this.showToast('This browser cannot open folders directly. Use Import folder instead.', 'info');
      this.soundDirInputEl.click();
      return;
    }
    try {
      const handle = await picker.call(window, { id: 'riffbox-sound-library', mode: 'readwrite' });
      await this.attachSoundLibraryFolder(handle);
    } catch (err) {
      const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
      if (name === 'AbortError') return;
      this.showToast('Folder access was blocked. Use Import folder instead.', 'error');
    }
  }

  private async attachSoundLibraryFolder(handle: DirHandle): Promise<void> {
    this.libraryBusy = true;
    this.libraryError = null;
    this.libraryPermissionNeeded = false;
    this.afterSoundLibraryChange();
    try {
      const permitted = await this.ensureDirPermission(handle, 'readwrite');
      if (!permitted) throw new Error('Folder permission was not granted.');
      // Automatic empty subfolder scaffolding. Only empty folders are created; no stock audio is copied.
      const failures: string[] = [];
      for (const folderName of SOUND_FOLDERS) {
        try {
          await handle.getDirectoryHandle(folderName, { create: true });
        } catch {
          failures.push(folderName);
        }
      }
      const stored = await saveSoundDirHandle(handle);
      if (!stored) throw new Error('This browser could not keep the folder for next time.');
      this.soundDirHandle = handle;
      this.libraryConfig = { mode: 'folder', folderName: handle.name, setAt: new Date().toISOString() };
      saveSoundLibraryConfig(this.libraryConfig);
      this.libraryRootLoaded = false;
      this.libraryEntries = [];
      this.libraryExtraFolders = [];
      await this.refreshLibrarySounds();
      this.libraryBusy = false;
      const failNote = failures.length > 0 ? ` Some subfolders could not be created: ${failures.join(', ')}.` : '';
      this.showToast(`My Library set to “${handle.name}”. Empty subfolders ready: ${SOUND_FOLDERS.join(', ')}.${failNote}`, failures.length > 0 ? 'info' : 'success');
      this.afterSoundLibraryChange();
    } catch (err) {
      this.libraryBusy = false;
      this.showToast(err instanceof Error ? err.message : 'Could not open that folder.', 'error');
      this.afterSoundLibraryChange();
    }
  }

  private afterSoundLibraryChange(): void {
    if (this.screen === 'studio' && this.page === 'browser' && this.browserTab === 'sounds') this.renderBrowserBody();
    if (this.screen === 'settings') this.renderSettings();
    if (this.screen === 'setup') this.updateSetupLibraryNote();
  }

  private updateSetupLibraryNote(): void {
    const note = document.getElementById('setupLibraryNote');
    const btn = document.getElementById('setupSoundBtn');
    if (!note) return;
    if (this.libraryConfig) {
      note.textContent = `Selected: “${this.libraryConfig.folderName}” (${this.libraryConfig.mode === 'folder' ? 'local folder' : 'browser copy'}). Empty Kicks, 808s, Snares, Hi-Hats, Claps & Percs and FX & Risers subfolders are ready.`;
      if (btn) btn.innerHTML = `${icon('folderPlus', 15)}<span>Change My Library folder</span>`;
    } else {
      note.textContent = 'Optional. Choose a folder for your own .wav, .mp3 and .ogg samples. Empty Kicks, 808s, Snares, Hi-Hats, Claps & Percs and FX & Risers subfolders are created automatically.';
      if (btn) btn.innerHTML = `${icon('folderPlus', 15)}<span>Choose My Library folder</span>`;
    }
  }

  private async onSoundDirInputChange(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    input.value = '';
    if (files.length === 0) return;
    await this.importVirtualLibrary(files);
  }

  private async importVirtualLibrary(files: File[]): Promise<void> {
    const audioFiles = files.filter((file) => isAudioFileName(file.name));
    if (audioFiles.length === 0) {
      this.showToast('No .wav, .mp3 or .ogg audio files were found.', 'error');
      return;
    }
    this.libraryBusy = true;
    this.libraryError = null;
    this.afterSoundLibraryChange();
    try {
      const existing = this.libraryConfig?.mode === 'files' ? this.virtualLibrary : null;
      const firstRel = (files[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
      const rootName = (existing?.rootName || firstRel.split('/')[0] || this.libraryConfig?.folderName || 'My Library').slice(0, 60);
      const extras = new Set<string>();
      const samples: VirtualSampleRecord[] = [];
      let skipped = 0;
      const offline = new OfflineAudioContext(1, 1, 44100);
      for (let index = 0; index < audioFiles.length; index++) {
        const file = audioFiles[index];
        const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath || '';
        const parts = rel.split('/').filter(Boolean);
        const rawFolder = parts.length >= 3 ? parts[1] : 'Unsorted';
        const core = matchCoreFolder(rawFolder);
        const folder = core ?? rawFolder;
        if (!core && folder !== 'Unsorted') extras.add(folder);
        try {
          const decoded = await decodeAudioDataCompat(offline, await file.arrayBuffer());
          const mono = bufferToMono(decoded, MAX_VIRTUAL_SAMPLE_SECONDS);
          if (mono.length < 8) {
            skipped++;
            continue;
          }
          samples.push({
            id: uid('lib'),
            folder,
            name: baseNameNoExt(file.name).slice(0, 60) || file.name,
            ext: fileExtension(file.name),
            sampleRate: decoded.sampleRate,
            duration: mono.length / decoded.sampleRate,
            pcm16: encodePcm16Base64(mono),
            bytes: file.size,
          });
        } catch {
          skipped++;
        }
        if (index % 4 === 3) await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      }
      // Flat audio picks go to Unsorted; folder imports keep their subfolder names.
      if (samples.some((sample) => sample.folder === 'Unsorted')) extras.add('Unsorted');
      const previousExtras = (existing?.folders ?? []).filter((name) => !(SOUND_FOLDERS as readonly string[]).includes(name));
      // Virtual scaffolding in IndexedDB: the six core folders always exist, even when empty.
      const folders = [...SOUND_FOLDERS, ...Array.from(new Set([...previousExtras, ...extras])).sort()];
      const mergedSamples = [...(existing?.samples ?? []), ...samples];
      const data: VirtualLibraryData = { rootName, folders, samples: mergedSamples, updatedAt: new Date().toISOString() };
      const saved = await saveVirtualLibrary(data);
      if (!saved) throw new Error('Could not save the imported samples. Device storage may be full.');
      this.virtualLibrary = data;
      this.libraryConfig = { mode: 'files', folderName: rootName, setAt: new Date().toISOString() };
      saveSoundLibraryConfig(this.libraryConfig);
      this.browserFolder = null;
      this.browserSearch = '';
      this.addingFolder = false;
      this.libraryBusy = false;
      this.afterSoundLibraryChange();
      this.showToast(
        `Imported ${samples.length} sample${samples.length === 1 ? '' : 's'} into My Library. Empty core subfolders are ready in IndexedDB.${skipped > 0 ? ` ${skipped} file${skipped === 1 ? '' : 's'} skipped.` : ''}`,
        'success',
      );
    } catch (err) {
      this.libraryBusy = false;
      this.libraryError = err instanceof Error ? err.message : 'Could not import that folder.';
      this.showToast(this.libraryError, 'error');
      this.afterSoundLibraryChange();
    }
  }

  private async ensureLibraryRoot(): Promise<void> {
    if (this.soundDirHandle) return;
    this.soundDirHandle = await loadSoundDirHandle();
  }

  private async refreshLibrarySounds(): Promise<void> {
    if (this.libraryConfig?.mode !== 'folder') return;
    if (this.libraryLoading) return;
    this.libraryLoading = true;
    this.libraryError = null;
    this.libraryPermissionNeeded = false;
    this.afterSoundLibraryChange();
    try {
      await this.ensureLibraryRoot();
      const handle = this.soundDirHandle;
      if (!handle) {
        this.libraryPermissionNeeded = true;
        return;
      }
      let permission: PermissionState = 'granted';
      if (handle.queryPermission) permission = await handle.queryPermission({ mode: 'read' });
      if (permission !== 'granted') {
        this.libraryPermissionNeeded = true;
        return;
      }
      const entries: DirSoundEntry[] = [];
      const extras: string[] = [];
      const coreLower = new Set(SOUND_FOLDERS.map((name) => name.toLowerCase()));
      for (const folderName of SOUND_FOLDERS) {
        let dir: DirHandle | null = null;
        try {
          dir = await handle.getDirectoryHandle(folderName, { create: true });
        } catch {
          dir = null;
        }
        if (dir) await this.collectDirFiles(dir, folderName, entries, false);
      }
      const rootFiles: DirSoundEntry[] = [];
      await this.collectDirFiles(handle, 'Unsorted', rootFiles, true);
      const dirs = await this.listSubdirectories(handle);
      for (const name of dirs) {
        if (coreLower.has(name.toLowerCase()) || name === 'Unsorted') continue;
        extras.push(name);
        let dir: DirHandle | null = null;
        try {
          dir = await handle.getDirectoryHandle(name);
        } catch {
          dir = null;
        }
        if (dir) await this.collectDirFiles(dir, name, entries, false);
      }
      entries.push(...rootFiles);
      this.libraryEntries = entries;
      this.libraryExtraFolders = [...extras.sort(), ...(rootFiles.length > 0 ? ['Unsorted'] : [])];
      this.libraryRootLoaded = true;
    } catch (err) {
      this.libraryError = err instanceof Error ? err.message : 'Could not read the folder.';
    } finally {
      this.libraryLoading = false;
      this.afterSoundLibraryChange();
    }
  }

  private async listSubdirectories(handle: DirHandle): Promise<string[]> {
    const names: string[] = [];
    try {
      if (typeof handle.entries === 'function') {
        for await (const [name, entry] of handle.entries()) {
          if (entry.kind === 'directory') names.push(name);
        }
      } else if (typeof handle.values === 'function') {
        for await (const entry of handle.values()) {
          if (entry.kind === 'directory') names.push(entry.name);
        }
      }
    } catch {
      // Listing failed; keep whatever folders were found.
    }
    return names;
  }

  private async collectDirFiles(dir: DirHandle, folder: string, out: DirSoundEntry[], onlyFiles: boolean): Promise<void> {
    const fileHandles: DirFileHandle[] = [];
    const readLevel = async (target: DirHandle): Promise<void> => {
      if (typeof target.values === 'function') {
        for await (const entry of target.values()) {
          if (entry.kind === 'file') {
            fileHandles.push(entry as DirFileHandle);
          } else if (!onlyFiles && entry.kind === 'directory' && typeof (entry as DirHandle).values === 'function') {
            // One extra level of subfolders is included with the same folder name.
            for await (const child of (entry as DirHandle).values!()) {
              if (child.kind === 'file') fileHandles.push(child as DirFileHandle);
            }
          }
        }
      } else if (typeof target.entries === 'function') {
        for await (const [, entry] of target.entries()) {
          if (entry.kind === 'file') fileHandles.push(entry as DirFileHandle);
        }
      }
    };
    try {
      await readLevel(dir);
    } catch {
      // Keep files found before the error.
    }
    for (const file of fileHandles) {
      if (!file.name || !isAudioFileName(file.name)) continue;
      out.push({
        id: `lib:${folder}/${file.name}`,
        folder,
        name: baseNameNoExt(file.name).slice(0, 60) || file.name,
        ext: fileExtension(file.name),
        fileHandle: file,
      });
    }
  }

  private async reconnectSoundLibrary(): Promise<void> {
    try {
      await this.ensureLibraryRoot();
      const handle = this.soundDirHandle;
      if (!handle) {
        this.showToast('Choose the My Library folder again.', 'info');
        void this.onPickSoundLibraryFolder();
        return;
      }
      let granted: PermissionState = handle.queryPermission ? await handle.queryPermission({ mode: 'read' }) : 'granted';
      if (granted !== 'granted' && handle.requestPermission) granted = await handle.requestPermission({ mode: 'read' });
      if (granted !== 'granted') {
        this.showToast('Folder permission was not granted.', 'error');
        return;
      }
      this.libraryPermissionNeeded = false;
      this.libraryRootLoaded = false;
      await this.refreshLibrarySounds();
    } catch {
      this.showToast('Could not reconnect the folder. Choose it again.', 'error');
    }
  }

  private async createLibraryFolder(): Promise<void> {
    const input = this.browserBodyEl.querySelector<HTMLInputElement>('#sbNewFolderName');
    const raw = (input?.value ?? this.addFolderDraft).trim().slice(0, 32);
    if (!raw) {
      this.addFolderError = 'Enter a folder name.';
      this.addFolderDraft = raw;
      this.renderBrowser();
      window.setTimeout(() => this.browserBodyEl.querySelector<HTMLInputElement>('#sbNewFolderName')?.focus({ preventScroll: true }), 30);
      return;
    }
    if (/[\\/:*?"<>|]/.test(raw) || raw === '.' || raw === '..') {
      this.addFolderError = 'Use letters, numbers and simple punctuation only.';
      this.addFolderDraft = raw;
      this.renderBrowser();
      window.setTimeout(() => this.browserBodyEl.querySelector<HTMLInputElement>('#sbNewFolderName')?.focus({ preventScroll: true }), 30);
      return;
    }
    const taken = new Set<string>([...SOUND_FOLDERS, ...this.libraryExtraFolders, ...(this.virtualLibrary?.folders ?? [])].map((name) => name.toLowerCase()));
    if (taken.has(raw.toLowerCase())) {
      this.addFolderError = `“${raw}” already exists.`;
      this.addFolderDraft = raw;
      this.renderBrowser();
      window.setTimeout(() => this.browserBodyEl.querySelector<HTMLInputElement>('#sbNewFolderName')?.focus({ preventScroll: true }), 30);
      return;
    }
    try {
      if (this.libraryConfig?.mode === 'folder') {
        await this.ensureLibraryRoot();
        const handle = this.soundDirHandle;
        if (!handle) throw new Error('Reconnect the folder first.');
        const permitted = await this.ensureDirPermission(handle, 'readwrite');
        if (!permitted) throw new Error('Folder permission was not granted.');
        await handle.getDirectoryHandle(raw, { create: true });
        await this.refreshLibrarySounds();
      } else if (this.libraryConfig?.mode === 'files' && this.virtualLibrary) {
        const extra = this.virtualLibrary.folders.filter((name) => !matchCoreFolder(name));
        this.virtualLibrary = { ...this.virtualLibrary, folders: [...SOUND_FOLDERS, ...extra, raw], updatedAt: new Date().toISOString() };
        const saved = await saveVirtualLibrary(this.virtualLibrary);
        if (!saved) throw new Error('Could not save the new folder. Device storage may be full.');
      } else {
        throw new Error('Add a My Library folder first.');
      }
      this.addingFolder = false;
      this.addFolderDraft = '';
      this.addFolderError = null;
      this.showToast(`Folder “${raw}” added to My Library.`, 'success');
      this.afterSoundLibraryChange();
    } catch (err) {
      this.addFolderError = err instanceof Error ? err.message : 'Could not add the folder.';
      this.addFolderDraft = raw;
      this.renderBrowser();
      window.setTimeout(() => this.browserBodyEl.querySelector<HTMLInputElement>('#sbNewFolderName')?.focus({ preventScroll: true }), 30);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Settings screen                                                  */
  /* ---------------------------------------------------------------- */

  private openSettings(origin: 'home' | 'studio'): void {
    if (this.screen === 'settings') return;
    this.settingsReturn = origin === 'studio' && this.screen === 'studio' ? 'studio' : 'home';
    this.closeViewMenu();
    this.stopPreview();
    this.setScreen('settings');
    this.renderSettings();
    void this.refreshSettingsDevices();
    if (this.settingsTab === 'audio') void this.startSettingsMic();
  }

  private closeSettings(): void {
    this.stopSettingsMic();
    if (this.settingsReturn === 'studio') {
      this.setScreen('studio');
    } else {
      void this.showHome();
    }
  }

  private settingsViewState(): SettingsViewState {
    const cacheCount = this.stockSamples.length;
    const cacheInfo = cacheCount > 0
      ? `Stock samples cached: ${cacheCount} WAV files · about ${formatBytes(stockCacheBytes(this.stockSamples))}${this.stockFromCache ? '' : ' (generated this session)'}.`
      : 'Stock samples are not cached. They generate when you open the Sound Browser.';
    return {
      tab: this.settingsTab,
      libraryMode: this.libraryConfig?.mode ?? null,
      libraryName: this.libraryConfig?.folderName ?? null,
      libraryBusy: this.libraryBusy,
      exportsMode: this.storage?.mode === 'folder' ? 'folder' : 'browser',
      exportsFolder: this.storage?.folderName ?? null,
      cacheInfo,
      clearArmed: this.clearCacheArmed,
      inputs: this.settingsInputs.map((device, index) => ({ id: device.deviceId ?? '', label: device.label || `Microphone ${index + 1}` })),
      outputs: this.settingsOutputs.map((device, index) => ({ id: device.deviceId ?? '', label: device.label || `Speaker ${index + 1}` })),
      inputDeviceId: this.settings.inputDeviceId,
      outputDeviceId: this.settings.outputDeviceId,
      outputSupported: this.settingsOutputSupported,
      latencyMode: this.settings.latencyMode,
      monitoring: this.settings.monitoring,
      rawMicInput: this.settings.rawMicInput,
      micActive: this.settingsMicActive,
      micError: this.settingsMicError,
      metronomeVolume: this.settings.metronomeVolume,
      countInBars: this.settings.countInBars,
      defaultBpm: 112,
      sampleRate: this.engine.audioContext?.sampleRate ?? 48000,
      wakeLock: this.settings.wakeLock,
      wakeSupported: this.wakeSupported,
      wakeStatus: this.wakeStatus,
    };
  }

  private renderSettings(): void {
    if (!this.settingsBodyEl) return;
    for (const tab of this.settingsTabsEl.querySelectorAll<HTMLElement>('[data-settings-tab]')) {
      const active = tab.dataset.settingsTab === this.settingsTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    this.settingsBodyEl.innerHTML = settingsTabMarkup(this.settingsViewState());
  }

  private async refreshSettingsDevices(): Promise<void> {
    try {
      if (navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        this.settingsInputs = devices.filter((device) => device.kind === 'audioinput');
        this.settingsOutputs = devices.filter((device) => device.kind === 'audiooutput');
      } else {
        this.settingsInputs = [];
        this.settingsOutputs = [];
      }
    } catch {
      this.settingsInputs = [];
      this.settingsOutputs = [];
    }
    let supported = false;
    try {
      supported = typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype;
    } catch {
      supported = false;
    }
    if (!supported && this.engine.audioContext) {
      supported = typeof (this.engine.audioContext as AudioContext & { setSinkId?: unknown }).setSinkId === 'function';
    }
    this.settingsOutputSupported = supported;
    if (this.screen === 'settings' && this.settingsTab === 'audio') this.renderSettings();
  }

  private baseMicConstraints(): MediaTrackConstraints {
    if (this.settings.rawMicInput) {
      return { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 };
    }
    return { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 };
  }

  private micConstraints(): MediaTrackConstraints {
    const audio = this.baseMicConstraints();
    if (this.settings.inputDeviceId) audio.deviceId = { exact: this.settings.inputDeviceId };
    return audio;
  }

  private async startSettingsMic(): Promise<void> {
    this.stopSettingsMic();
    if (this.screen !== 'settings' || this.settingsTab !== 'audio') return;
    const token = ++this.settingsMicToken;
    this.settingsMicError = null;
    this.settingsMicActive = false;
    this.renderSettings();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone access needs HTTPS or a modern browser.');
      const ctx = await this.ensureAudio();
      const deviceId = this.settings.inputDeviceId;
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: this.micConstraints(), video: false });
      } catch (err) {
        const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
        if (deviceId && name === 'OverconstrainedError') {
          this.settings.inputDeviceId = '';
          saveAppSettings(this.settings);
          stream = await navigator.mediaDevices.getUserMedia({ audio: this.baseMicConstraints(), video: false });
        } else {
          throw err;
        }
      }
      if (token !== this.settingsMicToken) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      this.settingsMicStream = stream;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.5;
      source.connect(analyser);
      const monitor = ctx.createGain();
      monitor.gain.value = this.settings.monitoring ? 0.85 : 0;
      source.connect(monitor);
      monitor.connect(ctx.destination);
      this.settingsMicSource = source;
      this.settingsMicAnalyser = analyser;
      this.settingsMicMonitorGain = monitor;
      this.settingsMicActive = true;
      this.settingsMicError = null;
      this.requestFrame();
      void this.refreshSettingsDevices();
      if (this.screen === 'settings' && this.settingsTab === 'audio') this.renderSettings();
      this.runSettingsMicMeter(token);
    } catch (err) {
      if (token !== this.settingsMicToken) return;
      this.settingsMicActive = false;
      this.settingsMicError = this.describeMicError(err);
      if (this.screen === 'settings' && this.settingsTab === 'audio') this.renderSettings();
    }
  }

  private stopSettingsMic(): void {
    this.settingsMicToken++;
    if (this.settingsMicRaf !== null) {
      window.cancelAnimationFrame(this.settingsMicRaf);
      this.settingsMicRaf = null;
    }
    try {
      this.settingsMicSource?.disconnect();
    } catch {
      // Already disconnected.
    }
    try {
      this.settingsMicAnalyser?.disconnect();
    } catch {
      // Already disconnected.
    }
    try {
      this.settingsMicMonitorGain?.disconnect();
    } catch {
      // Already disconnected.
    }
    this.settingsMicSource = null;
    this.settingsMicAnalyser = null;
    this.settingsMicMonitorGain = null;
    this.settingsMicBuffer = null;
    if (this.settingsMicStream) {
      for (const track of this.settingsMicStream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Track already stopped.
        }
      }
    }
    this.settingsMicStream = null;
    this.settingsMicActive = false;
  }

  private runSettingsMicMeter(token: number): void {
    const loop = (): void => {
      if (token !== this.settingsMicToken || !this.settingsMicAnalyser || this.screen !== 'settings' || this.settingsTab !== 'audio') return;
      const analyser = this.settingsMicAnalyser;
      if (!this.settingsMicBuffer || this.settingsMicBuffer.length !== analyser.fftSize) {
        this.settingsMicBuffer = new Float32Array(analyser.fftSize);
      }
      const buffer = this.settingsMicBuffer;
      if (!buffer) return;
      analyser.getFloatTimeDomainData(buffer);
      let peak = 0;
      for (let i = 0; i < buffer.length; i++) {
        const value = Math.abs(buffer[i]);
        if (value > peak) peak = value;
      }
      const el = document.getElementById('settingsMicMeter');
      if (el) {
        const previous = Number(el.dataset.peak ?? '0');
        const shown = Math.max(Math.min(1, peak * 1.25), previous * 0.93);
        el.dataset.peak = shown.toFixed(3);
        el.style.setProperty('--level', shown.toFixed(3));
        const meter = el.parentElement;
        if (meter) meter.setAttribute('aria-valuenow', String(Math.round(shown * 100)));
      }
      this.settingsMicRaf = window.requestAnimationFrame(loop);
    };
    this.settingsMicRaf = window.requestAnimationFrame(loop);
  }

  private applySettingsMonitoring(): void {
    if (this.settingsMicMonitorGain && this.engine.audioContext) {
      this.settingsMicMonitorGain.gain.setTargetAtTime(this.settings.monitoring ? 0.85 : 0, this.engine.audioContext.currentTime, 0.02);
    }
  }

  private onSettingsClick(event: MouseEvent): void {
    const target = event.target as Element;
    if (target.closest('#settingsBackBtn')) {
      this.closeSettings();
      return;
    }
    const tabBtn = target.closest<HTMLElement>('[data-settings-tab]');
    if (tabBtn?.dataset.settingsTab) {
      const tab = tabBtn.dataset.settingsTab as SettingsTab;
      if (tab === this.settingsTab) return;
      this.settingsTab = tab;
      this.settingsScreenEl.scrollTop = 0;
      this.clearCacheArmed = false;
      if (tab === 'audio') {
        this.renderSettings();
        void this.refreshSettingsDevices();
        void this.startSettingsMic();
      } else {
        this.stopSettingsMic();
        this.renderSettings();
      }
      return;
    }
    const toggle = target.closest<HTMLElement>('[data-settings-toggle]');
    if (toggle) {
      const kind = toggle.dataset.settingsToggle;
      if (kind === 'monitoring') {
        this.settings.monitoring = !this.settings.monitoring;
        saveAppSettings(this.settings);
        if (this.settings.monitoring && !this.settingsMicActive) void this.startSettingsMic();
        else this.applySettingsMonitoring();
        this.renderSettings();
        this.showToast(this.settings.monitoring ? 'Input monitoring on. Use headphones to avoid feedback.' : 'Input monitoring off.', 'info');
      } else if (kind === 'rawMic') {
        this.settings.rawMicInput = !this.settings.rawMicInput;
        saveAppSettings(this.settings);
        this.releaseMicStream();
        void this.startSettingsMic();
        this.renderSettings();
        this.showToast(
          this.settings.rawMicInput
            ? 'Raw mic input on. Browser noise and echo processing are off.'
            : 'Processed mic input on. Noise and echo processing are back.',
          'info',
        );
      } else if (kind === 'wakeLock') {
        if (!this.wakeSupported) return;
        this.settings.wakeLock = !this.settings.wakeLock;
        saveAppSettings(this.settings);
        if (this.settings.wakeLock) void this.acquireWakeLock();
        else void this.releaseWakeLock();
        this.renderSettings();
      }
      return;
    }
    const actionBtn = target.closest<HTMLElement>('[data-settings-action]');
    if (!actionBtn) return;
    const action = actionBtn.dataset.settingsAction;
    if (action === 'choose-library') {
      void this.onPickSoundLibraryFolder();
    } else if (action === 'import-library') {
      this.soundDirInputEl.click();
    } else if (action === 'choose-exports') {
      void this.onChooseFolder(false);
    } else if (action === 'clear-cache') {
      void this.onClearCacheClick();
    } else if (action === 'retry-mic') {
      void this.startSettingsMic();
    } else if (action === 'latency' && actionBtn.dataset.value) {
      const mode = actionBtn.dataset.value as LatencyMode;
      if (mode !== 'low' && mode !== 'balanced' && mode !== 'high') return;
      this.settings.latencyMode = mode;
      saveAppSettings(this.settings);
      this.engine.setLatencyMode(mode);
      this.renderSettings();
      this.showToast(`Latency set to ${mode === 'low' ? 'Low Latency' : mode === 'balanced' ? 'Balanced' : 'High Stability'}. Reload the page to apply it to running audio.`, 'info');
    } else if (action === 'countin' && actionBtn.dataset.value !== undefined) {
      const bars = Number(actionBtn.dataset.value);
      if (bars !== 0 && bars !== 1 && bars !== 2) return;
      this.settings.countInBars = bars;
      saveAppSettings(this.settings);
      this.renderSettings();
      this.vibrate(4);
    }
  }

  private onSettingsChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const which = target.dataset.settingSelect;
    if (which === 'input') {
      this.settings.inputDeviceId = target.value;
      saveAppSettings(this.settings);
      this.releaseMicStream();
      if (this.settingsTab === 'audio' && this.screen === 'settings') void this.startSettingsMic();
    } else if (which === 'output') {
      this.settings.outputDeviceId = target.value;
      saveAppSettings(this.settings);
      this.engine.setOutputDevice(this.settings.outputDeviceId);
      this.showToast(this.settingsOutputSupported ? 'Output device updated.' : 'Output selection is not supported in this browser.', this.settingsOutputSupported ? 'success' : 'info');
    }
  }

  private onSettingsInput(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.dataset.settingRange === 'metronomeVolume') {
      const pct = clamp(parseInt(target.value, 10) || 0, 0, 100);
      this.settings.metronomeVolume = pct / 100;
      const out = document.getElementById('settingsMetroOut');
      if (out) out.textContent = `${pct}%`;
      this.engine.setMetronomeVolume(this.settings.metronomeVolume);
      saveAppSettings(this.settings);
    }
  }

  private async onClearCacheClick(): Promise<void> {
    if (!this.clearCacheArmed) {
      this.clearCacheArmed = true;
      this.renderSettings();
      if (this.clearCacheTimer !== null) window.clearTimeout(this.clearCacheTimer);
      this.clearCacheTimer = window.setTimeout(() => {
        this.clearCacheTimer = null;
        if (this.clearCacheArmed) {
          this.clearCacheArmed = false;
          if (this.screen === 'settings') this.renderSettings();
        }
      }, 3500);
      return;
    }
    if (this.clearCacheTimer !== null) {
      window.clearTimeout(this.clearCacheTimer);
      this.clearCacheTimer = null;
    }
    this.clearCacheArmed = false;
    this.stopPreview();
    this.engine.stopSamplePreview();
    await clearCachedAudioData();
    this.stockEpoch++;
    this.stockSamples = [];
    this.stockFromCache = false;
    this.stockPromise = null;
    this.stockProgress = null;
    this.renderSettings();
    this.showToast('Cached audio data cleared. Stock samples regenerate when you open the Sound Browser.', 'success');
  }

  private async acquireWakeLock(): Promise<void> {
    if (!this.settings.wakeLock) return;
    const wakeLock = (navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void>; addEventListener?: (type: string, listener: () => void) => void }> } }).wakeLock;
    if (!wakeLock) {
      this.wakeSupported = false;
      this.wakeStatus = 'Not supported';
      this.updateWakeLockSettingsUI();
      return;
    }
    if (this.wakeLockSentinel) {
      this.wakeStatus = 'On';
      this.updateWakeLockSettingsUI();
      return;
    }
    try {
      const sentinel = await wakeLock.request('screen');
      this.wakeLockSentinel = sentinel;
      this.wakeStatus = 'On';
      sentinel.addEventListener?.('release', () => {
        if (this.wakeLockSentinel === sentinel) {
          this.wakeLockSentinel = null;
          this.wakeStatus = this.settings.wakeLock ? 'Waiting for tab focus' : 'Off';
          this.updateWakeLockSettingsUI();
        }
      });
    } catch {
      this.wakeStatus = 'Waiting for tab focus';
    }
    this.updateWakeLockSettingsUI();
  }

  private async releaseWakeLock(): Promise<void> {
    const sentinel = this.wakeLockSentinel;
    this.wakeLockSentinel = null;
    if (sentinel) {
      try {
        await sentinel.release();
      } catch {
        // Already released.
      }
    }
    this.wakeStatus = 'Off';
    this.updateWakeLockSettingsUI();
  }

  private updateWakeLockSettingsUI(): void {
    if (this.screen === 'settings' && this.settingsTab === 'general') this.renderSettings();
  }

  private armBrowserConfirm(key: string): void {
    this.browserConfirm = key;
    if (this.browserConfirmTimer !== null) window.clearTimeout(this.browserConfirmTimer);
    this.browserConfirmTimer = window.setTimeout(() => {
      this.browserConfirmTimer = null;
      if (this.browserConfirm === key) {
        this.browserConfirm = null;
        if (this.screen === 'studio' && this.page === 'browser') this.renderBrowser();
      }
    }, 3000);
    this.renderBrowser();
  }

  private applyKit(id: string): void {
    const kit = DRUM_KITS.find((item) => item.id === id);
    if (!kit) return;
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording before changing patterns.', 'info');
      return;
    }
    const key = `kit:${id}`;
    const selected = this.selectedTrack();
    let track = selected?.kind === 'drums' ? selected : this.project.tracks.find((item) => item.kind === 'drums');
    if (!track) {
      track = createTrack('drums');
      track.name = this.uniqueTrackName('drums');
      this.project.tracks.push(track);
      this.engine.setProject(this.project);
      this.arrSig = '';
      this.mixerSig = '';
      this.editorTabsSig = '';
    }
    const nonEmpty = (track.drumSteps ?? []).some((row) => row.some(Boolean));
    if (nonEmpty && this.browserConfirm !== key) {
      this.armBrowserConfirm(key);
      return;
    }
    this.browserConfirm = null;
    track.drumSteps = kit.steps.map((row) => [...row]);
    this.renderArrangement();
    if (this.selectedTrackId === track.id) this.renderEditor({ focusPiano: false });
    this.markDirty();
    this.renderBrowser();
    this.showToast(`Loaded drum kit “${kit.name}” into ${track.name}.`, 'success');
    this.vibrate(6);
  }

  private async loadPluginIntoTarget(pluginId: string): Promise<void> {
    if (this.browserBusy !== null) return;
    const plugin = this.fxCatalog.find((item) => item.id === pluginId);
    if (!plugin) return;
    if (plugin.isInstrument) {
      if ((INSTRUMENT_IDS as readonly string[]).includes(pluginId)) {
        const targetTrack = this.selectedTrack();
        const track = targetTrack && (targetTrack.kind === 'bass' || targetTrack.kind === 'lead')
          ? targetTrack
          : this.project.tracks.find((item) => item.kind === 'bass' || item.kind === 'lead');
        if (!track) {
          this.showToast('Add a Bass or Lead track before loading a synth.', 'info');
          return;
        }
        track.instrument = pluginId as InstrumentId;
        delete track.instrumentParams;
        if (this.selectedTrackId !== track.id) this.selectedTrackId = track.id;
        this.arrSig = '';
        this.mixerSig = '';
        this.editorTabsSig = '';
        this.engine.setProject(this.project);
        this.renderArrangement();
        this.renderEditor({ focusPiano: false }, true);
        this.renderMixer();
        this.markDirty();
        this.showToast(`Loaded ${plugin.name} on ${track.name}.`, 'success');
        this.vibrate(8);
        return;
      }
      this.showToast('This is an instrument. Download it for offline use; mixer insert slots take audio effects.', 'info');
      return;
    }
    const { trackId, slotIndex } = this.browserTarget;
    const track = this.project.tracks.find((item) => item.id === trackId);
    if (!track || slotIndex < 0 || slotIndex >= INSERT_SLOTS) return;
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording before loading plugins.', 'info');
      return;
    }
    this.browserBusy = pluginId;
    this.renderBrowser();
    try {
      await this.ensureAudio();
    } catch (err) {
      this.browserBusy = null;
      this.renderBrowser();
      this.showToast(this.describeError(err, 'Audio is not available. Tap Play to unlock sound, then try again.'), 'error');
      return;
    }
    const existing = track.inserts[slotIndex];
    if (existing) {
      this.engine.removeInsert(track.id, slotIndex);
      track.inserts[slotIndex] = null;
    }
    const loadInfo = this.pluginLoadSource(plugin);
    const provisional: InsertSlot = {
      source: loadInfo.source,
      origin: loadInfo.origin,
      name: plugin.name.slice(0, 48) || 'Plugin',
      bypassed: false,
      params: {},
      automation: {},
    };
    track.inserts[slotIndex] = provisional;
    this.renderMixer();
    try {
      const live = await this.engine.ensureInsert(track.id, slotIndex, provisional);
      if (!live) throw new Error('The plugin load was cancelled.');
      if (live.runtime.name) provisional.name = live.runtime.name.slice(0, 48);
      const values = await live.runtime.readParams();
      for (const spec of live.specs) {
        provisional.params[spec.id] = Number.isFinite(values[spec.id]) ? values[spec.id] : spec.defaultValue;
      }
      this.browserBusy = null;
      this.browserTarget = { trackId: track.id, slotIndex: this.firstEmptySlotIndex(track, slotIndex) };
      this.markDirty();
      this.renderMixer();
      this.renderArrangement();
      this.renderBrowser();
      this.showToast(`Loaded ${provisional.name} into ${track.name} insert ${slotIndex + 1}.`, 'success');
      this.vibrate(8);
    } catch (err) {
      console.warn('Insert plugin load failed', err);
      if (track.inserts[slotIndex] === provisional) track.inserts[slotIndex] = null;
      this.engine.removeInsert(track.id, slotIndex);
      this.browserBusy = null;
      this.markDirty();
      this.renderMixer();
      this.renderBrowser();
      this.showToast(describeWamError(err), 'error');
    }
  }

  private toggleRackBypass(trackId: string, slotIndex: number): void {
    const track = this.project.tracks.find((item) => item.id === trackId);
    const slot = track?.inserts?.[slotIndex] ?? null;
    if (!track || !slot) return;
    slot.bypassed = !slot.bypassed;
    this.markDirty();
    void this.engine.syncInserts();
    this.renderMixer();
    this.renderBrowser();
    this.vibrate(5);
  }

  private async removeRackInsert(trackId: string, slotIndex: number): Promise<void> {
    const key = `remove:${trackId}:${slotIndex}`;
    if (this.browserRemoveArmed !== key) {
      this.browserRemoveArmed = key;
      if (this.browserRemoveTimer !== null) window.clearTimeout(this.browserRemoveTimer);
      this.browserRemoveTimer = window.setTimeout(() => {
        this.browserRemoveTimer = null;
        if (this.browserRemoveArmed === key) {
          this.browserRemoveArmed = null;
          if (this.screen === 'studio' && this.page === 'browser') this.renderBrowser();
        }
      }, 3000);
      this.renderBrowser();
      return;
    }
    if (this.browserRemoveTimer !== null) {
      window.clearTimeout(this.browserRemoveTimer);
      this.browserRemoveTimer = null;
    }
    this.browserRemoveArmed = null;
    const track = this.project.tracks.find((item) => item.id === trackId);
    const slot = track?.inserts?.[slotIndex] ?? null;
    if (!track || !slot) {
      this.renderBrowser();
      return;
    }
    const name = slot.name;
    track.inserts[slotIndex] = null;
    this.engine.removeInsert(track.id, slotIndex);
    this.markDirty();
    this.renderMixer();
    this.renderBrowser();
    this.showToast(`Removed ${name} from ${track.name} insert ${slotIndex + 1}.`, 'info');
  }

  /* ---------------------------------------------------------------- */
  /* Project loading, import and file output                          */
  /* ---------------------------------------------------------------- */

  private loadProject(project: Project, message: string): void {
    this.closeFxPopup();
    this.stopPreview();
    this.engine.stop();
    this.recording = null;
    this.startingRecording = false;
    this.recordRequest++;
    this.transport = 'stopped';
    this.currentBeat = 0;
    this.isScrubbing = false;
    this.arrInnerEl.classList.remove('is-scrubbing');
    this.disarmClear();
    this.engine.resetInserts();
    this.project = project;
    this.engine.setProject(project);
    this.resetSelection(project);
    this.armedTrackId = this.micTrackForRecord()?.id ?? null;
    this.browserTarget = { trackId: project.tracks[0]?.id ?? '', slotIndex: clamp(this.browserTarget.slotIndex, 0, INSERT_SLOTS - 1) };
    this.arrZoom = 1;
    this.arrPinch = null;
    this.arrPointers.clear();
    this.closeTrackMenu();
    this.closeAddTrackMenu();
    this.browserBusy = null;
    this.browserConfirm = null;
    this.browserRemoveArmed = null;
    this.browserTargetPicker = null;
    this.rackOpen.clear();
    this.registryOpen = false;
    this.insertRackOpen = false;
    this.browserPresetCollapsed.clear();
    if (document.activeElement === this.projectNameEl) this.projectNameEl.blur();
    if (document.activeElement === this.metaNameEl) this.metaNameEl.blur();
    this.projectNameEl.value = project.name;
    this.metaNameEl.value = project.name;
    this.lastPosText = '';
    this.lastPlayheadLeft = '';
    this.lastPosState = '';
    this.arrSig = '';
    this.mixerSig = '';
    this.editorSig = '';
    this.editorTabsSig = '';
    this.lastClipTap = null;
    this.renderAll();
    void this.writeDraft(project);
    void this.persistCurrent();
    if (this.engine.audioContext) {
      this.insertsRestoreCtx = this.engine.audioContext;
      void this.restoreInserts();
    }
    this.vibrate(8);
    if (message) this.showToast(message, 'success');
  }

  private async onImportFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (this.transport === 'recording' || this.startingRecording) {
        throw new Error('Finish the recording before importing a project.');
      }
      if (file.size > 48 * 1024 * 1024) throw new Error('That file is too large to be a PocketProd project.');
      const text = await file.text();
      const project = parseProjectJson(text);
      if (this.home.findEntry(project.id)) project.id = uid('prj');
      this.projectMeta = { albumId: null, coverId: null };
      this.loadProject(project, '');
      this.enterStudio('arrangement');
      this.showToast(`Imported “${project.name}”.`, 'success');
    } catch (err) {
      this.showToast(this.describeError(err, 'That file is not a PocketProd project.'), 'error');
    } finally {
      input.value = '';
    }
  }

  private async saveOutput(kind: 'exports' | 'projects', filename: string, blob: Blob): Promise<SaveResult> {
    if (this.storage?.mode === 'folder') {
      const subdir = kind === 'exports' ? 'Exports' : 'Projects';
      const result = await writeToFolder(subdir, filename, blob);
      if (result.ok) return { destination: 'folder', path: result.path };
      console.warn('Folder save failed, using browser download', result.reason);
      await this.triggerDownload(blob, filename);
      return {
        destination: 'download',
        note: result.reason ? `folder save failed: ${result.reason}` : 'folder save failed',
      };
    }
    await this.triggerDownload(blob, filename);
    return { destination: 'download' };
  }

  private async backupCurrentJson(): Promise<void> {
    if (this.transport === 'recording' || this.startingRecording) {
      this.showToast('Finish the recording first.', 'info');
      return;
    }
    const json = serializeProject(this.project);
    const blob = new Blob([json], { type: 'application/json' });
    const filename = `${slugify(this.project.name)}.riffbox.json`;
    const result = await this.saveOutput('projects', filename, blob);
    if (result.destination === 'folder') {
      this.showToast(`Saved ${filename} to ${result.path ?? 'the Projects folder'}.`, 'success');
    } else {
      this.showToast(`Downloaded ${filename}${result.note ? ` (${result.note})` : ''}.`, 'success');
    }
  }

  /* ---------------------------------------------------------------- */
  /* Keyboard shortcuts                                               */
  /* ---------------------------------------------------------------- */

  private onKeyDown(event: KeyboardEvent): void {
    if (!this.synthBackdropEl.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeSynthGui();
      }
      return;
    }
    if (!this.fxBackdropEl.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeFxPopup();
        return;
      }
      const fxTarget = event.target as HTMLElement | null;
      const fxTyping = Boolean(
        fxTarget &&
          (fxTarget.tagName === 'TEXTAREA' ||
            fxTarget.isContentEditable ||
            (fxTarget.tagName === 'INPUT' && ['text', 'search', 'url', 'email', 'number', 'tel', 'password'].includes((fxTarget as HTMLInputElement).type))),
      );
      const fxLower = event.key.toLowerCase();
      const fxMod = (event.ctrlKey || event.metaKey) && !event.altKey;
      if (!fxTyping && fxMod && fxLower === 'z') {
        event.preventDefault();
        if (event.shiftKey) this.redoAutomation();
        else this.undoAutomation();
        return;
      }
      if (!fxTyping && fxMod && fxLower === 'y') {
        event.preventDefault();
        this.redoAutomation();
        return;
      }
      if (!fxTyping && !event.ctrlKey && !event.metaKey && !event.altKey && fxLower === 'w') {
        event.preventDefault();
        if (!event.repeat) this.toggleAutoWrite();
        return;
      }
      if (!fxTyping && !event.ctrlKey && !event.metaKey && !event.altKey && (event.key === ' ' || event.code === 'Space')) {
        event.preventDefault();
        if (!event.repeat) this.togglePlayStop();
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        this.saveProject();
      }
      return;
    }
    if (this.screen !== 'studio') return;
    if (event.key === 'Escape') {
      if (!this.viewMenuEl.hidden) {
        event.preventDefault();
        this.closeViewMenu();
        this.viewMenuBtnEl.focus({ preventScroll: true });
      }
      return;
    }
    const target = event.target as HTMLElement | null;
    const typing = Boolean(
      target &&
        (target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          (target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'text')),
    );
    if (typing) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        this.saveProject();
      }
      return;
    }
    const modKey = event.ctrlKey || event.metaKey;
    if (event.ctrlKey || event.metaKey || event.altKey) {
      const modLower = event.key.toLowerCase();
      if (modKey && modLower === 's') {
        event.preventDefault();
        this.saveProject();
      } else if (modKey && !event.altKey && modLower === 'z') {
        event.preventDefault();
        if (event.shiftKey) this.redoAutomation();
        else this.undoAutomation();
      } else if (modKey && !event.altKey && modLower === 'y') {
        event.preventDefault();
        this.redoAutomation();
      }
      return;
    }
    const key = event.key;
    const lower = key.toLowerCase();
    if (key === ' ' || event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) this.togglePlayStop();
      return;
    }
    const onRangeOrSlider = Boolean(target && target.closest('input[type="range"], [role="slider"]'));
    const navKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'];
    if (onRangeOrSlider && navKeys.includes(key)) return;

    if (key === 'ArrowLeft') {
      event.preventDefault();
      this.movePlayhead(this.currentBeat - (event.shiftKey ? BEATS_PER_BAR : STEP_BEATS));
      return;
    }
    if (key === 'ArrowRight') {
      event.preventDefault();
      this.movePlayhead(this.currentBeat + (event.shiftKey ? BEATS_PER_BAR : STEP_BEATS));
      return;
    }
    if (key === 'ArrowUp') {
      event.preventDefault();
      this.nudgeTrack(-1);
      return;
    }
    if (key === 'ArrowDown') {
      event.preventDefault();
      this.nudgeTrack(1);
      return;
    }
    if (key === 'Home') {
      event.preventDefault();
      this.movePlayhead(0);
      return;
    }
    if (key === 'Delete' || key === 'Backspace') {
      if (this.selectedNoteId) {
        event.preventDefault();
        this.deleteSelectedNote();
      }
      return;
    }
    if (lower === 'r') {
      event.preventDefault();
      if (!event.repeat) void this.toggleRecord();
      return;
    }
    if (lower === 'm') {
      event.preventDefault();
      this.toggleTrackFlag(this.selectedTrackId, 'muted');
      return;
    }
    if (lower === 's') {
      event.preventDefault();
      this.toggleTrackFlag(this.selectedTrackId, 'soloed');
      return;
    }
    if (lower === 'w') {
      event.preventDefault();
      if (!event.repeat) this.toggleAutoWrite();
      return;
    }
    if (lower === 'h') {
      event.preventDefault();
      void this.goHome();
      return;
    }
    if (lower === 'e') {
      const kind = this.selectedTrack().kind;
      if (kind === 'bass' || kind === 'lead') {
        event.preventDefault();
        this.editorMode = this.editorMode === 'draw' ? 'erase' : 'draw';
        this.renderEditor({ focusPiano: false });
      }
      return;
    }
    if (key === '+' || key === '=') {
      event.preventDefault();
      this.setBpm(this.project.bpm + 1);
      return;
    }
    if (key === '-' || key === '_') {
      event.preventDefault();
      this.setBpm(this.project.bpm - 1);
      return;
    }
    if (key >= '1' && key <= '9') {
      const track = this.project.tracks[Number(key) - 1];
      if (track) {
        event.preventDefault();
        this.selectTrack(track.id);
      }
    }
  }

  private nudgeTrack(delta: number): void {
    const tracks = this.project.tracks;
    if (tracks.length === 0) return;
    const index = tracks.findIndex((track) => track.id === this.selectedTrackId);
    const next = tracks[(index + delta + tracks.length) % tracks.length];
    if (next) this.selectTrack(next.id);
  }

  /* ---------------------------------------------------------------- */
  /* Feedback helpers                                                 */
  /* ---------------------------------------------------------------- */

  private showToast(message: string, kind: ToastKind = 'info'): void {
    this.toastEl.textContent = message;
    this.toastEl.className = `toast is-visible toast--${kind}`;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(
      () => {
        this.toastEl.className = 'toast';
      },
      kind === 'error' ? 4200 : 3200,
    );
  }

  private vibrate(pattern: number | number[]): void {
    if (typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Haptics are optional.
    }
  }
}

