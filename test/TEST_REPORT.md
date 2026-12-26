## Test Report — Metadata Plugin (`anp-02-metadata`)

**Date**: 2026-12-25 (Code Audit Remediation)
**Details**: See [metadata.test.md](metadata.test.md) | [metadata.test.txt](metadata.test.txt) | [metadata.test.log](metadata.test.log)

| Metric              | Result |
|---------------------|--------|
| Total test suites   | 9 ✅   |
| Total tests         | 125    |
| Passed              | 125 ✅ |
| Failed              | 0 ❌   |
| Skipped             | 0 ⚠️   |
| Confidence Score    | 9.6/10 |
| Regression Coverage | Yes    |

### Analysis & Details

- **actions.test.js (13 tests)**: Verifies `current_note`, `new_note` (`insertNoteContent` string/`{ uuid }` returns + >100k chunking), sentence mode applied to all text destinations with table-cell-safe `/` placement, delayed blob URL revocation, `replaceSelection === false` failure, missing `replaceSelection` guard, and unsupported `insertOption` errors.
- **embed.test.js (8 tests)**: Verifies complete HTML/CSS/JS assembly, 8 themes, controls, accessible sidebar buttons, early theme bootstrap, escaping helpers, launcher, settings appOption, and `onEmbedCall`.
- **embedHandlers.test.js (28 tests)**: Verifies dashboard launch (scalar/array prompt, empty/invalid cancel, mobile `openSidebarEmbed === false` fallback), settings persistence, `refreshNotes` error payloads/skippedCount/format allowlist/tag normalization, `navigateNote` UUID encoding + HTTPS + Amplenote host/path allowlist + boolean result alerts, `saveToNote` escaping, chunking, malformed/legacy payloads, empty payloads, target-new timestamped note, and no silent current→new fallback.
- **filters.test.js (16 tests)**: Verifies single native tag query with negation/arrays, client-side name filtering, tag-primary/name-secondary sorting, Methods 2/3 sort options, non-mutation, `published_only` batching + skipped failures + `published: false` skips, tolerant task-section markers, unreadable-note counts, group reports, unsupported format rejection, and timestamp forwarding.
- **formatter.test.js (14 tests)**: Verifies Markdown/CSV output across formats, empty sets, missing-UUID links, legacy string crash safety, legacy tags/publicURL parsing, Markdown escaping (pipes/brackets/newlines/URLs), raw_data delimiting, and summary CSV escaping/labels/skipped counts.
- **main.test.js (9 tests)**: Verifies prompt cancellation, mandatory/filter/format validation, standalone group reports, scalar first-run `sentence` output mode, invalid stored mode re-prompt, array tag input, and no false success alert when selection replacement fails.
- **markdown.test.js (5 tests)**: Verifies inline sanitization, link-label escaping, table/delimited escaping, URL paren escaping, and note URL/link builders.
- **utils.test.js (21 tests)**: Verifies escaped note links, local-clock filenames, tag normalization (string/array/dedupe/`#`/`^`/10 cap), chunk splitting, error/prompt/name normalization.
- **embedScript.test.js (11 jsdom tests)**: Verifies client script behavior: refresh error does not persist success timestamp; mode boot renders pills; quote-aware keyword parsing (quoted OR/AND, unquoted OR); excluding active group returns to filtered base; excluded-chip removal reappears notes; local quick-view refresh calls base vault not invalid group; on-demand errors preserve active notes; operator insertion at caret 0; collapsible header ARIA; refresh ignored while loading; stale out-of-order responses ignored; excluded-group error notice stays visible when switching back to base view.

**Overall**: All 9 suites (125/125 tests) pass after the Code Audit Remediation pass (C-01, H-01–H-07, M/L findings fixed and regression-tested).
