# Privacy Policy

## Summary

Image Upload Assistant processes all files locally in your browser. No file data is transmitted to any server. No tracking, analytics, or personal data collection occurs.

## Data Handling

- **Files never leave the browser.** All image and PDF processing happens client-side using canvas, Web Workers, and JavaScript libraries bundled with the extension.
- **No network requests.** The extension does not send any data to any server at any time.
- **No tracking or analytics.** There are no analytics SDKs, tracking pixels, or telemetry.
- **No user account.** The extension does not require registration, login, or any form of identity.
- **No personal data collected.** The extension does not access, store, or transmit personal information.

## Storage

The extension uses the `chrome.storage` API to save a single boolean preference: whether the assistant is enabled or disabled. No file content or browsing data is stored.

## Permissions

| Permission | Use |
| --- | --- |
| `storage` | Persist the enable/disable toggle |
| Content script on all URLs | Inject the assistant launcher button beside file input elements |

Content scripts run at `document_idle` and only add a small button next to `<input type="file">` elements. They do not read page content, transmit data, or modify page behavior beyond adding the launcher.

## Third-Party Libraries

The extension bundles the following open-source libraries, all of which run locally:

- React (UI rendering)
- pdf-lib (PDF creation)
- PDF.js (PDF rendering)
- Pica (image resizing)
- JSZip (compression)

None of these libraries make network requests in the context of this extension.

## Future Features

If optional cloud-based features are added in the future, they will require explicit user consent before any data is transmitted. The current version has no cloud functionality.

## Contact

For privacy questions, contact [privacy@tanujlabs.com](mailto:privacy@tanujlabs.com).

## Changes

If this policy changes, the updated version will be posted in this repository and noted in the changelog.
