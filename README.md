# BugSnap QA

Least-privilege browser extension (Manifest V3) for QA and Frontend teams to capture user reproduction steps, console errors, failed `fetch`/`XHR` requests, and a tab screenshot—then export sanitized **Markdown**, **JSON**, or **Playwright** test drafts in one click.

## Features

- **On-demand recording:** Activates only when you click **Record Tab** (`activeTab` + `scripting`, no global `<all_urls>` injection).
- **Context capture:** Records clicks, `window.error` events, and failed `fetch`/`XHR` requests (`status >= 400` or network failures) with latency.
- **Screenshot & exports:** Captures the visible tab (`chrome.tabs.captureVisibleTab`) and exports:
  - **Markdown** issue report (ready for GitHub Issues, Jira, or Slack)
  - **Playwright** starter test (`@playwright/test`)
  - **JSON** full report download
- **100% local & sanitized:** Zero external servers or telemetry.

## Security & Privacy

- **Least-privilege permissions:** Uses only `activeTab`, `scripting`, and `storage`, with an explicit `content_security_policy` (`script-src 'self'; object-src 'self';`).
- **PII & secret redaction:** Sensitive inputs (`password`, `hidden`, `cc-*`), URL credentials, sensitive query parameters (`token`, `apiKey`, `secret`, `password`, etc.), emails, Bearer tokens, and JWTs are redacted before storage.
- **Strict boundary validation:** Cross-world messages (`MAIN` -> `ISOLATED` -> service worker) validate `event.source === window` and payload schemas before persistence.

## Architecture

```text
src/
├── background/index.ts   # MV3 service worker (message validation + chrome.storage.local)
├── content/index.ts      # Isolated-world listener (DOM clicks, window.error, postMessage bridge)
├── injected/pageHook.ts  # MAIN-world fetch/XHR hook injected on demand
├── core/
│   ├── formatter.ts      # Markdown, Playwright, and JSON report formatters
│   └── sanitizer.ts      # URL/text redaction and runtime message schema validation
├── popup/                # Extension popup UI
└── types/bugReport.ts    # Shared TypeScript interfaces
```

## Load in Chrome / Edge

1. Run `npm install && npm run build`.
2. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the `dist/` directory.

## Development

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run build
```
