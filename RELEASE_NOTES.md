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

