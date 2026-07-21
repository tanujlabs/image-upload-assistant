# Image Upload Assistant

A privacy-first Chrome extension for editing and optimizing images and PDFs locally before uploading. All processing happens in the browser — no data is sent to any server.

## Features

- **Image Adjustments** — Brightness, contrast, saturation, exposure, gamma, and sharpness with real-time preview
- **Cropping** — Free-form drag-to-crop or aspect-ratio presets (1:1, 4:3, 16:9)
- **Rotation & Flip** — 90°/180°/270° rotation, horizontal and vertical flip
- **Resize & Convert** — PNG, JPEG, WEBP output with quality and dimension control
- **PDF Compression** — Reduce PDF file size with adjustable quality
- **PDF Page Management** — Reorder and remove individual pages
- **EXIF Removal** — Strip metadata from images
- **Reset** — One-click revert to original state

## Installation

```bash
npm install
```

## Development

```bash
npm run dev    # Start Vite dev server
npm run lint   # Run Oxlint
```

## Build

```bash
npm run build
```

Output is written to `dist/`.

## Loading the Extension

1. Open `chrome://extensions` in Chrome or Edge
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `dist/` directory
5. The extension icon appears in the toolbar

## Tech Stack

| Technology | Purpose |
| --- | --- |
| React 19 + TypeScript | UI framework and type safety |
| Vite 8 | Build tooling and dev server |
| Pica | High-quality canvas image resizing |
| pdf-lib | PDF manipulation |
| PDF.js | PDF rendering |
| JSZip | PDF compression |
| Oxlint | Linting |

## Project Structure

```
src/
  content.tsx              Content script entry, shadow DOM setup
  extension/
    ExtensionApp.tsx       Main app router (image vs PDF)
    ImageEditor.tsx        Image editor UI
    PdfEditor.tsx          PDF editor UI
    imageProcessing.ts     Pixel-level image processing pipeline
    pdfProcessing.ts       PDF compression and page manipulation
    types.ts               Shared TypeScript types
    styles.css             Base component styles
    theme.css              Paper/gold theme overrides
public/
  manifest.json            Chrome extension manifest (MV3)
  popup.html               Extension popup UI
```

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT License — see [LICENSE](LICENSE) for full text.

Copyright (c) 2026 TanujLabs

## Credits

Built and maintained by [TanujLabs](https://tanujlabs.com).
