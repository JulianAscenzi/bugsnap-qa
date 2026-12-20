# BugSnap QA

Browser extension (Manifest V3) for QA and Frontend teams to capture user steps, console errors, and environment context, then export team-ready **Markdown** bug reports or **Playwright** test drafts in one click.

## Security & Privacy

- **100% local processing:** No telemetry, analytics, or external servers.
- **Least-privilege permissions:** Uses `activeTab`, `scripting`, and `storage` only when the user clicks **Record Tab**.
- **PII & secret redaction:** Sensitive inputs (`password`, `hidden`, `cc-*`), URL credentials, sensitive query parameters, emails, Bearer tokens, and JWTs are redacted before storage.

## Development

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run build
```

Load the `dist/` directory in Chrome/Edge via `chrome://extensions` with **Developer mode** enabled.
