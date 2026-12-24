#!/usr/bin/env node
// Exports the custom PocketProd WAM 2.0 plugins into wam-registry-export/ for GitHub Pages / jsDelivr.
//
// Discovery:
//   - src/audio/wam.ts (BUILTIN_LOCAL_PLUGINS catalog)
//   - src/audio/plugins/*.js / *.mjs (WAM module with a DESCRIPTOR object)
//   - src/audio/plugins/*.json (descriptor metadata, optional "source" path)
//
// For every plugin found (except the stock drive/echo/filter utilities) the script writes:
//   wam-registry-export/plugins/<id>/descriptor.json  WAM 2.0 descriptor
//   wam-registry-export/plugins/<id>/index.js         standalone ES module entry (SDK bundled)
//   wam-registry-export/plugins/<id>/dsp.js           AudioWorklet DSP processor source
//   wam-registry-export/plugins/<id>/gui.js           createGui() UI code + GUI helpers
// and appends new entries to wam-registry-export/registry.json without overwriting existing entries.
//
// Usage:
//   npm run export-wams
//   npm run export-wams -- --push [--remote https://github.com/jpulsepc-prod/pocketprod-wam-registry.git]
import { build } from 'esbuild';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exportDir = path.join(root, 'wam-registry-export');
const pluginsOutDir = path.join(exportDir, 'plugins');
const registryPath = path.join(exportDir, 'registry.json');
const readmePath = path.join(exportDir, 'README.md');
const pluginsSourceDir = path.join(root, 'plugins-src');
const extraPluginsDir = path.join(root, 'src', 'audio', 'plugins');

const VENDOR = 'PocketProd Studio';
const REGISTRY_NAME = 'PocketProd WAM Registry';
const GITHUB_USER = 'jpulsepc-prod';
const GITHUB_REPO = 'pocketprod-wam-registry';
// Public jsDelivr address of the exported registry.json.
const CUSTOM_REGISTRY_URL = `https://cdn.jsdelivr.net/gh/${GITHUB_USER}/${GITHUB_REPO}@main/registry.json`;

// The three simple stock utility effects stay private to the app.
const EXCLUDED_IDS = new Set(['drive', 'echo', 'filter']);

const PREFERRED_ORDER = [
  'moon-tune',
  'planterra-tune',
  'clearshift-vocal',
  'ghost-layer',
  'gritbox-vox',
  'mad-eq4',
  'water-2a',
  'tape-break',
  'unison',
  'eq4',
  'crush-comp',
  'time-melt',
  'beatgate-matrix',
  'retro-colorist',
  'dusty-platter',
  'vhs-dream',
  'waveshaper-pro',
  'portal-grain',
  'sliceloop-16',
  'knock-clipper',
  '808-diablo',
  'decap-drive',
  'multisat-4',
  'warmth-iv',
  'air-sheen',
  'fet-76',
  'voxfront',
  'console-estrip',
  'resotame',
  'altervox',
  'pitchbend-vox',
  'vintage-space',
  'echotape-boy',
  'stereoscope-imager',
  'master-maximizer',
  'serum-wave',
  'vital-spectral',
  'sylenth-analog-4',
  'surge-hybrid',
  'pigment-grain',
];

// Registry category + equivalents tags for the curated custom plugins.
const PLUGIN_META = {
  'moon-tune': {
    category: 'Pitch & Vocal',
    equivalents: ['Antares Auto-Tune', 'MetaTune'],
  },
  'planterra-tune': {
    category: 'Pitch & Vocal',
    equivalents: ['Antares Auto-Tune', 'Waves Tune Real-Time'],
  },
  'clearshift-vocal': {
    category: 'Pitch & Vocal',
    equivalents: ['Celemony Melodyne', 'Soundtoys Little AlterBoy'],
  },
  'ghost-layer': {
    category: 'Vocal / Stereo',
    equivalents: ['Waves Doubler', 'Soundtoys MicroShift'],
  },
  'gritbox-vox': {
    category: 'Vocal / Lo-Fi',
    equivalents: ['iZotope Trash', 'XLN Audio RC-20 Retro Color'],
  },
  'mad-eq4': {
    category: 'EQ / Dynamic EQ',
    equivalents: ['FabFilter Pro-Q4'],
  },
  'water-2a': {
    category: 'Compressor / Optical',
    equivalents: ['Waves CLA-2A'],
  },
  'tape-break': {
    category: 'Creative / Tape Stop',
    equivalents: ['Kilohearts Tape Stop'],
  },
  'unison': {
    category: 'Instrument / Synth',
    equivalents: ['Xfer Records Serum', 'Vital'],
  },
  'eq4': {
    category: 'EQ / Parametric',
    equivalents: ['FabFilter Pro-Q4', 'Waves Q10'],
  },
  'crush-comp': {
    category: 'Compressor / Multiband',
    equivalents: ['Xfer Records OTT', 'FabFilter Pro-MB'],
  },
  'time-melt': {
    category: 'Creative / Half-Time',
    equivalents: ['HalfTime', 'Cableguys'],
  },
  'beatgate-matrix': {
    category: 'Creative / Gate Sequencer',
    equivalents: ['Gross Beat', 'Stutter'],
  },
  'retro-colorist': {
    category: 'Lo-Fi / Multi-Effect',
    equivalents: ['RC-20', 'Retro Color'],
  },
  'dusty-platter': {
    category: 'Lo-Fi / Vinyl',
    equivalents: ['iZotope Vinyl', 'Lo-Fi'],
  },
  'vhs-dream': {
    category: 'Lo-Fi / Tape',
    equivalents: ['Super VHS', 'Baby Audio'],
  },
  'waveshaper-pro': {
    category: 'Creative / LFO Shaper',
    equivalents: ['ShaperBox', 'Sidechain'],
  },
  'portal-grain': {
    category: 'Creative / Granular',
    equivalents: ['Output Portal', 'Granular'],
  },
  'sliceloop-16': {
    category: 'Creative / Buffer Slicer',
    equivalents: ['Looperator', 'Glitch'],
  },
  'knock-clipper': {
    category: 'Saturation / Clipper',
    equivalents: ['Soft Clipper', 'Initial Clipper'],
  },
  '808-diablo': {
    category: 'Dynamics / Transient Shaper',
    equivalents: ['Diablo', 'Transient Shaper'],
  },
  'decap-drive': {
    category: 'Saturation / Analog Drive',
    equivalents: ['Decapitator', 'Soundtoys'],
  },
  'multisat-4': {
    category: 'Saturation / Multiband',
    equivalents: ['Saturn 2', 'Multiband Distortion'],
  },
  'warmth-iv': {
    category: 'Saturation / Dynamic',
    equivalents: ['IVGI', 'Dynamic Saturation'],
  },
  'air-sheen': {
    category: 'EQ / Exciter',
    equivalents: ['Fresh Air', 'Vocal Exciter'],
  },
  'fet-76': {
    category: 'Compressor / FET',
    equivalents: ['1176', 'FET Compressor'],
  },
  'voxfront': {
    category: 'Dynamics / Vocal',
    equivalents: ['R-Vox', 'Vocal Compressor'],
  },
  'console-estrip': {
    category: 'Channel Strip / Console',
    equivalents: ['SSL E-Channel', 'Channel Strip'],
  },
  'resotame': {
    category: 'EQ / Resonance Suppressor',
    equivalents: ['Soothe2', 'Resonance Suppressor'],
  },
  'altervox': {
    category: 'Pitch & Vocal',
    equivalents: ['Little AlterBoy', 'Formant Shifter'],
  },
  'pitchbend-vox': {
    category: 'Pitch & Vocal',
    equivalents: ['Vocal Bender'],
  },
  'vintage-space': {
    category: 'Reverb / Algorithmic',
    equivalents: ['Valhalla VintageVerb', 'Supermassive'],
  },
  'echotape-boy': {
    category: 'Delay / Tape Echo',
    equivalents: ['EchoBoy', 'H-Delay'],
  },
  'stereoscope-imager': {
    category: 'Stereo / Imaging',
    equivalents: ['Ozone Imager', 'Stereo Widener'],
  },
  'master-maximizer': {
    category: 'Mastering / Limiter',
    equivalents: ['Ozone Maximizer', 'Mastering Limiter'],
  },
  'serum-wave': {
    category: 'Instrument / Wavetable',
    equivalents: ['Serum', 'Serum 2'],
  },
  'vital-spectral': {
    category: 'Instrument / Spectral Wavetable',
    equivalents: ['Vital'],
  },
  'sylenth-analog-4': {
    category: 'Instrument / Virtual Analog',
    equivalents: ['Sylenth1'],
  },
  'surge-hybrid': {
    category: 'Instrument / Hybrid',
    equivalents: ['Surge XT'],
  },
  'pigment-grain': {
    category: 'Instrument / Granular',
    equivalents: ['Pigments', 'Granular Synth'],
  },
};

/* ------------------------------------------------------------------ */
/* Small parsing helpers                                               */
/* ------------------------------------------------------------------ */

/** Finds the matching closing bracket for {, [ or ( at openIndex, skipping strings and comments. */
function findMatchingBracket(text, openIndex) {
  const open = text[openIndex];
  const close = open === '{' ? '}' : open === '[' ? ']' : ')';
  let depth = 0;
  let i = openIndex;
  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '/' && next === '/') {
      const nl = text.indexOf('\n', i + 2);
      if (nl === -1) return -1;
      i = nl + 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end === -1) return -1;
      i = end + 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      i++;
      while (i < text.length) {
        if (text[i] === '\\') {
          i += 2;
          continue;
        }
        if (text[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

function unquote(value) {
  return value.replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, '\n');
}

function stringField(obj, key) {
  const re = new RegExp(`\\b${key}\\s*:\\s*(['"\`])((?:\\\\.|(?!\\1)[\\s\\S])*?)\\1`);
  const match = re.exec(obj);
  return match ? unquote(match[2]) : '';
}

function keywordsField(obj) {
  const match = /keywords\s*:\s*\[([\s\S]*?)\]/.exec(obj);
  if (!match) return [];
  const words = [];
  const re = /(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
  let m;
  while ((m = re.exec(match[1]))) words.push(unquote(m[2]));
  return words;
}

/** Reads the DESCRIPTOR object literal from a plugin source file. */
function parseDescriptor(source) {
  const match = /(?:export\s+)?(?:const|let|var)\s+DESCRIPTOR\s*=\s*(\{)/.exec(source);
  if (!match) return null;
  const open = match.index + match[0].length - 1;
  const close = findMatchingBracket(source, open);
  if (close === -1) return null;
  try {
    return Function(`"use strict"; return (${source.slice(open, close + 1)});`)();
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Discovery                                                           */
/* ------------------------------------------------------------------ */

async function readWamCatalog() {
  const wamPath = path.join(root, 'src', 'audio', 'wam.ts');
  let text;
  try {
    text = await readFile(wamPath, 'utf8');
  } catch {
    console.warn('Could not read src/audio/wam.ts; only src/audio/plugins will be scanned.');
    return [];
  }
  const catalogMatch = /export const BUILTIN_LOCAL_PLUGINS[^=]*=\s*\[/.exec(text);
  if (!catalogMatch) return [];
  const arrayStart = catalogMatch.index + catalogMatch[0].length - 1;
  const arrayEnd = findMatchingBracket(text, arrayStart);
  if (arrayEnd === -1) return [];
  const body = text.slice(arrayStart + 1, arrayEnd);
  const entries = [];
  let cursor = 0;
  while (cursor < body.length) {
    const open = body.indexOf('{', cursor);
    if (open === -1) break;
    const close = findMatchingBracket(body, open);
    if (close === -1) break;
    const obj = body.slice(open + 1, close);
    const id = stringField(obj, 'id').trim();
    if (id && /^[a-z0-9][a-z0-9-]{0,40}$/i.test(id)) {
      entries.push({
        id,
        name: stringField(obj, 'name') || id,
        vendor: stringField(obj, 'vendor'),
        description: stringField(obj, 'description'),
        keywords: keywordsField(obj),
        from: 'wam.ts',
      });
    }
    cursor = close + 1;
  }
  return entries;
}

async function readExtraPlugins() {
  let items;
  try {
    items = await readdir(extraPluginsDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const found = [];
  for (const item of items) {
    if (!item.isFile() || item.name.startsWith('.')) continue;
    const full = path.join(extraPluginsDir, item.name);
    if (/\.json$/i.test(item.name)) {
      try {
        const data = JSON.parse(await readFile(full, 'utf8'));
        const list = Array.isArray(data) ? data : Array.isArray(data?.plugins) ? data.plugins : [data];
        for (const entry of list) {
          if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string') continue;
          const id = entry.id.trim();
          if (!/^[a-z0-9][a-z0-9-]{0,40}$/i.test(id)) continue;
          found.push({
            id,
            name: typeof entry.name === 'string' ? entry.name : '',
            description: typeof entry.description === 'string' ? entry.description : '',
            keywords: Array.isArray(entry.keywords) ? entry.keywords.filter((k) => typeof k === 'string') : [],
            version: typeof entry.version === 'string' ? entry.version : '',
            category: typeof entry.category === 'string' ? entry.category : '',
            equivalents: Array.isArray(entry.equivalents)
              ? entry.equivalents.filter((tag) => typeof tag === 'string' && tag.trim()).map((tag) => tag.trim())
              : undefined,
            source: typeof entry.source === 'string' ? entry.source : typeof entry.entry === 'string' ? entry.entry : '',
            from: path.relative(root, full),
          });
        }
      } catch (err) {
        console.warn(`Skipped ${item.name}: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else if (/\.(m?js)$/i.test(item.name)) {
      const text = await readFile(full, 'utf8');
      const descriptor = parseDescriptor(text);
      if (!descriptor || typeof descriptor !== 'object') continue;
      const identifier = typeof descriptor.identifier === 'string' ? descriptor.identifier : '';
      const id = (identifier ? identifier.split('.').pop() : item.name.replace(/\.m?js$/i, '')).trim();
      if (!id || !/^[a-z0-9][a-z0-9-]{0,40}$/i.test(id)) continue;
      found.push({
        id,
        name: typeof descriptor.name === 'string' ? descriptor.name : '',
        description: typeof descriptor.description === 'string' ? descriptor.description : '',
        keywords: Array.isArray(descriptor.keywords) ? descriptor.keywords.filter((k) => typeof k === 'string') : [],
        version: typeof descriptor.version === 'string' ? descriptor.version : '',
        source: path.relative(root, full),
        from: path.relative(root, full),
      });
    }
  }
  return found;
}

function mergePlugins(catalog, extra) {
  const byId = new Map();
  for (const entry of catalog) byId.set(entry.id, { ...entry });
  for (const entry of extra) {
    const existing = byId.get(entry.id);
    if (existing) {
      byId.set(entry.id, {
        ...existing,
        name: existing.name || entry.name,
        description: existing.description || entry.description,
        keywords: existing.keywords?.length ? existing.keywords : entry.keywords,
        version: existing.version || entry.version,
        category: existing.category || entry.category,
        equivalents: existing.equivalents || entry.equivalents,
        source: existing.source || entry.source,
        from: `${existing.from} + ${entry.from}`,
      });
    } else {
      byId.set(entry.id, { ...entry, vendor: VENDOR });
    }
  }
  const ordered = [];
  for (const id of PREFERRED_ORDER) {
    if (byId.has(id)) {
      ordered.push(byId.get(id));
      byId.delete(id);
    }
  }
  for (const entry of byId.values()) ordered.push(entry);
  return ordered;
}

function resolveSource(plugin) {
  const candidates = [];
  if (plugin.source) candidates.push(path.resolve(root, plugin.source));
  candidates.push(path.join(pluginsSourceDir, `${plugin.id}.js`));
  candidates.push(path.join(extraPluginsDir, `${plugin.id}.js`));
  candidates.push(path.join(extraPluginsDir, `${plugin.id}.mjs`));
  return candidates.find((candidate) => existsSync(candidate)) || null;
}

/* ------------------------------------------------------------------ */
/* Source splitting: DSP / GUI / index                                 */
/* ------------------------------------------------------------------ */

function extractPluginParts(src, id) {
  // Last top-level import statement at the start of the file.
  const importRe = /^import\s[^\n]*?;\s*$/gm;
  let importsEnd = 0;
  let im;
  while ((im = importRe.exec(src))) {
    if (im.index > 5000) break;
    importsEnd = im.index + im[0].length;
  }
  if (!importsEnd) throw new Error('No ES module imports found at the top of the source.');

  const descriptorMatch = /^const DESCRIPTOR = \{/m.exec(src);
  if (!descriptorMatch) throw new Error('No DESCRIPTOR object found.');
  const descStart = descriptorMatch.index;
  const descOpen = src.indexOf('{', descStart);
  const descClose = findMatchingBracket(src, descOpen);
  if (descClose === -1) throw new Error('DESCRIPTOR object is not closed.');
  const descEnd = descClose + 1;

  const procMatch = /^const (get\w+Processor) = \(moduleId\) => \{/m.exec(src);
  if (!procMatch) throw new Error('No AudioWorklet processor factory (get*Processor) found.');
  const factoryName = procMatch[1];
  const procStart = procMatch.index;
  const procRest = src.slice(procStart + procMatch[0].length);
  const procClose = /^\};\s*$/m.exec(procRest);
  if (!procClose) throw new Error(`Processor factory ${factoryName} is not closed at column 0.`);
  const procEnd = procStart + procMatch[0].length + procClose.index + procClose[0].length;
  const processorCode = src.slice(procStart, procEnd);

  const nodeMatch = /^class \w+Node extends WamNode \{/m.exec(src);
  if (!nodeMatch) throw new Error('No WAM node class (class *Node extends WamNode) found.');
  const nodeStart = nodeMatch.index;
  const nodeOpen = src.indexOf('{', nodeStart);
  const nodeClose = findMatchingBracket(src, nodeOpen);
  if (nodeClose === -1) throw new Error('WAM node class is not closed.');
  const nodeEnd = nodeClose + 1;

  const pluginMatch = /^export default class \S+ extends WebAudioModule \{/m.exec(src);
  if (!pluginMatch) throw new Error('No default exported WebAudioModule class found.');
  const pluginStart = pluginMatch.index;

  const cgLocal = /^  async createGui\(\) \{\n/m.exec(src.slice(pluginStart));
  if (!cgLocal) throw new Error('No async createGui() method found in the plugin class.');
  const cgStart = pluginStart + cgLocal.index;
  const bodyStart = cgStart + cgLocal[0].length;
  const methodRest = src.slice(bodyStart);
  const methodClose = /^  \}/m.exec(methodRest);
  if (!methodClose) throw new Error('createGui() method is not closed.');
  const bodyEnd = bodyStart + methodClose.index;
  const afterMethod = bodyEnd + methodClose[0].length;

  let body = src.slice(bodyStart, bodyEnd);
  if (!body.endsWith('\n')) body += '\n';
  // Inside the standalone GUI function the plugin instance is passed as "plugin".
  body = body.replace(/\bthis\./g, 'plugin.');

  const headerLines = src.slice(0, importsEnd).split('\n');
  const guiImportRe = /from\s+['"](?:\.\/(?:studio-gui|gui-kit)\.js|\.\.\/src\/audio\/wamGuiKit\.ts)['"]/;
  const guiImportLines = headerLines.filter((line) => guiImportRe.test(line));
  const indexImportLines = headerLines.filter((line) => !guiImportRe.test(line));

  const topGui = src.slice(importsEnd, descStart).trim();
  const middleGui = src.slice(nodeEnd, pluginStart).trim();
  const descriptorBlock = src
    .slice(descStart, descEnd)
    .replace(/vendor:\s*(['"])[^'"]*\1/, `vendor: '${VENDOR}'`);

  const dspSource = [
    '/**',
    ` * ${id} - AudioWorklet DSP processor (WAM 2.0).`,
    ' * Serialized into the AudioWorklet scope by ./index.js via addFunctionModule().',
    ' * Keep this function self-contained: it runs on the audio rendering thread.',
    ' */',
    processorCode.replace(new RegExp(`^const ${factoryName}`), `export const ${factoryName}`),
    '',
  ].join('\n');

  const guiSource = [
    '/**',
    ` * ${id} - createGui() UI code (WAM 2.0).`,
    ' * Imported by ./index.js. GUI helpers are bundled into this file.',
    ' */',
    guiImportLines.join('\n'),
    '',
    topGui,
    '',
    middleGui,
    '',
    'export async function createGui(plugin) {',
    body + '}',
    '',
  ].join('\n');

  const indexHeader = [
    ...indexImportLines,
    `import { ${factoryName} } from './dsp.js';`,
    "import { createGui } from './gui.js';",
  ].join('\n');

  const pluginPrefix = src.slice(pluginStart, cgStart);
  const afterMethodTail = src.slice(afterMethod);
  const wrapper = '  async createGui() {\n    return createGui(this);\n  }';

  const indexSource = [
    indexHeader,
    '',
    descriptorBlock,
    '',
    src.slice(nodeStart, nodeEnd),
    '',
    pluginPrefix + wrapper + afterMethodTail,
  ].join('\n');

  return { dspSource, guiSource, indexSource };
}

/* ------------------------------------------------------------------ */
/* Registry metadata                                                   */
/* ------------------------------------------------------------------ */

function deriveCategory(keywords = []) {
  const k = new Set(keywords.map((word) => String(word).toLowerCase()));
  if (k.has('synth') || k.has('instrument')) return 'Instrument / Synth';
  if (k.has('eq') || k.has('equalizer')) return 'EQ';
  if (k.has('compressor') || k.has('dynamics') || k.has('ott')) return 'Compressor / Dynamics';
  if (k.has('tape stop') || k.has('turntable')) return 'Creative / Tape Stop';
  if (k.has('pitch') || k.has('vocal')) return 'Pitch & Vocal';
  if (k.has('delay') || k.has('echo')) return 'Delay / Echo';
  if (k.has('distortion') || k.has('saturation')) return 'Saturation / Drive';
  if (k.has('filter')) return 'Filter';
  if (k.has('lofi') || k.has('lo-fi')) return 'Lo-Fi';
  return 'Effect';
}

function registryMeta(plugin) {
  const preset = PLUGIN_META[plugin.id] || {};
  const category = plugin.category || preset.category || deriveCategory(plugin.keywords);
  let equivalents = Array.isArray(plugin.equivalents) && plugin.equivalents.length
    ? plugin.equivalents
    : preset.equivalents;
  if (!Array.isArray(equivalents)) equivalents = [];
  return { category, equivalents: [...equivalents] };
}

function buildDescriptor(plugin, sourceDescriptor) {
  const base = sourceDescriptor && typeof sourceDescriptor === 'object' ? sourceDescriptor : {};
  return {
    identifier: base.identifier || `com.riffbox.wam.${plugin.id}`,
    name: base.name || plugin.name || plugin.id,
    vendor: VENDOR,
    description: plugin.description || base.description || '',
    version: base.version || plugin.version || '1.0.0',
    apiVersion: base.apiVersion || '2.0.0',
    thumbnail: base.thumbnail || '',
    keywords: Array.isArray(base.keywords) && base.keywords.length ? base.keywords : plugin.keywords || [],
    isInstrument: base.isInstrument === true,
    website: base.website || '',
    hasAudioInput: base.hasAudioInput !== false,
    hasAudioOutput: base.hasAudioOutput !== false,
    hasAutomationInput: base.hasAutomationInput !== false,
    hasAutomationOutput: base.hasAutomationOutput === true,
    hasMidiInput: base.hasMidiInput === true,
    hasMidiOutput: base.hasMidiOutput === true,
    hasOscInput: base.hasOscInput === true,
    hasOscOutput: base.hasOscOutput === true,
    hasSysexInput: base.hasSysexInput === true,
    hasSysexOutput: base.hasSysexOutput === true,
    hasMpeInput: base.hasMpeInput === true,
    hasMpeOutput: base.hasMpeOutput === true,
  };
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

async function exportPlugin(plugin, sourcePath) {
  const src = await readFile(sourcePath, 'utf8');
  const sourceDescriptor = parseDescriptor(src);
  const descriptor = buildDescriptor(plugin, sourceDescriptor);
  const parts = extractPluginParts(src, plugin.id);
  const outDir = path.join(pluginsOutDir, plugin.id);
  const resolveDir = path.dirname(sourcePath);
  await mkdir(outDir, { recursive: true });

  await writeFile(path.join(outDir, 'dsp.js'), parts.dspSource);

  await build({
    stdin: {
      contents: parts.guiSource,
      resolveDir,
      sourcefile: `${plugin.id}-gui.js`,
      loader: 'js',
    },
    outfile: path.join(outDir, 'gui.js'),
    bundle: true,
    format: 'esm',
    target: ['es2022'],
    minify: false,
    legalComments: 'none',
    logLevel: 'warning',
  });

  await build({
    stdin: {
      contents: parts.indexSource,
      resolveDir,
      sourcefile: `${plugin.id}-index.js`,
      loader: 'js',
    },
    outfile: path.join(outDir, 'index.js'),
    bundle: true,
    format: 'esm',
    target: ['es2022'],
    minify: true,
    legalComments: 'none',
    external: ['./dsp.js', './gui.js'],
    logLevel: 'warning',
  });

  await writeFile(path.join(outDir, 'descriptor.json'), `${JSON.stringify(descriptor, null, 2)}\n`);
  return descriptor;
}

const README_LINES = [
  '# PocketProd WAM Registry',
  '',
  'Standalone WAM 2.0 plugin export, laid out for GitHub Pages and the jsDelivr CDN.',
  '',
  '## Contents',
  '',
  '- `registry.json` — master list of every exported plugin.',
  '- `plugins/<plugin-id>/index.js` — standalone ES module entry for the plugin (SDK bundled).',
  '- `plugins/<plugin-id>/dsp.js` — AudioWorklet DSP processor source.',
  '- `plugins/<plugin-id>/gui.js` — `createGui()` UI code.',
  '- `plugins/<plugin-id>/descriptor.json` — WAM 2.0 descriptor.',
  '',
  'Each plugin entry imports `./dsp.js` and `./gui.js`. Keep the four files together in the same folder when hosting.',
  '',
  '## Publish to GitHub (first time)',
  '',
  '1. Create a public GitHub repository named `pocketprod-wam-registry` (leave it empty: no README, no license).',
  '2. From the PocketProd project root, push this folder as the repository root:',
  '',
  '   ```bash',
  '   cd wam-registry-export',
  '   git init -b main',
  '   git add -A',
  '   git commit -m "Publish PocketProd WAM registry"',
  `   git remote add origin https://github.com/${GITHUB_USER}/${GITHUB_REPO}.git`,
  '   git push -u origin main',
  '   ```',
  '',
  '   Or, with the GitHub CLI:',
  '',
  '   ```bash',
  '   cd wam-registry-export',
  '   gh repo create pocketprod-wam-registry --public --source . --remote origin --push',
  '   ```',
  '',
  '3. Optional: open the repository on GitHub, go to **Settings → Pages**, set **Source** to **Deploy from a branch**, choose branch `main` and folder `/ (root)`, then save. The GitHub Pages URL is `https://' + GITHUB_USER + '.github.io/' + GITHUB_REPO + '/`.',
  '',
  '## jsDelivr CDN URLs',
  '',
  'After the first push, every file is available on jsDelivr:',
  '',
  '- Registry (`CUSTOM_REGISTRY_URL`): `' + CUSTOM_REGISTRY_URL + '`',
  '- Plugin entry: `https://cdn.jsdelivr.net/gh/' + GITHUB_USER + '/' + GITHUB_REPO + '@main/plugins/moon-tune/index.js`',
  '',
  'Replace `main` with a tag (for example `@1.0.0`) to pin a version. jsDelivr serves `./dsp.js` and `./gui.js` from the same plugin folder, so only the `index.js` URL is needed. If jsDelivr shows an old file after a push, purge the URL at https://www.jsdelivr.com/tools/purge or append `?v=2`.',
  '',
  '## Use in PocketProd',
  '',
  'Open **Mixer & FX**, click an insert slot, open the FX chooser, and load the plugin with its jsDelivr `index.js` URL.',
  '',
  '## Update the export',
  '',
  'From the PocketProd project root:',
  '',
  '- `npm run export-wams` — scan `src/audio/wam.ts` and `src/audio/plugins/`, package every custom plugin into `plugins/<plugin-id>/`, and append new plugins to `registry.json`. Existing `registry.json` entries are kept unchanged.',
  '- `npm run export-wams -- --push` — also commit and push `wam-registry-export/` to the `pocketprod-wam-registry` GitHub remote. The remote is `origin` inside `wam-registry-export/` (or pass `--remote <url>`, or set `WAM_REGISTRY_REMOTE`). Without an existing remote, the script uses `https://github.com/' + GITHUB_USER + '/' + GITHUB_REPO + '.git` (override with `GITHUB_USER`).',
  '',
];

async function ensureReadme() {
  if (existsSync(readmePath)) return false;
  await writeFile(readmePath, README_LINES.join('\n'));
  return true;
}

async function readRegistry() {
  try {
    const data = JSON.parse(await readFile(registryPath, 'utf8'));
    if (data && typeof data === 'object' && Array.isArray(data.plugins)) return data;
  } catch {
    // No readable registry yet.
  }
  return { name: REGISTRY_NAME, vendor: VENDOR, plugins: [] };
}

/* ------------------------------------------------------------------ */
/* Optional git commit + push                                          */
/* ------------------------------------------------------------------ */

function git(cwd, args) {
  return spawnSync('git', args, { cwd, encoding: 'utf8' });
}

function findRegistryRemoteInProject() {
  const result = git(root, ['remote', '-v']);
  if (result.status !== 0) return '';
  for (const line of result.stdout.split('\n')) {
    if (!line.includes(GITHUB_REPO) || !line.includes('(push)')) continue;
    const parts = line.trim().split(/\s+/);
    if (parts[1]) return parts[1];
  }
  return '';
}

async function pushRegistry(args) {
  if (!existsSync(path.join(exportDir, '.git'))) {
    const init = git(exportDir, ['init', '-b', 'main']);
    if (init.status !== 0) {
      // Older git without "init -b".
      const fallback = git(exportDir, ['init']);
      if (fallback.status !== 0) {
        console.error(`Could not initialize git in wam-registry-export: ${fallback.stderr || fallback.stdout}`);
        return false;
      }
      git(exportDir, ['symbolic-ref', 'HEAD', 'refs/heads/main']);
    }
    console.log('Initialized a git repository in wam-registry-export/.');
  }

  let origin = git(exportDir, ['remote', 'get-url', 'origin']);
  let originUrl = origin.status === 0 ? origin.stdout.trim() : '';
  if (!originUrl) {
    const candidate =
      args.remote ||
      process.env.WAM_REGISTRY_REMOTE ||
      findRegistryRemoteInProject() ||
      `https://github.com/${process.env.GITHUB_USER || GITHUB_USER}/${GITHUB_REPO}.git`;
    if (!candidate) {
      console.error(
        [
          'Cannot push: no Git remote for pocketprod-wam-registry is configured.',
          'Add one inside wam-registry-export/ and run the push again:',
          `  git -C wam-registry-export remote add origin https://github.com/${GITHUB_USER}/${GITHUB_REPO}.git`,
          '  npm run export-wams -- --push',
          'Or pass the URL directly:',
          `  npm run export-wams -- --push --remote https://github.com/${process.env.GITHUB_USER || GITHUB_USER}/${GITHUB_REPO}.git`,
        ].join('\n'),
      );
      return false;
    }
    const add = git(exportDir, ['remote', 'add', 'origin', candidate]);
    if (add.status !== 0) {
      console.error(`Could not add the origin remote: ${add.stderr || add.stdout}`);
      return false;
    }
    originUrl = candidate;
  }

  const addAll = git(exportDir, ['add', '-A']);
  if (addAll.status !== 0) {
    console.error(`git add failed: ${addAll.stderr || addAll.stdout}`);
    return false;
  }
  const status = git(exportDir, ['status', '--porcelain']);
  if (status.status === 0 && status.stdout.trim()) {
    const nameCheck = git(exportDir, ['config', 'user.name']);
    if (nameCheck.status !== 0 || !nameCheck.stdout.trim()) {
      git(exportDir, ['config', 'user.name', VENDOR]);
    }
    const emailCheck = git(exportDir, ['config', 'user.email']);
    if (emailCheck.status !== 0 || !emailCheck.stdout.trim()) {
      git(exportDir, ['config', 'user.email', 'pocketprod@users.noreply.github.com']);
    }
    const commit = git(exportDir, ['commit', '-m', 'Update PocketProd WAM registry']);
    if (commit.status !== 0) {
      console.error(`git commit failed: ${commit.stderr || commit.stdout}`);
      return false;
    }
    console.log('Committed registry changes.');
  } else {
    console.log('No registry changes to commit.');
  }

  // Use GITHUB_TOKEN from the environment when it is set (kept out of files and command args).
  const pushArgs = process.env.GITHUB_TOKEN
    ? [
        '-c',
        'credential.helper=',
        '-c',
        'credential.helper=!f() { echo "username=x-access-token"; echo "password=$GITHUB_TOKEN"; }; f',
        'push',
        '-u',
        'origin',
        'HEAD:main',
      ]
    : ['push', '-u', 'origin', 'HEAD:main'];
  const push = git(exportDir, pushArgs);
  if (push.status !== 0) {
    console.error(`git push failed: ${push.stderr || push.stdout}`);
    console.error(`Remote origin is ${originUrl}. Make sure the ${GITHUB_REPO} repository exists and you have push access.`);
    return false;
  }
  console.log(`Pushed wam-registry-export/ to ${originUrl} (main).`);
  return true;
}

/* ------------------------------------------------------------------ */
/* CLI                                                                 */
/* ------------------------------------------------------------------ */

function parseArgs(argv) {
  const args = { push: false, remote: '', help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--push') args.push = true;
    else if (arg === '--remote') {
      args.remote = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : '';
    } else if (arg === '--help' || arg === '-h') args.help = true;
    else console.warn(`Ignoring unknown option: ${arg}`);
  }
  return args;
}

function printHelp() {
  console.log(
    [
      'Usage: npm run export-wams -- [options]',
      '',
      'Options:',
      '  --push             Commit and push wam-registry-export/ to origin (main) after exporting.',
      '  --remote <url>     Remote URL to add as origin when wam-registry-export/ has no origin yet.',
      '  --help             Show this help.',
      '',
      'Environment:',
      '  WAM_REGISTRY_REMOTE   Remote URL for pocketprod-wam-registry (same as --remote).',
      `  GITHUB_USER           GitHub username used to build the remote URL (default: ${GITHUB_USER}).`,
      '  GITHUB_TOKEN          GitHub token used to authenticate the --push step (optional).',
      `  Registry URL:         ${CUSTOM_REGISTRY_URL}`,
    ].join('\n'),
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const catalog = await readWamCatalog();
  const extra = await readExtraPlugins();
  const merged = mergePlugins(catalog, extra);

  const candidates = [];
  for (const plugin of merged) {
    if (EXCLUDED_IDS.has(plugin.id)) continue;
    const sourcePath = resolveSource(plugin);
    if (!sourcePath) {
      console.warn(`Skipped ${plugin.id}: no plugin source found (looked in plugins-src/ and src/audio/plugins/).`);
      continue;
    }
    candidates.push({ plugin, sourcePath });
  }

  await mkdir(pluginsOutDir, { recursive: true });

  const registry = await readRegistry();
  if (!registry.name) registry.name = REGISTRY_NAME;
  if (!registry.vendor) registry.vendor = VENDOR;
  const existingIds = new Set(registry.plugins.map((entry) => entry && entry.id).filter(Boolean));
  const exportedIds = [];
  let added = 0;

  for (const { plugin, sourcePath } of candidates) {
    let descriptor;
    try {
      descriptor = await exportPlugin(plugin, sourcePath);
    } catch (err) {
      console.error(`Failed to export ${plugin.id} from ${path.relative(root, sourcePath)}: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
      continue;
    }
    exportedIds.push(plugin.id);
    if (!existingIds.has(plugin.id)) {
      const meta = registryMeta(plugin);
      registry.plugins.push({
        id: plugin.id,
        name: descriptor.name,
        vendor: VENDOR,
        category: meta.category,
        version: descriptor.version,
        description: plugin.description || descriptor.description,
        url: `./plugins/${plugin.id}/index.js`,
        equivalents: meta.equivalents,
      });
      existingIds.add(plugin.id);
      added++;
    }
    console.log(`Exported ${plugin.id} -> wam-registry-export/plugins/${plugin.id}/`);
  }

  await writeFile(registryPath, `${JSON.stringify(registry, null, 2)}\n`);
  const readmeCreated = await ensureReadme();

  console.log(
    `\nExported ${exportedIds.length} plugin(s) into wam-registry-export/. Registry: ${added} new entr${added === 1 ? 'y' : 'ies'} added, ${registry.plugins.length} total${readmeCreated ? '; README.md created' : ''}.`,
  );
  console.log(`Registry URL (CUSTOM_REGISTRY_URL): ${CUSTOM_REGISTRY_URL}`);

  if (process.exitCode) return;
  if (args.push) {
    const ok = await pushRegistry(args);
    if (!ok) process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.stack || err.message : String(err));
  process.exitCode = 1;
});
