# Test Report — Metadata (`anp-02-metadata`)

**Date**: 2026-12-25 (Code Audit Remediation)
**Raw Log**: [metadata.test.log](metadata.test.log) | **Plaintext Summary**: [metadata.test.txt](metadata.test.txt)

| Metric | Result |
|:---|:---|
| Total test suites | 9 ✅ |
| Total tests | 124 |
| Passed | 124 ✅ |
| Failed | 0 |
| Skipped | 0 |
| Duration | ~7.8 s |
| Confidence Score | 9.6/10 |
| Regression Coverage | Yes |

## Suite Breakdown

| Suite | Tests | Status | Focus |
|:---|:---:|:---:|:---|
| `actions.test.js` | 13 | ✅ PASS | `current_note`, `new_note` chunked inserts, sentence mode (table-safe), blob revoke delay, selection-false handling, error guards |
| `embed.test.js` | 8 | ✅ PASS | Modular HTML/CSS/JS render, 8 themes, accessibility markers, early theme bootstrap, launcher, settings, `onEmbedCall` |
| `embedHandlers.test.js` | 28 | ✅ PASS | Dashboard/settings handlers, `refreshNotes` error/validation/skipped counts, navigate allowlist, saveToNote escaping/chunking/target integrity |
| `filters.test.js` | 16 | ✅ PASS | Native tag query/negation, client name filter, sort precedence/methods, published skips/failures, task markers, skipped counts |
| `formatter.test.js` | 14 | ✅ PASS | Markdown/CSV escaping, legacy crash fix, tags/publicURL fix, summary CSV escaping/labels/skipped |
| `main.test.js` | 9 | ✅ PASS | Scalar first-run preference, invalid stored mode re-prompt, array tags, format validation, failure alert correctness |
| `markdown.test.js` | 5 | ✅ PASS | Markdown escaping/link/URL helper unit coverage |
| `utils.test.js` | 21 | ✅ PASS | Tag normalization/chunking/filename/error/prompt helpers |
| `embedScript.test.js` | 10 | ✅ PASS | jsdom client script: error payloads, quoted keyword parser, exclusion/base transitions, local refresh, stale responses, caret insertion, ARIA, loading guard |

## Regression Verification Notes
- Audit critical C-01 verified: server error payloads cause error notices and never write cache/success state.
- High/medium fixes verified: first-run scalar prompt, array tags, local quick-view refresh, group exclusion transitions, excluded-chip removal, stale response ignore.
- Formatting/security fixes verified: Markdown/CSV escaping, legacy formatter crash, legacy published URL parsing, navigation host/path allowlist, RPC allowlists.
- Embed script syntax and regex escaping validated via generated-script check during build; bundle is newer than all sources.
- Zero source regressions: 9/9 suites, 124/124 tests passing.
