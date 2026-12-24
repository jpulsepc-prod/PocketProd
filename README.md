<div align="center">
  <img src="docs/icon-192.png" alt="PocketProd. logo" width="104" height="104" />
  <h1>PocketProd.</h1>
  <p><strong>A pocket-sized music studio.</strong> Beats, synths, mic takes, sampling and a full mix &mdash; right in your browser or on Android.</p>

  [![Latest release](https://img.shields.io/github/v/release/jpulsepc-prod/PocketProd?include_prereleases&style=for-the-badge&color=22D3EE&label=release)](https://github.com/jpulsepc-prod/PocketProd/releases)
  [![Download APK](https://img.shields.io/badge/Download-APK-22D3EE?style=for-the-badge&logo=android&logoColor=0B0C10)](https://github.com/jpulsepc-prod/PocketProd/releases)
  [![Download Site](https://img.shields.io/badge/GitHub%20Pages-Download%20Site-8B5CF6?style=for-the-badge&logo=githubpages&logoColor=white)](https://jpulsepc-prod.github.io/PocketProd/)
  [![WAM 2.0 Registry](https://img.shields.io/badge/Plugins-WAM%202.0%20Registry-FF4D6A?style=for-the-badge&logo=github&logoColor=white)](https://github.com/jpulsepc-prod/pocketprod-wam-registry)

  **[Download APK](https://github.com/jpulsepc-prod/PocketProd/releases)** &nbsp;&middot;&nbsp; **[Live Download Site](https://jpulsepc-prod.github.io/PocketProd/)** &nbsp;&middot;&nbsp; **[WAM 2.0 Plugin Repository](https://github.com/jpulsepc-prod/pocketprod-wam-registry)**
</div>

---

## Features

- **43+ built-in WAM 2.0 plugins** &mdash; synths, amp models, vocal chains, EQ, reverb, delay and more. They load straight into the rack, with an Active Channel Insert Rack for per-channel effects.
- **10-slot mixer** &mdash; balance levels, pan channels, drive sends and polish the full mix.
- **16-pad sampler** &mdash; an MPC-style pad grid with scale-locked chord pads, stock hits and your own imported samples.
- **Offline PWA + Android APK** &mdash; install it as a home-screen web app or side-load the Android build. The UI shell and plugins are cached for offline use.
- **Pocket studio in the browser** &mdash; sequence beats, record mic takes, edit sounds in a two-folder library and export your track as a WAV file.
- **Open plugin ecosystem** &mdash; load extra WAM 2.0 plugins from the public registry at runtime.

## Download

| What | Where |
| --- | --- |
| **Latest Android APK** | [GitHub Releases](https://github.com/jpulsepc-prod/PocketProd/releases) &mdash; the newest build is pinned at the top |
| **Dynamic download site** | [jpulsepc-prod.github.io/PocketProd](https://jpulsepc-prod.github.io/PocketProd/) &mdash; updates automatically from the GitHub Releases API |
| **Web studio (live)** | [pocketprod-ddd6er.freebuff.site](https://pocketprod-ddd6er.freebuff.site) |
| **WAM 2.0 Plugin Repository** | [jpulsepc-prod/pocketprod-wam-registry](https://github.com/jpulsepc-prod/pocketprod-wam-registry) |

## WAM 2.0 Plugin Repository

Every custom WAM 2.0 plugin in PocketProd is also published to its own repository. Browse the source, descriptors and plugin list here:

**[Browse WAM 2.0 Plugin Repository &rarr;](https://github.com/jpulsepc-prod/pocketprod-wam-registry)**

The registry is served from jsDelivr for runtime loading:

```text
https://cdn.jsdelivr.net/gh/jpulsepc-prod/pocketprod-wam-registry@main/registry.json
```

## Releases & versioning

The download site (`docs/index.html`) reads `https://api.github.com/repos/jpulsepc-prod/PocketProd/releases`. When a new release is published, the site adds a new latest-build section (version badge, release date, changelog, APK button) and adds the version to the Version History archive. No site edit is needed.

1. **Tag a version and push it.** Tags must start with `v`, for example `v0.0.1-alpha` or `v0.1.0-alpha`. Tags with a suffix such as `-alpha` are marked as pre-releases.

   ```bash
   git tag v0.1.0-alpha
   git push origin v0.1.0-alpha
   ```

2. **The workflow creates the release.** `.github/workflows/release.yml` runs on every `v*` tag. It creates a versioned GitHub Release with auto-generated notes.

3. **Attach the APK.** Add the `.apk` file to the release in the GitHub UI, or from the command line:

   ```bash
   gh release upload v0.1.0-alpha path/to/pocketprod.apk --clobber
   ```

   The site finds the `.apk` asset automatically and turns the hero button and release card into direct download buttons.

## Run locally

```bash
npm install
npm run dev            # dev server on http://localhost:3000
npm run build          # builds plugins, type-checks and writes dist/
npm run export-wams    # sync wam-registry-export/ with the built-in plugins
```

Requirements: Node.js 20+ and npm.

## Project structure

```text
.
├── docs/                  # GitHub Pages download site (index.html + icons)
├── public/                # PWA manifest, service workers, icons, built plugins
├── scripts/               # Plugin builder and WAM registry exporter
├── plugins-src/           # Custom WAM 2.0 plugin sources
├── src/                   # App source (TypeScript): audio engine, UI, storage
├── .github/workflows/     # Release workflow for v* tags
└── wam-registry-export/   # Separate git repo: public WAM 2.0 registry
```

## Tech stack

TypeScript, Vite, Web Audio API, Web Audio Modules 2.0, esbuild, Service Workers / PWA, and an Android WebView shell.

---

<div align="center">
  <sub>Built by <a href="https://github.com/jpulsepc-prod">jpulsepc-prod</a> &middot; <a href="https://github.com/jpulsepc-prod/PocketProd">Source</a> &middot; <a href="https://github.com/jpulsepc-prod/PocketProd/releases">Releases</a> &middot; <a href="https://github.com/jpulsepc-prod/pocketprod-wam-registry">WAM 2.0 Registry</a></sub>
</div>
