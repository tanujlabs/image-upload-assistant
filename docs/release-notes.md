# Release Notes

## v1.0.0

### New Features

- Image editing with brightness, contrast, saturation, exposure, gamma, and sharpness sliders
- Free-form drag-to-crop and aspect-ratio crop presets (1:1, 4:3, 16:9)
- Image rotation (90, 180, 270 degrees) and horizontal/vertical flip
- Image resize and format conversion (PNG, JPEG, WEBP) with quality control
- EXIF metadata removal from images
- PDF compression with adjustable quality using page rasterization
- PDF page reordering and removal
- Real-time preview with debounced processing
- One-click reset to revert all edits
- Chrome extension popup with enable/disable toggle
- Paper theme with golden accents

### Improvements

- Pixel-level image processing for reliable slider adjustments across all browsers
- PDF compression uses PDF.js rendering and JPEG encoding for measurable file size reduction
- Shadow DOM isolation prevents style conflicts with host pages
- Debounced preview updates for smooth slider interaction

### Known Limitations

- The assistant button appears beside standard HTML file inputs. Websites with custom upload interfaces may not be compatible.
- PDF compression rasterizes pages to JPEG. Text in compressed PDFs is no longer selectable.
- Very large PDF files may take several seconds to process depending on page count and hardware.
- The extension is compatible with Chromium-based browsers (Chrome, Edge, Brave). Firefox and Safari are not currently supported.
- SVG input is detected but rasterized during processing.
