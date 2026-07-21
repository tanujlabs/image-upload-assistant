# Chrome Web Store Listing

## Short Description (132 characters max)

Edit, crop, compress, and convert images and PDFs before uploading. All processing happens locally in your browser. No uploads.

## Full Description

Image Upload Assistant adds a small editor button beside file input fields on any website. Click it to edit, optimize, and convert your files before uploading, without leaving the page.

### Why It Exists

Uploading images and PDFs often requires switching to a separate editor or waiting for server-side processing. Image Upload Assistant brings the editing tools directly to the upload point, saving time and preserving privacy.

### Features

**Image Editing**

- Crop with free-form drag or aspect-ratio presets (1:1, 4:3, 16:9)
- Adjust brightness, contrast, saturation, exposure, gamma, and sharpness
- Rotate 90, 180, or 270 degrees; flip horizontally or vertically
- Resize and convert between PNG, JPEG, and WEBP
- Remove EXIF metadata
- One-click reset

**PDF Tools**

- Compress PDF files with adjustable quality
- Reorder and remove pages

### Supported Formats

- **Input images:** PNG, JPEG, WEBP, SVG
- **Output images:** PNG, JPEG, WEBP
- **PDF:** Compression and page management

### Privacy

All processing happens locally in your browser. No file data is sent to any server. No tracking. No analytics. No account required.

### Compatibility

The extension works on most websites that use standard HTML file inputs. Compatibility depends on individual website implementations. Some sites with custom upload interfaces may not display the assistant button.

### Technical Details

- Manifest V3 Chrome extension
- Built with React 19, TypeScript, and Vite
- Uses pdf-lib, PDF.js, Pica, and JSZip for local processing
- Open source under the MIT License

---

## Store Listing Metadata

| Field | Value |
| --- | --- |
| Category | Productivity |
| Language | English |
| Keywords | image editor, pdf compressor, crop, resize, convert, browser extension, upload, privacy, local processing, file editor |
| Homepage | https://tanujlabs.com |
| Support URL | _[Add your support URL]_ |
| Support Email | _[Add your support email]_ |
| Privacy Policy URL | _[Add your privacy policy URL]_ |

---

## Permissions Justification

### storage

Required to persist the user's enable/disable preference. The extension stores a single boolean value. No file content or browsing data is stored.

### Content script on `<all_urls>`

Required to inject the assistant launcher button beside `<input type="file">` elements on pages the user visits. The content script runs at `document_idle` and only adds a small button next to file inputs. It does not read page content, make network requests, or modify page behavior beyond the launcher button.

The extension does not request `activeTab`, `scripting`, or explicit `host_permissions`.

---

## Screenshots

All screenshots should be 1280x800 pixels.

### Screenshot 1: Image Editing

- **Title:** Edit Images Before Uploading
- **Subtitle:** Crop, adjust, and convert with real-time preview
- **Layout:** Split view. Left side shows the image preview with crop selection overlay. Right side shows the slider controls panel.
- **Highlighted UI:** Brightness and contrast sliders with live values. Crop selection box with golden border.
- **Callouts:** "Real-time preview" pointing to the image area. "Adjust before upload" pointing to the sliders.
- **Background:** Paper/cream theme with golden accents.
- **Dimensions:** 1280x800

### Screenshot 2: PDF Tools

- **Title:** Compress and Manage PDFs
- **Subtitle:** Reduce file size and reorder pages locally
- **Layout:** Split view. Left side shows the PDF preview with file name. Right side shows the compression slider and size estimate.
- **Highlighted UI:** Compression slider at 70%. Size estimate showing original vs. output size with savings.
- **Callouts:** "Adjustable compression" pointing to the slider. "See exact output size" pointing to the estimate bar.
- **Background:** Paper/cream theme with golden accents.
- **Dimensions:** 1280x800

### Screenshot 3: Works Everywhere

- **Title:** Works On Any Website
- **Subtitle:** Assistant button appears beside file inputs
- **Layout:** Three browser windows side by side showing different websites (a form, a forum, a document portal) with the assistant button visible next to each file input.
- **Highlighted UI:** Small launcher button with the extension icon next to each file input field.
- **Callouts:** "Click to edit" pointing to the launcher button in each window.
- **Background:** White browser windows on a neutral background.
- **Dimensions:** 1280x800

### Screenshot 4: Upload Workflow

- **Title:** Edit, Then Upload
- **Subtitle:** From file selection to optimized upload in seconds
- **Layout:** Four-step flow shown left to right: (1) File input with launcher button, (2) Editor modal open with adjustments, (3) Processed result with size comparison, (4) File uploaded to the website.
- **Highlighted UI:** Each step numbered. The editor modal in step 2 shows active sliders. Step 3 shows the size reduction badge.
- **Callouts:** Step numbers 1-4 with short labels: "Select", "Edit", "Optimize", "Upload".
- **Background:** Paper/cream theme transitioning to a clean white.
- **Dimensions:** 1280x800

### Screenshot 5: Privacy

- **Title:** Your Files Never Leave the Browser
- **Subtitle:** All processing is local. No servers. No tracking.
- **Layout:** Centered editor modal with a shield icon overlay. Around the modal, text annotations explaining the privacy guarantees.
- **Highlighted UI:** Shield icon with checkmark. Footer text "Powered by TanujLabs".
- **Callouts:** "No uploads" / "No tracking" / "No analytics" arranged around the modal.
- **Background:** Paper/cream theme with a subtle privacy indicator.
- **Dimensions:** 1280x800

### Screenshot 6: Settings

- **Title:** Enable or Disable Anytime
- **Subtitle:** One toggle in the popup controls the assistant
- **Layout:** Chrome toolbar popup centered. Shows the extension icon, name, description, and a toggle switch set to "Enabled".
- **Highlighted UI:** Toggle switch in the enabled position. "Enabled" status text.
- **Callouts:** "Click the toolbar icon" pointing to the popup. "Toggle on or off" pointing to the switch.
- **Background:** Paper/cream theme with golden border on the popup.
- **Dimensions:** 1280x800

---

## Promotional Tile (440x280)

- **Dimensions:** 440x280 pixels
- **Style:** Dark background (#1a1a2e or similar deep navy)
- **Layout:** logo.png centered or left-aligned at 60-80px size. Extension name "Image Upload Assistant" below or beside the logo in white text. Short tagline: "Edit. Optimize. Upload." in muted gold (#c8a951).
- **Typography:** Clean sans-serif (Inter or system font). Title at 28-32px, tagline at 16-18px.
- **No stock photos.** Minimal design. Logo is the primary visual element.
- **Border:** Optional thin golden border (#c8a951) at 1-2px.

## Large Promotional Banner (1400x560)

- **Dimensions:** 1400x560 pixels
- **Style:** Clean, minimal. Light or dark background.
- **Layout:** logo.png on the left at 120-140px. Extension name and tagline centered or right-aligned. Three feature highlights in a row at the bottom: "Image Editing", "PDF Tools", "Local Processing".
- **Typography:** Title at 48-56px, tagline at 24-28px, feature labels at 18-20px. Sans-serif.
- **Color:** If dark background, use white text with gold (#c8a951) accents. If light, use dark text (#2a2520) with gold accents.
- **No stock photos.** No screenshots. Logo and text only.

---

## Store Icons

Use logo.png resized to the following dimensions. Do not modify the logo design. Maintain transparency.

| Size | Filename | Use |
| --- | --- | --- |
| 16x16 | icon16.png | Toolbar icon |
| 32x32 | icon32.png | Toolbar icon (retina) |
| 48x48 | icon48.png | Extensions page icon |
| 128x128 | icon128.png | Web Store listing icon |

The manifest.json already references logo.png for all sizes. For the Web Store submission, provide separate resized copies if required.
