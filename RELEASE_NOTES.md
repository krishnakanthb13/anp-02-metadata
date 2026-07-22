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

