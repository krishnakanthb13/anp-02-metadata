# Code Documentation — Metadata Plugin (`anp-02-metadata`)

Concise technical reference for the modular codebase. Build output is generated via `node esbuild.js 02` → `build/metadata.compiled.js` (IIFE-wrapped for Amplenote's plugin sandbox).

## Entry Point
- **`metadata.js`** (20 lines): Thin orchestrator exposing:
  - `insertText["Name_Tag"]` → `runMetadataPlugin` (`lib/main.js`)
  - `appOption["Open Metadata Dashboard"]` → `openMetadataDashboard` (`lib/embedHandlers.js`)
  - `renderEmbed(app)` → `renderMetadataEmbed(app)` (`lib/embed.js`)
  - `onEmbedCall(app, actionName, payload)` → `handleEmbedCall(app, actionName, payload)` (`lib/embedHandlers.js`)
  - `_createMDLinkFromNoteHandle` → `createMDLinkFromNoteHandle` (`lib/utils.js`)

## Core Plugin Modules (`lib/`)

| Module | Key Exports | Responsibility |
|---|---|---|
| `main.js` | `runMetadataPlugin(app)` | Prompts for first-run `Output Mode` preference and `FILTER_OPTIONS`, validates mandatory fields & `FILTER_REQUIRED_FORMATS`, computes exact `lineCount` directly from `publicResults.length` / `results.size`, appends summary, and invokes `handleAction`. |
| `constants.js` | `FILTER_OPTIONS` | Amplenote prompt input definitions for tags, name filter, sorting, insert/export target, and report format. |
| `filters.js` | `getNotes(app, inputs)` | Routes to Method 1 (`both_table`, `names_only`, `tags_only`, `published_only`, `raw_data`, `empty_names_only`, `empty_tags_only`), Method 2 (`empty_content_only`), or Method 3 (group queries). Uses shared `fetchDeduplicatedNotes()` (parallel per-tag `app.filterNotes` + `Map` UUID dedupe), `Set<string>` dedupe for `tags_only`, and bounded concurrency (`PUBLIC_URL_CONCURRENCY = 10`) for `published_only` `app.getNotePublicURL`. |
| `formatter.js` | `generateOutput()`, `appendSummary()` | Builds Markdown and CSV outputs using `csvCell()` and `extractMarkdownLink()`. Avoids broken links when `uuid` is missing in default list output. `appendSummary()` attaches collapsible `### Report Details:` metadata. |
| `actions.js` | `handleAction()` | Dispatches to `current_note` (`app.context.replaceSelection` with availability guard), `new_note` (`app.createNote` supporting string or `{ uuid }` handle + `app.insertNoteContent`), or file downloads (`download_md`, `download_csv`, `download_txt` via `Blob` + `URL.revokeObjectURL`). In `sentence` mode, appends ` /` only to body items before `### Report Details:` and skips Markdown table header/separator rows. |
| `utils.js` | `createMDLinkFromNoteHandle()`, `generateFilename()`, `parseTagsArray()` | Pure string/date/array helpers with zero `app.*` dependency. |
| `embedHandlers.js` | `openMetadataDashboard()`, `handleEmbedCall()` | Handles dashboard launch target prompt + persistence and embed RPC actions (`refreshNotes`, `navigateNote`, `saveToNote`). Uses internal `parseEmbedNoteItem()` and `formatSaveNoteText()` helpers, `try/catch` around all `app.*` calls, `encodeURIComponent(payload.uuid)`, and `https:` URL validation via `new URL()`. |
| `embed.js` | `renderMetadataEmbed(app)` | Thin assembler (43 lines) combining template literal exports from `lib/embed/index.js` into a standalone HTML document. |

## Embed Submodules (`lib/embed/`)

All modules export static template literal strings re-exported via `lib/embed/index.js`:

| Module | Export | Contents |
|---|---|---|
| `styles.js` | `EMBED_STYLES` | 8 themes, 131 CSS custom properties, layout, sidebar, pill grid, modals, `:hover`/`:focus`, `@media`, and `prefers-reduced-motion`. |
| `template.js` | `EMBED_TEMPLATE` | HTML body markup for topbar, offline banner, shortcuts modal, progress modal, sidebar, pill grid, footer, and tag popover. |
| `scriptState.js` | `EMBED_SCRIPT_STATE` | `THEMES`, `GROUP_CATEGORIES`, `ONDEMAND_LABELS`, IndexedDB/`localStorage` keys, `VOLATILE_GROUPS`, and mutable `state`. |
| `scriptCache.js` | `EMBED_SCRIPT_CACHE` | IndexedDB open/read/write (`base_vault_v2` and `ondemand_v2:*`), `fetchBaseVault`, `fetchOnDemand`, `combineGroupNoteSets`, `resolveLocalQuickGroup`, `applySelectedGroups`, `switchToBaseCache`. |
| `scriptFilters.js` | `EMBED_SCRIPT_FILTERS` | Keyword boolean evaluator (AND/OR/NOT + exact match), hierarchical `/` tag tree builder/renderer/matching, group/tag mode toggles, `refreshExcludedGroupUUIDs`, and `resetAllFilters`. Marked `/* eslint-disable no-useless-escape */` to preserve intentional regex escapes inside the template literal. |
| `scriptUi.js` | `EMBED_SCRIPT_UI` | Helpers, centered modal notice, theme cycling (using safe `textContent` for `footerTheme` & `footerSource`), sidebar toggle, pill grid rendering, tag popover, active chips, save/download menus, preferences persistence, offline banner, keyboard shortcuts, event wiring, and boot sequence. |

## Data Flows
1. **Legacy `{Name_Tag}` flow**: `metadata.js` → `runMetadataPlugin()` → `getNotes()` → `generateOutput()` → `appendSummary()` → `handleAction()`.
2. **Web Embed flow**: `metadata.js` → `openMetadataDashboard()` → `renderMetadataEmbed()` → client `<script>` communicates via `window.callAmplenotePlugin()` → `handleEmbedCall()`.
