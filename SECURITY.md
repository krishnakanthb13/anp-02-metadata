# Security Audit — Metadata Plugin
**Date**: 2026-12-25 (Code Audit Remediation update)
**Auditor**: Agent

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 1 |
| 🟢 Passed   | 9 |

## Findings

### 🔴 Critical
- None.

### 🟡 Warning
- **Root dev-dependency advisories (`npm audit`)**: `npm audit --omit=dev` reports **0** runtime vulnerabilities. Full `npm audit` (root repo dev-dependencies not bundled into the plugin) reports `1` moderate and `4` high (`5` total, `0` critical). Left unchanged to keep changes scoped to `anp-02-metadata/`.

### 🟢 Passed
- No hardcoded secrets, API keys, tokens, or passwords found across `metadata.js`, `lib/*.js`, and `lib/embed/*.js`.
- No `eval()`, `new Function()`, `document.write()`, or `dangerouslySetInnerHTML` usage found in plugin code (the runtime execute path uses the existing plugin sandbox; tests only evaluate the generated embed script in jsdom).
- No outbound `fetch()` or `XMLHttpRequest` calls found.
- All `app.*` calls are isolated to `metadata.js` entry wiring, `lib/main.js`, `lib/actions.js`, `lib/filters.js`, and `lib/embedHandlers.js` (zero leaks into `lib/embed/*`).
- Zero runtime dependency vulnerabilities (`npm audit --omit=dev`).
- **RPC boundary validation**: `refreshNotes` validates `insertFormat` against the report-format allowlist and normalizes tags/name/sort inputs; `navigateNote` requires a string `uuid` or an HTTPS URL on `www.amplenote.com` under `/notes`; `saveToNote` normalizes/filters notes, escapes output, rejects empty/malformed payloads with an alert, and reports errors instead of throwing unhandled.
- **Navigation hardening**: `payload.uuid` is `encodeURIComponent`-encoded; `payload.url` is validated with `new URL()` for `https:`, host `www.amplenote.com`, and pathname `/notes`; plugin/new-note navigations encode IDs; `app.navigate` returning `false` is surfaced to the user.
- **Markdown output escaping**: note names/tags are escaped for table cells (`|`), link labels (`[`/`]`), delimiter rows, and URL closing parens across `formatter.js`, `embedHandlers.js` save text, and the embed download paths; `raw_data` fields are escaped; CSV summary lines use RFC-4180 quoting and downloads include a BOM.
- **Error/cache integrity**: client RPC paths check `res.error` before writing caches or showing success; request sequence tokens ignore stale responses; `saveToNote` no longer silently creates a new note when the current target is unavailable; large writes are chunked to stay under the documented `insertNoteContent` limit.
- **DOM hardening (unchanged)**: dynamic values use `textContent`/`createElement`; only two static hardcoded SVG `innerHTML` literals remain (`scriptUi.js`); `footerTheme`/`footerSource` remain safe.
- **Storage hardening**: `localStorage`/IndexedDB errors are caught/logged; IndexedDB `onblocked`/`onversionchange`/transaction errors are handled; stale/unknown cache records are purged; on-demand records are TTL/base-timestamp gated.

---

## Earlier Security Pass (2026-07-11, retained)
- No hardcoded secrets, no `eval()`, no `document.write`/dynamic `innerHTML` injections found.
- Root repository `npm audit` warnings were dev-dependency build tools only and not bundled into the plugin runtime.
- 2026-12-25 hardening from the modularization pass: replaced dynamic `footerTheme`/`footerSource` `innerHTML` with `textContent` + `createElement("strong")`; encoded `payload.uuid`; enforced HTTPS in `navigateNote` (now tightened further to the Amplenote host/path allowlist).
