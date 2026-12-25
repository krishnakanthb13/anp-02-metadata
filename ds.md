anp-02-metadata
refresh option
- refresh option with cache option - should reload in the first run and also when clicking the refresh button
- metadata should get stored in a local parameter, and the date and time it refreshed should be shown to the user in the footer
- when refreshing or working in the background, it should show a pop-up saying depends on your number of notes and the computers as well
- also note that the refresh cache should be done only for few or parameters which are readly avaliable, and data needs fetching should be ondemand - lets discuss on this and move forward

- add a left panal for the tag filter just like how it is done in anp-08-gallery
- filter notes option with various features, just like how it is done in anp-04-url-search-gui (only notes filter)
both of the above filters should be in the left panal

- Now coming to the notes part, it should be shown as a pills with a link which opens the note directly, and all the notes should be hosrizontally scrollable list
- also add a tag icon, upon hover it show the list of tags assigned to the respective notes
the tag and link open icon can be side by side

- Add 4 dark and 4 light themes - with a cycling rotating theme button
- Add a save to note option, how it is already been done - as a table and as a list
- Also add a download as a markdown, json, text, csv option accordingly


---

## Implementation Summary (Completed)

### 1. Caching, Refresh & Pop-up Notice (`lib/embed.js`)
- Automatically builds the base `^vault` metadata cache (`uuid`, `name`, `tags`) on first run and reloads when clicking **Refresh**.
- Stores cached metadata in IndexedDB (`localindex_db` v3, `metadata_cache`) and saves the refresh timestamp to `localStorage`, displaying the exact date/time in the **footer**.
- Displays a dismissible working pop-up (`#workNotice`) during refreshes and on-demand fetches warning that duration depends on the number of notes and the computer's speed.
- Keeps on-demand results (`Undocumented`, `Published`, and all 18 group queries) in a session cache so switching back and forth doesn't refetch unnecessarily unless you click **Refresh**.

### 2. Left Collapsible Filter Panel (`lib/embed.js`)
- **Notes Filter** (inspired by `anp-04-url-search-gui`, Notes only): keyword input with `Exact Match` toggle and `" "`, `AND`, `OR`, `NOT` operator chips; quick views (`All Cached`, `Untitled`, `Untagged`, on-demand `Undocumented` & `Published`); and categorized on-demand group chips (`Folders`, `Tags & People`, `Shared`, `Date & Tasks`, `Low-Level`).
- **Tag Tree Filter** (inspired by `anp-08-gallery`): hierarchical `/` nested tag tree with expand/collapse carets, per-tag counts, `All Notes` / `Untagged`, tag search, and `FREE` / `OR` / `AND` modes.
- Includes mobile backdrop and collapsible section headers.

### 3. Horizontally Scrollable Multi-Row, Multi-Column Pill Grid (`lib/embed.js`)
- Uses CSS Grid (`grid-auto-flow: column; grid-template-rows: repeat(auto-fill, 38px)`) to fill as many rows as the height fits and flow horizontally across columns, plus vertical-to-horizontal mouse wheel scrolling.
- Each pill displays the note name and side-by-side **Tag icon** (hover/focus shows a floating popover with assigned `#tags`) and **Open Link icon** (opens the note directly in Amplenote).

### 4. 8 Curated Themes (4 Light + 4 Dark) (`lib/embed.js`)
- **Light**: `Clean Daylight`, `Sepia Parchment`, `Matcha Latte`, `Nord Frost`
- **Dark**: `Midnight Slate`, `Nord Arctic`, `Dracula Neo`, `Emerald Forest`
- Cycling button with rotating spin animation, active theme tooltip, footer readout, and `localStorage` persistence.

### 5. Save to Note & Download Menus (`lib/embed.js`, `metadata.js`)
- **Save**: `Table` or `List` to either the **current note** or a **new report note** (backward-compatible with legacy array payloads).
- **Download**: `Markdown (Table)` (`.md`), `Markdown (List)` (`.md`), `JSON` (`.json`), `Plain Text` (`.txt`), and `CSV` (`.csv`).
- `refreshNotes` returns `lastRefreshedAt`, `insertFormat`, and preserves `publicURL` on published notes.

### 6. Verification
- **Unit tests** (`test/embed.test.js` + full plugin suite): `node --experimental-vm-modules node_modules/jest/bin/jest.js anp-02-metadata/test --verbose` → **5/5 suites, 27/27 tests passed**.
- **Bundle**: `node esbuild.js 02` → `anp-02-metadata/build/metadata.compiled.js` (`102,828` bytes), wrapped in IIFE, returns `metadata_default`, no `export default` or `module.exports`.

---

## Future Improvements: Cache & On-Demand Strategy
1. **Stale-while-revalidate**: Always render the cached vault immediately, and optionally show a subtle "Cache is >24h old — Refresh" indicator in the footer instead of auto-blocking on startup.
2. **Batch concurrency limits**: For `empty_content_only` and `published_only` in `lib/filters.js`, switch from sequential `for` loops to small concurrent batches (e.g., 8–10 notes at a time) so large notebooks finish significantly faster without overwhelming the runtime.
3. **Optional IndexedDB persistence for on-demand groups**: Currently on-demand results are cached in memory for the current session only; persisting them with short TTLs (e.g., 15–60 min) avoids repeat scans when closing and reopening the sidebar frequently.
