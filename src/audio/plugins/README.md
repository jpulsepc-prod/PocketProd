# Custom WAM plugin drop folder

`scripts/export-wam-registry.mjs` (`npm run export-wams`) scans this folder for new custom WAM 2.0 plugins in addition to the catalog in `src/audio/wam.ts`.

Add either:

- `<plugin-id>.js` (or `.mjs`): a WAM 2.0 plugin module that exports a default `WebAudioModule` class and declares a `const DESCRIPTOR = { identifier, name, description, keywords, version, ... }` object. The id is the suffix of `identifier` after the last dot (or the file name).
- `<plugin-id>.json`: registry metadata. Example:

  ```json
  {
    "id": "my-plugin",
    "name": "PocketProd My Plugin",
    "category": "EQ / Parametric",
    "description": "Short plugin description.",
    "keywords": ["effect", "eq"],
    "equivalents": ["FabFilter Pro-Q4"],
    "source": "plugins-src/my-plugin.js"
  }
  ```

  `source` is optional; the script also looks for `plugins-src/<id>.js` and `src/audio/plugins/<id>.js`.

If the plugin is also listed in `BUILTIN_LOCAL_PLUGINS` in `src/audio/wam.ts`, its catalog name, description, and keywords are used.

Run `npm run export-wams` after adding a plugin. See `AGENTS.md` for the full rule.
