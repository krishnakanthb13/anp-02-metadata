# Code Documentation — Metadata Plugin (`anp-02-metadata`)

Concise technical reference for the modular codebase. Build output is generated via `node esbuild.js 02` → `build/metadata.compiled.js` (IIFE-wrapped for Amplenote's plugin sandbox).

## Entry Point
- **`metadata.js`** (22 lines): Thin orchestrator exposing:
  - `insertText["Name_Tag"]` → `runMetadataPlugin` (`lib/main.js`)
  - `appOption["Open Metadata Dashboard"]` → `openMetadataDashboard` (`lib/embedHandlers.js`)
  - `appOption["Metadata Plugin Settings"]` → `openMetadataSettings` (`lib/embedHandlers.js`)
  - `renderEmbed(app)` → `renderMetadataEmbed(app)` (`lib/embed.js`)
  - `onEmbedCall(app, actionName, payload)` → `handleEmbedCall(app, actionName, payload)` (`lib/embedHandlers.js`)
  - `_createMDLinkFromNoteHandle` → `createMDLinkFromNoteHandle` (`lib/utils.js`)

## Core Plugin Modules (`lib/`)

| Module | Key Exports | Responsibility |
|---|---|---|
| `main.js` | `runMetadataPlugin(app)` | Normalizes scalar/array prompt results (first-run `Output Mode` + `type: "tags"` arrays), validates output mode, insert/export option, report format, and `FILTER_REQUIRED_FORMATS`, normalizes tags/name/sort values, computes exact `lineCount` from `publicResults.length` / `results.size`, appends skipped-read counts, and invokes `handleAction`. |
| `constants.js` | `FILTER_OPTIONS`, `REPORT_FORMAT_OPTIONS`, `VALID_REPORT_FORMATS`, `METHOD1_FORMATS`, `METHOD2_FORMATS`, `GROUP_VALUES`, `FILTER_REQUIRED_FORMATS`, `OUTPUT_MODES`, `VALID_SORT_VALUES`, `VALID_INSERT_OPTIONS`, `TAG_INPUT_LIMIT`, `MAX_NOTE_CONTENT_LENGTH`, URL/tag defaults | Single source of truth for prompt schema, allowlists, limits, and shared constants. `thisWeek`/`today` labels reflect Amplenote's updated/edited semantics. |
| `markdown.js` | `sanitizeInlineText()`, `escapeLinkLabel()`, `escapeTableCell()`, `escapeDelimitedField()`, `formatMarkdownUrl()`, `buildNoteUrl()`, `formatNoteLink()` | Shared Markdown escaping and link/URL helpers used by formatter, save formatting, and embedded link construction. |
| `filters.js` | `getNotes(app, inputs)` | Validates `insertFormat` against allowlists; routes Method 1 (`both_table`, `names_only`, `tags_only`, `published_only`, `raw_data`, `empty_names_only`, `empty_tags_only`), Method 2 (`empty_content_only`), or Method 3 (group values). Uses one native comma-separated `app.filterNotes({ tag, group })` query (supports `^` negation), UUID-safe dedupe, uniform client-side name filtering, shared tag-primary/name-secondary sorting, non-mutating note normalization, bounded `getNotePublicURL` concurrency with `published: false` skips, bounded `getNoteContent` concurrency with tolerant line-anchored task markers, and returns `{ results, publicResults, skippedCount }`. |
| `formatter.js` | `generateOutput()`, `appendSummary()` | Builds Markdown and CSV outputs with Markdown escaping, safe legacy parsing (no split crash, no tag/publicURL mix-up), format-aware summary labels (`Number of tags` for `tags_only`), skipped-count reporting, and RFC-4180 CSV escaping for summary lines. |
| `actions.js` | `handleAction()` | Validates `insertOption`; applies sentence mode to all text destinations with `/` inserted inside table cells to keep tables valid; dispatches `current_note` (`app.context.replaceSelection` checked for `false`), `new_note` (chunked `insertNoteContent` under `MAX_NOTE_CONTENT_LENGTH`), or downloads (`download_md`/`csv`/`txt` via `Blob` with delayed `URL.revokeObjectURL`). |
| `utils.js` | `createMDLinkFromNoteHandle()`, `generateFilename()`, `parseTagsArray()`, `splitIntoChunks()`, `normalizeError()`, `resolvePromptScalar()`, `normalizeNameFilter()`, `normalizeNoteName()` | Pure helpers: tag input normalization (string/array, trim, dedupe, `#` strip, `^` preserve, cap 10), line-aware chunking, consistent local-clock filenames, escaped links, prompt/error normalization. |
| `embedHandlers.js` | `openMetadataDashboard()`, `openMetadataSettings()`, `handleEmbedCall()` | Dashboard launcher (scalar/array prompt, target validation, sidebar→fullscreen fallback, encoded navigation) and settings updater. RPC handlers validate format/sort/tag/name payloads, normalize legacy/structured notes, preserve `publicURL`, reject malformed input via caught errors, enforce HTTPS + `https://www.amplenote.com/notes` allowlist, chunk saves, always save embed reports to a new timestamped report note (`Save to Current Note` removed), and return normalized errors/skipped counts. |
| `embed.js` | `renderMetadataEmbed(app)` | Assembles template/CSS/script strings into a standalone HTML document and injects an early theme bootstrap from `localStorage`. |

## Embed Submodules (`lib/embed/`)

All modules export static template literal strings re-exported via `lib/embed/index.js`:

| Module | Export | Contents |
|---|---|---|
| `styles.js` | `EMBED_STYLES` | 8 themes, CSS custom properties, layout, sidebar, 2-column equal-width group filter pill grid (`.chip-wrap` / `.filter-chip` with ellipsis truncation), pill grid, modals, `:hover`/`:focus-visible`, button resets for accessible headers/titles, disabled states, `@media`, and `prefers-reduced-motion`. |
| `template.js` | `EMBED_TEMPLATE` | HTML body markup for topbar, `Save to New Report Note` menu (table/list), offline banner, shortcuts modal, progress modal, sidebar (accessible collapsible `<button>` headers with `aria-expanded`), pill grid, footer, and tag popover. |
| `scriptState.js` | `EMBED_SCRIPT_STATE` | `THEMES`, `GROUP_CATEGORIES`, `ONDEMAND_LABELS`, `VALID_SORT_BY`, `UNTAGGED_SENTINEL`, cache keys (`CACHE_VERSION = 4`), `ONDEMAND_CACHE_TTL_MS` (1h), `VOLATILE_GROUPS`, and mutable `state` (`excludedGroupUUIDs`, `requestSeq`, `excludedSeq`, `isLoading`). |
| `scriptCache.js` | `EMBED_SCRIPT_CACHE` | IndexedDB open (`onblocked`, `onversionchange`, transaction error handling), stale-version/key purge, base cache read/write, on-demand cache with TTL + base-timestamp validation, on-demand clear on base refresh, request-sequenced `fetchBaseVault`/`fetchOnDemand` (checks `res.error`, ignores stale responses), group combination without missing-UUID collisions, and cached/local quick-group resolution. |
| `scriptFilters.js` | `EMBED_SCRIPT_FILTERS` | Quote-aware keyword tokenizer/parser (and/or/not, parentheses, quoted operators treated literally, precompiled predicate), hierarchical `/` tag tree with normalized paths, keyboard-operable caret + ARIA level/expanded, tag/group mode toggles, race-safe parallel `refreshExcludedGroupUUIDs` (error-aware, sequenced, loading notice), corrected exclude/base-cache transitions, and filter reset. |
| `scriptUi.js` | `EMBED_SCRIPT_UI` | Escaping/DOM helpers, notices (focus restoration + focus trap + dismissible loading), themes, sidebar resize sync, overlay-combined filtering with precompiled keyword matcher, accessible pill title buttons, tag popover, active chips with refreshed exclusion removal, guarded refresh orchestration, caret-safe operator insertion, save/download guards with escaped Markdown/JSON/timestamps/CSV BOM, validated prefs, shortcut guarding, and hardened boot (`Array.isArray(cached.notes)`, finite timestamps, `.catch`). |

## Data Flows
1. **Legacy `{Name_Tag}` flow**: `metadata.js` → `runMetadataPlugin()` → `getNotes()` → `generateOutput()` → `appendSummary()` → `handleAction()`.
2. **Web Embed flow**: `metadata.js` → `openMetadataDashboard()` → `renderMetadataEmbed()` → client `<script>` communicates via `window.callAmplenotePlugin()` → `handleEmbedCall()`.
3. **Settings flow**: `metadata.js` → `openMetadataSettings()` → persists `Output Mode` via `app.setSetting()`.
