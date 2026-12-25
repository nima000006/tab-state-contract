# Tab State Contract

A local TypeScript and Playwright lab for reasoning about **mock** sessionStorage state across two tabs and two origins. It runs on 127.0.0.1 only and never collects credentials, tokens, cookies, or any real login/session data.

## Why this matters

A test can accidentally keep reading the wrong Page even when the expected state matches. The test helper checks the origin, the explicit fixture label, and the marker. In the negative control the wrong tab has the **same marker** as the correct tab; the contract still fails on its label. Another negative control catches the wrong origin despite matching label and marker.

The label comes from the test fixture's URL; it is not a trusted browser ID or a security control. In a real test, use an explicitly acquired Page object and check URL plus the expected observable state.

## Run locally

Requires Node.js 20+ and npm.

```sh
npm ci
npx playwright install chromium
npm test
npm start
```

Open [Origin A](http://127.0.0.1:41791/) or [Origin B](http://127.0.0.1:41792/). In the demo, set a marker, open a new same-origin tab, reload either tab, and navigate across the two origins. Only the fixed literals `alpha` and `beta` are written; each origin/tab combination maintains its own demo state. Stop the local server with Ctrl+C.

Change both ports with environment variables `PORT_A` and `PORT_B` if necessary. To use an already installed compatible Chromium binary, set `CHROMIUM_EXECUTABLE`.

## Test matrix

- Independently opened same-origin tabs isolate markers.
- Reload and clear affect only the targeted tab.
- Navigating within one tab across origins preserves separate origin namespaces.
- Wrong tab and wrong origin are explicitly rejected, even with matching marker.
- Fresh Playwright context created from storageState does not restore sessionStorage.
- The demo's opener-free new-tab link avoids copying the opener's initial sessionStorage.
- Responsive checks at 1440, 390 and 320 px: no document overflow, external requests or page errors.

Tests use ordinary Chromium and controlled synthetic state. The independent-tab behavior is not a claim about all popup flows: a window with an opener can receive an initial copy of its opener's sessionStorage. The project does not implement authentication, test secrets, capture browser credentials, test session replay, or restore sessionStorage. It is not a reproduction or fix of any upstream Playwright issue. Actual browser versions, results and limitations are listed below.

## References

- [Playwright authentication, including sessionStorage note](https://playwright.dev/docs/auth#session-storage)
- [Playwright Pages](https://playwright.dev/docs/pages)
- [MDN sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage)
- Related discussions: [Playwright #38682](https://github.com/microsoft/playwright/issues/38682), [#31108](https://github.com/microsoft/playwright/issues/31108).

Implementation, tests, and documentation developed with AI assistance.

## Verification (25 December 2026)

- Node 24.24.0, npm 11.21.3, TypeScript 5.9.3, and Playwright 1.65.2.
- Linux Chromium 158.0.8127.0 (locally available Chromium executable).
- Build passed; 9/9 focused tests passed. The two identity negative controls threw the expected mismatch, and all 3 viewport checks found no horizontal overflow, unexpected network request, or page error.
- Firefox, WebKit, actual Windows/mobile browsers, and production login flows were not tested.
