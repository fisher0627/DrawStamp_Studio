# DrawStamp Studio - Online Stamp Maker and Seal Editor

[English](README.en.md) | [简体中文](README.md)

DrawStamp Studio extracts red stamp marks from scans and photos and saves them as transparent PNGs. You can also start from a template, edit text and graphics on the canvas, and export PNG, SVG or JPEG. Image processing stays in your browser.

**[Use the web app](https://wosp.cc.cd/en/). No installation needed.** GitHub’s `Source code (zip)` is a developer archive, not a Windows installer. Double-clicking `index.html` after extracting it won’t launch the app.

[![Live Demo](https://img.shields.io/badge/Live-Demo-FF0015?style=for-the-badge)](https://wosp.cc.cd/en/)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://wosp.cc.cd/en/)
[![Version](https://img.shields.io/badge/Version-0.9.0-234c5c?style=for-the-badge)](CHANGELOG.md)
[![Vue 3](https://img.shields.io/badge/Vue-3-42b883?style=for-the-badge&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?style=for-the-badge)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-Apache--2.0-334155?style=for-the-badge)](LICENSE)

## Try the sample stamp

[Open the editor](https://wosp.cc.cd/en/) · [Open the extraction tool](https://wosp.cc.cd/en/?tool=extract) · [Watch the 25-second demo](https://wosp.cc.cd/media/stamp-demo.mp4) · [GitHub Releases](https://github.com/fisher0627/DrawStamp_Studio/releases)

[![The fictional sample on paper and the extracted mark over a transparency checkerboard](public/media/stamp-demo.webp)](https://wosp.cc.cd/media/stamp-demo.mp4)

1. Choose **Try sample** below the editor to load the fictional stamp from the demo. Select **Play demo** on the English homepage for English subtitles. To use an image you have permission to process, open **Extract Stamp** in the toolbar and drop in your file.
2. Check the full preview. Drag on the original to isolate one mark. Use **Advanced settings** to adjust color and noise, then **Retouch tools** to erase or restore details. A new crop or a change to the extraction settings resets brush edits.
3. Choose **Download transparent PNG**. The PNG retains its transparency even when you preview it on white.

In `0.9.0`, downloading directly leaves the current canvas, undo history and drafts untouched. Choose **Edit on canvas** only when you want to replace the current artwork and continue editing.

[Report an issue](https://github.com/fisher0627/DrawStamp_Studio/issues) · [Changelog](CHANGELOG.md) · [Privacy](https://wosp.cc.cd/en/privacy)

## Guides

- [Extract a transparent stamp from an image](https://wosp.cc.cd/en/extract-transparent-stamp): remove the background locally, review the edges, and download a transparent PNG.
- [Round company seal template](https://wosp.cc.cd/en/round-company-seal-template): begin with a round or oval layout, then adjust text, borders, stars, and composition.
- [Export an SVG stamp design](https://wosp.cc.cd/en/svg-stamp-export): choose between SVG, PNG, and JPEG for transparent previews and delivery; current SVG exports embed a PNG bitmap.

These guides are for learning, design previews, and authorized use only. The tool does not verify seals, documents, or permissions.

It is useful when you need to:

- Create round or oval stamp images for learning, testing, design previews, or legally authorized work.
- Extract a red stamp mark from a scan or photo into a transparent PNG.
- Edit company text, stamp types, codes, center text, stars, inner rings, images, SVG graphics, lines, and visual effects.
- Keep source images and draft configurations on your own device.
- Export transparent PNG, white-background PNG, SVG, or JPEG files at adjustable sizes.

## Safety and acceptable use

This project is intended for learning, testing, design previews, and legally authorized use. Do not use it to forge contracts, official documents, invoices, identity materials, or any other legal record.

You are responsible for confirming that your use complies with the laws and authorization requirements that apply to you.

## Features

- Common stamp templates for contract, company, finance, invoice, receipt, business, and quotation layouts.
- Canvas zoom, fit-to-window, reset, grid, paper, and transparency backgrounds.
- Focused property panels for each selected stamp element.
- Browser-local extraction of red stamp marks from PNG, JPG, and scanned images.
- Local automatic drafts with recent-version recovery.
- JSON template import and export.
- PNG, SVG, and JPEG export with scale, dimensions, background, and filename controls.
- Chinese and English UI with browser-language detection, manual switching, and saved preference.
- Localized titles, descriptions, Open Graph, Twitter Card, HTML language, and JSON-LD metadata.
- Cloudflare Pages SPA fallback, sitemap, robots.txt, PWA icons, and security headers.

## Editing and reuse

- Undo or redo edits with Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z. A continuous drag counts as one step.
- Save named designs in the local stamp library. Search, rename, duplicate, restore a deletion, or back up your work as JSON. A backup import adds copies. Clearing site data can remove saved designs.
- For print, export from the canvas in millimeters at 72–1200 DPI. PNG and JPEG files include resolution metadata. Allow for 1 mm of padding on each side and check dimensions in the destination app before printing at 100%.
- SVG files embed a PNG bitmap. Keep a JSON template or a library copy to edit individual elements later.

## Technology

- Vue 3
- Vite
- TypeScript
- Canvas API
- Vue Router
- Vue I18n

## Quick start

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open `http://127.0.0.1:5173/`.

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Cloudflare Pages

Recommended settings:

| Setting | Value |
| --- | --- |
| Framework preset | Vue or None |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | Empty or `/` |

The repository includes:

- `public/_redirects` for SPA route fallback.
- `public/_headers` for baseline security headers.
- `public/robots.txt` for crawler discovery.
- `src/seo-pages.json` as the source of localized metadata and 16 public routes.
- `scripts/prerender-seo.mjs` to generate prerendered pages and `dist/sitemap.xml` during builds, including the guide pages.

## Project structure

```text
.
├── public/                         # Static assets and deployment files
├── src/
│   ├── components/editor/             # Main editor workspace and panels
│   ├── i18n/                          # Interface and legal-page translations
│   ├── stores/                        # Stamp and user state
│   ├── utils/                         # Drawing, extraction, font, and export helpers
│   ├── DrawStampUtils.ts              # Canvas drawing core
│   └── main.ts                        # Application entry
├── README.md                       # Chinese documentation
├── README.en.md                    # English documentation
└── package.json
```

## Main modules

- `src/components/editor/StampWorkspace.vue`: three-column workspace, templates, canvas controls, drafts, and export flows.
- `src/components/editor/PropertiesPanel.vue`: focused settings for the currently selected element.
- `src/components/editor/StampExtractor.vue`: local red-stamp image extraction.
- `src/DrawStampUtils.ts` and `src/utils/Draw*.ts`: stamp rendering and export logic.
- `src/i18n/`: Chinese and English interface content.
- `src/seo.ts`: localized metadata and structured-data synchronization.

## Screenshots

### Workspace

![DrawStamp Studio workspace](public/readme-workspace.png)

### Image extraction

![Source selection, transparency preview and direct PNG download](public/readme-extractor.en.png)

### Export panel

![PNG SVG and JPEG export panel](public/readme-export.png)

### Local stamp library

![Local stamp library](public/readme-library.png)

### Canvas details

![Electronic stamp canvas details](public/readme-canvas-detail.png)

## FAQ

### Does the project require a backend?

No. The current core workflows run in the browser. Cloudflare Pages hosts the static site.

### Are uploaded source images sent to a server?

No. Image extraction runs locally in the browser. DrawStamp Studio does not configure a backend upload endpoint for the core editor workflow.

### Why can fonts look different on another computer?

Browsers can only use bundled fonts or fonts installed on the current operating system. The project bundles only the open-source Ma Shan Zheng font (SIL OFL 1.1). Commercial fonts such as STLiti are not distributed and are used only when installed locally; Lishu options fall back to Ma Shan Zheng otherwise.

### How do I contribute or report a bug?

Open a [GitHub Issue](https://github.com/fisher0627/DrawStamp_Studio/issues) with your browser, steps to reproduce, and a non-sensitive screenshot when possible. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Apache-2.0. See [LICENSE](LICENSE).

## SEO and measurement

Stamp fonts load on demand. The [extraction guide](https://wosp.cc.cd/en/extract-transparent-stamp) includes downloadable synthetic examples and direct tool links. Production uses Umami to track privacy-scoped product completion events; see [measurement definitions](docs/seo-measurement.md).
