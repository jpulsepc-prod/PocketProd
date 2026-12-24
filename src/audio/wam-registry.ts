/**
 * Live multi-source WAM 2.0 registry, smart categorization/search, and offline plugin downloader.
 *
 * Sources:
 *   - PocketProd custom registry (CUSTOM_REGISTRY_URL) with local wam-registry-export/registry.json fallback
 *   - boourns/wam-community categories.json + plugin descriptor.json manifests
 *   - webaudiomodules official repositories
 *   - live GitHub API search (repositories + descriptor.json code search)
 *
 * Downloaded plugins are stored in IndexedDB (`downloadedWams`) and served through Blob URLs so
 * they load without a network connection in any Mixer insert slot.
 */
import { wamCacheDelete, wamCacheGet, wamCacheKeys, wamCacheSet } from '../storage';
import { CLASSIC_WAM_PORTS, CURATED_COMMUNITY_PATHS } from './wam-classic';
import { getCustomWam } from './customWamsRegistry';

export const CUSTOM_REGISTRY_URL = 'https://cdn.jsdelivr.net/gh/jpulsepc-prod/pocketprod-wam-registry@main/registry.json';
const REGISTRY_CACHE_KEY = 'pocketprod:wam-registry:v2';
const COMMUNITY_RAW = 'https://raw.githubusercontent.com/boourns/wam-community/main/';
const COMMUNITY_CDN = 'https://cdn.jsdelivr.net/gh/boourns/wam-community@main/';
const GITHUB_API = 'https://api.github.com';
const OFFICIAL_REPOS: { repo: string; branch: string }[] = [
  { repo: 'webaudiomodules/wam-examples', branch: 'master' },
  { repo: 'webaudiomodules/webdx7', branch: 'master' },
  { repo: 'webaudiomodules/webcz101', branch: 'master' },
];

export type WamOrigin = 'pocketprod' | 'community' | 'official' | 'github' | 'classic';
export type WamCategoryId = 'all' | 'originals' | 'instruments' | 'eq' | 'dynamics' | 'delay' | 'drive' | 'utility';

export const WAM_CATEGORIES: { id: WamCategoryId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'originals', label: 'PocketProd Originals' },
  { id: 'instruments', label: 'Synths & Instruments' },
  { id: 'eq', label: 'EQ & Filters' },
  { id: 'dynamics', label: 'Dynamics' },
  { id: 'delay', label: 'Delay & Reverb' },
  { id: 'drive', label: 'Distortion & Amp' },
  { id: 'utility', label: 'Samplers & Utilities' },
];

export interface LocalPluginLike {
  id: string;
  name: string;
  vendor: string;
  description: string;
  keywords: string[];
}

export interface WamCatalogEntry {
  id: string;
  name: string;
  vendor: string;
  description: string;
  keywords: string[];
  category: string;
  cats: WamCategoryId[];
  equivalents: string[];
  origin: WamOrigin;
  sourceLabel: string;
  /** 'local:<id>' for built-in plugins, 'downloaded:<id>' when cached, or the http(s) entry URL. */
  source: string;
  entryUrl: string;
  descriptorUrl: string;
  baseUrl: string;
  downloadable: boolean;
  /** True for built-in plugins that already live in /plugins/ and work offline. */
  offline: boolean;
  /** True for synths and samplers, which cannot be inserted as mixer effects. */
  isInstrument: boolean;
  /** Extra asset URLs (absolute) that must be downloaded for offline use. */
  files: string[];
  version: string;
}

export interface WamSourceStatus {
  id: string;
  label: string;
  state: 'loading' | 'ok' | 'fallback' | 'error' | 'offline';
  count: number;
  note?: string;
}

export interface WamRegistrySnapshot {
  entries: WamCatalogEntry[];
  sources: WamSourceStatus[];
  updatedAt: number;
  online: boolean;
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function appBase(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

function stripHash(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = '';
    return parsed.href;
  } catch {
    return url;
  }
}

function dirOf(url: string): string {
  try {
    return new URL('./', url).href;
  } catch {
    return url.slice(0, url.lastIndexOf('/') + 1);
  }
}

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'plugin';
}

function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

function cleanList(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    const text = cleanText(item, maxLen);
    if (text && !out.includes(text)) out.push(text);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function formatWamBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 9000): Promise<Response> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { mode: 'cors', credentials: 'omit', ...init, signal: ctrl.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchJson(url: string, ms = 9000): Promise<unknown> {
  const res = await fetchWithTimeout(url, { cache: 'no-store' }, ms);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

/* ------------------------------------------------------------------ */
/* Categorization and search                                           */
/* ------------------------------------------------------------------ */

const CATEGORY_LABELS = new Map(WAM_CATEGORIES.map((entry) => [entry.id, entry.label]));

export function categorizeWam(input: {
  origin?: WamOrigin;
  categoryText?: string;
  keywords?: string[];
  isInstrument?: boolean;
  name?: string;
  description?: string;
}): WamCategoryId[] {
  const text = [input.categoryText || '', ...(input.keywords || []), input.name || '', input.description || ''].join(' ').toLowerCase();
  const cats: WamCategoryId[] = [];
  const add = (id: WamCategoryId) => {
    if (!cats.includes(id)) cats.push(id);
  };
  const isOriginal = input.origin === 'pocketprod';
  if (isOriginal) add('originals');
  if (
    input.isInstrument ||
    /\b(synth|synthesi[sz]er|instrument|keyboard|dx7|dexed|cz101|cz-101|obxd|ob-xd|yoshimi|noisemaker|tal-noisemaker|organ|flute|piano)\b/.test(text)
  )
    add('instruments');
  if (/\b(sampler|sample player|audio player|sequencer|utility|midi|visuali[sz]|oscilloscope|spectrograph|spectrogram|analy[sz]|meter|transport|randomi[sz]er|external device|video|player|tuner|pitch)\b/.test(text)) add('utility');
  if (/\b(eq|equalizer|equaliser|filter|low-?pass|high-?pass|bandpass|band-?pass|crossover|wah)\b/.test(text)) add('eq');
  if (/\b(compressor|compression|compress|dynamics|limiter|gate|expander|de-?esser|leveling|levelling)\b/.test(text)) add('dynamics');
  if (/\b(delay|reverb|echo|chorus|phaser|flanger|flange|modulation|modulator|tape stop|turntable|vibrato|shimmer)\b/.test(text)) add('delay');
  if (/\b(distortion|drive|overdrive|fuzz|amp|amplifier|saturat\w*|pedalboard|pedal|cabinet|bitcrush|bit crusher|crush|lofi|lo-fi|warmth|tube)\b/.test(text)) add('drive');
  if (cats.length === (isOriginal ? 1 : 0)) add('utility');
  return cats;
}

function primaryCategoryLabel(cats: WamCategoryId[], fallback: string): string {
  const first = cats.find((id) => id !== 'originals' && id !== 'all');
  return (first && CATEGORY_LABELS.get(first)) || fallback;
}

export function queryTokens(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function entryHaystack(entry: WamCatalogEntry): string {
  return [entry.name, entry.description, entry.vendor, entry.category, ...entry.keywords, ...entry.equivalents].join(' ').toLowerCase();
}

export function matchesWamQuery(entry: WamCatalogEntry, query: string): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return true;
  const haystack = entryHaystack(entry);
  const compactHaystack = haystack.replace(/[^a-z0-9]+/g, '');
  return tokens.every((token) => {
    if (haystack.includes(token)) return true;
    const compactToken = token.replace(/[^a-z0-9]+/g, '');
    return compactToken.length > 0 && compactHaystack.includes(compactToken);
  });
}

/** True when the search query matches one of the plugin's VST3 counterparts. */
export function matchesWamEquivalents(entry: WamCatalogEntry, query: string): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0 || entry.equivalents.length === 0) return false;
  const haystack = entry.equivalents.join(' ').toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

export function filterWamCatalog(entries: WamCatalogEntry[], query: string, category: string): WamCatalogEntry[] {
  return entries.filter((entry) => {
    if (category && category !== 'all' && !entry.cats.includes(category as WamCategoryId)) return false;
    return matchesWamQuery(entry, query);
  });
}

/* ------------------------------------------------------------------ */
/* Entry validation                                                    */
/* ------------------------------------------------------------------ */

async function verifyModuleEntry(url: string): Promise<{ ok: boolean; text: string }> {
  try {
    const res = await fetchWithTimeout(url, { cache: 'no-store' }, 8000);
    if (!res.ok) return { ok: false, text: '' };
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html') || contentType.includes('application/json')) return { ok: false, text: '' };
    let text = '';
    const reader = res.body?.getReader();
    if (reader) {
      const decoder = new TextDecoder();
      while (text.length < 6000) {
        const chunk = await reader.read();
        if (chunk.done) break;
        if (chunk.value) text += decoder.decode(chunk.value, { stream: true });
      }
      try {
        await reader.cancel();
      } catch {
        // The body is already closed.
      }
    } else {
      text = (await res.text()).slice(0, 6000);
    }
    if (!text.trim() || /^\s*<!doctype/i.test(text)) return { ok: false, text: '' };
    if (!/\b(import|export|WebAudioModule|AudioWorklet|class)\b/.test(text)) return { ok: false, text: '' };
    return { ok: true, text };
  } catch {
    return { ok: false, text: '' };
  }
}

/** Checks that a plugin entry module and its first relative imports are reachable with CORS. */
async function verifyEntryAndImports(url: string): Promise<boolean> {
  const check = await verifyModuleEntry(url);
  if (!check.ok) return false;
  const deps: string[] = [];
  for (const match of check.text.matchAll(/\bfrom\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const spec = match[1];
    if (!deps.includes(spec) && !/\.(css|png|jpe?g|svg|ttf|woff2?)$/i.test(spec)) deps.push(spec);
    if (deps.length >= 3) break;
  }
  for (const spec of deps) {
    try {
      const depUrl = new URL(spec, url).href;
      const res = await fetchWithTimeout(depUrl, { cache: 'no-store' }, 6000);
      try {
        await res.body?.cancel();
      } catch {
        // Body already closed.
      }
      if (!res.ok) return false;
    } catch {
      return false;
    }
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Registry sources                                                    */
/* ------------------------------------------------------------------ */

interface RegistryPluginRaw {
  id?: unknown;
  name?: unknown;
  vendor?: unknown;
  description?: unknown;
  category?: unknown;
  version?: unknown;
  url?: unknown;
  keywords?: unknown;
  equivalents?: unknown;
  origin?: unknown;
  isInstrument?: unknown;
  files?: unknown;
  sourceLabel?: unknown;
}

function resolveOptionalUrl(value: string, base: string): string {
  try {
    return new URL(value, base).href;
  } catch {
    return '';
  }
}

function toEntry(partial: Partial<WamCatalogEntry> & { id: string; name: string; entryUrl: string; origin: WamOrigin }): WamCatalogEntry {
  const keywords = partial.keywords ?? [];
  const baseUrl = partial.baseUrl || dirOf(partial.entryUrl);
  // Built-in local entries carry authoritative metadata from their descriptors.
  const isInstrument =
    partial.isInstrument === true ||
    (partial.offline !== true && keywords.some((word) => /^(instrument|synth|synthesizer)$/i.test(word)));
  const cats = partial.cats && partial.cats.length
    ? partial.cats
    : categorizeWam({
        origin: partial.origin,
        categoryText: partial.category || '',
        keywords,
        name: partial.name,
        description: partial.description || '',
        isInstrument,
      });
  const files = (partial.files ?? [])
    .map((file) => resolveOptionalUrl(file, baseUrl))
    .filter((file): file is string => Boolean(file));
  return {
    id: partial.id,
    name: partial.name,
    vendor: partial.vendor || 'Unknown vendor',
    description: partial.description || '',
    keywords,
    category: partial.category || primaryCategoryLabel(cats, 'Effect'),
    cats,
    equivalents: partial.equivalents ?? [],
    origin: partial.origin,
    sourceLabel: partial.sourceLabel || originLabel(partial.origin),
    source: partial.source || partial.entryUrl,
    entryUrl: partial.entryUrl,
    descriptorUrl: partial.descriptorUrl || resolveOptionalUrl('descriptor.json', partial.entryUrl),
    baseUrl,
    downloadable: partial.downloadable !== false,
    offline: partial.offline === true,
    isInstrument,
    files,
    version: partial.version || '1.0.0',
  };
}

function originLabel(origin: WamOrigin): string {
  if (origin === 'pocketprod') return 'PocketProd';
  if (origin === 'community') return 'WAM Community';
  if (origin === 'official') return 'WebAudioModules';
  if (origin === 'classic') return 'WAM Classics';
  return 'GitHub';
}

function localToEntry(plugin: LocalPluginLike): WamCatalogEntry {
  const base = appBase();
  const custom = getCustomWam(plugin.id);
  const keywords = cleanList(custom?.keywords?.length ? custom.keywords : plugin.keywords, 10, 32);
  const entryUrl = `${base}plugins/${plugin.id}/index.js`;
  const isInstrument = custom?.instrument === true;
  return toEntry({
    id: plugin.id,
    name: cleanText(plugin.name, 64) || plugin.id,
    vendor: cleanText(plugin.vendor, 40) || 'PocketProd.',
    description: cleanText(custom?.description || plugin.description, 240),
    keywords,
    category: custom?.category || '',
    cats: categorizeWam({ origin: 'pocketprod', categoryText: custom?.category || 'PocketProd Original', keywords, name: plugin.name, description: plugin.description, isInstrument }),
    equivalents: custom ? [...custom.equivalents] : [],
    origin: 'pocketprod',
    sourceLabel: 'PocketProd',
    source: `local:${plugin.id}`,
    entryUrl,
    descriptorUrl: `${base}plugins/${plugin.id}/descriptor.json`,
    baseUrl: `${base}plugins/${plugin.id}/`,
    downloadable: false,
    offline: true,
    isInstrument,
    files: [],
  });
}

async function fetchPocketProdSource(): Promise<{ entries: WamCatalogEntry[]; fallback: boolean; note?: string }> {
  const base = appBase();
  const attempts: { url: string; fallback: boolean }[] = [
    { url: CUSTOM_REGISTRY_URL, fallback: false },
    { url: `${base}wam-registry-export/registry.json`, fallback: true },
  ];
  for (const attempt of attempts) {
    try {
      const data = await fetchJson(attempt.url, 9000);
      const list = Array.isArray(data)
        ? data
        : data && typeof data === 'object' && Array.isArray((data as { plugins?: unknown }).plugins)
          ? (data as { plugins: unknown[] }).plugins
          : [];
      if (list.length === 0) continue;
      const registryUrl = new URL(attempt.url, window.location.href).href;
      const candidates: WamCatalogEntry[] = [];
      for (const rawItem of list.slice(0, 80)) {
        if (!rawItem || typeof rawItem !== 'object') continue;
        const raw = rawItem as RegistryPluginRaw;
        // Curated classic ports are loaded and verified by fetchClassicSource below.
        if (raw.origin === 'classic') continue;
        const rawId = cleanText(raw.id, 48) || slug(cleanText(raw.name, 64) || 'plugin');
        const name = cleanText(raw.name, 64) || rawId;
        const rawUrl = cleanText(raw.url, 300);
        if (!rawUrl) continue;
        const entryUrl = resolveOptionalUrl(rawUrl, registryUrl);
        if (!entryUrl || !/^https?:\/\//i.test(entryUrl)) continue;
        const category = cleanText(raw.category, 40);
        const keywords = cleanList(raw.keywords, 10, 32);
        const equivalents = cleanList(raw.equivalents, 8, 48);
        const isInstrument = raw.isInstrument === true;
        const files = Array.isArray(raw.files) ? cleanList(raw.files, 24, 300) : [];
        const description = cleanText(raw.description, 240);
        candidates.push(
          toEntry({
            id: rawId,
            name,
            vendor: cleanText(raw.vendor, 40) || 'PocketProd Studio',
            description,
            keywords,
            category,
            cats: categorizeWam({ origin: 'pocketprod', categoryText: category, keywords, name, description, isInstrument }),
            equivalents,
            origin: 'pocketprod',
            source: entryUrl,
            entryUrl,
            descriptorUrl: resolveOptionalUrl('descriptor.json', entryUrl),
            baseUrl: dirOf(entryUrl),
            version: cleanText(raw.version, 20) || '1.0.0',
            downloadable: true,
            isInstrument,
            files,
          }),
        );
      }
      if (candidates.length === 0) continue;
      const checked = await mapLimit(candidates, 5, async (entry) => ((await verifyEntryAndImports(entry.entryUrl)) ? entry : null));
      const entries = checked.filter((entry): entry is WamCatalogEntry => entry !== null);
      if (entries.length === 0) continue;
      return {
        entries,
        fallback: attempt.fallback,
        note: attempt.fallback ? 'Using local wam-registry-export/registry.json' : 'jsDelivr feed',
      };
    } catch {
      // Try the next location.
    }
  }
  return { entries: [], fallback: false };
}

/** Curated WAM Classics: verified WAM 2.0 ports for synths, samplers and studio effects. */
async function fetchClassicSource(): Promise<WamCatalogEntry[]> {
  const candidates = CLASSIC_WAM_PORTS.map((port) =>
    toEntry({
      id: port.id,
      name: port.name,
      vendor: port.vendor,
      description: port.description,
      category: port.category,
      cats: [...port.cats],
      keywords: [...port.keywords],
      equivalents: [...port.equivalents],
      origin: 'classic',
      sourceLabel: port.sourceLabel,
      source: port.entryUrl,
      entryUrl: port.entryUrl,
      descriptorUrl: resolveOptionalUrl('descriptor.json', port.entryUrl),
      baseUrl: dirOf(port.entryUrl),
      downloadable: true,
      offline: false,
      isInstrument: port.isInstrument,
      files: port.files ?? [],
      version: port.version || '1.0.0',
    }),
  );
  const checked = await mapLimit(candidates, 5, async (entry) => {
    if (!(await verifyEntryAndImports(entry.entryUrl))) return null;
    if (entry.descriptorUrl) {
      try {
        const descriptor = await fetchJson(entry.descriptorUrl, 7000);
        if (!descriptor || typeof descriptor !== 'object' || Array.isArray(descriptor)) return null;
      } catch {
        return null;
      }
    }
    return entry;
  });
  return checked.filter((entry): entry is WamCatalogEntry => entry !== null);
}

async function fetchCommunitySource(): Promise<WamCatalogEntry[]> {
  // The categories.json index validates that the community feed is reachable.
  try {
    await fetchJson(`${COMMUNITY_CDN}categories.json`, 7000);
  } catch {
    await fetchJson(`${COMMUNITY_RAW}categories.json`, 7000);
  }
  const vendors = ['wimmics', 'burns-audio'];
  const candidates: { vendor: string; path: string; categoryText: string }[] = [];
  await Promise.all(
    vendors.map(async (vendor) => {
      try {
        const data = (await fetchJson(`${COMMUNITY_RAW}plugins/${vendor}/plugins.json`, 9000)) as { plugins?: { path?: unknown; category?: unknown }[] };
        const list = Array.isArray(data?.plugins) ? data.plugins : Array.isArray(data) ? (data as unknown[]) : [];
        for (const item of list) {
          if (!item || typeof item !== 'object') continue;
          const raw = item as { path?: unknown; category?: unknown };
          const path = cleanText(raw.path, 120).replace(/^\/+|\/+$/g, '');
          if (!path || path.includes('..')) continue;
          const categoryText = Array.isArray(raw.category) ? raw.category.filter((c): c is string => typeof c === 'string').join(' ') : '';
          candidates.push({ vendor, path, categoryText });
        }
      } catch {
        // One vendor list failed; keep the other.
      }
    }),
  );
  const unique = new Map<string, { vendor: string; path: string; categoryText: string }>();
  for (const item of candidates) {
    const key = `${item.vendor}/${item.path}`;
    if (CURATED_COMMUNITY_PATHS.has(key.toLowerCase())) continue;
    if (!unique.has(key)) unique.set(key, item);
  }
  const list = [...unique.values()].slice(0, 56);
  const checked = await mapLimit(list, 6, async (item) => {
    const base = `${COMMUNITY_RAW}plugins/${item.vendor}/${item.path}/`;
    const entryUrl = `${base}index.js`;
    if (!(await verifyEntryAndImports(entryUrl))) return null;
    let descriptor: Record<string, unknown> = {};
    try {
      const data = await fetchJson(`${base}descriptor.json`, 7000);
      if (data && typeof data === 'object' && !Array.isArray(data)) descriptor = data as Record<string, unknown>;
    } catch {
      // Descriptor missing: the entry module is still usable.
    }
    const name = cleanText(descriptor.name, 64) || item.path.split('/').filter(Boolean).pop() || item.path;
    const keywords = cleanList(descriptor.keywords, 10, 32);
    const description = cleanText(descriptor.description, 240);
    const categoryText = [item.categoryText, cleanText(descriptor.category, 40)].filter(Boolean).join(' ');
    const vendor = cleanText(descriptor.vendor, 40) || item.vendor;
    return toEntry({
      id: `wamc:${item.vendor}:${slug(item.path)}`,
      name,
      vendor,
      description,
      keywords,
      category: categoryText || 'Effect',
      cats: categorizeWam({
        origin: 'community',
        categoryText,
        keywords,
        name,
        description,
        isInstrument: descriptor.isInstrument === true || /instrument/i.test(categoryText),
      }),
      origin: 'community',
      source: entryUrl,
      entryUrl,
      descriptorUrl: `${base}descriptor.json`,
      baseUrl: base,
      version: cleanText(descriptor.version, 20) || '1.0.0',
      downloadable: true,
    });
  });
  return checked.filter((entry): entry is WamCatalogEntry => entry !== null);
}

interface GitTreeBlob {
  path?: string;
  type?: string;
}

async function scanGitHubRepo(fullName: string, branch: string, origin: WamOrigin, maxEntries: number): Promise<WamCatalogEntry[]> {
  const tree = (await fetchJson(`${GITHUB_API}/repos/${fullName}/git/trees/${branch}?recursive=1`, 9000)) as { tree?: GitTreeBlob[] };
  const blobs = Array.isArray(tree?.tree) ? tree.tree : [];
  const paths = new Set(blobs.filter((item) => item.type === 'blob' && typeof item.path === 'string').map((item) => item.path as string));
  const rawBase = `https://raw.githubusercontent.com/${fullName}/${branch}/`;
  const candidates: { dir: string; entryUrl: string; descriptorUrl: string }[] = [];
  for (const path of paths) {
    if (!/(^|\/)descriptor\.json$/.test(path)) continue;
    const dir = path.slice(0, Math.max(0, path.lastIndexOf('/')));
    const entryPath = dir ? `${dir}/index.js` : 'index.js';
    if (!paths.has(entryPath)) continue;
    const entryUrl = `${rawBase}${entryPath.split('/').map(encodeURIComponent).join('/')}`;
    const descriptorUrl = `${rawBase}${path.split('/').map(encodeURIComponent).join('/')}`;
    if (paths.has(`${dir}/node_modules/memfs/package.json`)) continue;
    candidates.push({ dir, entryUrl, descriptorUrl });
    if (candidates.length >= maxEntries * 2) break;
  }
  const repoShort = fullName.split('/')[1] || fullName;
  const checked = await mapLimit(candidates.slice(0, maxEntries * 2), 5, async (candidate) => {
    if (!(await verifyEntryAndImports(candidate.entryUrl))) return null;
    let descriptor: Record<string, unknown> = {};
    try {
      const data = await fetchJson(candidate.descriptorUrl, 7000);
      if (data && typeof data === 'object' && !Array.isArray(data)) descriptor = data as Record<string, unknown>;
    } catch {
      // Entry is reachable even without a descriptor.
    }
    const name = cleanText(descriptor.name, 64) || candidate.dir.split('/').filter(Boolean).pop() || repoShort;
    const keywords = cleanList(descriptor.keywords, 10, 32);
    const description = cleanText(descriptor.description, 240);
    const categoryText = cleanText(descriptor.category, 40);
    return toEntry({
      id: `${origin === 'official' ? 'official' : 'gh'}:${fullName.toLowerCase()}:${slug(candidate.dir || 'root')}`,
      name,
      vendor: cleanText(descriptor.vendor, 40) || fullName,
      description,
      keywords,
      category: categoryText,
      cats: categorizeWam({
        origin,
        categoryText,
        keywords,
        name,
        description,
        isInstrument: descriptor.isInstrument === true,
      }),
      origin,
      source: candidate.entryUrl,
      entryUrl: candidate.entryUrl,
      descriptorUrl: candidate.descriptorUrl,
      baseUrl: dirOf(candidate.entryUrl),
      version: cleanText(descriptor.version, 20) || '1.0.0',
      downloadable: true,
    });
  });
  return checked.filter((entry): entry is WamCatalogEntry => entry !== null).slice(0, maxEntries);
}

async function fetchOfficialSource(): Promise<WamCatalogEntry[]> {
  const groups = await Promise.all(
    OFFICIAL_REPOS.map((item) =>
      scanGitHubRepo(item.repo, item.branch, 'official', item.repo === 'webaudiomodules/wam-examples' ? 24 : 8).catch(() => [] as WamCatalogEntry[]),
    ),
  );
  return groups.flat();
}

async function fetchGitHubSearchSource(): Promise<WamCatalogEntry[]> {
  const seenRepos = new Set(OFFICIAL_REPOS.map((item) => item.repo.toLowerCase()));
  const foundRepos: { repo: string; branch: string }[] = [];

  // Code search query: filename:descriptor.json (works when GitHub allows it; 401 without auth is ignored).
  const ingestCodeSearch = (data: unknown) => {
    const items = (data as { items?: { repository?: { full_name?: string; default_branch?: string } }[] })?.items;
    if (!Array.isArray(items)) return;
    for (const item of items) {
      const full = cleanText(item?.repository?.full_name, 120);
      if (!full || seenRepos.has(full.toLowerCase())) continue;
      if (!/^[\w.-]+\/[\w.-]+$/.test(full)) continue;
      seenRepos.add(full.toLowerCase());
      foundRepos.push({ repo: full, branch: cleanText(item.repository?.default_branch, 60) || 'main' });
      if (foundRepos.length >= 4) break;
    }
  };
  try {
    ingestCodeSearch(await fetchJson(`${GITHUB_API}/search/code?q=${encodeURIComponent('filename:descriptor.json webaudiomodules')}&per_page=20`, 9000));
  } catch {
    // GitHub code search needs a token from browsers; the repository search below still works.
  }

  for (const query of ['topic:webaudiomodules', 'webaudiomodules in:name,description', '"web audio module" wam']) {
    if (foundRepos.length >= 5) break;
    try {
      const data = (await fetchJson(`${GITHUB_API}/search/repositories?q=${encodeURIComponent(query)}&per_page=8`, 9000)) as {
        items?: { full_name?: string; default_branch?: string; size?: number }[];
      };
      for (const item of data?.items ?? []) {
        const full = cleanText(item.full_name, 120);
        if (!full || seenRepos.has(full.toLowerCase())) continue;
        if (typeof item.size === 'number' && item.size > 60000) continue;
        if (!/^[\w.-]+\/[\w.-]+$/.test(full)) continue;
        seenRepos.add(full.toLowerCase());
        foundRepos.push({ repo: full, branch: cleanText(item.default_branch, 60) || 'main' });
        if (foundRepos.length >= 5) break;
      }
    } catch {
      // Rate limit or offline: skip this query.
    }
  }

  const groups = await Promise.all(
    foundRepos.slice(0, 5).map((item) => scanGitHubRepo(item.repo, item.branch, 'github', 8).catch(() => [] as WamCatalogEntry[])),
  );
  return groups.flat().slice(0, 24);
}

/* ------------------------------------------------------------------ */
/* Cache + merge                                                       */
/* ------------------------------------------------------------------ */

function readCachedEntries(): WamCatalogEntry[] {
  try {
    const raw = window.localStorage.getItem(REGISTRY_CACHE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : Array.isArray((parsed as { entries?: unknown })?.entries) ? (parsed as { entries: unknown[] }).entries : [];
    const entries: WamCatalogEntry[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const rawEntry = item as Partial<WamCatalogEntry>;
      if (typeof rawEntry.id !== 'string' || typeof rawEntry.entryUrl !== 'string' || typeof rawEntry.name !== 'string') continue;
      if (!/^https?:\/\//i.test(rawEntry.entryUrl)) continue;
      const origin: WamOrigin =
        rawEntry.origin === 'pocketprod' || rawEntry.origin === 'community' || rawEntry.origin === 'official' || rawEntry.origin === 'classic'
          ? rawEntry.origin
          : 'github';
      entries.push(
        toEntry({
          ...rawEntry,
          id: rawEntry.id,
          name: rawEntry.name,
          entryUrl: rawEntry.entryUrl,
          origin,
          source: rawEntry.entryUrl,
          downloadable: true,
          offline: false,
          isInstrument: rawEntry.isInstrument === true,
          files: Array.isArray(rawEntry.files) ? rawEntry.files.filter((file): file is string => typeof file === 'string') : [],
        }),
      );
    }
    return entries.slice(0, 160);
  } catch {
    return [];
  }
}

function writeCachedEntries(entries: WamCatalogEntry[]): void {
  try {
    const slim = entries
      .filter((entry) => !entry.offline)
      .slice(0, 160)
      .map((entry) => ({
        id: entry.id,
        name: entry.name,
        vendor: entry.vendor,
        description: entry.description.slice(0, 160),
        keywords: entry.keywords,
        category: entry.category,
        cats: entry.cats,
        equivalents: entry.equivalents,
        origin: entry.origin,
        entryUrl: entry.entryUrl,
        descriptorUrl: entry.descriptorUrl,
        baseUrl: entry.baseUrl,
        isInstrument: entry.isInstrument,
        files: entry.files,
        version: entry.version,
      }));
    window.localStorage.setItem(REGISTRY_CACHE_KEY, JSON.stringify({ updatedAt: Date.now(), entries: slim }));
  } catch {
    // Storage can be full or blocked; the live list still works for this session.
  }
}

function mergeCatalog(groups: WamCatalogEntry[][]): WamCatalogEntry[] {
  const out: WamCatalogEntry[] = [];
  const byId = new Map<string, WamCatalogEntry>();
  const byUrl = new Set<string>();
  const byName = new Set<string>();
  const bySlug = new Set<string>();
  const nameSlug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '');

  const ingest = (entry: WamCatalogEntry, isLocalGroup: boolean) => {
    const existing = byId.get(entry.id);
    if (existing && existing.offline) {
      // Merge registry metadata (equivalents, categories, vendor) into the built-in local plugin.
      if (entry.equivalents.length) {
        const merged = new Set([...existing.equivalents, ...entry.equivalents]);
        existing.equivalents = [...merged];
      }
      if (entry.category) existing.category = entry.category;
      const cats = new Set<WamCategoryId>([...existing.cats, ...entry.cats]);
      existing.cats = [...cats];
      if (!existing.description && entry.description) existing.description = entry.description;
      return;
    }
    const urlKey = stripHash(entry.entryUrl).toLowerCase();
    const nameKey = `${entry.name.toLowerCase()}|${entry.vendor.toLowerCase()}`;
    const slugKey = nameSlug(entry.name);
    if (byId.has(entry.id) || byUrl.has(urlKey)) return;
    if (!isLocalGroup && entry.origin !== 'pocketprod' && (byName.has(nameKey) || (slugKey && bySlug.has(slugKey)))) return;
    const copy: WamCatalogEntry = {
      ...entry,
      keywords: [...entry.keywords],
      equivalents: [...entry.equivalents],
      cats: [...entry.cats],
      files: [...entry.files],
    };
    byId.set(copy.id, copy);
    byUrl.add(urlKey);
    byName.add(nameKey);
    if (slugKey) bySlug.add(slugKey);
    out.push(copy);
  };

  for (const group of groups) {
    for (const entry of group) ingest(entry, group[0]?.offline === true);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Registry sync                                                       */
/* ------------------------------------------------------------------ */

export interface SyncWamRegistryOptions {
  localPlugins: LocalPluginLike[];
  online?: boolean;
  onUpdate?: (snapshot: WamRegistrySnapshot) => void;
}

export async function syncWamRegistry(options: SyncWamRegistryOptions): Promise<WamRegistrySnapshot> {
  const online = options.online ?? (typeof navigator === 'undefined' ? false : navigator.onLine);
  const localEntries = options.localPlugins.map(localToEntry);
  const cachedEntries = readCachedEntries();
  const cachedFor = (origin: WamOrigin): WamCatalogEntry[] => cachedEntries.filter((entry) => entry.origin === origin);
  const sources: WamSourceStatus[] = [
    { id: 'pocketprod', label: 'PocketProd', state: online ? 'loading' : 'offline', count: online ? 0 : cachedFor('pocketprod').length },
    { id: 'classic', label: 'WAM Classics', state: online ? 'loading' : 'offline', count: online ? 0 : cachedFor('classic').length },
    { id: 'community', label: 'WAM Community', state: online ? 'loading' : 'offline', count: online ? 0 : cachedFor('community').length },
    { id: 'official', label: 'WebAudioModules', state: online ? 'loading' : 'offline', count: online ? 0 : cachedFor('official').length },
    { id: 'github', label: 'GitHub Search', state: online ? 'loading' : 'offline', count: online ? 0 : cachedFor('github').length },
  ];
  const remoteGroups = new Map<string, WamCatalogEntry[]>();
  let updatedAt = Date.now();

  const groupFor = (id: WamOrigin): WamCatalogEntry[] => {
    if (remoteGroups.has(id)) return remoteGroups.get(id) ?? [];
    return cachedFor(id);
  };

  const buildSnapshot = (): WamRegistrySnapshot => {
    const merged = mergeCatalog([
      localEntries,
      groupFor('classic'),
      groupFor('pocketprod'),
      groupFor('community'),
      groupFor('official'),
      groupFor('github'),
    ]);
    return {
      entries: merged,
      sources: sources.map((source) => ({ ...source })),
      updatedAt,
      online,
    };
  };

  const emit = () => options.onUpdate?.(buildSnapshot());

  // Show local plugins + cached snapshot right away.
  emit();
  if (!online) {
    return buildSnapshot();
  }

  const setSource = (id: string, state: WamSourceStatus['state'], count: number, note?: string) => {
    const source = sources.find((item) => item.id === id);
    if (source) {
      source.state = state;
      source.count = count;
      source.note = note;
    }
  };

  const tasks: Promise<void>[] = [
    fetchPocketProdSource()
      .then((result) => {
        if (result.entries.length === 0) {
          const cached = cachedFor('pocketprod');
          remoteGroups.set('pocketprod', cached);
          setSource('pocketprod', 'error', cached.length, cached.length ? 'Showing cached list' : 'Feed unavailable');
        } else {
          remoteGroups.set('pocketprod', result.entries);
          setSource('pocketprod', result.fallback ? 'fallback' : 'ok', result.entries.length, result.note);
        }
      })
      .catch(() => {
        const cached = cachedFor('pocketprod');
        remoteGroups.set('pocketprod', cached);
        setSource('pocketprod', 'error', cached.length, cached.length ? 'Showing cached list' : 'Feed unavailable');
      })
      .then(emit),
    fetchClassicSource()
      .then((entries) => {
        if (entries.length === 0) {
          const cached = cachedFor('classic');
          remoteGroups.set('classic', cached);
          setSource('classic', 'error', cached.length, cached.length ? 'Showing cached list' : 'No reachable entries');
        } else {
          remoteGroups.set('classic', entries);
          setSource('classic', 'ok', entries.length, 'Verified WAM 2.0 ports');
        }
      })
      .catch(() => {
        const cached = cachedFor('classic');
        remoteGroups.set('classic', cached);
        setSource('classic', 'error', cached.length, cached.length ? 'Showing cached list' : 'Feed unavailable');
      })
      .then(emit),
    fetchCommunitySource()
      .then((entries) => {
        if (entries.length === 0) {
          const cached = cachedFor('community');
          remoteGroups.set('community', cached);
          setSource('community', 'error', cached.length, cached.length ? 'Showing cached list' : 'No reachable entries');
        } else {
          remoteGroups.set('community', entries);
          setSource('community', 'ok', entries.length, 'wam-community');
        }
      })
      .catch(() => {
        const cached = cachedFor('community');
        remoteGroups.set('community', cached);
        setSource('community', 'error', cached.length, cached.length ? 'Showing cached list' : 'Feed unavailable');
      })
      .then(emit),
    fetchOfficialSource()
      .then((entries) => {
        if (entries.length === 0) {
          const cached = cachedFor('official');
          remoteGroups.set('official', cached);
          setSource('official', 'error', cached.length, cached.length ? 'Showing cached list' : 'No reachable entries');
        } else {
          remoteGroups.set('official', entries);
          setSource('official', 'ok', entries.length, 'webaudiomodules');
        }
      })
      .catch(() => {
        const cached = cachedFor('official');
        remoteGroups.set('official', cached);
        setSource('official', 'error', cached.length, cached.length ? 'Showing cached list' : 'GitHub API unavailable');
      })
      .then(emit),
    fetchGitHubSearchSource()
      .then((entries) => {
        if (entries.length === 0) {
          const cached = cachedFor('github');
          remoteGroups.set('github', cached);
          setSource('github', 'error', cached.length, cached.length ? 'Showing cached list' : 'No reachable entries');
        } else {
          remoteGroups.set('github', entries);
          setSource('github', 'ok', entries.length, 'Live search');
        }
      })
      .catch(() => {
        const cached = cachedFor('github');
        remoteGroups.set('github', cached);
        setSource('github', 'error', cached.length, cached.length ? 'Showing cached list' : 'GitHub search unavailable');
      })
      .then(emit),
  ];

  await Promise.all(tasks);
  updatedAt = Date.now();
  const finalSnapshot = buildSnapshot();
  writeCachedEntries([
    ...(remoteGroups.get('pocketprod') ?? []),
    ...(remoteGroups.get('classic') ?? []),
    ...(remoteGroups.get('community') ?? []),
    ...(remoteGroups.get('official') ?? []),
    ...(remoteGroups.get('github') ?? []),
  ]);
  options.onUpdate?.(finalSnapshot);
  return finalSnapshot;
}

/* ------------------------------------------------------------------ */
/* One-tap download into IndexedDB (downloadedWams)                    */
/* ------------------------------------------------------------------ */

export interface DownloadedWamFile {
  type: 'js' | 'text' | 'binary';
  data: string | ArrayBuffer;
}

export interface DownloadedWamRecord {
  id: string;
  name: string;
  entryUrl: string;
  descriptorUrl: string;
  baseUrl: string;
  descriptor: Record<string, unknown>;
  files: Record<string, DownloadedWamFile>;
  bytes: number;
  downloadedAt: number;
  version: 1;
}

const MAX_FILES = 90;
const MAX_DOWNLOAD_BYTES = 24 * 1024 * 1024;

interface ReferenceTarget {
  url: string;
  alternatives: string[];
}

/** Resolves a raw module path against a base URL and lists fallback locations for broken upstream paths. */
function resolveReference(raw: string, baseUrl: string): ReferenceTarget | null {
  const value = raw.trim();
  if (!value || value.length > 1500) return null;
  if (/^(data:|blob:|javascript:|mailto:|#)/i.test(value)) return null;
  if (!/^(\.{1,2}\/|\/|https?:\/\/)/i.test(value)) return null;
  let resolved: URL;
  try {
    resolved = new URL(value, baseUrl);
  } catch {
    return null;
  }
  if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
  resolved.hash = '';
  const alternatives: string[] = [];
  // Root-style asset paths such as "/BigMuff.wasm" in plugins are relative to the plugin folder.
  if (/^\/(?!\/)/.test(value)) {
    const tail = value.replace(/^\/+/, '');
    try {
      const dir = new URL('.', baseUrl);
      const alt = new URL(tail, dir);
      alt.hash = '';
      if (alt.href !== resolved.href) alternatives.push(alt.href);
      let walk = new URL(dir.href);
      for (let i = 0; i < 3; i++) {
        walk = new URL('../', walk);
        const up = new URL(tail, walk);
        up.hash = '';
        if (up.href !== alt.href && up.href !== resolved.href && !alternatives.includes(up.href)) alternatives.push(up.href);
      }
      return { url: alt.href, alternatives };
    } catch {
      // Fall back to the standard resolution.
    }
  }
  if (/^(?:\.{1,2}\/)+/.test(value)) {
    const tail = value.replace(/^(?:\.{1,2}\/)+/, '');
    if (tail) {
      try {
        let dir = new URL('.', baseUrl);
        for (let i = 0; i < 4; i++) {
          dir = new URL('../', dir);
          const alt = new URL(tail, dir);
          if (alt.protocol !== 'http:' && alt.protocol !== 'https:') continue;
          alt.hash = '';
          if (alt.href !== resolved.href && !alternatives.includes(alt.href)) alternatives.push(alt.href);
        }
      } catch {
        // Ignore fallback computation errors.
      }
    }
  }
  return { url: resolved.href, alternatives };
}

function extractReferenceTargets(text: string, baseUrl: string): ReferenceTarget[] {
  const found = new Map<string, ReferenceTarget>();
  const add = (raw: string) => {
    const target = resolveReference(raw, baseUrl);
    if (target && !found.has(target.url)) found.set(target.url, target);
  };
  for (const match of text.matchAll(/(?:^|[^\w$])(?:import|export)\s*(?:[^;'"`]*?\bfrom\s*)?['"]([^'"\n]+)['"]/g)) add(match[1]);
  for (const match of text.matchAll(/\bimport\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g)) add(match[1]);
  for (const match of text.matchAll(/\bnew\s+URL\s*\(\s*['"]([^'"\n]+)['"]\s*,\s*import\.meta\.url\s*\)/g)) add(match[1]);
  for (const match of text.matchAll(/\b(?:fetch|addModule|importScripts)\s*\(\s*['"]([^'"\n]+)['"]/g)) add(match[1]);
  for (const match of text.matchAll(/(['"`])((?:\{1,2}\/|\/|https?:\/\/)[^'"`\s<>]{0,500}?\.(?:m?js|wasm|json|css|png|jpe?g|gif|svg|webp|ttf|otf|woff2?|mp3|wav|ogg|flac|html|xml|txt))(\?[^'"`\s]*)?\1/g)) {
    add(`${match[2]}${match[3] ?? ''}`);
  }
  return [...found.values()];
}

function extractReferences(text: string, baseUrl: string): string[] {
  return extractReferenceTargets(text, baseUrl).map((target) => target.url);
}

export async function downloadWamPlugin(
  entry: WamCatalogEntry,
  onProgress?: (loadedBytes: number, fileCount: number) => void,
): Promise<DownloadedWamRecord> {
  if (!entry.entryUrl) throw new Error('This plugin has no download address.');
  const queue: ReferenceTarget[] = [];
  const seen = new Set<string>();
  const files: Record<string, DownloadedWamFile> = {};
  let bytes = 0;
  let descriptor: Record<string, unknown> = {};

  const enqueue = (target: ReferenceTarget | string) => {
    const item: ReferenceTarget = typeof target === 'string' ? { url: stripHash(target), alternatives: [] } : { url: stripHash(target.url), alternatives: target.alternatives };
    if (!item.url || seen.has(item.url)) return;
    if (!/^https?:\/\//i.test(item.url)) return;
    seen.add(item.url);
    queue.push(item);
  };
  enqueue(entry.entryUrl);
  if (entry.descriptorUrl) enqueue(entry.descriptorUrl);
  for (const fileUrl of entry.files ?? []) enqueue(fileUrl);

  let cursor = 0;
  while (cursor < queue.length && Object.keys(files).length < MAX_FILES) {
    const batch = queue.slice(cursor, cursor + 4);
    cursor += batch.length;
    await Promise.all(
      batch.map(async (task) => {
        const url = task.url;
        if (Object.keys(files).length >= MAX_FILES || bytes >= MAX_DOWNLOAD_BYTES) return;
        let res: Response | null = null;
        for (const candidate of [url, ...task.alternatives]) {
          try {
            const attempt = await fetchWithTimeout(candidate, { cache: 'no-store' }, 12000);
            if (attempt.ok) {
              res = attempt;
              break;
            }
          } catch {
            // Try the next fallback location.
          }
        }
        if (!res) return;
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('text/html')) return;
        let buffer: ArrayBuffer;
        try {
          buffer = await res.arrayBuffer();
        } catch {
          return;
        }
        if (buffer.byteLength === 0 || bytes + buffer.byteLength > MAX_DOWNLOAD_BYTES) return;
        bytes += buffer.byteLength;
        const isJs = /\.m?js(\?|$)/i.test(url) || contentType.includes('javascript') || contentType.includes('ecmascript');
        const isText = isJs || /\.(json|txt|md|css|html?|xml|svg)$/i.test(url) || contentType.startsWith('text/') || contentType.includes('json');
        const file: DownloadedWamFile = isJs
          ? { type: 'js', data: new TextDecoder().decode(buffer) }
          : isText
            ? { type: 'text', data: new TextDecoder().decode(buffer) }
            : { type: 'binary', data: buffer };
        files[url] = file;
        if (url === entry.descriptorUrl) {
          try {
            const parsed: unknown = JSON.parse(typeof file.data === 'string' ? file.data : new TextDecoder().decode(file.data));
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) descriptor = parsed as Record<string, unknown>;
          } catch {
            // Keep an empty descriptor.
          }
        }
        if (isJs && typeof file.data === 'string') {
          for (const ref of extractReferenceTargets(file.data, url)) enqueue(ref);
        }
        onProgress?.(bytes, Object.keys(files).length);
      }),
    );
  }

  if (!files[entry.entryUrl]) {
    throw new Error('The plugin entry file could not be downloaded. Check your connection and try again.');
  }
  if (entry.descriptorUrl && !files[entry.descriptorUrl]) {
    // Keep a descriptor entry so relative './descriptor.json' references can resolve offline.
    const fallback = JSON.stringify({
      identifier: `com.pocketprod.wam.${slug(entry.id)}`,
      name: entry.name,
      vendor: entry.vendor,
      description: entry.description,
      version: entry.version,
      apiVersion: '2.0.0',
      keywords: entry.keywords,
    });
    files[entry.descriptorUrl] = { type: 'text', data: fallback };
    descriptor = JSON.parse(fallback) as Record<string, unknown>;
  }

  const record: DownloadedWamRecord = {
    id: entry.id,
    name: entry.name,
    entryUrl: entry.entryUrl,
    descriptorUrl: entry.descriptorUrl,
    baseUrl: entry.baseUrl || dirOf(entry.entryUrl),
    descriptor,
    files,
    bytes,
    downloadedAt: Date.now(),
    version: 1,
  };
  clearDownloadedBlobBundle(entry.id);
  const saved = await wamCacheSet(entry.id, record);
  if (!saved) throw new Error('The browser could not store the plugin in IndexedDB. Free some space and try again.');
  return record;
}

export async function loadDownloadedWamSummaries(): Promise<Record<string, { bytes: number; downloadedAt: number }>> {
  const keys = await wamCacheKeys();
  const out: Record<string, { bytes: number; downloadedAt: number }> = {};
  await Promise.all(
    keys.map(async (id) => {
      const record = await wamCacheGet<DownloadedWamRecord>(id);
      if (record && record.entryUrl && record.files) {
        out[id] = { bytes: Number(record.bytes) || 0, downloadedAt: Number(record.downloadedAt) || 0 };
      }
    }),
  );
  return out;
}

export async function removeDownloadedWam(id: string): Promise<void> {
  clearDownloadedBlobBundle(id);
  await wamCacheDelete(id);
}

/* ------------------------------------------------------------------ */
/* Blob URL serving (offline module graph)                             */
/* ------------------------------------------------------------------ */

interface BlobBundle {
  entryUrl: string;
  urls: string[];
}

const blobBundles = new Map<string, BlobBundle>();
const blobPending = new Map<string, Promise<string>>();

function revokeUrls(urls: string[]): void {
  for (const url of urls) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Already revoked.
    }
  }
}

export function clearDownloadedBlobBundle(id?: string): void {
  if (id) {
    const bundle = blobBundles.get(id);
    if (bundle) {
      revokeUrls(bundle.urls);
      blobBundles.delete(id);
    }
    return;
  }
  for (const bundle of blobBundles.values()) revokeUrls(bundle.urls);
  blobBundles.clear();
}

function mimeForAsset(url: string): string {
  if (/\.wasm(\?|$)/i.test(url)) return 'application/wasm';
  if (/\.json(\?|$)/i.test(url)) return 'application/json';
  if (/\.css(\?|$)/i.test(url)) return 'text/css';
  if (/\.svg(\?|$)/i.test(url)) return 'image/svg+xml';
  if (/\.png(\?|$)/i.test(url)) return 'image/png';
  if (/\.jpe?g(\?|$)/i.test(url)) return 'image/jpeg';
  if (/\.gif(\?|$)/i.test(url)) return 'image/gif';
  if (/\.webp(\?|$)/i.test(url)) return 'image/webp';
  if (/\.html?(\?|$)/i.test(url)) return 'text/html';
  if (/\.ttf(\?|$)/i.test(url)) return 'font/ttf';
  if (/\.otf(\?|$)/i.test(url)) return 'font/otf';
  if (/\.woff2(\?|$)/i.test(url)) return 'font/woff2';
  if (/\.woff(\?|$)/i.test(url)) return 'font/woff';
  if (/\.(txt|md)(\?|$)/i.test(url)) return 'text/plain';
  return 'application/octet-stream';
}

function wamVirtualKey(id: string): string {
  const bytes = new TextEncoder().encode(id);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Same-origin virtual URL handled by public/wam-sw.js for a stored file. */
function virtualUrlFor(id: string, originalUrl: string): string {
  const parsed = new URL(originalUrl);
  const scheme = parsed.protocol === 'http:' ? 'http' : 'https';
  return `${window.location.origin}${appBase()}__wam/${wamVirtualKey(id)}/${scheme}/${parsed.host}${parsed.pathname}${parsed.search}`;
}

let wamWorkerPromise: Promise<boolean> | null = null;

function ensureWamWorker(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return Promise.resolve(false);
  if (!wamWorkerPromise) {
    wamWorkerPromise = (async () => {
      try {
        const base = appBase();
        // Production reuses the app shell worker (it also serves /__wam/ files); development uses
        // a lightweight worker that never caches Vite modules.
        const scriptUrl = `${base}${import.meta.env.PROD ? 'sw.js' : 'wam-sw.js'}`;
        const registration = await navigator.serviceWorker.register(scriptUrl, { scope: base });
        const pending = registration.installing || registration.waiting;
        if (pending) {
          await new Promise<void>((resolve) => {
            const timer = window.setTimeout(resolve, 4000);
            const done = () => {
              if (registration.active || pending.state === 'activated' || pending.state === 'redundant') {
                window.clearTimeout(timer);
                resolve();
              }
            };
            pending.addEventListener('statechange', done);
            done();
          });
        }
        // clients.claim() in the worker activates control of this open page.
        if (!navigator.serviceWorker.controller) {
          await new Promise<void>((resolve) => {
            const timer = window.setTimeout(resolve, 2500);
            navigator.serviceWorker.addEventListener(
              'controllerchange',
              () => {
                window.clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
          });
        }
        return Boolean(navigator.serviceWorker.controller || registration.active);
      } catch (err) {
        console.warn('WAM offline file worker could not start', err);
        wamWorkerPromise = null;
        return false;
      }
    })();
  }
  return wamWorkerPromise;
}

function rewriteModuleText(text: string, sourceUrl: string, blobUrls: Map<string, string>, recordId: string, useVirtualBase: boolean): string {
  const rewritten = text.replace(/(['"`])([^'"`\n\r]{1,1500})\1/g, (match, quote: string, value: string) => {
    if (!value || value.includes('${') || value.includes('\\')) return match;
    if (!/^(\.{1,2}\/|\/|https?:\/\/)/i.test(value) && !blobUrls.has(value)) return match;
    let resolved: string;
    try {
      const parsed = new URL(value, sourceUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return match;
      parsed.hash = '';
      resolved = parsed.href;
    } catch {
      return match;
    }
    const blob = blobUrls.get(resolved);
    if (!blob) return match;
    return quote === '`' ? `'${blob}'` : `${quote}${blob}${quote}`;
  });
  if (!useVirtualBase) return rewritten;
  // Base-URL computations (new URL('.', import.meta.url)) resolve to the virtual offline URL.
  const virtual = JSON.stringify(virtualUrlFor(recordId, sourceUrl));
  return rewritten.replace(/\bimport\.meta\.url\b/g, virtual);
}

/**
 * Builds Blob URLs for a downloaded plugin (rewriting relative imports and asset paths to Blob
 * URLs) and returns the Blob URL of its entry module. The plugin then runs fully offline.
 */
export async function getDownloadedModuleUrl(id: string): Promise<string> {
  const cached = blobBundles.get(id);
  if (cached) return cached.entryUrl;
  const pending = blobPending.get(id);
  if (pending) return pending;

  const promise = (async (): Promise<string> => {
    const record = await wamCacheGet<DownloadedWamRecord>(id);
    if (!record || !record.files || !record.entryUrl || !record.files[record.entryUrl]) {
      throw new Error(`Plugin "${id}" is not downloaded on this device.`);
    }
    const useVirtualBase = await ensureWamWorker();
    const created: string[] = [];
    const blobUrlBySource = new Map<string, string>();

    // 1. Non-JS assets (descriptor, wasm, images, css, fonts) get Blob URLs first.
    for (const [url, file] of Object.entries(record.files)) {
      if (file.type === 'js') continue;
      const blob = file.data instanceof ArrayBuffer ? new Blob([file.data], { type: mimeForAsset(url) }) : new Blob([String(file.data)], { type: mimeForAsset(url) });
      const blobUrl = URL.createObjectURL(blob);
      created.push(blobUrl);
      blobUrlBySource.set(url, blobUrl);
    }

    // 2. JS modules are emitted in dependency order so every import target already has a URL.
    const jsFiles = Object.entries(record.files).filter((entry): entry is [string, DownloadedWamFile & { data: string }] => entry[1].type === 'js' && typeof entry[1].data === 'string');
    const jsMap = new Map(jsFiles);
    const order: string[] = [];
    const state = new Map<string, 1 | 2>();
    const visit = (url: string) => {
      if (state.has(url) || !jsMap.has(url)) return;
      state.set(url, 1);
      const text = jsMap.get(url)?.data ?? '';
      for (const ref of extractReferences(text, url)) {
        if (jsMap.has(ref) && !state.has(ref)) visit(ref);
      }
      state.set(url, 2);
      order.push(url);
    };
    for (const [url] of jsFiles) visit(url);

    for (const url of order) {
      const source = jsMap.get(url)?.data ?? '';
      const rewritten = rewriteModuleText(source, url, blobUrlBySource, id, useVirtualBase);
      const blobUrl = URL.createObjectURL(new Blob([rewritten], { type: 'text/javascript' }));
      created.push(blobUrl);
      blobUrlBySource.set(url, blobUrl);
    }

    const entryBlob = blobUrlBySource.get(record.entryUrl);
    if (!entryBlob) {
      revokeUrls(created);
      throw new Error('The downloaded plugin entry module is missing.');
    }
    const old = blobBundles.get(id);
    if (old) revokeUrls(old.urls);
    blobBundles.set(id, { entryUrl: entryBlob, urls: created });
    return entryBlob;
  })();

  blobPending.set(id, promise);
  try {
    return await promise;
  } finally {
    blobPending.delete(id);
  }
}
