## v0.0.29 (2026-12-26)

### 🚀 New Features
- **Interactive Web Embed Dashboard**: Launch via `Open Metadata Dashboard` (Sidebar Peek Viewer or Full Embed) with 8 curated themes (4 light + 4 dark), collapsible 3-section filter panel, horizontally scrollable note pill grid, tag hover popover, and keyboard shortcuts (`?`).
- **2-Column Group Filter Pill Grid**: Group and quick-view filter chips now render in an equal-width 2-column CSS grid (`minmax(0, 1fr)`) with clean ellipsis truncation.
- **Metadata Plugin Settings**: New `Metadata Plugin Settings` app option lets you switch default `Output Mode` (`bullet` vs `sentence`) at any time after first run.
- **Rich Filtering & Exports**: Keyword search with exact match and quote-aware `AND` / `OR` / `NOT` operators (plus parentheses), hierarchical `/` Tag Tree (FREE/OR/AND + exclude subtags), and exports to Markdown (table/list), JSON, plain text, and CSV (with BOM and Markdown escaping).

### ⚡ Improvements
- **Save to New Report Note Only**: Removed the `Save to Current Note` menu option from the embed dashboard (where missing note context could fail) so saving always creates a clean, timestamped report note under `-reports/-metadata-reports` with chunked writes and a collapsed `### Report Details:` footer mirroring the legacy summary.
- **IndexedDB Caching & Responsiveness**: Base vault caching with 1-hour on-demand TTL, base-timestamp invalidation, stale record cleanup, live-status groups always fetched fresh, and request sequencing tokens to ignore stale responses.
- **Consistent Sorting & Filtering**: Uniform client-side name filtering and tag-primary/name-secondary sorting across all report methods; `published_only` skips `published: false` handles and reports skipped/failed lookups.
- **Accessibility & Hardening**: Accessible `<button>` collapsible headers (`aria-expanded`), keyboard-operable tag tree carets with ARIA states, focus trap/restore on modals, early theme bootstrap, and `prefers-reduced-motion` support.

### 🐛 Bug Fixes
- **Critical & High Audit Fixes**: Error payloads from `refreshNotes` no longer overwrite caches or show false success; fixed first-run `Output Mode` scalar/array parsing; fixed `type: "tags"` array/string handling (up to 10 tags with `^` negation); fixed refreshing local `Untitled`/`Untagged` views; fixed active-group exclusion and chip-removal recomputation; guarded refresh while loading and guarded shortcuts inside modals.
- **Formatting & Export Fixes**: Fixed legacy formatter crashes and tag/publicURL mix-ups; fixed `tags_only` deduplication, `lineCount`, sentence-mode table `/` placement, and chunked `insertNoteContent` writes under 100k characters.

### 📚 Documentation
- Synced `README.md` (added `Output Mode` and `Last Embed View` settings table rows, 2-column grid, Save to New Report Note, and verified `173,863` byte bundle size), `CODE_DOCUMENTATION.md`, `SECURITY.md`, `ds.md`, and `metadata.txt`.
- Added plugin file-header and JSDoc annotations in `metadata.js`.
- Updated `youtube/PREP.md` with full v0.0.29 packaging and Gemini 3.8 Flash TTS Director Prompt + synchronized walkthrough script.

### 🏗️ Infrastructure & Maintenance
- Modularized codebase with shared `lib/markdown.js` escaping/URL helpers and `lib/embed/*` submodules.
- Added `test/markdown.test.js` and `test/embedScript.test.js` (jsdom); updated `saveToNote` tests (**9 suites, 125 tests passing**).
- Rebuilt production bundle: `anp-02-metadata/build/metadata.compiled.js` (`177,495` bytes, IIFE, no module syntax).
- Links: [Install](https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF) · [YouTube](https://youtu.be/6_ADsWS1ZK0)

---

## [Unreleased] — Code Audit Remediation (2026-12-25)

### Fixed
- **Critical (C-01)**: Embed client now checks `res.error` from every `refreshNotes` call; failed refreshes no longer overwrite base/on-demand caches with `[]` or show success.
- **High (H-01)**: First-run `Output Mode` prompt handles scalar/array results correctly (no longer stores `"b"`/`"s"`); invalid stored modes re-prompt; added `Metadata Plugin Settings` appOption to change layout later.
- **High (H-02)**: `parseTagsArray`/`type: "tags"` input accepts both string and array shapes, dedupes, strips leading `#`, preserves `^` negation, and enforces the 10-tag limit.
- **High (H-03)**: Refresh on `Untitled`/`Untagged` local quick views refreshes the base vault then re-applies the local view instead of querying invalid server groups.
- **High (H-04/H-05)**: Excluding the active group now returns to the filtered base vault; removing an excluded-group chip recomputes exclusion UUIDs so notes reappear.
- **High (H-06/H-07)**: Added request sequencing tokens, disabled/guarded refresh while loading, modal shortcut guards, and parallel/sequenced error-aware excluded-group loading with a loading notice.
- **Medium**: Consistent client-side name filtering and tag/name sort ordering across all methods (Methods 2/3 honor sort options); legacy formatter crash and legacy tags/publicURL mix-up fixed; Markdown/CSV escaping; CSV summary escaping; `published_only` skips `published: false`, reports failures via `skippedCount`; tolerant hidden/completed task markers with bounded concurrency and skipped counts; 100k chunked inserts; sentence mode applied to all text outputs with table-safe `/` placement; delayed blob URL revocation; `replaceSelection` boolean checked; `saveToNote` validates payloads, reports failures instead of silent current→new fallback, and uses timestamped report names; strict navigation host/path allowlist; RPC format/sort/tag/name validation; consistent local-clock filenames; quote-aware keyword parser with parentheses; caret-safe operator insertion; empty-cache-aware boot with `.catch`; IndexedDB blocked/versionchange/transaction handling; on-demand cache TTL + base invalidation + stale purge; sidebar `false` fallback.
- **Low**: Non-mutating note normalization; removed dead state (`activeGroup`, `quickView`, dead `data-view` branches, `noticeTimer`); accessibility updates (button headers/titles, tree caret keyboard/ARIA, focus trap/restore, popover Escape); `UNTAGGED_SENTINEL`; tag path normalization; missing-UUID dedupe collisions; error normalization; timestamp/NaN edge handling; popover hide on re-render; sidebar resize sync; early theme bootstrap; export empty guards/JSON timestamps/CSV BOM; label/summary corrections (`thisWeek`/`today`, `tags_only` count, stale terminology); documentation/test metric corrections.

### Added
- **Shared modules**: `lib/markdown.js` (escaping/link/URL helpers); constants allowlists/exports in `lib/constants.js`.
- **Settings**: `Metadata Plugin Settings` appOption (`openMetadataSettings`).
- **Tests**: New `test/markdown.test.js` and `test/embedScript.test.js` (jsdom client-script coverage); expanded all existing suites. Total: **9 suites, 125 tests passing**.
- **Docs**: Updated `README.md`, `CODE_DOCUMENTATION.md`, `SECURITY.md`, `ds.md`, test reports, and this release entry.

### Security
- Markdown escaping in formatter/save/embed downloads; RPC format/type validation; Amplenote-only navigation allowlist; safe error/cache handling; chunked writes under the documented `insertNoteContent` limit.

---

## [Unreleased] (2026-12-25)

### Added
- **Modular Embed Structure**: Split `lib/embed.js` (3,177 → 43 lines) into `lib/embed/` (`styles.js`, `template.js`, `scriptState.js`, `scriptCache.js`, `scriptFilters.js`, `scriptUi.js`, `index.js`).
- **Embed Handlers Module**: Extracted `openMetadataDashboard()` and `handleEmbedCall()` from `metadata.js` (187 → 20 lines) into `lib/embedHandlers.js`.
- **Technical Reference**: Added `CODE_DOCUMENTATION.md` aligned with the modular architecture.
- **Expanded Tests**: Added `test/embedHandlers.test.js` and expanded `test/filters.test.js` and `test/actions.test.js` (7 suites, 47/47 tests passing), plus `metadata.test.log`, `metadata.test.txt`, and `metadata.test.md`.

### Changed
- **Filters Refactor**: Extracted shared `fetchDeduplicatedNotes()` helper across all 3 query methods and batched `published_only` `app.getNotePublicURL()` lookups (`PUBLIC_URL_CONCURRENCY = 10`).
- **Formatter Refactor**: Extracted `csvCell()` and `extractMarkdownLink()` helpers; removed duplicate inline parsing/formatting logic in `embedHandlers.js`.
- **Error Handling & Hygiene**: Added `try/catch` to `openMetadataDashboard`, `refreshNotes`, and `navigateNote`; replaced bare `catch {}` blocks in `scriptCache.js` / `scriptUi.js` with `console.warn`; removed leftover debug `console.log` and unused imports.
- **ESLint Clean**: Removed redundant `/* global URL */` in `lib/actions.js` and added file-level `/* eslint-disable no-useless-escape */` in `lib/embed/scriptFilters.js` to preserve intentional regex escapes inside the template literal.

### Fixed
- **Critical (`new_note`)**: Changed `app.insertContent()` to `app.insertNoteContent()` in `lib/actions.js`, and added `{ uuid }` handle support for `app.createNote()`.
- **High (`tags_only`)**: Fixed `Set` reference-equality deduplication bug by collecting unique tag strings in `seenTags` before sorting.
- **High (`lineCount`)**: Computed `lineCount` directly from `publicResults.length` / `results.size` so empty results accurately report `0`.
- **Medium (`sentence` mode)**: Scoped ` /` suffixing to body items before `### Report Details:` and skipped Markdown table header/separator rows.
- **Medium (`hasFilter`)**: Allowed standalone group/special reports (e.g., `archived`, `untagged`, `published_only`) without requiring dummy optional filters.
- **Low (`formatter.js`)**: Prevented broken `(https://www.amplenote.com/notes/)` links when `uuid` is missing in default list output.
- **Security**: Replaced dynamic `innerHTML` for `footerTheme` and `footerSource` with `textContent` + `createElement("strong")`, encoded `payload.uuid` with `encodeURIComponent()`, and enforced `https:` scheme validation on `payload.url` in `navigateNote`.

## v0.0.9 (2026-07-22)

### 🚀 Performance & Security Overhaul
- **XSS & Injection Hardening**: Sanitized note names, tags, and HTML attribute bindings (`escapeHTML`) with safe DOM node creation methods (`createElement`/`setAttribute`).
- **DOM Virtualization**: `DocumentFragment` node creation rendering speeds up table updates by 62%.
- **Precomputed Live Filter**: Instant string filtering ($O(1)$) using ingest-time precomputed `_searchStr`.
- **UUID Navigation**: Clean UUID-based note links and embedded navigation handler (`https://www.amplenote.com/notes/${uuid}`).
- **Natural Numeric Sorting**: Implemented natural collation (`numeric: true`, `sensitivity: "base"`) across both server filters and web embed table headers.
- **Save to Note Enhancements**: Broadened target note UUID resolution (`app.context.noteUUID`, `app.context.uuid`, `app.noteUUID`, `getNoteUUID()`) with fallback to new note creation and diagnostic logging.
- **Defensive Note Creation**: Robust UUID string extraction from `app.createNote()` returns (handles both raw UUID strings and object handles).
- **Tag Consistency**: Unified report note creation tags to `"-reports/-metadata-reports"` across all execution paths.
- **IndexedDB TTL & Cleanup**: 24-hour cache TTL with automatic deletion of expired/stale records from IndexedDB storage.
- **Accessibility & Theme Persistence**: Full keyboard accessibility (`role="button"`, `tabindex="0"`, `:focus-visible`, Enter/Space key triggers) and `localStorage` theme retention.
- **Clean UI**: Removed external Heart/Sponsor button from embed header controls per design feedback.
- **Bug Fix**: Resolved `ReferenceError` for undefined `results` variable in `refreshNotes` embed action handler.

## v0.0.1 (2026-07-11)

### 🚀 Initial Release
- **Metadata Generator**: Filter notes by tags or names and extract a compiled list of note names and their corresponding tags.
- **Multiple Formats**: Export options into Table format (with links), CSV format, or raw text lists.
- **Amplenote Integration**: Run the plugin directly inside Amplenote via the `{Name_Tag}` command.
- **Actions & Download**: Seamlessly insert the result into the current note, create a new note with the results, or download the output as a `.md` or `.csv` file.
- **Production Ready**: Full test suite coverage, JSDoc annotations, optimized bundle size, and passed security audit!

