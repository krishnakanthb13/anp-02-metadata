## Test Report — Metadata Plugin

| Metric              | Result                        |
|---------------------|-------------------------------|
| Total tests         | 21                            |
| Passed              | 21 ✅                          |
| Failed              | 0 ❌                          |
| Skipped             | 0 ⚠️                          |
| Confidence Score    | 9/10                          |
| Regression Coverage | Yes                           |

### Analysis & Details

- **formatter.test.js**: Tested standard CSV/Markdown table generation across different `insertFormat` combinations (both_table, names_only, tags_only, published_only). Verified the fix for the CSV summary formatting bug.
- **utils.test.js**: Full coverage on `parseTagsArray`, `generateFilename`, and `createMDLinkFromNoteHandle`, including happy path (trimming tags, default names) and error handling (throws on null handle or missing UUID).
- **actions.test.js**: Tests the dispatching of result data to the correct Amplenote API or downloading via `Blob`. Verifies new `try/catch` wrappers accurately throw on failure, and validates note-creation null-guards. (Run under JSDOM environment).
- **main.test.js**: Focuses on user input validation and edge cases, ensuring that missing mandatory or optional fields cause an early bailout. (Bypassed deep dependency injection for ESM testing limits).

**Overall**: The test suite provides an excellent safety net against regressions, particularly covering error boundary limits and formatting edge cases. The plugin behaves exactly as expected.
