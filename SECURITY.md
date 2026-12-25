# Security Audit — Metadata Plugin
**Date**: 2026-12-25
**Auditor**: Agent

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 1 |
| 🟢 Passed   | 7 |

## Findings

### 🔴 Critical
- None.

### 🟡 Warning
- **Root dev-dependency advisories (`npm audit`)**: `npm audit --omit=dev` reports **0** runtime vulnerabilities. Full `npm audit` (root repo dev-dependencies not bundled into the plugin) reports `1` moderate and `4` high (`5` total, `0` critical). Left unchanged to keep changes scoped to `anp-02-metadata/`.

### 🟢 Passed
- No hardcoded secrets, API keys, tokens, or passwords found across `metadata.js`, `lib/*.js`, and `lib/embed/*.js`.
- No `eval()`, `new Function()`, `document.write()`, or `dangerouslySetInnerHTML` usage found.
- No outbound `fetch()` or `XMLHttpRequest` calls found.
- All `app.*` calls are isolated to `metadata.js` entry wiring, `lib/main.js`, `lib/actions.js`, `lib/filters.js`, and `lib/embedHandlers.js` (zero leaks into `lib/embed/*`).
- Zero runtime dependency vulnerabilities (`npm audit --omit=dev`).
- **Hardened (2026-12-25)**: Replaced dynamic `innerHTML` assignments in `lib/embed/scriptUi.js` (`footerTheme`, `footerSource`) with safe `textContent` + `createElement("strong")` (remaining 2 `innerHTML` calls are strictly hardcoded static SVG icon literals).
- **Hardened (2026-12-25)**: `navigateNote` in `lib/embedHandlers.js` now encodes `payload.uuid` with `encodeURIComponent()` and validates `payload.url` uses `https:` via `new URL()` before calling `app.navigate()`.

---

# Security Audit — Metadata Plugin
**Date**: 2026-07-11
**Auditor**: Antigravity

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 0 |
| 🟢 Passed   | 4 |

## Findings

### 🔴 Critical
- None.

### 🟡 Warning
- None (The root repository contains `npm audit` warnings for build tools like `flatted`, `form-data`, `picomatch`, and `ws`, but these are dev-dependencies that are not bundled into this plugin's runtime code).

### 🟢 Passed
- No hardcoded secrets found.
- No `eval()` usage found.
- No `document.write` or `innerHTML` injections found.
- No string concatenation templates vulnerable to XSS into Amplenote API parameters found.
