# Image Upload Assistant

![License](https://img.shields.io/badge/license-MIT-blue)
![Manifest](https://img.shields.io/badge/manifest-v3-green)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6)

A privacy-first Chrome extension for editing and optimizing images and PDFs locally before uploading. All processing happens in the browser. No file data is transmitted to any server.

## Features

**Image Editing**

- Brightness, contrast, saturation, exposure, gamma, and sharpness adjustments with real-time preview
- Free-form drag-to-crop or aspect-ratio presets (1:1, 4:3, 16:9)
- 90/180/270 degree rotation, horizontal and vertical flip
- Resize and format conversion (PNG, JPEG, WEBP) with quality control
- EXIF metadata removal
- One-click reset to original state

**PDF Tools**

- PDF compression with adjustable quality
- Page reordering and removal

## Screenshots

| Screenshot | Description |
| --- | --- |
| 1. Image Editing | Slider controls with live preview |
| 2. PDF Tools | Compression slider with size estimate |
| 3. Works Everywhere | Assistant button beside file inputs on various sites |
| 4. Upload Workflow | Edit-to-upload flow from start to finish |
| 5. Privacy | Local processing indicator |
| 6. Settings | Popup toggle with enable/disable switch |

Screenshots should be 1280x800 pixels.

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

## Loading the Unpacked Extension

1. Open `chrome://extensions` in Chrome or Edge
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `dist/` directory
5. The extension icon appears in the toolbar

## Permissions

| Permission | Reason |
| --- | --- |
| `storage` | Save user preferences (enable/disable toggle, format defaults) |
| `<all_urls>` (content script) | Inject the assistant button beside file inputs on any page the user visits |

The extension does not use `activeTab`, `scripting`, or `host_permissions`. Content scripts run at `document_idle` and only add a launcher button next to `<input type="file">` elements. No network requests are made.

## Privacy

- Files never leave the browser
- No tracking or analytics
- No user account required
- No personal data collected

See [PRIVACY.md](PRIVACY.md) for the full privacy policy.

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

## Folder Structure

```
src/
  content.tsx              Content script entry, shadow DOM setup
  extension/
    EditorModal.tsx        Modal wrapper with overlay and footer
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

MIT License. See [LICENSE](LICENSE) for full text.

Copyright (c) 2026 TanujLabs

## Credits

Built and maintained by [TanujLabs](https://tanujlabs.com).
