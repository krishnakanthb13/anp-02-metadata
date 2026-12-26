# Metadata Plugin

Get a dump of your Note Names, and their Tags. In various Formats and Methods, to cater best to your requirements — via either the `{Name_Tag}` prompt workflow or the interactive Web Embed Dashboard.

- **Install from Amplenote Plugin Directory**: https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF
- **Video Walkthrough (YouTube)**: https://youtu.be/6_ADsWS1ZK0

## Installation

1. **Create a Plugin Note**: Create a new note in Amplenote (e.g., named "Metadata Plugin").
2. **Setup Metadata Table**: At the very top of the note, create a table with the following rows:

| Field | Value |
| :--- | :--- |
| `name` | Metadata |
| `description` | Get a dump of your Note Names, and their Tags. In various Formats and Methods, to cater best to your requirements. |
| `icon` | account_tree |
| `setting` | Output Mode |
| `setting` | Last Embed View |

3. **Insert Code Block**: Below the table, create a single JavaScript code block (type ` ```javascript `).
4. **Paste Compiled Code**: Copy the content from `build/metadata.compiled.js` and paste it inside that code block.
5. **Activate**: Go to **Account Settings** → **Plugins**, and select the note you just created.

## Usage

- **`{Name_Tag}`** (`insertText`): Prompts for optional tag/name/sort filters, insert/export target (`current_note`, `new_note`, `download_md`, `download_csv`, `download_txt`), and report format (table, names, tags, untitled, untagged, empty content, published URLs, raw data, and Amplenote group reports).
  - Generic vault-wide reports (`both_table`, `names_only`, `tags_only`, `raw_data`) require at least one filter or sort option.
  - Standalone group/special reports (e.g., `archived`, `untagged`, `taskLists`, `published_only`) can run directly with no extra filters.
  - Tag filtering accepts a comma-separated string or an array (both Amplenote prompt shapes), deduplicates up to 10 tags, supports `^tag` negation, and is sent as one native Amplenote tag query.
  - Name filtering is applied client-side as a case-insensitive, name-only substring match for every report method.
  - `Sort by Tags` acts as the primary key and `Sort by Note Name` as the tiebreaker; group/undocumented reports honor the same sort options.
  - `Output Mode` (`bullet` or `sentence`) applies to all text destinations; sentence mode appends ` /` inside table cells and on body lines so Markdown tables stay valid.
  - `published_only` skips lookups for handles explicitly marked `published: false`, reports skipped/failed lookups, and chunks writes to stay under Amplenote's `insertNoteContent` character limits.
- **`Metadata Plugin Settings`** (`appOption`): Changes the persisted default list layout (`bullet` vs `sentence`) after first run.
- **`Open Metadata Dashboard`** (`appOption`): Prompts for Peek Viewer (Sidebar) or Full Embed (Dashboard), persists the last choice in settings, falls back to fullscreen when mobile sidebar is unavailable, and opens the interactive dashboard with:
  - 8 curated themes (4 light + 4 dark) persisted to `localStorage` with an early theme bootstrap to avoid theme flash.
  - Collapsible 3-section left panel: keyword search (exact match, quote-aware AND/OR/NOT with parentheses, precompiled per filter change), group filter (quick views + 2-column equal-width pill grid + OR/AND/exclude), and hierarchical `/` tag tree filter (FREE/OR/AND + exclude subtags), with keyboard-operable folders and ARIA states.
  - Horizontally scrollable multi-row note pill grid with tag hover popover, open-note icon, and accessible note-title buttons.
  - IndexedDB base vault & lazy on-demand caching (1-hour on-demand TTL, base-timestamp invalidation, stale-record cleanup, and live-status groups always fetched fresh).
  - Save to New Report Note (table/list) with timestamped report names, chunked writes, and a collapsed `### Report Details:` footer; download as `.md`, `.json`, `.txt`, or `.csv` with CSV BOM and Markdown escaping.
  - Error payloads from `refreshNotes` are surfaced as failures (never written as empty caches); request sequencing ignores stale responses and disables refresh while loading.
  - Keyboard shortcuts modal (`?`), preferences persistence, offline banner, and `prefers-reduced-motion` support.

## Architecture

The plugin is modularized for clean referencing and bundled into a single IIFE via `esbuild` (`node esbuild.js 02`):

```text
anp-02-metadata/
├── metadata.js                 ← Slim entry point (22 lines: plugin object wiring only)
└── lib/
    ├── main.js                 ← `{Name_Tag}` prompt flow, scalar/array normalization, validation, report orchestration
    ├── constants.js            ← Prompt schema, format/group/option allowlists, limits, URL/tag constants
    ├── markdown.js             ← Markdown escaping, URL/link helpers shared by server output paths
    ├── filters.js              ← Single native tag query, client-side name filter, shared sorting, bounded concurrency, Methods 1–3
    ├── formatter.js            ← Markdown/CSV output builders (escaping, legacy safety, summary labels)
    ├── actions.js              ← current_note / new_note (chunked inserts) / MD, CSV, TXT download dispatcher, sentence mode
    ├── utils.js                ← Pure helpers (tag normalization, chunking, filename, markdown link, error/prompt normalization)
    ├── embedHandlers.js        ← openMetadataDashboard(), openMetadataSettings(), handleEmbedCall() RPC validation & handlers
    ├── embed.js                ← HTML document assembler exporting renderMetadataEmbed(app) + early theme bootstrap
    └── embed/                  ← Modular embed assets + index.js barrel
        ├── index.js            ← Barrel re-exporting all embed modules
        ├── styles.js           ← CSS (8 themes, 2-column group pill grid, layout, modals, responsive, reduced-motion, focus states)
        ├── template.js         ← HTML body markup (accessible collapsible headers, Save to New Report Note menu, controls, modals, footer)
        ├── scriptState.js      ← Constants, theme/group config, cache keys/TTL, request sequence state
        ├── scriptCache.js      ← IndexedDB cache with error handling/cleanup, sequenced base/on-demand fetching, group merging
        ├── scriptFilters.js    ← Quote-aware keyword parser, hierarchical tag tree, group/tag modes, exclusion loading & reset
        └── scriptUi.js         ← DOM/escaping helpers, notices, theme/sidebar, pill grid, popover, chips, exports, prefs, boot
```

See [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) for concise technical notes and [SECURITY.md](SECURITY.md) for audit history.

## Quality & Verification Metrics

### Code Audit Remediation (2026-12-25)
- All findings from the `ds.md` audit (1 critical, 7 high, 23 medium, 14 low) were addressed.
- **🔴 Critical**: 0 open
- **🟡 Warning**: 1 (root repo dev-dependency advisories only; `npm audit --omit=dev` has **0** runtime vulnerabilities)
- **🟢 Passed**: 9 (no hardcoded secrets, no `eval`/`new Function`/`document.write`, no outbound `fetch`, static-only SVG `innerHTML`, `app.*` isolated from `lib/embed/*`, footer/theme hardened with `textContent`, `navigateNote` UUID encoding + HTTPS/Amplenote host allowlist, Markdown/CSV escaping, RPC format/type validation, error-payload cache protection, chunked 100k inserts, delayed blob URL revocation)

### Unit Test Summary (2026-12-25)
- **Test suites**: 9/9 passed ✅
- **Tests**: 125/125 passed ✅
- **Confidence score**: 9.6/10 (see [test/metadata.test.md](test/metadata.test.md))
- **Bundle**: `anp-02-metadata/build/metadata.compiled.js` — `177,495` bytes (IIFE, no `export default`)

### Build & Test Commands (from repo root)
```powershell
node esbuild.js 02
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-02-metadata/test" --verbose
```
