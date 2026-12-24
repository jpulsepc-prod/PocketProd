# PocketProd project rules

## Every custom WAM 2.0 plugin must be exported to the public registry

Every custom / VST3-inspired WAM 2.0 plugin built in this project must also be exported to `wam-registry-export/` and indexed in `wam-registry-export/registry.json` for GitHub Pages and jsDelivr.

- After adding, renaming, or changing a custom WAM plugin (a source in `plugins-src/` or `src/audio/plugins/` that is listed in `src/audio/wam.ts`), run `npm run export-wams`. Do not finish the task until the plugin is in `wam-registry-export/plugins/<plugin-id>/` and in `registry.json`.
- The export script scans `src/audio/wam.ts` (`BUILTIN_LOCAL_PLUGINS`) and every file in `src/audio/plugins/`:
  - `<id>.js` / `<id>.mjs` — a WAM 2.0 module with a `DESCRIPTOR` object. Its identifier suffix (after the last dot) or the file name is the plugin id.
  - `<id>.json` — metadata `{ "id", "name", "description", "keywords", "category", "equivalents", "source" }`; `source` is the path to the plugin source file, relative to the project root.
- Each exported plugin folder contains `descriptor.json`, `index.js` (standalone ES module entry with the SDK bundled), `dsp.js` (AudioWorklet DSP processor), and `gui.js` (`createGui()` UI code). `index.js` imports `./dsp.js` and `./gui.js`; keep all four files together.
- Do not hand-edit or overwrite existing `wam-registry-export/registry.json` entries. The export script appends only new plugin ids and keeps existing entries verbatim. Only change an existing entry when the user asks for it.
- Add the plugin's registry `category` and `equivalents` tags (for example `["FabFilter Pro-Q4"]`) to the `PLUGIN_META` table in `scripts/export-wam-registry.mjs`, or supply them in a `src/audio/plugins/<id>.json` file. New plugins without metadata get a category derived from their keywords and an empty `equivalents` array.
- The three simple stock utility effects `drive`, `echo`, and `filter` are excluded from the public registry via `EXCLUDED_IDS` in `scripts/export-wam-registry.mjs`.
- `wam-registry-export/` is its own git repository root and publishes to the public GitHub repo `pocketprod-wam-registry` (jsDelivr base: `https://cdn.jsdelivr.net/gh/jpulsepc-prod/pocketprod-wam-registry@main/`, registry URL `CUSTOM_REGISTRY_URL`: `https://cdn.jsdelivr.net/gh/jpulsepc-prod/pocketprod-wam-registry@main/registry.json`). Only run `npm run export-wams -- --push` when the user asks to publish to GitHub.
- Keep plugin `index.js` free of bare imports (the SDK must stay bundled) and keep `dsp.js` self-contained, because the AudioWorklet processor function is serialized with `toString()`.
