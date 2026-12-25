# Test Report — Metadata (`anp-02-metadata`)

**Date**: 2026-12-25  
**Raw Log**: [metadata.test.log](metadata.test.log) | **Plaintext Summary**: [metadata.test.txt](metadata.test.txt)

| Metric | Result |
|:---|:---|
| Total test suites | 7 ✅ |
| Total tests | 47 |
| Passed | 47 ✅ |
| Failed | 0 |
| Skipped | 0 |
| Duration | 9.946 s |
| Confidence Score | 9.5/10 |
| Regression Coverage | Yes |

## Suite Breakdown

| Suite | Tests | Status | Focus |
|:---|:---:|:---:|:---|
| `actions.test.js` | 9 | ✅ PASS | `current_note`, `new_note` (`insertNoteContent`, string & `{ uuid }`), `sentence` mode safety, downloads, error guards |
| `embed.test.js` | 6 | ✅ PASS | Complete modular HTML/CSS/JS embed rendering, 8 themes, controls, modals, launcher & `onEmbedCall` |
| `embedHandlers.test.js` | 9 | ✅ PASS | `openMetadataDashboard`, `refreshNotes` error resilience, `navigateNote` UUID encoding & HTTPS-only security check |
| `filters.test.js` | 5 | ✅ PASS | `tags_only` dedupe & natural sort, UUID dedupe across tags, batched `published_only`, `empty_content_only`, Method 3 group filtering |
| `formatter.test.js` | 6 | ✅ PASS | Table/CSV/list formatting, empty sets, missing-UUID link safety, `appendSummary` |
| `main.test.js` | 4 | ✅ PASS | Cancel/mandatory/filter validation, standalone group report & `lineCount: 0` on empty results |
| `utils.test.js` | 8 | ✅ PASS | `createMDLinkFromNoteHandle`, `generateFilename`, `parseTagsArray` |

## Regression Verification Notes
- Legacy `insertText` fixes verified: `app.insertNoteContent`, `{ uuid }` handle support, `sentence` mode preserving table headers and summary bullets, `tags_only` deduplication, `lineCount: 0`, standalone group queries, and safe missing-UUID formatting.
- Security hardening verified: `encodeURIComponent` on `payload.uuid` and `https:` protocol enforcement on `payload.url` in `navigateNote`.
- Zero source regressions introduced by modularization, refactoring, prettifying, or security hardening.
