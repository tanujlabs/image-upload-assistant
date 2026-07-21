# FAQ

### How does it work?

Image Upload Assistant injects a small launcher button next to file input fields on web pages. Click the button to open the editor modal, make your adjustments, and the processed file is placed back into the file input for upload. All processing happens locally in your browser.

### Does it upload my files?

No. Files never leave your browser. All image and PDF processing happens client-side using JavaScript libraries bundled with the extension. No file data is transmitted to any server at any time.

### Is it free?

Yes. Image Upload Assistant is open source and released under the MIT License. You are free to use, modify, and distribute it.

### Does it support PDFs?

Yes. The extension can compress PDF files with an adjustable quality slider and reorder or remove individual pages. PDF compression works by rasterizing each page and re-encoding it as a JPEG image inside a new PDF.

### Why doesn't it work on some websites?

The assistant button is injected beside standard HTML `<input type="file">` elements. Some websites use custom upload interfaces (drag-and-drop zones, Flash-based uploaders, or JavaScript-only file handling) that do not include standard file inputs. In these cases, the assistant button will not appear. Compatibility depends on the individual website's implementation.

### What permissions are required?

The extension requests two permissions:

- **storage** - to save your enable/disable preference
- **Content script access on all URLs** - to inject the launcher button beside file inputs on pages you visit

No other permissions are used. The extension does not make network requests, access browsing history, or read page content beyond detecting file input elements.
