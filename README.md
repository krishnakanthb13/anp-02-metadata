# Metadata Plugin

Get a dump of your Note Names, and their Tags. In various Formats and Methods, to cater best to your requirements — via either the `{Name_Tag}` prompt workflow or the interactive Web Embed Dashboard.

## Installation

1. **Create a Plugin Note**: Create a new note in Amplenote (e.g., named "Metadata Plugin").
2. **Setup Metadata Table**: At the very top of the note, create a table with the following rows:

| Field | Value |
| :--- | :--- |
| `name` | Metadata |
| `description` | Get a dump of your Note Names, and their Tags. In various Formats and Methods, to cater best to your requirements. |
| `icon` | account_tree |

3. **Insert Code Block**: Below the table, create a single JavaScript code block (type ` ```javascript `).
4. **Paste Compiled Code**: Copy the content from `build/metadata.compiled.js` and paste it inside that code block.
5. **Activate**: Go to **Account Settings** → **Plugins**, and select the note you just created.

## Usage

- **`{Name_Tag}`** (`insertText`): Prompts for optional tag/name/sort filters, insert/export target (`current_note`, `new_note`, `download_md`, `download_csv`, `download_txt`), and report format (table, names, tags, untitled, untagged, empty content, published URLs, raw data, and Amplenote group reports).
  - Generic vault-wide reports (`both_table`, `names_only`, `tags_only`, `raw_data`) require at least one filter or sort option.
  - Standalone group/special reports (e.g., `archived`, `untagged`, `taskLists`, `published_only`) can run directly with no extra filters.
- **`Open Metadata Dashboard`** (`appOption`): Prompts for Peek Viewer (Sidebar) or Full Embed (Dashboard), persists the last choice in settings, and opens the interactive dashboard with:
  - 8 curated themes (4 light + 4 dark) persisted to `localStorage`.
  - Collapsible 3-section left panel: keyword search (exact match & AND/OR/NOT), group filter (quick views + OR/AND/exclude), and hierarchical `/` tag tree filter (FREE/OR/AND + exclude subtags).
  - Horizontally scrollable multi-row note pill grid with tag hover popover and open-note icon.
  - IndexedDB base vault & lazy on-demand caching (volatile live-status groups fetched fresh).
  - Save to Note (table/list, current/new) and download as `.md`, `.json`, `.txt`, or `.csv`.
  - Keyboard shortcuts modal (`?`), preferences persistence, offline banner, and `prefers-reduced-motion` support.

## Architecture

The plugin is modularized for clean referencing and bundled into a single IIFE via `esbuild` (`node esbuild.js 02`):

```text
anp-02-metadata/
├── metadata.js                 ← Slim entry point (20 lines: plugin object wiring only)
└── lib/
    ├── main.js                 ← `{Name_Tag}` prompt flow, validation, and report orchestration
    ├── constants.js            ← FILTER_OPTIONS prompt schema
    ├── filters.js              ← Parallel tag queries, UUID Map dedupe, batched published URLs, Methods 1–3
    ├── formatter.js            ← Markdown/CSV output builders (csvCell, extractMarkdownLink) & appendSummary
    ├── actions.js              ← current_note / new_note (insertNoteContent) / MD, CSV, TXT download dispatcher
    ├── utils.js                ← Pure helpers (createMDLinkFromNoteHandle, generateFilename, parseTagsArray)
    ├── embedHandlers.js        ← openMetadataDashboard() & handleEmbedCall() (refreshNotes, navigateNote, saveToNote)
    ├── embed.js                ← Thin HTML document assembler exporting renderMetadataEmbed(app)
    └── embed/                  ← Modular embed assets + index.js barrel
        ├── index.js            ← Barrel re-exporting all embed modules
        ├── styles.js           ← CSS (8 themes, 131 custom properties, layout, modals, responsive, reduced-motion)
        ├── template.js         ← HTML body markup
        ├── scriptState.js      ← Constants, theme/group config, cache keys, and initial state
        ├── scriptCache.js      ← IndexedDB cache R/W, base/on-demand fetching, and group merging
        ├── scriptFilters.js    ← Keyword evaluator, hierarchical tag tree, group/tag modes & reset
        └── scriptUi.js         ← DOM helpers, notices, theme/sidebar, pill grid, popover, chips, exports, prefs, boot
```

See [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) for concise technical notes and [SECURITY.md](SECURITY.md) for full audit history.

## Quality & Verification Metrics

### Security Audit (2026-12-25)
- **🔴 Critical**: 0
- **🟡 Warning**: 1 (root repo dev-dependency advisories only; `npm audit --omit=dev` has **0** runtime vulnerabilities)
- **🟢 Passed**: 7 (no hardcoded secrets, no `eval`/`new Function`/`document.write`, no outbound `fetch`, `app.*` isolated from `lib/embed/*`, `footerTheme`/`footerSource` hardened with `textContent`, `navigateNote` encodes `uuid` and enforces `https:` URLs)

### Unit Test Summary (2026-12-25)
- **Test suites**: 7/7 passed ✅
- **Tests**: 47/47 passed ✅
- **Confidence score**: 9.5/10 (see [test/metadata.test.md](test/metadata.test.md))

### Build & Test Commands (from repo root)
```powershell
node esbuild.js 02
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-02-metadata/test" --verbose
```
