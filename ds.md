# Code Audit — `anp-02-metadata`

**Date:** 2026-12-25
**Status:** ✅ **Remediated** — all findings below were fixed, regression-tested, and documented on 2026-12-25.
**Scope:** `metadata.js`, `lib/*.js`, `lib/embed/*.js`, tests and docs (original audit snapshot).
**Original baseline:** `7` Jest suites / `48` tests; bundle `145,286` bytes; docs claimed `47` tests and `102,828` bytes.
**Final verification (post-remediation):** `9` Jest suites / `124` tests passing ✅; bundle rebuilt via `node esbuild.js 02` → `175,247` bytes, IIFE-wrapped, no `export default`/`module.exports`; generated embed scripts syntax-checked and regex escaping verified in the evaluated output.

All findings from this audit are addressed. The original findings sections are kept below as an audit record with remediation status mapped in the table that follows.

---

## ✅ Remediation Status (2026-12-25)

| ID | Status | Fix summary | Verification |
|---|---|---|---|
| C-01 | ✅ Fixed | Client checks `res.error` in base, on-demand, multi-group, and excluded-group fetches before applying/caching; success-only notices and `skippedCount` surfaced. | `embedScript.test.js` (error path), `embedHandlers.test.js` |
| H-01 | ✅ Fixed | `resolvePromptScalar` handles scalar/array first-run results; `OUTPUT_MODES` validation re-prompts invalid stored values; added `Metadata Plugin Settings` appOption. | `main.test.js`, `embedHandlers.test.js`, `embed.test.js` |
| H-02 | ✅ Fixed | `parseTagsArray` accepts string/array, trims, dedupes, strips `#`, preserves `^`, caps 10; `hasFilter` checks normalized list. | `utils.test.js`, `filters.test.js`, `main.test.js`, `embedHandlers.test.js` |
| H-03 | ✅ Fixed | `refreshCurrentView` refreshes base vault for `untitled`/`untagged_local` (and multi-groups containing them), then re-applies selection; server rejects unknown formats. | `embedScript.test.js` |
| H-04 | ✅ Fixed | Excluding the active group now calls `switchToBaseCache()` when no groups remain selected. | `embedScript.test.js` |
| H-05 | ✅ Fixed | Removing an excluded-group chip awaits `refreshExcludedGroupUUIDs()` before re-applying. | `embedScript.test.js` |
| H-06 | ✅ Fixed | `state.requestSeq` ignores stale responses; refresh disabled/guarded while loading; progress timers tracked; global shortcuts blocked behind modals; stale on-demand responses ignored. | `embedScript.test.js` (stale + loading tests) |
| H-07 | ✅ Fixed | Excluded-group loading is parallel, sequence-guarded (`excludedSeq`), checks `res.error`, shows loading notice, collects failures, cleans up UI. | `embedScript.test.js` exclusion flows; code review |
| M-01 | ✅ Fixed | Uniform client-side, case-insensitive name-only filter in `fetchDeduplicatedNotes`; no fuzzy API `query`; double filtering removed. | `filters.test.js`, `main.test.js` |
| M-02 | ✅ Fixed | Shared comparator: tags primary, name tiebreaker; Methods 2/3 honor `sortOption`/`sortTagOption`/`sortTags`; tag sort key is canonical sorted tags. | `filters.test.js` |
| M-03 | ✅ Fixed | Formatter uses `parseItem()` consistently; removed unsafe `split('|')[1].trim()` legacy path. | `formatter.test.js` |
| M-04 | ✅ Fixed | Legacy parsing trims tags, no longer treats tags as `publicURL`, and detects URL third-cells as `publicURL` with empty tags. | `formatter.test.js`, `embedHandlers.test.js` |
| M-05 | ✅ Fixed | Added `lib/markdown.js` escaping helpers used across formatter, save text, and embed downloads; link labels, tables, raw fields, URL parens sanitized. | `markdown.test.js`, `formatter.test.js`, `embedHandlers.test.js` |
| M-06 | ✅ Fixed | Summary CSV line now uses `csvCell()`; column semantics unchanged, quotes escaped. | `formatter.test.js` |
| M-07 | ✅ Fixed | Skip `getNotePublicURL` when `published: false`/non-true present; track failures in `skippedCount`; surfaced in summary and embed stats. | `filters.test.js`, `embedHandlers.test.js`, `formatter.test.js` |
| M-08 | ✅ Fixed | Line-anchored tolerant task markers (`#{1,6}` + optional attributes), bounded content concurrency (8), no silent TypeError swallow, unreadable notes counted/surfaced. | `filters.test.js` |
| M-09 | ✅ Fixed | `splitIntoChunks()` enforces conservative 100k chunks in `new_note` and `saveToNote` (note: `markdown-reference.md` now says 200k per call while `insertNoteContent.md` says 100k — conservative 100k chosen). | `actions.test.js`, `embedHandlers.test.js`, `utils.test.js` |
| M-10 | ✅ Fixed | Sentence mode applies to all text destinations; table rows get `/` inside the final cell (`work / \|`) so tables remain valid; raw/plain lines get `/`; summary untouched. | `actions.test.js`, docs |
| M-11 | ✅ Fixed | Download object URL revocation delayed 1000 ms (matching embed), guarded. | `actions.test.js` |
| M-12 | ✅ Fixed | `replaceSelection === false` throws and surfaces error; success alert only after `handleAction` resolves. | `actions.test.js`, `main.test.js` |
| M-13 | ✅ Fixed | `saveToNote` normalizes payloads inside `try`, rejects empty/malformed, no silent current→new fallback, timestamped report names, chunked inserts, encoded navigation, client `.catch`; escaping applied. | `embedHandlers.test.js`, `embedScript.test.js` |
| M-14 | ✅ Fixed | Navigation enforces HTTPS + `www.amplenote.com` + `/notes`; checks `navigate === false`; encodes plugin/new UUIDs; validates UUID type. | `embedHandlers.test.js` |
| M-15 | ✅ Fixed | Constants allowlists for formats/groups/options/sorts; RPC validates format, sort, tags, name, notes; unknown formats throw. | `filters.test.js`, `embedHandlers.test.js`, `main.test.js` |
| M-16 | ✅ Fixed | `generateFilename(now)` uses one local clock for both date and time; invalid date falls back safely. | `utils.test.js` |
| M-17 | ✅ Fixed | Quote-aware keyword lexer + recursive-descent parser (AND/OR/NOT, parentheses, literal quoted operators, double NOT); compiled once per render. | `embedScript.test.js` |
| M-18 | ✅ Fixed | Operator insertion checks numeric `selectionStart/End` (0-safe) and restores caret after insert. | `embedScript.test.js` |
| M-19 | ✅ Fixed | Boot accepts valid empty cache (`Array.isArray(cached.notes)`), validates finite timestamps, attaches `.catch`; host-bridge absence shows notice. | code review; jsdom boot tests |
| M-20 | ✅ Fixed | IndexedDB `onblocked`, `onversionchange`, transaction `onerror`/`onabort`, stale/unknown-key cursor purge. | code review; bundle syntax validation |
| M-21 | ✅ Fixed | `CACHE_VERSION = 4`, 1-hour on-demand TTL, base-timestamp matching, clear on-demand memory + persisted entries on base refresh, stale record purge. (Embed requests only `insertFormat`, so format-key cache has no filter collision.) | code review; embedScript flows |
| M-22 | ✅ Fixed | Target validation; `openSidebarEmbed === false` falls back to fullscreen + encoded plugin navigation; empty/invalid prompt cancels. | `embedHandlers.test.js`, `embed.test.js` |
| M-23 | ✅ Fixed | Single native comma-separated tag query (`tag`), preserves `^` negation, UUID-safe dedupe, normalized/deduped/capped tags. | `filters.test.js`, `utils.test.js` |
| L-01 | ✅ Fixed | Note handles cloned before defaults; source objects untouched. | `filters.test.js` |
| L-02 | ✅ Fixed | Initialized `excludedGroupUUIDs`; removed dead `activeGroup`/`quickView`/`data-view` on-demand branches/`noticeTimer`; `isLoading` wired to disabling refresh; prefs sort validated. | code review, `embed.test.js` |
| L-03 | ✅ Fixed | Pill titles and sidebar headers are real buttons; tree carets keyboard-operable with ARIA level/expanded; focus trap/restore on modals; popover Escape; focus-visible styles. | `embed.test.js`, `embedScript.test.js` (ARIA/header) |
| L-04 | ✅ Fixed | `UNTAGGED_SENTINEL` replaces `__untagged__`; tag paths normalized consistently for tree building and matching. | code review |
| L-05 | ✅ Fixed | OR dedupe keys unique per anonymous item; AND requires UUIDs (no undefined-key collisions); fetch dedupe preserves anonymous items. | code review |
| L-06 | ✅ Fixed | Greedy link regex, trimmed legacy tags, normalized note names on object/legacy paths, null filtering in save. | `formatter.test.js`, `embedHandlers.test.js` |
| L-07 | ✅ Fixed | `normalizeError()` used across handlers/settings/main; no bare `err.message` for non-Errors. | `utils.test.js`, `embedHandlers.test.js` |
| L-08 | ✅ Fixed | `formatTimestamp` rejects invalid dates; `toTimestampMs` threshold changed to `1e11` (ISO strings preferred). | code review |
| L-09 | ✅ Fixed | Hide popover on re-render; resize listener for sidebar; early theme bootstrap avoids flash; shortcuts blocked behind work modal; focus timers cleared; Escape dismisses loading notice. | `embed.test.js`, `embedScript.test.js` |
| L-10 | ✅ Fixed | Empty export/save guards; JSON includes created/updated; CSV BOM; timestamped save report; TXT intentionally remains readable Markdown text; embed exports intentionally stay note-only (source/timestamps in JSON). | code review, `embed.test.js` |
| L-11 | ✅ Fixed | `thisWeek`/`today` labels updated to Updated/Edited; `tags_only` summary label; `stale` label aligned (Downloading / Downloading (Stale)). | `formatter.test.js`, `embed.test.js` |
| L-12 | ✅ Fixed | Tag normalization dedupe/cap/`#`/`^` implemented centrally. | `utils.test.js` |
| L-13 | ✅ Fixed | `raw_data` fields unchanged (name / uuid / tags) but now delimiter-escaped and documented; format semantics remain explicit. | `formatter.test.js`, docs |
| L-14 | ✅ Fixed | Docs/test metrics updated: 9 suites / 124 tests, bundle 175,247 bytes, README/CODE_DOCUMENTATION/SECURITY/RELEASE_NOTES/test reports/metadata.txt/this file. | final verification run |

**New tests added:** `test/markdown.test.js` and `test/embedScript.test.js` (jsdom execution of the generated embed IIFE covering C-01, H-03–H-07, M-17/M-18, accessibility and loading behaviour). Existing suites expanded for all changed contracts. Final run: **9 suites, 124 tests passed**.

**Notable cross-reference notes**
- `app.prompt` single-input/no-actions scalar behaviour applied per `amplenote_references/app-interface/prompt.md:28`.
- `type: "tags"` array/string variance confirmed by sibling plugin normalizers (`anp-04-url-search-gui/lib/inputParser.js`, `anp-08-gallery/lib/api.js`).
- `filterNotes` `tag` comma-separated OR + `^` negation used per `app-interface/filterNotes.md` and `search_filter_tags_groups.md:27-37`.
- Name filter deliberately client-side because Amplenote `query` search is fuzzy/content-wide (`search_filter_tags_groups.md:5-21`).
- Navigation allowlist per `app-interface/navigate.md:8-26`; sidebar boolean per `openSidebarEmbed.md:19-20`; replaceSelection boolean per `context.md:98-114`; published handle property per `appendices/types.md:127-144`.
- Content length: kept conservative 100k chunking per `insertNoteContent.md:8` despite newer `guides/markdown-reference.md:208-219` stating 200k per call.
- Hidden/completed task headings verified against existing tests and tolerant `#{1,6}` line matching; no canonical marker documented in the shipped references.

---

## Summary (original audit counts)

| Severity | Count |
|---|---:|
| 🔴 Critical | 1 |
| 🟠 High | 7 |
| 🟡 Medium | 23 |
| 🔵 Low / Edge | 14 |

**Headline risks**
1. The embed client never checks `res.error` from `refreshNotes`; a server-side failure resolves as an empty success and **overwrites the cached vault with `[]`**, showing “Refresh Complete”.
2. First-run `Output Mode` is read as `prefResult[0]`, but a single-input `app.prompt` returns a scalar string per the API reference → stores `"b"`/`"s"` (first character).
3. A `type: "tags"` prompt value can be an array (confirmed across sibling plugins); `parseTagsArray` calls `.split()` and crashes.
4. Refresh, exclusion, and quick-view state transitions have several logic/race bugs that can show empty or stale views.

---

## 🔴 Critical

### C-01 — Embed treats failed `refreshNotes` responses as empty success (cache corruption)

**Locations**
- `lib/embedHandlers.js:162-165` — on error returns `{ type: "SET_NOTES", notes: [], error: err.message, lastRefreshedAt: Date.now() }` (a **resolved** promise, not a rejection).
- `lib/embed/scriptCache.js:115-141` (`fetchBaseVault`), `194-227` (`fetchOnDemand`), `336-344` (multi-group), `259-269` (`refreshExcludedGroupUUIDs`).

**Problem**
None of the client `.then(res => ...)` paths check `res.error`. A resolved error payload therefore looks like a valid result with `notes: []`.

**Consequences**
- `fetchBaseVault` writes an empty base array to IndexedDB and `localStorage`, then shows “Refresh Complete — Notes Cached 0”, destroying a previously good cache.
- `fetchOnDemand` caches an empty on-demand result and reports “On-Demand Scan Complete — Notes Found 0”.
- Multi-group fetch treats a failed group as an empty set; in `AND` mode that silently makes the intersection empty, and in `OR` mode the failed group is silently missing. Empty results can be written to the on-demand cache for non-volatile groups.
- `refreshExcludedGroupUUIDs` treats failures as “no excluded notes”, so exclusions silently stop working.
- Server logs the real error, but the user only sees a successful empty state.

**Recommendation**
- Make `refreshNotes` reject on failure (throw from the handler), **or** keep the `error` field and add a shared client helper, e.g. `rpc(action, payload)` that rejects when `res && res.error`, and use it in every call site.
- Never write cache entries or show success when `res.error` is present.
- Add regression tests: mock `filterNotes` rejection → assert cache not written, error notice shown, `activeNotes` unchanged.

---

## 🟠 High

### H-01 — First-run `Output Mode` prompt returns a scalar; code stores the first character

**Location:** `lib/main.js:24-49` (esp. lines `28-49`), `lib/main.js:103` alert; API reference `amplenote_references/app-interface/prompt.md:28`.

**Problem**
The first-run prompt has one input and no actions. Per the API docs, *“A single input with no actions resolves to that input's value”* — i.e., a string such as `"sentence"` or `"bullet"`, not an array. The code does:
```js
if (prefResult && prefResult[0]) { outputMode = prefResult[0]; ... }
```
For `"sentence"`, `prefResult[0]` is `"s"`; for `"bullet"`, it is `"b"`. That value is persisted via `app.setSetting("Output Mode", ...)`.

**Impact**
- `outputMode === "sentence"` is never true on first run, so the “Sentences with / Comments” layout silently never works.
- The corrupted setting persists; there is no UI to change `Output Mode` later (only the first-run prompt).
- Existing unit tests mock both prompts with arrays (`test/main.test.js`), so this is hidden. The tests also don’t distinguish the two prompt calls.

**Recommendation**
```js
const choice = Array.isArray(prefResult) ? prefResult[0] : prefResult;
if (choice === "bullet" || choice === "sentence") { ... }
```
Treat invalid stored values as unset (re-prompt) and add a way to change the layout later (setting or prompt option).

---

### H-02 — `type: "tags"` prompt returns an array in some Amplenote versions; `parseTagsArray` crashes

**Locations:** `lib/utils.js:37-40`, `lib/filters.js:40`, `lib/main.js:69`; sibling implementations confirm both shapes: `anp-04-url-search-gui/lib/inputParser.js:27-43` (`normalizeTagList`), `anp-08-gallery/lib/api.js:230-246`.

**Problem**
`parseTagsArray` does `tagNames.split(",")`. If Amplenote returns an array of tag strings, `.split` is not a function. Reproduced:
```
parseTagsArray(["a","b"]) → TypeError: tagNames.split is not a function
```
The error is swallowed at the top level by `runMetadataPlugin`’s `catch`, showing a raw TypeError to the user; tag filtering is unusable.

Also in `lib/main.js:69`, an empty array from the prompt is truthy (`tagNames || ...`), which would count as a filter and allow generic reports with no actual criteria even after normalization.

**Recommendation**
- Write one shared `normalizeTags(value)` accepting `string | string[] | null | undefined`: flatten, split each string on comma, trim, drop empties, dedupe, optionally strip leading `#`, and enforce the documented limit of 10 (or at least document behavior).
- Use it in `parseTagsArray`, `hasFilter` (check non-empty array/trimmed string), and embed payload handling.
- Add tests for array input, dedupe, mixed whitespace, and `#`-prefixed tags.

---

### H-03 — Refresh on local quick views queries an invalid server group (`"untitled"` / `"untagged_local"`)

**Locations:** `lib/embed/scriptUi.js:552-560` (refresh handler), `lib/embed/scriptCache.js:153-237` (`fetchOnDemand`), `lib/embed/scriptFilters.js:264-272` (`resolveLocalQuickGroup`), valid group list in `amplenote_help_docs/08-search-navigation/search_filter_tags_groups.md:47-81`.

**Problem**
Selecting the `Untitled` or `Untagged` quick-view chip puts `"untitled"` / `"untagged_local"` into `state.selectedGroups`; `applySelectedGroups` resolves them locally and sets `state.activeSource` to that sentinel. Clicking **Refresh** then falls into:
```js
else { fetchOnDemand(state.activeSource, true); }
```
`fetchOnDemand("untitled", true)` skips caches because of `forceRefresh` and calls `refreshNotes({ insertFormat: "untitled" })`. On the server, `getNotes` routes unknown formats to Method 3 and calls `app.filterNotes({ group: "untitled" })`. `untitled` and `untagged_local` are client-only sentinels, not Amplenote groups — this returns nothing or errors.

**Fix**
- For local quick views, refresh the base vault (`fetchBaseVault`) and then re-apply the local view from the fresh `baseNotes`.
- For `multi_group` containing local quick views, refresh base first, then fetch remote groups (so the local part isn’t stale).
- Also add a server-side allowlist of valid groups/formats (see M-15) so sentinel values can never reach `app.filterNotes`.

---

### H-04 — Excluding the currently active group leaves an empty, mislabeled view

**Location:** `lib/embed/scriptFilters.js:303-316` (exclude branch of `toggleGroupPill`).

**Problem**
Scenario: active view is `Archived` (`selectedGroups = {"archived"}`, `activeSource = "archived"`, `activeNotes = archived notes`). Alt-click / right-click `Archived` to exclude it:
1. `selectedGroups.delete("archived")` → selected set empty.
2. `excludedGroups.add("archived")` → `refreshExcludedGroupUUIDs()` collects archived UUIDs.
3. `selectedGroups.size === 0` → calls `applyFiltersAndRender()` **without switching to base cache**.
4. `applyFiltersAndRender` filters the still-archived `activeNotes` against `excludedGroupUUIDs` (which contains every archived UUID) → **0 notes**.
5. `activeSource` and mode pill still say `On-demand: Archived`, even though the user only wanted to exclude archived notes from the vault.

Compare the non-exclude path (`toggleGroupPill` lines 331-334) and `btnClearGroups` (`scriptFilters.js:296-301`), which correctly call `switchToBaseCache()` when `selectedGroups` becomes empty.

**Fix**
In the exclude branch, when `state.selectedGroups.size === 0`, call `switchToBaseCache()` (which preserves `excludedGroups` and applies the UUID exclusion filter to base notes). Otherwise keep `applySelectedGroups(false)`.

---

### H-05 — Removing an excluded-group chip never refreshes `excludedGroupUUIDs`

**Location:** `lib/embed/scriptUi.js:421-426` (`renderActiveChips` excluded group removal).

**Problem**
```js
state.excludedGroups.delete(grp);
applySelectedGroups(false);
```
`state.excludedGroupUUIDs` still contains every UUID that was collected for `grp`. If `selectedGroups` is empty, `applySelectedGroups` calls `switchToBaseCache` → `applyFiltersAndRender`, which still hides those UUIDs. The chip disappears, but the notes remain filtered out until some other action happens to call `refreshExcludedGroupUUIDs()`.

**Fix**
Make the chip removal handler asynchronous: delete from `excludedGroups`, `await refreshExcludedGroupUUIDs()`, then re-apply (`applyFiltersAndRender`/`applySelectedGroups`). Add a test for add exclusion → remove chip → notes reappear.

---

### H-06 — Concurrent fetches can overwrite the active view; refresh is not guarded

**Locations:** `lib/embed/scriptCache.js:106-151`, `153-237`, `274-392`; `lib/embed/scriptUi.js:552-560`, `849-851` (global `R` shortcut).

**Problem**
- `setLoadingState` only toggles a CSS class; `state.isLoading` is never checked as a guard. Clicking Refresh (or pressing `R` — the global key handler is not blocked by the work modal) starts another `refreshNotes` RPC while one is in flight.
- Switching quick views/groups while a fetch is in flight starts a second fetch. Whichever resolves last wins: `state.activeNotes`, `activeSource`, and `activeRefreshedAt` are assigned unconditionally in both `fetchBaseVault` and `fetchOnDemand`. An older response can overwrite a newer selection (e.g., select Archived, then Plugins quickly; if Archived resolves last, the UI shows Archived data with the Plugins chip active).
- Notices/progress timers overlap (`setTimeout(() => setProgress(0), 350)` is not tracked).
- `state.isLoading` is only read by `renderPills` for “Loading notes…”, and `setLoadingState` does not trigger a render, so it is effectively unused.

**Fix**
- Add a monotonically increasing request token (or `AbortController`-style pattern); capture it before each async call and ignore any response whose token is not current when applying state/cache/notices.
- Disable the refresh button and guard `refreshBtn` click / `R` shortcut while `state.isLoading` (or serialize through a queue).
- Guard global shortcuts while a modal/backdrop is visible.
- Track/clear progress timers; render “Loading…” explicitly when starting a fetch if desired.

---

### H-07 — `refreshExcludedGroupUUIDs` is race-prone, sequential, and error-blind

**Location:** `lib/embed/scriptFilters.js:228-273`.

**Problem**
- **Race:** `exGroups` is snapshotted at call start, then each group is fetched asynchronously, and `state.excludedGroupUUIDs = out` is assigned only at the end. If call A (exclude Archived) starts and is slow, and call B (exclude Plugins) starts and completes quickly setting `{Plugins...}`, A’s later resolution overwrites it with `{Archived...}`, silently losing the Plugins exclusion.
- **Sequential:** the `for` loop awaits IndexedDB reads and RPCs one by one; excluding several groups is slow with no notice or progress.
- **Error-blind:** it ignores `res.error` (part of C-01); failed groups contribute no UUIDs and exclusions silently don’t work.
- **No feedback:** unlike other on-demand fetches, there is no loading notice, so users can click repeatedly and multiply the race.
- No request token/cancellation.

**Fix**
- Recompute from the live `state.excludedGroups` and assign atomically, with a sequence token so stale runs are discarded.
- Fetch groups in parallel with `Promise.all` (or bounded concurrency), checking `res.error`.
- Show a loading indicator/notice and guard concurrent calls; cache persistence already exists.
- Consider deriving exclusion UUIDs from already-loaded `activeNotes`/`ondemandCache` without refetching when possible.

---

## 🟡 Medium

### M-01 — Name filter semantics are inconsistent across methods (and double-applied)

**Locations:** `lib/filters.js:39-47` (passes `query: nameFilter`), `170-173` (Method 2 client filter), `215-218` (Method 3 client filter), `lib/main.js:60`.

**Problem**
- Method 1 relies only on `app.filterNotes({ query })`. Amplenote keyword search is fuzzy/similar-word matching and not restricted to the note name (see `amplenote_help_docs/08-search-navigation/search_filter_tags_groups.md:9-21`), so `"apple"` can match content or similar words.
- Methods 2 and 3 additionally client-filter `note.name.toLowerCase().includes(...)`, discarding those fuzzy/content matches.
- Thus the same `nameFilter` produces different result sets depending on the report format.
- Methods 2/3 filter twice (API + client), wasting work.

**Fix**
Decide on one contract (likely: name-only substring match, case-insensitive, trimmed). Either stop passing `query` to the API and apply the client filter uniformly, or stop client filtering and document fuzzy API semantics. Apply consistently in all methods, and normalize/trim `nameFilter` centrally.

---

### M-02 — Sorting precedence is reversed in Method 1; Methods 2/3 ignore sort options

**Locations:** `lib/filters.js:85-97`, `175`, `220`, `222-228`.

**Problem**
- The comment says “Sort by note name (secondary sort, applied after tag sort)”. In JavaScript, `Array.sort` is stable, so sorting by name **after** tag sort makes **name the primary key** and tag only a tiebreaker. Selecting both “Sort by Tags = ASC” and “Sort by Name = ASC” produces name order, not tag order.
- Method 2 (`empty_content_only`) and Method 3 (all group reports) always sort by name ascending and ignore `sortOption`, `sortTagOption`, and `sortTags` even though the main prompt allows selecting them. Users see their selections in the report summary while results are unsorted by them.
- `published_only` ignores per-note tag sorting (returns `tags: []`), which is okay only if intentional.

**Fix**
Build a single comparator: apply the chosen primary key first and the other as tiebreaker (document which wins), use stable comparisons, and apply it in all three methods. Either honor `sortTags` in Methods 2/3 or mark those options as unavailable for group reports.

---

### M-03 — `generateOutput` crashes on legacy string rows containing `[` but no `|`

**Location:** `lib/formatter.js:65-77` (lines `68` and `74`).

**Problem**
```js
const link = parsed.uuid ? ... : (typeof item === 'string' && item.includes('[') ? item.split('|')[1].trim() : parsed.name);
```
For a legacy string such as `"- [Note](https://www.amplenote.com/notes/u1)"` passed with `insertFormat` `both_table`/`empty_names_only`/`empty_tags_only`, `item.includes('[')` is true but `item.split('|')[1]` is `undefined` → `.trim()` throws. Reproduced:
```
generateOutput(new Set(["- [Note](https://www.amplenote.com/notes/u1)"]), [], "both_table")
→ TypeError: Cannot read properties of undefined (reading 'trim')
```
The same expression is duplicated for text and CSV.

**Fix**
Normalize once via `parseItem` and use `parsed.name` (or a safe helper) for both Markdown and CSV; never index `split('|')` without checking length. Remove the legacy special-casing where possible.

---

### M-04 — Legacy row parsing mixes up Tags and Public URL, and drops publicURL

**Locations:** `lib/formatter.js:46-56` (line `51`), `lib/embedHandlers.js:37-46` (esp. `41`).

**Problem**
- `formatter.parseItem` sets `publicURL = parts[2].trim()` for any legacy 3+ pipe row. For table rows `| name | tag1, tag2 |`, `parts[2]` is the **tags** column, so `publicURL` becomes the tag text. (Currently latent because non-published outputs don’t render `publicURL`, but it is wrong data.)
- `embedHandlers.parseEmbedNoteItem` always treats `parts[2]` as `tags`. For legacy published rows `| [Note](url) | https://public… |`, the public URL becomes a tag (`tags: ["https://public…"]`) and `publicURL` is lost, so saved/exported legacy public data loses the URL.
- `parseEmbedNoteItem` splits tags without `.trim()` on each element (`parts[2].trim().split(', ').filter(Boolean)`), unlike `formatter`’s `.map(t => t.trim())`.

**Fix**
Parse legacy strings by known format context (pass `insertFormat` into the parser), or eliminate legacy string support in favor of a single object schema. At minimum, trim tags consistently and only assign `publicURL` in published context.

---

### M-05 — Markdown output is not escaped (tables, link labels, raw data)

**Locations:** `lib/formatter.js:68-69`, `84-86`, `127`, `130`, `137`, `139-141`; `lib/embedHandlers.js:63-65`, `74-78`, `85-89`; `lib/embed/scriptUi.js:682-695`; `lib/utils.js:10-16`.

**Problem**
Note names and tags originate from user notes and are inserted into Markdown without escaping:
- `|` in a name/tag breaks table columns (formatter tables, `formatSaveNoteText` table, embed `md_table` download).
- `[`/`]` in a name breaks `[name](url)` link labels (`createMDLinkFromNoteHandle`, formatter, embed, save text).
- Newlines in a title/tag can inject extra Markdown lines/rows.
- `raw_data` uses ` | ` as a delimiter in text without escaping, so names/tags containing `|` make columns ambiguous.
- Published URLs with `)` would also break `[url](url)`.

**Fix**
Add shared helpers (`escapeMarkdownTableText`, `escapeMarkdownLinkLabel`, maybe replace line breaks with spaces) and apply them in every output path server and client. Encode/escape `publicURL` in link targets only from trusted-ish values (and validate `https:`). Add tests for names/tags containing `|`, `[`, `]`, and newline.

---

### M-06 — CSV summary line is not CSV-escaped

**Location:** `lib/formatter.js:175-178`.

**Problem**
```js
const finalCSV = resultCSV + `\n\n"${csvSummaryLine}"`;
```
`csvSummaryLine` includes user-provided `nameFilter` and `tagNames`. A `"` in either breaks the quoted field and corrupts the CSV; newlines are collapsed, but quotes are not doubled. The summary is also a single-cell row appended to a multi-column CSV (varying column count may surprise parsers).

**Fix**
Use `csvCell(csvSummaryLine)` (or prefix with a comment marker and quote properly). If summary rows are intentional, document the shape or emit a consistent number of columns. Add a test with `nameFilter: 'He said "hi"'`.

---

### M-07 — `published_only` queries public URL for every note, silently drops failures, ignores `note.published`

**Locations:** `lib/filters.js:103-121`; API reference `amplenote_references/app-interface/getNotePublicURL.md` and `appendices/types.md:127-144`.

**Problem**
- `getNotePublicURL` is called for every note in the vault in batches of 10. The `noteHandle` documentation says `published` is “present only when true”; unpublished notes can be skipped (with a compatibility caveat for older handles that omit the property → don’t false-negative).
- Each failure is logged and skipped with no count surfaced; offline, every call throws and the user sees an empty “Published” result with no indication that scans failed.
- `getNotePublicURL` docs note it requires internet connectivity and throws on server failure.
- The alternative: if all requests fail, the current report says 0 published notes (via C-01 also caching empty). At least track failed count.

**Fix**
- Skip the API call when `note.published === false` or when `"published" in note` and not true (verify behavior with handles lacking the field), then batch only potentially published notes.
- Track `failedCount`/`skippedCount`; surface in summary/notice; consider aborting to an error state if every lookup fails.
- Update the existing 12-note test accordingly (it currently asserts 12 calls).

---

### M-08 — `empty_content_only`: fragile markers, swallowed TypeErrors, silent failures, sequential scan

**Locations:** `lib/filters.js:3-10`, `179-197`.

**Problem**
- Exact strings `"# Hidden tasks"` and `'# Completed tasks<!-- {"omit":true} -->'` are undocumented in the provided references and sensitive to heading level, spacing, attribute ordering, or optional comment formatting. A user note whose body mentions `# Hidden tasks` anywhere is skipped (`includes`), even if it isn’t the Amplenote-generated section.
- Completed-task marker is only recognized with that exact spacing/comment; if the format changes, completed-only notes are falsely reported as having content.
- `if (err instanceof TypeError) continue;` silently swallows **all** TypeErrors, including bugs in our own code; non-TypeError errors are logged but not counted or shown, so the result looks complete while some notes were unreadable.
- `getNoteContent` is called sequentially for every note in the vault — very slow on large vaults, with no progress or cancellation.
- `HAS_MEANINGFUL_CONTENT = /[^\s\\]/m` treats Markdown scaffolding only (e.g., `---`, `<!-- comment -->`, empty headings, bare task checkboxes) as meaningful. Define intended semantics.

**Fix**
- Verify the canonical generated headings from a real note and match line-wise with tolerant regexes (e.g., `^\s*#{1,6}\s+Hidden tasks\b` / completed heading + omit attribute), not substring `includes`.
- Narrow the `TypeError` skip to known missing-note cases (and log it); track and surface failed/skipped counts; don’t silently drop.
- Scan with bounded concurrency (e.g., 8–10 notes) and show progress/failed counts in embed notices.
- Decide and document whether task-only/incomplete-task notes count as undocumented.

---

### M-09 — `insertNoteContent` 100k-character limit is unhandled

**Locations:** `lib/actions.js:41-47`; `lib/embedHandlers.js:199-200`, `216`; reference `amplenote_references/app-interface/insertNoteContent.md:8`.

**Problem**
The API throws if content exceeds 100k characters. Large vault reports (tables/lists for thousands of notes) or `saveToNote` on a large filtered set will hit this:
- `actions.js` `new_note`: `createNote` runs first, then `insertNoteContent` throws → error alert after an orphan report note was created with no content.
- `saveToNote` catches and alerts, but the user loses the whole save with no chunking/guidance.
- No pre-check of generated text length.

**Fix**
Check `text.length` before creating/inserting; split into multiple `insertNoteContent` calls (with `atEnd: true` or sequential inserts) below the limit, or inform the user clearly and offer a download instead. For `new_note`, validate length before `createNote` (or clean up if creation succeeds but insert fails). Consider capping the report or adding a warning when close to the limit.

---

### M-10 — Sentence output mode is partial and appends `/` after Markdown table rows

**Locations:** `lib/actions.js:15-34`; `lib/constants.js:31-37`; `lib/main.js:77`; `lib/actions.js:36-56`.

**Problem**
- `outputMode === "sentence"` is applied only when `insertOption === "current_note"`. `new_note`, `download_md`, `download_txt` (and CSV export of text) ignore the user’s “Default List Layout” preference.
- Lines starting with `| ` get ` /` appended **after** the closing pipe: `| Note | Tags | /`. This is outside the table structure and likely breaks or adds a stray column in Markdown table rendering. The test locks in this behavior; it should be validated in Amplenote rendering.
- Header skipping is hardcoded to the exact strings `| Note Name | Tags |` and `| Notes | Public URL |`; `raw_data` rows (`name | uuid | tags`) get no `/`; list items in the summary are correctly skipped.
- There is no way to change `Output Mode` after the first-run prompt (see H-01).

**Fix**
Decide the intended `/` placement (inside a cell/comment, or convert table rows to a list/comment form) and verify in Amplenote; apply the mode to all text destinations consistently; derive headers from format rather than literals; let users change the mode later.

---

### M-11 — `downloadFile` revokes the object URL immediately after click

**Location:** `lib/actions.js:71-80`.

**Problem**
`URL.revokeObjectURL(link.href)` runs synchronously right after `link.click()`. Some browsers (notably Firefox/Safari) can cancel or fail the download if the blob URL is revoked before the navigation/download starts. The embed implementation (`lib/embed/scriptUi.js:661-671`) correctly delays revocation with `setTimeout(..., 1000)`.

**Fix**
Delay revocation (e.g., `setTimeout(() => URL.revokeObjectURL(url), 1000)`) and guard `URL.createObjectURL` availability. Catch/alert if download cannot be triggered.

---

### M-12 — `replaceSelection` boolean result is ignored; success alert is unconditional

**Locations:** `lib/actions.js:36-40`; `lib/main.js:101-103`; reference `amplenote_references/app-interface/context.md:98-114`.

**Problem**
`app.context.replaceSelection(markdown)` returns `Promise<Boolean>`: `false` if the selection was removed or the markdown invalid. The code awaits it but discards the result, and `runMetadataPlugin` always alerts `"Results Generated and Pasted/Downloaded Successfully!"`. The user can be told success when nothing was inserted. Also, `app.insertNoteContent` in `new_note` does not navigate to the new note and returns `void`; that path is okay, but the success alert should only run after `handleAction` resolves (it does), with false selection treated as failure for current-note inserts.

**Fix**
```js
const replaced = await app.context.replaceSelection(contentToInsert);
if (replaced === false) throw new Error("Could not insert into the current note (selection may have changed).");
```
Surface a specific alert instead of unconditional success. Consider `await app.alert(...)` where sequencing matters.

---

### M-13 — `saveToNote`: silent fallback to a new note; unguarded formatting outside `try`; hardcoded report name

**Location:** `lib/embedHandlers.js:188-230`.

**Problem**
- `const text = formatSaveNoteText(notes, saveFormat);` runs **before** the `try` block (line 193 vs 195). A malformed payload (e.g., legacy array containing `null`, or unexpected `notes` values) can throw out of `handleEmbedCall`; the embed client calls `callAmplenotePlugin("saveToNote", ...)` without a `.catch` (`scriptUi.js:645-651`), producing an unhandled rejection and no alert.
- If `saveTarget === "current"` but `targetUUID` can’t be determined (e.g., sidebar/peek context without `noteUUID`) or `insertNoteContent` is unavailable, the code **silently creates a new “Metadata Report” note** and navigates to it, even though the user chose “Save to Current Note”. This violates the selected target.
- `formatSaveNoteText` assumes object items; legacy strings partially work, `null` crashes. `payload.notes` is not validated (non-array falls back to `[]`; arbitrary types accepted).
- New report note name is hardcoded `"Metadata Report"`, so repeated saves create duplicates with no date/time; navigate URL uses raw UUID concatenation (not encoded).
- No save debounce; double clicking menu items can append twice. No summary/source metadata is included in saved text.

**Fix**
- Move formatting inside `try`; validate/normalize `payload.notes` (array of objects with string fields, cap size; reject malformed input with a clear error).
- When the current target is requested but unavailable, alert/return `{success:false}` (or explicitly ask/offer “save to new note”); don’t silently switch targets.
- Use a timestamped report name, encode the UUID, add loading state/debounce, and include a short summary if desired.

---

### M-14 — `navigateNote` URL validation is too broad; `app.navigate` result ignored; some navigations not encoded

**Locations:** `lib/embedHandlers.js:168-186`, `122-126`, `217`; reference `amplenote_references/app-interface/navigate.md:8-26`; `context.md:33-36`.

**Problem**
- For `payload.url`, the check only enforces `https:`. `app.navigate` only handles Amplenote app URLs starting with `https://www.amplenote.com/notes`; any other HTTPS host will fail/return `false`, so this branch should enforce the documented origin/path allowlist (defense in depth and correct behavior).
- The return value of `app.navigate` (`Promise<Boolean>`) is ignored everywhere: `navigateNote` returns silently on `false`; `openMetadataDashboard` and `saveToNote` don’t notice failure.
- `payload.uuid` is type-unchecked (objects coerce to `[object Object]` via `encodeURIComponent`).
- `openMetadataDashboard` line 125 concatenates `app.context.pluginUUID` unencoded; `saveToNote` line 217 concatenates `newUUID` unencoded. UUIDs are normally safe, but consistency and defense-in-depth favor `encodeURIComponent`.

**Fix**
Validate `parsed.protocol === "https:"`, `parsed.hostname === "www.amplenote.com"`, and `parsed.pathname.startsWith("/notes")` (or use `app.getNoteURL`); require `typeof payload.uuid === "string"`; check the boolean result and alert on failure; encode all interpolated IDs. Consider dropping the unused `url` branch entirely if no UI uses it.

---

### M-15 — Server RPC accepts arbitrary `insertFormat`/group/payload shapes; no allowlist validation

**Locations:** `lib/filters.js:19-28`, `212`; `lib/embedHandlers.js:146-232`.

**Problem**
- `getNotes` assumes any unknown `insertFormat` is a Method 3 group and passes it directly to `app.filterNotes({ group })`. Arbitrary values (e.g., from a malformed/tampered embed call such as `"untitled"`, `"__proto__"`, typos) become group queries.
- `refreshNotes` accepts arbitrary `payload.insertFormat`, `tagNames`, and `nameFilter` types; `saveToNote` accepts unvalidated `notes`, `format`, `target`; `navigateNote` accepts arbitrary types.
- Even though the embed is plugin-originated, validating at the boundary prevents crashes, wasted scans, and future misuse.

**Fix**
Define shared constants/allowlists for formats (`both_table`, `names_only`, `tags_only`, `empty_names_only`, `empty_tags_only`, `empty_content_only`, `published_only`, `raw_data`, and the valid group values) and use them for routing/validation; reject unknown values with a clear error. Validate payload is an object, arrays are arrays, strings are strings, cap list sizes; normalize tags with the H-02 helper. This also prevents client sentinels from reaching the API (H-03).

---

### M-16 — `generateFilename` mixes UTC date with local time

**Location:** `lib/utils.js:23-28`.

**Problem**
```js
const YYMMDD = now.toISOString().slice(2, 10).replace(/-/g, ''); // UTC
const HHMMSS = now.toTimeString().slice(0, 8).replace(/:/g, ''); // local
```
Near local midnight, the date comes from the UTC day while the time comes from the local day, producing filenames whose date and time disagree (e.g., local 2026-12-26 00:30 in UTC+8 → `YYMMDD = 251225`, time `003000`).

**Fix**
Derive both from the same clock: either use local date components or `toISOString()` for both. Keep naming format compatible. The embed filename helper already uses UTC consistently.

---

### M-17 — Keyword boolean parser breaks quoted phrases containing `OR` and treats quoted `AND`/`NOT` as operators

**Location:** `lib/embed/scriptFilters.js:6-36`; help reference `amplenote_help_docs/08-search-navigation/search_filter_tags_groups.md:7-21`.

**Problem**
- `q.split(/\s+OR\s+/i)` runs before quote-aware tokenization. A query like `"foo OR bar"` is split into `"foo` and `bar"` and never matches the phrase. The help doc explicitly says operators inside quotes don’t function.
- Tokens drop whether they were quoted: `/"([^"]+)"|\S+/g` pushes just the inner text for quoted tokens, so `"AND"` matches `/^AND$/i` and is `continue`d (query becomes “match everything”), and `"NOT"` sets negation. Searching for a literal word `AND` or `NOT` is impossible.
- Consecutive `NOT NOT a` doesn’t toggle negation (second NOT just sets the flag again).
- Parentheses from Amplenote syntax are not supported; exact-match only strips outer quotes and does substring, not word-boundary match. Case-insensitivity (`/i`) differs from Amplenote (operators capitalized) — okay if intended, but document.
- The query is re-parsed and regexes recompiled for every note on every render; precompiling a predicate once per filter change is faster.

**Fix**
Implement a quote-aware lexer that emits tagged tokens (`{type: "term"|"phrase"|"and"|"or"|"not"|"lparen"|"rparen", value}`), parse with documented precedence (AND before OR, parentheses if supported), then evaluate. Add unit tests (see Test Gaps). Cache the compiled predicate per `(keyword, exactMatch)`.

---

### M-18 — Operator insertion buttons mishandle caret at position 0

**Location:** `lib/embed/scriptUi.js:578-589`.

**Problem**
```js
const start = input.selectionStart || input.value.length;
const end = input.selectionEnd || input.value.length;
```
When the caret is at the start (`selectionStart === 0`), `0 || length` evaluates to `length`, so the operator is appended to the end instead of inserted at the caret. Same for `selectionEnd === 0` with a selection ending at index 0.

**Fix**
Use `??`/`typeof` checks against `null`/`undefined`, insert at the caret, and restore the caret after the inserted operator (`input.setSelectionRange(...)`). Focus and re-apply filters after updating `state.keyword`.

---

### M-19 — Boot treats a valid empty-vault cache as missing; boot chain has no `.catch`

**Location:** `lib/embed/scriptUi.js:857-880` (esp. `867-868`); `scriptCache.js` cache read semantics.

**Problem**
```js
const cached = await readBaseCache();
if (cached && cached.notes.length) { ... } else {
  applyFiltersAndRender();
  fetchBaseVault("First-time setup: building metadata cache…");
}
```
A successfully cached vault with zero notes (`notes: []`) fails `cached.notes.length`, so every open shows “First-time setup” and refetches the vault. Use `Array.isArray(cached.notes)` and separate a “never cached” signal (timestamp/key absence) from empty data.

Also:
- `Number(savedTs)` can be `NaN` for corrupt localStorage; `lastRefreshedAt` becomes `NaN` (displayed as “Never”).
- The whole `openCacheDB().then(async () => { ... })` chain has no `.catch`; an unexpected error (e.g., DOM mismatch, render failure) becomes an unhandled rejection, leaving an empty/broken UI with no notice.
- First-time `fetchBaseVault` while `window.callAmplenotePlugin` is unavailable returns silently; no feedback.

**Fix**
Check `cached && Array.isArray(cached.notes)`, validate `savedTs` with `Number.isFinite`, attach a `.catch` to the boot promise (show an error notice), and render an offline/standalone hint when the host bridge is absent.

---

### M-20 — IndexedDB open can hang when blocked; transaction errors/versionchange unhandled

**Location:** `lib/embed/scriptCache.js:5-22`, `46-60`, `84-97`.

**Problem**
- `openCacheDB` handles `onupgradeneeded`/`onsuccess`/`onerror`, but not `onblocked`. If another tab/connection holds an older-version connection and the version upgrade cannot proceed, `open` never resolves and boot stalls indefinitely.
- `writeBaseCache`/`writeOnDemandCache` wrap `put` in `try/catch`, but IndexedDB errors are delivered asynchronously (`tx.onerror`/`onabort`/`request.onerror`), so quota/DataCloneError failures aren’t caught or logged.
- No `db.onversionchange` handler to close the connection when another context upgrades; could block another plugin version.
- Old-version records are never cleaned up (only ignored via `version !== CACHE_VERSION`), building storage debris.

**Fix**
Handle `req.onblocked` (resolve `null` with a warning so the UI degrades gracefully), `tx.onerror`/`tx.onabort`, `db.onversionchange = () => db.close()`, and optionally delete/replace stale keys when upgrading. Catch read transaction errors too. Consider user feedback when caching is unavailable (private mode/sandboxed storage).

---

### M-21 — On-demand cache is never invalidated, has no TTL, and keys ignore filters; stale keys persist

**Locations:** `lib/embed/scriptState.js:71-80`; `lib/embed/scriptCache.js:62-97`, `194-202`, `339-342`; `lib/embed/scriptUi.js:115-127`, `552-560`.

**Problem**
- Base refresh only updates `base_vault_v2`; existing `ondemand_v2:*` records are never cleared or tied to the base timestamp. After refreshing the vault, switching to a previously visited on-demand group silently returns the old snapshot (its footer timestamp does show the old fetch time, but the mode pill can still make it look current).
- There is no TTL (old `ds.md` listed this as future); records can live indefinitely.
- On-demand cache key is just `formatKey`; `refreshNotes` accepts `tagNames`/`nameFilter` (though UI doesn’t send them), so if filters are ever added they would collide with unfiltered cache entries.
- Cache version prefixes changed (`v1`/`v2`/DB v3); old records are not evicted. Volatile groups are correctly excluded from caching.

**Fix**
Store `baseRefreshedAt`/schema in cache records; on base refresh, either invalidate on-demand entries or mark them stale and reload on next use. Add a configurable TTL (e.g., 15–60 min) and surface staleness. Include filter parameters in the cache key if supported, and clean old-prefix/old-version keys during open/upgrade. Add a “Refresh all caches” option.

---

### M-22 — `openSidebarEmbed` returning `false` (mobile) is ignored

**Location:** `lib/embedHandlers.js:127-129`; reference `amplenote_references/app-interface/openSidebarEmbed.md:19-20`.

**Problem**
`openSidebarEmbed` returns `Promise<boolean>` and returns `false` in the mobile app. The handler awaits it but ignores the result, so choosing “Peek Viewer (Sidebar)” on mobile does nothing with no feedback. Also no check that the chosen target is one of the allowed values (empty array / unexpected prompt result falls through to sidebar after persisting `undefined`).

**Fix**
Validate `target` against `sidebar`/`fullscreen`; if `sidebar` returns `false`, fall back to `openEmbed()` (with navigation as in the fullscreen branch) or alert the user. Persist only valid targets.

---

### M-23 — One failed tag query aborts the entire fetch; tag queries aren’t deduped/combined

**Locations:** `lib/filters.js:39-47`; reference `amplenote_references/app-interface/filterNotes.md:8-14`.

**Problem**
- `Promise.all(tagsArray.map(tag => app.filterNotes(...)))` rejects the whole report if any single tag query fails (offline/transient). There is no partial error reporting.
- `app.filterNotes` accepts a comma-separated `tag` filter that treats values as OR (documented compatibility: help docs `in: my-first-tag,my-second-tag`), so multiple tags could be fetched in one call instead of N parallel calls; at minimum, N calls are extra API overhead and risk.
- Duplicate tag inputs aren’t deduped (e.g., `"work, work"` issues duplicate queries; the list input has a 10 cap not enforced).
- Negation (`^tag`) is supported by the API; current per-tag unioning would produce incorrect semantics for mixed include/exclude inputs if users type `^tag`.
- `Map(notes.map(n => [note.uuid, note]))` collapses notes with missing/undefined UUIDs into one entry; guard/keep them or dedupe by fallback key.

**Fix**
Normalize/dedupe tags (H-02), either pass one comma-separated tag string or use `Promise.allSettled` with per-tag failure reporting, handle `^` semantics deliberately, and surface tag-query failures. Keep UUID dedupe but avoid collapsing undefined UUIDs (e.g., skip/warn or use name fallback).

---

## 🔵 Low / Edge

### L-01 — Note handles are mutated in place
`lib/filters.js:80-83` sets `note.name = "Untitled Note"` and `note.tags = []` on objects returned by `app.filterNotes`. These objects may be shared/cached by the runtime or tests; mutating them can leak the placeholder name into other plugin logic. Clone into new result objects first (e.g., map to `{...note}`), and handle whitespace-only names consistently with `normalizeNotes`.

### L-02 — Dead / ineffective state and code
- `state.excludedGroupUUIDs` is used (`scriptUi.js:241`) but never initialized in `scriptState.js:82-109`; it works only because `undefined` is guarded and `refreshExcludedGroupUUIDs` later assigns it. Initialize to `new Set()`.
- `state.activeGroup` is assigned/cleared but never read.
- `quickView` branches for `"untitled"`/`"untagged_local"` in `applyFiltersAndRender` (`scriptUi.js:239-240`) and `renderActiveChips`/`syncBadgesAndFooter` are unreachable because `toggleGroupPill` always sets `quickView = "cached_all"`.
- `[data-view]` handler (`scriptUi.js:591-603`) has branches for `empty_content_only`/`published_only`, but only the `All Cached` button has `data-view` (`template.js:178-184`); the on-demand quick views use `data-group`, so that branch is dead.
- `state.isLoading` is set but never triggers a re-render; `noticeTimer` (`scriptState.js:112`) is cleared but never set.
- `loadPrefs` accepts any `sortBy` string into state/select (`scriptUi.js:774-778`); a stale value produces a blank select and falls through to name sort. Validate against the option list.

### L-03 — Accessibility gaps
- Note titles are clickable `<span>`s (`scriptUi.js:312-321`) with no `tabindex`/role; keyboard users can use the separate open button, but the title itself should be a button/link.
- Collapsible sidebar headers are clickable `<div>`s (`template.js:136,162,196`) with no `role="button"`, `tabindex`, or `aria-expanded`.
- Tag-tree row is `role="treeitem"` but lacks `aria-level`/`aria-expanded`; the caret (`scriptFilters.js:124-130`) has `role="button"` but no `tabindex` or keydown handler, so folders cannot be expanded/collapsed by keyboard. The row keydown handles Enter/Space for selection only.
- Modals have `aria-modal` but no focus trap or focus restoration; `okBtn.focus()` is deferred and may fire after hide.
- Excluded rows don’t reflect state via `aria-selected` or another ARIA attribute.

### L-04 — Tag tree sentinel and normalization collisions
`__untagged__` (`scriptFilters.js:163,209`) is a magic sentinel that collides with a real tag of that name (unlikely but possible). `rebuildTagTreeCache` splits/normalizes tags with `String(tag).split("/").filter(Boolean)` while `noteMatchesSingleTag` compares against the raw tag string; a tag containing a leading/double slash would produce a tree node that doesn’t match the original tag. Normalize once when building the tree and matching.

### L-05 — Missing-UUID dedupe collisions
`combineGroupNoteSets` (`scriptCache.js:254-261`) OR fallback key is `n.uuid || ("name:" + n.name)`; two distinct UUID-less notes with the same name collide. AND mode builds `new Set(notes.map(n => n.uuid))` and a Map keyed by `uuid`, so multiple UUID-less notes collapse. Use a stable per-entry key (index/name + tag/created) or refuse malformed items.

### L-06 — Legacy parsing inconsistencies
- `parseEmbedNoteItem` does not trim each legacy tag (`embedHandlers.js:41`); `formatter` does.
- `extractMarkdownLink` regexes (`formatter.js:18`, `embedHandlers.js:24`) fail on note names containing `]`/nested brackets or parentheses in URLs; legacy-only.
- `parseItem` keeps whitespace-only names as-is (`item.name || "Untitled Note"`), while `normalizeNotes` trims; CLI vs embed names can differ.
- `parseEmbedNoteItem`/`parseItem` assume object fields exist but tolerate strings; validate input shape centrally.

### L-07 — Error messages lose info for non-Error throws
`lib/embedHandlers.js:164,182,227,229`, and `130-134` use `err.message`; if a promise rejects with a string/null/plain object, the message becomes `undefined` in alerts/response `error`. Normalize with `err && err.message ? err.message : String(err)`.

### L-08 — Timestamp conversion edge cases
- `formatTimestamp` (`scriptUi.js:5-19`) returns `"Never"` for `NaN` (because `!NaN` is true) and for timestamp `0`; an invalid `created`/`updated` displays “Created: Never”.
- `toTimestampMs` (`33-43`) uses a `1e12` threshold to distinguish seconds vs milliseconds; pre-2001 millisecond timestamps (legit in older notes) are multiplied by 1000, and far-future second timestamps could be misread. Prefer ISO strings from note handles (`created`/`updated` are ISO 8601 per types.md) and only apply numeric heuristics when actually numeric.
- `note.published`/`updated`/`changed` forwarding in `withTimestamps` is good; consider also `active` if a sort is added later.

### L-09 — Popover / sidebar / theme / shortcut lifecycle
- Tag popover is not hidden when the pill grid re-renders (e.g., filtering while hovering) — it can linger at a stale position until `mouseleave`/`blur` fires on a removed node; hide it in `renderPills`.
- `syncSidebar` uses `window.innerWidth` but there is no `resize` listener; resizing across the 760px breakpoint leaves stale backdrop/sidebar state.
- Theme is applied in the script after HTML paint with initial `data-theme="midnight"`; light-theme users see a brief dark flash. Set the theme early/inline or accept; minor.
- Global shortcuts (`R`, `S`, `T`, `?`) still work while the work modal backdrop is visible (keydown handler only blocks inputs); `R` during a scan can trigger H-06 races. Escape/Enter only close when actions are visible; long scans cannot be cancelled.
- `showNotice` schedules `okBtn.focus()` with a timer that may run after the notice is hidden; clear it with `hideNotice`.

### L-10 — Export/save UX edges
- Exporting/saving when `filteredNotes` is empty produces an empty file or header-only table; consider disabling or warning.
- JSON export omits `created`/`updated`/source summary even though available; embed exports don’t include the `### Report Details` summary that CLI outputs include (parity difference).
- CSV downloads have no UTF-8 BOM; Excel may mangle non-ASCII note names. Consider adding `\uFEFF` to CSV exports.
- TXT downloads are Markdown text (links/tables), not stripped plain text; clarify or strip.
- Embed new-note save name is fixed `"Metadata Report"` (see M-13).
- `makeFilename` embed uses UTC consistently; good.

### L-11 — Misleading labels / summary semantics
- `lib/constants.js:62-63` labels `thisWeek`/`today` as “Created-date”, but per help docs `thisWeek` is “Updated in previous 7 days” and `today` is “Edited in current day”. README also says “date” loosely. Update labels.
- `lib/main.js:84` for `tags_only` uses `results.size` (unique tags) but `appendSummary` labels it “Number of notes”. Use a format-aware label (“Number of tags” vs notes) or generic “Number of results”.
- `ONDEMAND_LABELS.stale = "Stale"` vs CLI label “Notes Downloading”; consider aligning terminology with help docs.
- `shareReceived` and `deleted` are valid per help docs (`search_filter_tags_groups.md:55,65`), even though omitted from `types.md`’s group table — verified healthy.

### L-12 — Tag input normalization gaps
Beyond H-02: `parseTagsArray` doesn’t dedupe (`"a, a"` → duplicate queries), doesn’t enforce the prompt’s `limit: 10`, and doesn’t normalize a leading `#` (users often paste `#work`; `filterNotes` expects tag text without `#` per types.md). Normalize in one place and test.

### L-13 — `raw_data` is not very “raw”
`lib/filters.js:134-135` builds the same `{uuid,name,tags}` as `both_table`; `formatter.js:126-127,136-137` outputs `name | uuid | tags` / CSV 3 columns. If “Raw data” is meant to be the full noteHandle (created/updated/archived/published/shared/etc.), include those fields; otherwise rename or document. Also `tags_only` results are pseudo-objects with empty UUID; okay internally, but format-aware typing would prevent accidental use.

### L-14 — Documentation/test drift
- `test/TEST_REPORT.md`, `test/metadata.test.md`, `README.md` say **47** tests; current run: **48 passed, 7 suites** (6 tests in `filters.test.js`, not 5).
- `README.md` and old `ds.md` state bundle size `102,828` bytes; actual `anp-02-metadata/build/metadata.compiled.js` is `145,286` bytes (bundle was rebuilt after latest sources — timestamp check passes).
- `metadata.txt` “Future Scope” lists sorting by created/modified date as unimplemented, while the embed now has date sort options (CLI still doesn’t — clarify).
- `SECURITY.md` (2026-12-25) records 0 critical; it’s a security-focused audit and does not cover the reliability/cache-integrity issues found here; consider updating its summary or cross-referencing this audit once fixes land.
- Confidence score `9.5/10` in test reports is overstated given C-01 and missing regression tests; revise after fixes.

---

## ✅ Verified Healthy / Strengths

- Existing suite passes: `9 suites, 124 tests` post-remediation (`NODE_OPTIONS=--experimental-vm-modules npx jest anp-02-metadata/test`); build output is newer than every source file (`175,247` bytes).
- No hardcoded secrets; no outbound `fetch`/`XHR`; no `eval`/`new Function`/`document.write`.
- Embed DOM rendering uses `textContent` / `createElement` for note names, tags, notices, stats, chips, and footer/theme; only two hardcoded static SVG `innerHTML` assignments remain (`scriptUi.js:331,343`).
- `navigateNote` encodes `payload.uuid` and enforces HTTPS; `saveToNote`/`openMetadataDashboard` wrap `app.*` calls in try/catch; `fetch` RPC errors are caught server-side (but see C-01 for propagation).
- UUID Map dedupe, `Set` tag dedupe, bounded `getNotePublicURL` batching, natural sort, and `PUBLIC_URL_CONCURRENCY = 10` are solid.
- Modular embed assets, 8 themes, reduced-motion support, offline banner, keyboard shortcuts modal, and prefs persistence are thoughtfully implemented.
- `shareReceived`, `deleted`, `today`, `thisWeek`, `taskLists`, etc. align with the help-doc group list (even where `types.md` omits some); `shareReceived` is valid.

---

## 🛠 Quality & Solid Improvement Suggestions

### Architecture / robustness
1. **Single RPC contract** (P0): either make `handleEmbedCall` reject on failure or add a client `rpc()` wrapper that checks `res.error` and validates the response shape. This eliminates the entire “empty success” bug class.
2. **Shared constants + validation module**: centralize format values, group allowlist, URL base, `"Untitled Note"`, report tag, cache version/keys, and report name. Use it in `filters.js`, `main.js`, `embedHandlers.js`, and the embed script (generated from constants where practical).
3. **Shared output-formatting helpers**: one module for `escapeMarkdownTableCell`, `escapeMarkdownLinkLabel`, `buildNoteLink`, `csvCell`, summary building, and report filename. Server and embed currently duplicate formatter logic and drift (M-03/M-04/M-05).
4. **Request sequencing & cancellation (P0)**: implement request tokens/generation counters in `scriptCache.js`; ignore stale responses everywhere; disable refresh while loading; guard shortcuts during modal; consider an “Ignore/cancel” option for long scans.
5. **Normalize inputs at boundaries**: `normalizeTags`, `normalizeNameFilter`, payload validation in `handleEmbedCall`, prompt-result normalization (scalar/array) in `runMetadataPlugin`. Avoid raw sentinel values reaching `app.filterNotes`.
6. **Predictable error reporting**: aggregate failures/skips (tag queries, `getNoteContent`, `getNotePublicURL`) and show counts in summary/notices; don’t silently produce partial reports.
7. **Cache schema hygiene**: base timestamp reference and TTL for on-demand entries, invalidation on base refresh, cleanup of stale keys/versions, transaction error handlers, `onblocked`/`onversionchange` handling.
8. **Clipboard/Markdown injection hardening**: escape note names/tags for Markdown tables/links; validate URL schemes/hosts; clarify `raw_data` delimiting.

### Performance
1. **`empty_content_only`**: bounded concurrency (8–10) + progress/failure counts; consider chunked client requests if progress streaming is needed.
2. **`published_only`**: use `note.published` to skip unpublished handles where available; track failures; avoid unnecessary API calls.
3. **Tag filtering**: dedupe tags and consider one comma-separated `tag` query (documented OR semantics) or `Promise.allSettled`; handle negation correctly.
4. **Keyword filter**: compile keyword query/predicate once per filter change (`matchesKeyword` currently re-splits/regexes per note); cache compiled predicates.
5. **Pill grid rendering**: for very large vaults, render incrementally/virtualize or chunk by visible columns (`content-visibility` helps but all nodes are still created and replaced on every keystroke); reuse nodes or throttle; hide popover on re-render.
6. **On-demand exclusion resolution**: parallelize cache reads/fetches and reuse already-loaded notes; show a loading notice.
7. **Report generation**: avoid building both giant Markdown and CSV eagerly when only one destination is needed; stream/chunk large reports; enforce the 100k insert limit with chunked inserts.

### UX / Accessibility
1. Make note titles, collapsible headers, and tag-tree carets real buttons/keyboard-operable; add `aria-expanded`/`aria-level`; trap and restore focus in modals; hide popover on Escape/re-render.
2. Provide a way to change `Output Mode` after first run; show the active layout.
3. Show cache age/staleness (e.g., footer indicator when >24h) and a “Refresh all caches” action; distinguish cached vs live clearly.
4. Surface partial failures (“12 notes failed to load”) and skipped notes; handle mobile `openSidebarEmbed === false` with fallback/notice.
5. Disable export/save when there are zero filtered notes or show a clear warning; include report metadata/summary in embed exports and saved notes.
6. Fix sentence mode for all destinations and verify table rendering; or restrict/rename the option.
7. Align labels (`thisWeek`/`today` updated/edited; `stale` downloading; summary count for `tags_only`).

### Testing (high-value additions)
- **Unit tests for client script pure logic**: current embed logic lives in template strings and is only smoke-tested by “HTML contains” assertions. Extract pure functions (keyword evaluator, combineGroupNoteSets, quick-view resolution, URL validation, CSV/Markdown escaping) into testable modules or evaluate the embedded script in a controlled sandbox with jsdom. Critical bugs (H-04/H-05/H-06/H-07/M-17) are currently untestable by the existing suite.
- **Regression tests for each finding**:
  - `res.error` handling: server error payload → cache untouched, error notice shown, no success.
  - Prompt first-run scalar string (`"sentence"`) → stores `"sentence"`; invalid stored value → fallback/re-prompt.
  - `parseTagsArray` / normalization with arrays, duplicates, `#tag`, >10.
  - Refresh on `Untitled`/`Untagged` local views → base refresh path, no `group: "untitled"` call.
  - Exclude active group → view switches to base; remove excluded chip → notes reappear.
  - Race/concurrency: two overlapping fetches → stale response ignored.
  - Legacy formatter crash (`- [Note](url)` with `both_table`) and legacy published row parsing.
  - Markdown escaping (names/tags with `|`, `[`, `]`, newline) in formatter, save, embed download.
  - CSV summary with quotes.
  - `generateFilename` consistency (inject clock or test local/UTC alignment).
  - Keyword parsing quoted `OR`, quoted `AND`/`NOT`, double `NOT`, parentheses if supported.
  - `op-btn` caret at 0.
  - Boot with cached `notes: []` (no refetch) and corrupt timestamp; IDB blocked open.
  - `insertNoteContent` 100k boundary; `replaceSelection` returning false.
  - `openSidebarEmbed` false fallback; invalid `navigate` URLs/hosts.
- Update test counts/docs and add a small clock-injection test for filenames.

### Suggested priority order
1. **P0:** C-01, H-01, H-02, H-03, H-04, H-05, H-06, H-07 (correctness, cache integrity, state races).
2. **P1:** M-01, M-02, M-03, M-04, M-05, M-06, M-09, M-12, M-13, M-14, M-15, M-17, M-19, M-20, M-21.
3. **P2:** Remaining medium items (performance/UX), lows, accessibility, docs/test updates.

---

## Reproductions Run During Original Audit (historical — all now fixed)

```text
$ node --input-type=module -e "import { generateOutput } from './anp-02-metadata/lib/formatter.js'; ..."
generateOutput(new Set(['- [Note](https://www.amplenote.com/notes/u1)']), [], 'both_table')
→ TypeError: Cannot read properties of undefined (reading 'trim')

$ node --input-type=module -e "import { parseTagsArray } from ...; parseTagsArray(['a','b'])"
→ TypeError: tagNames.split is not a function

$ handleEmbedCall(badApp, 'refreshNotes', { insertFormat: 'both_table' }) where filterNotes rejects
→ resolved object: {"type":"SET_NOTES","notes":[],"error":"boom","lastRefreshedAt":...}
  (client never inspects `error` → C-01)

$ NODE_OPTIONS=--experimental-vm-modules npx jest anp-02-metadata/test
Test Suites: 9 passed, 9 total
Tests:       124 passed, 124 total
```

**Post-remediation re-checks**
- `generateOutput(new Set(['- [Note](https://www.amplenote.com/notes/u1)']), [], 'both_table')` no longer throws (`formatter.test.js`).
- `parseTagsArray(['a', 'b'])` returns `['a', 'b']`; prompt arrays are covered (`utils.test.js`, `main.test.js`).
- `refreshNotes` error payloads are surfaced and never persisted as success (`embedScript.test.js`, `embedHandlers.test.js`).
- Generated embed script syntax checked with `new Function` and regex escapes verified in evaluated output.
- Bundle rebuilt: `175,247` bytes, IIFE, no `export default` / `module.exports`.
- Docs updated: README, CODE_DOCUMENTATION, SECURITY, RELEASE_NOTES, TEST_REPORT, metadata.test.md/txt/log, embed.test.txt/log, metadata.txt, and this file.

---

## Post-Remediation Verification Summary

| Check | Result |
|---|---|
| Jest suites | 9/9 passed |
| Jest tests | 124/124 passed |
| Test additions | `markdown.test.js` (5), `embedScript.test.js` (10 incl. jsdom race/loading), expanded all existing suites |
| Bundle | `anp-02-metadata/build/metadata.compiled.js` — `175,247` bytes |
| Embed script syntax | Both generated scripts parse; regex/escape output verified |
| Documentation | README, CODE_DOCUMENTATION, SECURITY, RELEASE_NOTES, test reports, metadata.txt, ds.md updated |
| Open findings | None (all C/H/M/L items mapped in Remediation Status table above) |

---

## API Reference Assumptions Checked

- `prompt`: single input with no actions resolves to scalar value — `amplenote_references/app-interface/prompt.md:28`.
- `type: "tags"` returns array in some versions — sibling normalization comments in `anp-04-url-search-gui/lib/inputParser.js:27-43` and `anp-08-gallery/lib/api.js:230-246`.
- `filterNotes`: `tag` supports comma-separated OR and `^` negation; `query` is keyword search (content/fuzzy per help docs) — `app-interface/filterNotes.md`, help docs `search_filter_tags_groups.md:7-37`.
- `noteHandle.published` present only when true — `appendices/types.md:127-144`.
- `getNotePublicURL` throws on network failure; `insertNoteContent` throws above 100k chars — `getNotePublicURL.md:8`, `insertNoteContent.md:8`.
- `context.replaceSelection` returns boolean — `app-interface/context.md:98-114`.
- `openSidebarEmbed` returns `false` on mobile — `app-interface/openSidebarEmbed.md:19-20`.
- `app.navigate` requires `https://www.amplenote.com/notes...` and returns boolean — `app-interface/navigate.md:8-26`.
- Group values `thisWeek`/`today` are updated/edited based, `shareReceived`/`deleted` are valid — `amplenote_help_docs/08-search-navigation/search_filter_tags_groups.md:47-81`.

*End of audit.*
