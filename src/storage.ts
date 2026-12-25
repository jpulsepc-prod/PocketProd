import { cloneProject, DRAFT_KEY, loadLibrary as loadLegacyLibrary } from './project';
import { pcm16Base64ToBytes, pcm16BytesToBase64 } from './audio/wav';
import { DRUM_VOICES, PROJECT_FORMAT, PROJECT_VERSION, uid, type Album, type MicAudio, type Project, type SavedProject } from './types';

/* ------------------------------------------------------------------ */
/* Storage setup (localStorage config + IndexedDB data + folder)       */
/* ------------------------------------------------------------------ */

export const STORAGE_CONFIG_KEY = 'riffbox:storage:v1';

export type StorageMode = 'folder' | 'browser';

export interface StorageConfig {
  mode: StorageMode;
  folderName?: string;
  setAt: string;
}

export function loadStorageConfig(): StorageConfig | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    if (parsed.mode !== 'folder' && parsed.mode !== 'browser') return null;
    return {
      mode: parsed.mode,
      folderName: typeof parsed.folderName === 'string' ? parsed.folderName : undefined,
      setAt: typeof parsed.setAt === 'string' ? parsed.setAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveStorageConfig(config: StorageConfig): void {
  try {
    window.localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // The config stays in memory for this session if localStorage is blocked.
  }
}

/* ------------------------------------------------------------------ */
/* IndexedDB with localStorage fallback                                */
/* ------------------------------------------------------------------ */

const DB_NAME = 'riffbox-studio';
const DB_VERSION = 3;

type StoreName = 'kv' | 'covers' | 'audioBlobs' | 'downloadedWams';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    let settled = false;
    const done = (db: IDBDatabase | null) => {
      if (settled) return;
      settled = true;
      resolve(db);
    };
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('covers')) db.createObjectStore('covers');
        if (!db.objectStoreNames.contains('audioBlobs')) db.createObjectStore('audioBlobs');
        if (!db.objectStoreNames.contains('downloadedWams')) db.createObjectStore('downloadedWams');
      };
      request.onsuccess = () => done(request.result);
      request.onerror = () => done(null);
      request.onblocked = () => done(null);
      window.setTimeout(() => done(null), 3000);
    } catch {
      done(null);
    }
  });
  return dbPromise;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function lsGet<T>(key: string): T | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

function lsSet(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function fallbackKey(store: StoreName, key: string): string {
  if (store === 'kv') return `riffbox:${key}`;
  if (store === 'covers') return `riffbox:cover:${key}`;
  if (store === 'downloadedWams') return `riffbox:wam:${key}`;
  return `riffbox:audio:${key}`;
}

/* ------------------------------------------------------------------ */
/* Favorite plugins (kv/favoritePlugins)                               */
/* ------------------------------------------------------------------ */

const FAVORITE_PLUGINS_KEY = 'favoritePlugins';

export async function loadFavoritePlugins(): Promise<string[]> {
  const stored = await storeGet<unknown>('kv', FAVORITE_PLUGINS_KEY);
  if (!Array.isArray(stored)) return [];
  const ids: string[] = [];
  for (const item of stored) {
    if (typeof item === 'string' && item && !ids.includes(item)) ids.push(item);
  }
  return ids;
}

export async function saveFavoritePlugins(ids: string[]): Promise<boolean> {
  const unique = Array.from(new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0)));
  return storeSet('kv', FAVORITE_PLUGINS_KEY, unique);
}

/* ------------------------------------------------------------------ */
/* Offline WAM plugin cache (downloadedWams)                           */
/* ------------------------------------------------------------------ */

export async function wamCacheGet<T>(id: string): Promise<T | undefined> {
  return storeGet<T>('downloadedWams', id);
}

export async function wamCacheSet(id: string, value: unknown): Promise<boolean> {
  return storeSet('downloadedWams', id, value);
}

export async function wamCacheDelete(id: string): Promise<void> {
  await storeDelete('downloadedWams', id);
}

export async function wamCacheKeys(): Promise<string[]> {
  const db = await openDb();
  if (!db) {
    const keys: string[] = [];
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('riffbox:wam:')) keys.push(key.slice('riffbox:wam:'.length));
      }
    } catch {
      // Ignore blocked storage.
    }
    return keys;
  }
  return new Promise((resolve) => {
    try {
      const request = db.transaction('downloadedWams', 'readonly').objectStore('downloadedWams').getAllKeys();
      request.onsuccess = () => resolve((request.result ?? []).map((key) => String(key)));
      request.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

async function storeGet<T>(store: StoreName, key: string): Promise<T | undefined> {
  const db = await openDb();
  if (!db) return lsGet<T>(fallbackKey(store, key));
  return new Promise((resolve) => {
    try {
      const request = db.transaction(store, 'readonly').objectStore(store).get(key);
      request.onsuccess = () => resolve(request.result as T | undefined);
      request.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function storeSet(store: StoreName, key: string, value: unknown): Promise<boolean> {
  const db = await openDb();
  if (!db) return lsSet(fallbackKey(store, key), value);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function storeDelete(store: StoreName, key: string): Promise<void> {
  const db = await openDb();
  if (!db) {
    try {
      window.localStorage.removeItem(fallbackKey(store, key));
    } catch {
      // Ignore blocked storage.
    }
    return;
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Project library, albums and covers                                  */
/* ------------------------------------------------------------------ */

const LIBRARY_KEY = 'library';
const ALBUMS_KEY = 'albums';
const ROOT_DIR_KEY = 'rootDir';

function isSavedProject(value: unknown): value is SavedProject {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.name !== 'string' || typeof value.savedAt !== 'string') return false;
  return isRecord(value.data);
}

function normalizeEntry(entry: SavedProject): SavedProject {
  return {
    ...entry,
    albumId: typeof entry.albumId === 'string' ? entry.albumId : null,
    coverId: typeof entry.coverId === 'string' ? entry.coverId : null,
    updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : entry.savedAt,
  };
}

export async function loadLibraryData(): Promise<SavedProject[]> {
  const stored = await storeGet<unknown>('kv', LIBRARY_KEY);
  if (Array.isArray(stored)) return stored.filter(isSavedProject).map(normalizeEntry);
  // First run on the new Home page: move the old localStorage library into IndexedDB.
  const legacy = loadLegacyLibrary();
  if (legacy.length > 0) {
    const migrated = legacy.map((entry) => normalizeEntry(entry));
    await storeSet('kv', LIBRARY_KEY, migrated);
    return migrated;
  }
  return [];
}

export async function saveLibraryData(library: SavedProject[]): Promise<boolean> {
  return storeSet('kv', LIBRARY_KEY, library);
}

function isAlbum(value: unknown): value is Album {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    (value.coverId === null || typeof value.coverId === 'string')
  );
}

export async function loadAlbumsData(): Promise<Album[]> {
  const stored = await storeGet<unknown>('kv', ALBUMS_KEY);
  if (!Array.isArray(stored)) return [];
  const now = new Date().toISOString();
  return stored.filter(isAlbum).map((album) => ({
    ...album,
    createdAt: typeof album.createdAt === 'string' ? album.createdAt : now,
    updatedAt: typeof album.updatedAt === 'string' ? album.updatedAt : now,
  }));
}

export async function saveAlbumsData(albums: Album[]): Promise<boolean> {
  return storeSet('kv', ALBUMS_KEY, albums);
}

export async function loadCover(id: string): Promise<string | null> {
  const value = await storeGet<string>('covers', id);
  return typeof value === 'string' && value.startsWith('data:') ? value : null;
}

export async function saveCover(id: string, dataUrl: string): Promise<boolean> {
  return storeSet('covers', id, dataUrl);
}

export async function deleteCover(id: string): Promise<void> {
  await storeDelete('covers', id);
}

/* ------------------------------------------------------------------ */
/* Audio blobs (raw PCM16 bytes in IndexedDB, referenced by audioId)   */
/* ------------------------------------------------------------------ */

const AUDIO_STORE: StoreName = 'audioBlobs';
const AUDIO_ID = /^[A-Za-z0-9_-]{1,80}$/;
const persistedAudioIds = new Set<string>();
const MAX_AUDIO_ID = 80;

function isValidAudioId(id: unknown): id is string {
  return typeof id === 'string' && id.length <= MAX_AUDIO_ID && AUDIO_ID.test(id);
}

async function writeAudioBlob(id: string, bytes: ArrayBuffer): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(AUDIO_STORE, 'readwrite');
      tx.objectStore(AUDIO_STORE).put(bytes, id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function readAudioBlob(id: string): Promise<ArrayBuffer | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const request = db.transaction(AUDIO_STORE, 'readonly').objectStore(AUDIO_STORE).get(id);
      request.onsuccess = () => {
        const raw: unknown = request.result;
        if (raw instanceof ArrayBuffer) resolve(raw);
        else if (ArrayBuffer.isView(raw)) {
          resolve(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer);
        } else resolve(null);
      };
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function collectProjectAudio(project: Project): MicAudio[] {
  const list: MicAudio[] = [];
  for (const track of project.tracks) {
    for (const clip of track.clips) if (clip.audio) list.push(clip.audio);
    if (track.drumSamples) {
      for (const voice of DRUM_VOICES) {
        const entry = track.drumSamples[voice.id];
        if (entry?.audio) list.push(entry.audio);
      }
    }
    if (track.drumPads) {
      for (const entry of Object.values(track.drumPads)) {
        if (entry?.audio) list.push(entry.audio);
      }
    }
  }
  return list;
}

let audioPersistChain: Promise<void> = Promise.resolve();

/**
 * Copies a project for localStorage or IndexedDB. Inline base64 PCM is moved into the audioBlobs
 * store as raw PCM16 bytes and replaced by an audioId reference. If IndexedDB cannot store a blob,
 * that clip keeps its inline audio so no recording is lost.
 */
export function prepareProjectForStorage(project: Project): Promise<Project> {
  const run = async (): Promise<Project> => {
    const data = cloneProject(project);
    const originals = collectProjectAudio(project);
    const copies = collectProjectAudio(data);
    for (let i = 0; i < copies.length; i++) {
      const source = originals[i];
      const copy = copies[i];
      if (!source || !copy || !copy.pcm16) continue;
      if (!copy.audioId || !persistedAudioIds.has(copy.audioId)) {
        const id = isValidAudioId(copy.audioId) ? copy.audioId : uid('audio');
        const saved = await writeAudioBlob(id, pcm16Base64ToBytes(copy.pcm16));
        if (!saved) continue;
        copy.audioId = id;
        source.audioId = id;
        persistedAudioIds.add(id);
      }
      delete copy.pcm16;
    }
    return data;
  };
  const next = audioPersistChain.then(run, run);
  audioPersistChain = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

/** Loads raw PCM16 blobs from IndexedDB into every audio object of a project (mutates and returns it). */
export async function hydrateProjectAudio(project: Project): Promise<Project> {
  for (const track of project.tracks) {
    if (track.clips.some((clip) => clip.audio && !clip.audio.pcm16)) {
      const keep: typeof track.clips = [];
      for (const clip of track.clips) {
        const audio = clip.audio;
        if (!audio || audio.pcm16) {
          keep.push(clip);
          continue;
        }
        const bytes = isValidAudioId(audio.audioId) ? await readAudioBlob(audio.audioId) : null;
        if (bytes && bytes.byteLength >= 2) {
          audio.pcm16 = pcm16BytesToBase64(bytes);
          audio.duration = Math.floor(bytes.byteLength / 2) / audio.sampleRate;
          if (audio.audioId) persistedAudioIds.add(audio.audioId);
          keep.push(clip);
        }
      }
      track.clips = keep;
    }
    if (track.kind === 'drums' && track.drumSamples) {
      for (const voice of DRUM_VOICES) {
        const entry = track.drumSamples[voice.id];
        const audio = entry?.audio;
        if (!entry || !audio || audio.pcm16) continue;
        const bytes = isValidAudioId(audio.audioId) ? await readAudioBlob(audio.audioId) : null;
        if (bytes && bytes.byteLength >= 2) {
          audio.pcm16 = pcm16BytesToBase64(bytes);
          audio.duration = Math.floor(bytes.byteLength / 2) / audio.sampleRate;
          if (audio.audioId) persistedAudioIds.add(audio.audioId);
        } else {
          delete track.drumSamples[voice.id];
        }
      }
    }
    if (track.kind === 'drums' && track.drumPads) {
      for (const key of Object.keys(track.drumPads)) {
        const entry = track.drumPads[key];
        const audio = entry?.audio;
        if (!entry || !audio || audio.pcm16) continue;
        const bytes = isValidAudioId(audio.audioId) ? await readAudioBlob(audio.audioId) : null;
        if (bytes && bytes.byteLength >= 2) {
          audio.pcm16 = pcm16BytesToBase64(bytes);
          audio.duration = Math.floor(bytes.byteLength / 2) / audio.sampleRate;
          if (audio.audioId) persistedAudioIds.add(audio.audioId);
        } else {
          delete track.drumPads[key];
        }
      }
    }
  }
  return project;
}

/** Writes the working draft to localStorage with audio replaced by IndexedDB references. */
export async function saveDraftProject(project: Project): Promise<boolean> {
  let stored: Project;
  try {
    stored = await prepareProjectForStorage(project);
  } catch {
    stored = cloneProject(project);
  }
  try {
    const payload = JSON.stringify({
      format: PROJECT_FORMAT,
      version: PROJECT_VERSION,
      savedAt: new Date().toISOString(),
      project: stored,
    });
    window.localStorage.setItem(DRAFT_KEY, payload);
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* File System Access folder                                           */
/* ------------------------------------------------------------------ */

export interface DirFileHandle {
  kind?: 'file';
  name: string;
  getFile?: () => Promise<File>;
  createWritable?: () => Promise<{ write: (data: Blob) => Promise<void>; close: () => Promise<void> }>;
}

export interface DirHandle {
  kind?: 'directory';
  name: string;
  queryPermission?: (options: { mode: 'read' | 'readwrite' }) => Promise<PermissionState>;
  requestPermission?: (options: { mode: 'read' | 'readwrite' }) => Promise<PermissionState>;
  getDirectoryHandle: (name: string, options?: { create?: boolean }) => Promise<DirHandle>;
  getFileHandle: (name: string, options?: { create?: boolean }) => Promise<DirFileHandle>;
  values?: () => AsyncIterable<DirHandle | DirFileHandle>;
  entries?: () => AsyncIterable<[string, DirHandle | DirFileHandle]>;
  removeEntry?: (name: string, options?: { recursive?: boolean }) => Promise<void>;
}

type PickerWindow = Window & {
  showDirectoryPicker?: (options?: { id?: string; mode?: 'read' | 'readwrite' }) => Promise<DirHandle>;
};

export type PickResult = { handle: DirHandle } | { cancelled: true } | { fallback: string };

export async function pickDirectory(): Promise<PickResult> {
  const picker = (window as PickerWindow).showDirectoryPicker;
  if (typeof picker !== 'function') {
    return { fallback: 'Folder access is not available in this browser.' };
  }
  try {
    const handle = await picker.call(window, { id: 'riffbox-storage', mode: 'readwrite' });
    return { handle };
  } catch (err) {
    const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
    if (name === 'AbortError') return { cancelled: true };
    return { fallback: 'Folder access was blocked.' };
  }
}

export async function saveFolderHandle(handle: DirHandle): Promise<boolean> {
  return storeSet('kv', ROOT_DIR_KEY, handle);
}

export interface FolderWriteResult {
  ok: boolean;
  path?: string;
  reason?: string;
}

/** Writes a file into <chosen folder>/<Exports|Projects>/. */
export async function writeToFolder(subdir: 'Exports' | 'Projects', filename: string, blob: Blob): Promise<FolderWriteResult> {
  const handle = await storeGet<DirHandle>('kv', ROOT_DIR_KEY);
  if (!handle || typeof handle.getDirectoryHandle !== 'function') {
    return { ok: false, reason: 'No folder is connected' };
  }
  try {
    let permission: PermissionState = 'granted';
    if (handle.queryPermission) permission = await handle.queryPermission({ mode: 'readwrite' });
    if (permission !== 'granted' && handle.requestPermission) {
      permission = await handle.requestPermission({ mode: 'readwrite' });
    }
    if (permission !== 'granted') return { ok: false, reason: 'Folder permission was not granted' };
    const dir = await handle.getDirectoryHandle(subdir, { create: true });
    const file = await dir.getFileHandle(filename, { create: true });
    if (typeof file.createWritable !== 'function') return { ok: false, reason: 'This folder cannot be written to' };
    const writable = await file.createWritable();
    await writable.write(blob);
    await writable.close();
    return { ok: true, path: `${handle.name}/${subdir}/${filename}` };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'Could not write to the folder' };
  }
}

/* ------------------------------------------------------------------ */
/* App settings (audio engine, metronome, screen)                      */
/* ------------------------------------------------------------------ */

export type LatencyMode = 'low' | 'balanced' | 'high';

export interface AppSettings {
  inputDeviceId: string;
  outputDeviceId: string;
  latencyMode: LatencyMode;
  /** 0..1 metronome click volume. 0 mutes the clicks. */
  metronomeVolume: number;
  /** Count-in bars before recording starts. */
  countInBars: 0 | 1 | 2;
  wakeLock: boolean;
  monitoring: boolean;
  /** Turns off browser echo cancellation, noise suppression and auto gain for raw takes. */
  rawMicInput: boolean;
}

const APP_SETTINGS_KEY = 'riffbox:settings:v1';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  inputDeviceId: '',
  outputDeviceId: '',
  latencyMode: 'low',
  metronomeVolume: 0.6,
  countInBars: 0,
  wakeLock: false,
  monitoring: false,
  rawMicInput: false,
};

export function loadAppSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(APP_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_APP_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...DEFAULT_APP_SETTINGS };
    const latency = parsed.latencyMode === 'balanced' || parsed.latencyMode === 'high' ? parsed.latencyMode : 'low';
    const countIn = parsed.countInBars === 1 || parsed.countInBars === 2 ? parsed.countInBars : 0;
    const volume = typeof parsed.metronomeVolume === 'number' && Number.isFinite(parsed.metronomeVolume) ? parsed.metronomeVolume : DEFAULT_APP_SETTINGS.metronomeVolume;
    return {
      inputDeviceId: typeof parsed.inputDeviceId === 'string' ? parsed.inputDeviceId : '',
      outputDeviceId: typeof parsed.outputDeviceId === 'string' ? parsed.outputDeviceId : '',
      latencyMode: latency,
      metronomeVolume: Math.max(0, Math.min(1, volume)),
      countInBars: countIn,
      wakeLock: parsed.wakeLock === true,
      monitoring: parsed.monitoring === true,
      rawMicInput: parsed.rawMicInput === true,
    };
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Settings stay in memory for this session when localStorage is blocked.
  }
}

/* ------------------------------------------------------------------ */
/* Sound library folders and caches (IndexedDB)                        */
/* ------------------------------------------------------------------ */

const SOUND_LIBRARY_CONFIG_KEY = 'riffbox:sound-library:v1';
const SOUND_DIR_KEY = 'soundLibraryDir';
const STOCK_CACHE_KEY = 'stockSamplesCache';
const VIRTUAL_LIBRARY_KEY = 'virtualSoundLibrary';

export interface SoundLibraryConfig {
  mode: 'folder' | 'files';
  folderName: string;
  setAt?: string;
}

export function loadSoundLibraryConfig(): SoundLibraryConfig | null {
  try {
    const raw = window.localStorage.getItem(SOUND_LIBRARY_CONFIG_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    if (parsed.mode !== 'folder' && parsed.mode !== 'files') return null;
    return {
      mode: parsed.mode,
      folderName: typeof parsed.folderName === 'string' ? parsed.folderName : 'My Library',
      setAt: typeof parsed.setAt === 'string' ? parsed.setAt : undefined,
    };
  } catch {
    return null;
  }
}

export function saveSoundLibraryConfig(config: SoundLibraryConfig): void {
  try {
    window.localStorage.setItem(SOUND_LIBRARY_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore blocked storage.
  }
}

export async function loadSoundDirHandle(): Promise<DirHandle | null> {
  const handle = await storeGet<DirHandle>('kv', SOUND_DIR_KEY);
  return handle && typeof handle.getDirectoryHandle === 'function' ? handle : null;
}

export async function saveSoundDirHandle(handle: DirHandle): Promise<boolean> {
  return storeSet('kv', SOUND_DIR_KEY, handle);
}

export async function clearSoundDirHandle(): Promise<void> {
  await storeDelete('kv', SOUND_DIR_KEY);
}

export async function loadStockCache<T>(): Promise<T | undefined> {
  return storeGet<T>('kv', STOCK_CACHE_KEY);
}

export async function saveStockCache(value: unknown): Promise<boolean> {
  return storeSet('kv', STOCK_CACHE_KEY, value);
}

export async function loadVirtualLibrary<T>(): Promise<T | undefined> {
  return storeGet<T>('kv', VIRTUAL_LIBRARY_KEY);
}

export async function saveVirtualLibrary(value: unknown): Promise<boolean> {
  return storeSet('kv', VIRTUAL_LIBRARY_KEY, value);
}

/** Clears generated stock samples and other cached audio data. Projects and settings stay. */
export async function clearCachedAudioData(): Promise<void> {
  await storeDelete('kv', STOCK_CACHE_KEY);
}

/* ------------------------------------------------------------------ */
/* Cover images                                                        */
/* ------------------------------------------------------------------ */

const COVER_SIZE = 512;

/** Crops an uploaded image to a square, compresses it and returns a JPEG data URL. */
export async function compressCover(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 25 * 1024 * 1024) throw new Error('That image is too large. Choose one under 25 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('That image could not be read.'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = COVER_SIZE;
    canvas.height = COVER_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image resizing is not available in this browser.');
    const scale = Math.max(COVER_SIZE / image.naturalWidth, COVER_SIZE / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, (COVER_SIZE - width) / 2, (COVER_SIZE - height) / 2, width, height);
    let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    if (!dataUrl.startsWith('data:image/jpeg')) dataUrl = canvas.toDataURL('image/png');
    if (dataUrl.length > 900_000) dataUrl = canvas.toDataURL('image/jpeg', 0.6);
    return dataUrl;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const COVER_PALETTES: [string, string, string][] = [
  ['#ff9a2e', '#8a4a12', '#1b1f22'],
  ['#4ade80', '#1f5a3a', '#141a18'],
  ['#ffb020', '#8a5a12', '#1b1a16'],
  ['#ffb259', '#7a3a1a', '#1c1a18'],
  ['#6be89a', '#2a5a4a', '#141a1c'],
  ['#ff7a3d', '#7a2a1a', '#1c1715'],
];

/** Deterministic abstract cover art for projects and albums without a custom cover. */
export function defaultCover(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const [a, b, c] = COVER_PALETTES[h % COVER_PALETTES.length];
  const x1 = 24 + (h % 110);
  const y1 = 34 + ((h >>> 8) % 80);
  const x2 = 70 + ((h >>> 13) % 110);
  const y2 = 96 + ((h >>> 18) % 70);
  let bars = '';
  for (let i = 0; i < 7; i++) {
    const bh = 20 + (((h >>> (i * 3)) & 31) % 50);
    bars += `<rect x="${28 + i * 22}" y="${170 - bh}" width="10" height="${bh}" rx="5" fill="rgba(255,255,255,0.82)"/>`;
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${a}"/><stop offset="0.55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` +
    `</linearGradient>` +
    `<radialGradient id="r" cx="0.8" cy="0.15" r="0.7"><stop offset="0" stop-color="${a}" stop-opacity="0.85"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>` +
    `</defs><rect width="200" height="200" fill="url(#g)"/><rect width="200" height="200" fill="url(#r)"/>` +
    `<circle cx="${x1}" cy="${y1}" r="46" fill="${b}" opacity="0.55"/>` +
    `<circle cx="${x2}" cy="${y2}" r="34" fill="${a}" opacity="0.35"/>${bars}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
