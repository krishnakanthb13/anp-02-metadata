# YouTube Preparation: Metadata Plugin (v0.0.29)

## 1. Packaging

### Title Options
- **Option A (Clear & Direct):** How to Use the Metadata Plugin in Amplenote
- **Option B (Benefit-driven):** Audit and Export Your Entire Amplenote Vault with the Metadata Plugin

### Thumbnail Plan
- **Background:** Use Amplenote's dark mode color (#1E1E1E) as the solid background color.
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** must be uppercase, using a vibrant Amplenote blue (#007AFF) or bold accent color, aligned to the center.
  - **METADATA** should be placed immediately below it in stark white, extra-large, bold typography.
- **Visual/Icon:** Place the official Amplenote logo/icon in the bottom right corner of the thumbnail.

### Description
📺 COMPLETE GUIDE TO THE METADATA PLUGIN FOR AMPLENOTE
In this video, I walk you through the Metadata Plugin (v0.0.29) for Amplenote — covering both the interactive Metadata Dashboard and the quick Name_Tag report command. You will learn how to filter your notes by tags, keywords, and workspace groups, customize themes and output modes, save timestamped report notes, and export your data as Markdown, JSON, plain text, or CSV.

🔗 ESSENTIAL LINKS & RESOURCES
* Install Plugin (Amplenote Directory): https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF
* Video Walkthrough (YouTube): https://youtu.be/6_ADsWS1ZK0
* GitHub Repo: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

⏱️ VIDEO TIMESTAMPS
0:00 - Introduction & Overview
0:26 - Settings & Configuration (Output Mode & Launch View)
0:57 - Interactive Metadata Dashboard & Themes
1:39 - Keyword Boolean Search & Exact Match
2:05 - Group Filter (2-Column Grid, Quick Views & Exclusions)
2:47 - Hierarchical Tag Tree & Subtag Exclusion
3:17 - Note Pill Grid, Tag Popover & Sorting
3:52 - Save to New Report Note & Local Exports
4:37 - Quick Name_Tag Report Workflow
5:27 - Conclusion

⚙️ FEATURE BREAKDOWN
SETTINGS & CONFIGURATION
* Output Mode: Choose between bullet or sentence layout via Metadata Plugin Settings (persisted across runs).
* Last Embed View: Remembers whether you prefer opening the dashboard in the Peek Viewer (Sidebar) or Full Embed.

INTERACTIVE METADATA DASHBOARD
* Themes & Shortcuts: 8 curated themes (4 light + 4 dark), theme cycling (T), sidebar toggle (S), focus search (/), refresh (R), and shortcuts guide (?).
* Keyword Search: Exact match toggle plus quote-aware AND, OR, NOT operators and parentheses.
* Group Filter: Equal-width 2-column pill grid with Quick Views (All Cached, Untitled, Untagged, Undocumented, Published) and on-demand groups, FREE/OR/AND modes, and Right-Click / Alt+Click exclusion.
* Tag Tree: Hierarchical `/` tag tree with FREE/OR/AND modes, expand/collapse controls, tag search, and Exclude child subtags (`^tag/`).
* Note Pill Grid: Horizontally scrollable multi-row grid with sorting (Name, Tags, Most Tagged, Created, Modified), hover tag popover, and direct note opening.
* Caching & Offline Banner: Base vault caching with 1-hour on-demand refresh caching and an offline indicator banner.

SAVING & EXPORTING
* Save to New Report Note: Save filtered results as a Markdown Table or List in a brand-new timestamped report note.
* Local Downloads: Export filtered notes as Markdown Table (`.md`), Markdown List (`.md`), JSON (`.json`), Plain Text (`.txt`), or CSV (`.csv`).

QUICK NAME_TAG REPORT WORKFLOW
* Filters & Sorting: Filter by up to 10 tags (supports `^tag` exclusion) and note name keyword; sort by tags and note name.
* Report Formats: 25+ formats covering basic extraction, audit views (untitled, untagged, undocumented), folders, sharing/collaboration, time windows, and status groups.
* Destinations: Insert into current note, create a new report note, or download as `.md`, `.csv`, or `.txt`.

#Amplenote #Productivity #NoteTaking #Plugin #Metadata #DataExport #PKM #SecondBrain

---

## 2. Gemini 3.8 Flash TTS Director Prompt

Use this complete prompt block directly in **Google AI Studio** (Speech / Audio generation workspace) or via the **Gemini API** using `gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts`:

*(Note for API pipelines: Keep `text` strictly as the `TRANSCRIPT:` body below — put Audio Profile / Scene / Director's Notes into Voice Design and per-turn delivery into `speech_metadata.style`.)*

```text
AUDIO PROFILE:
Voice: Professional, friendly software developer and educator; clear, neutral American accent; calm, articulate, and engaging cadence.

SCENE:
Setting: Quiet recording studio, close-mic screencast narration with clean room tone and zero echo.

DIRECTOR'S NOTES:
Keep delivery conversational, factual, and unhurried — no hype. Pause naturally between feature sections with the angle-bracket pause tags in the transcript. Pronounce acronyms clearly ("J-S-O-N", "C-S-V", "U-R-L"). Say "Markdown" as the formatting language of the note. Do not read brackets, asterisks, or markdown symbols aloud.

TRANSCRIPT:
Welcome back! Today we are taking a complete walkthrough of the Metadata Plugin, version zero point zero point twenty-nine, for Amplenote. You can grab it directly from the Amplenote Plugin Marketplace. This plugin helps you audit, filter, and export your note names, tags, and metadata -- either through an interactive visual dashboard or a quick command-line-style prompt right inside any note.

<long pause>

First, let's look at the two settings you control. You can open Metadata Plugin Settings from the app options menu at any time to choose your Output Mode: either bullet layout or sentence layout. Second, whenever you open the dashboard, it remembers your Last Embed View -- whether you prefer launching in the Peek Viewer sidebar or as a Full Embed dashboard. If the sidebar is unavailable on mobile, it automatically opens in fullscreen. In short: two simple settings remember your preferred layout and launch view.

<long pause>

Moving on to the interactive Metadata Dashboard. Click Open Metadata Dashboard from your app options menu to launch it. Along the top bar, you will see the data source badge, a sort dropdown, a theme button that cycles through eight curated themes -- four light and four dark -- a refresh button, a save menu, a download menu, and a help icon for keyboard shortcuts. Pressing forward-slash focuses search, T cycles themes, S toggles the filter panel, R refreshes the view, and question-mark opens the shortcuts guide. In short: a clean top bar with eight themes and single-key shortcuts for fast navigation.

<long pause>

Now let's walk through the three collapsible filter sections in the left panel. Starting at the top is Notes Filter. Type any keyword, turn on Exact Match if needed, or click the helper buttons to insert exact-phrase quotes, AND, OR, and NOT operators. You can even group expressions with parentheses, and anything inside quotes is treated literally. In short: full boolean keyword search right inside your vault.

<long pause>

Directly below is the Group Filter section, organized into an equal-width two-column pill grid so every chip stays aligned and easy to scan. At the top are Quick Views: All Cached, Untitled, Untagged, Undocumented, and Published. Underneath are on-demand groups like Archived, Vault, Deleted, Shared, and Task Lists. You can switch between FREE single-select, OR to match any selected group, or AND to match all of them. Right-click or Alt-click any pill to exclude that group from your results. In short: a tidy two-column grid with include, exclude, and boolean modes.

<long pause>

Next is the hierarchical Tag Tree. It nests your slash-separated tags into expandable folders with plus and minus buttons, a tag filter search box, and its own FREE, OR, and AND selector. Check Exclude child subtags to match only the exact parent tag without pulling in nested subtags, and right-click or Alt-click any tag to exclude it. In short: full tree-based tag filtering with subtag control.

<long pause>

On the right is the main note pill grid. It scrolls horizontally across multiple rows -- even with your mouse wheel -- and lets you sort by Name, Tags, Most Tagged, Created date, or Modified date. Hover over a note's tag icon to preview its assigned tags in a popover, or click the note title or link icon to jump straight to that note in Amplenote. You will also see a subtle offline banner whenever you lose connectivity, while cached views keep working. In short: fast browsing, sorting, and one-click jumping straight into any note.

<long pause>

Now let's look at saving and exporting from the dashboard. Click the save icon to open the Save to New Report Note menu, and pick either New Note Table or New Note List. It ALWAYS creates a brand-new timestamped report note tagged under reports, metadata-reports, so you never lose your current note context. Next to it, the download icon lets you export your filtered notes locally as a Markdown table, Markdown list, J-S-O-N, plain text, or C-S-V file. In short: save directly to a new report note or download in five formats.

<long pause>

Finally, for quick in-note reports without opening the dashboard, type open brace, Name underscore Tag, close brace, inside any note. This opens a prompt where you can filter by up to ten tags -- including caret negation to exclude a tag -- filter by note name keyword, sort by tags and note name, and choose from over twenty-five report types covering tables, names only, tags only, published U-R-Ls, audit views, workspace folders, sharing groups, and time windows. From there, you can insert the result into your current note, create a new report note, or download it as Markdown, C-S-V, or plain text. In short: a fast prompt workflow when you already know the exact report you want.

<long pause>

That wraps up our walkthrough of the Metadata Plugin, version zero point zero point twenty-nine. Check the description below for the GitHub repository, documentation, and more Amplenote plugins. Thanks for watching, and let me know in the comments which filter view or export format you use the most!
```

---

## 3. Walkthrough Script (User-Focused, 1-to-1 Sync)

### Introduction & Overview
Welcome back! Today we are taking a complete walkthrough of the **Metadata Plugin (v0.0.29)** for Amplenote. You can grab it directly from the Amplenote Plugin Marketplace. It helps you audit, filter, and export your note names, tags, and metadata — either through an interactive visual dashboard or a quick prompt command right inside any note.

### Settings & Configuration
- **Output Mode** (`Metadata Plugin Settings`): Choose between `bullet` layout or `sentence` layout at any time.
- **Last Embed View**: Remembers whether you prefer launching the dashboard in the **Peek Viewer (Sidebar)** or **Full Embed**. On mobile where the sidebar is unavailable, it automatically opens in fullscreen.
- **TL;DR:** Two simple settings remember your preferred layout and launch view.

### Interactive Metadata Dashboard & Themes
Launch via **Open Metadata Dashboard** from the app options menu. The top bar includes:
- Data source pill (`Cached Vault` or active group) and sort dropdown.
- **Theme switcher**: Cycles through **8 curated themes** (4 light + 4 dark).
- Refresh, Save, Download, and Shortcuts help buttons.
- **Keyboard Shortcuts**: `/` focuses search, `T` cycles themes, `S` toggles the filter panel, `R` refreshes the view, `?` opens the shortcuts guide.
- **TL;DR:** A clean top bar with eight themes and single-key shortcuts for fast navigation.

### Keyword Boolean Search
Inside **Notes Filter** at the top of the left panel:
- Type a keyword or enable **Exact Match**.
- Use helper buttons to insert exact-phrase quotes (`" "`), `AND`, `OR`, and `NOT`.
- Group expressions with parentheses; quoted operators are treated literally.
- **TL;DR:** Full boolean keyword search right inside your vault.

### Group Filter (2-Column Pill Grid)
The **Group Filter** section arranges chips in an equal-width **2-column pill grid** for tidy scanning:
- **Quick Views**: `All Cached`, `Untitled`, `Untagged`, `Undocumented`, and `Published`.
- **On-Demand Groups**: `Archived`, `Vault`, `Deleted`, `Shared`, `Task Lists`, and more.
- **Modes**: `FREE` (single select), `OR` (match any), `AND` (match all).
- **Exclude**: Right-click or `Alt+Click` any pill to exclude that group.
- **TL;DR:** A tidy two-column grid with include, exclude, and boolean modes.

### Hierarchical Tag Tree
- Displays slash-separated tags as expandable nested folders with expand (`+`) and collapse (`−`) controls and a tag search box.
- Supports `FREE`, `OR`, and `AND` modes, plus **Exclude child subtags (`^tag/`)** to match exact parent tags only.
- Right-click or `Alt+Click` any tag to exclude it.
- **TL;DR:** Full tree-based tag filtering with subtag control.

### Note Pill Grid, Tag Popover & Sorting
- Horizontally scrollable multi-row grid (works with mouse wheel).
- Sort by **Name**, **Tags**, **Most Tagged**, **Created**, or **Modified**.
- Hover over a note's tag icon to preview its tags in a popover, or click the note title / link icon to open the note directly in Amplenote.
- Shows an offline banner when disconnected while keeping cached views usable.
- **TL;DR:** Fast browsing, sorting, and one-click jumping straight into any note.

### Save to New Report Note & Local Exports
- **Save to New Report Note**: Click the save icon and choose **New Note (Table)** or **New Note (List)**. Always creates a brand-new timestamped report note tagged `-reports/-metadata-reports` so you never lose your current note context.
- **Download**: Export filtered notes locally as Markdown Table (`.md`), Markdown List (`.md`), JSON (`.json`), Plain Text (`.txt`), or CSV (`.csv`).
- **TL;DR:** Save directly to a new report note or download in five formats.

### Quick `{Name_Tag}` Report Workflow
For quick in-note reports without opening the dashboard, type **`{Name_Tag}`** inside any note:
- Filter by up to **10 tags** (supports `^tag` exclusion) and a note name keyword; sort by tags and note name.
- Choose from **25+ report types** covering tables, names only, tags only, published URLs, audit views, workspace folders, sharing groups, and time windows.
- Send the result to your **current note**, a **new report note**, or download as `.md`, `.csv`, or `.txt`.
- **TL;DR:** A fast prompt workflow when you already know the exact report you want.

### Conclusion
That wraps up the walkthrough of the **Metadata Plugin (v0.0.29)**. Check the description below for the GitHub repository, documentation, and more Amplenote plugins. Thanks for watching, and let me know in the comments which filter view or export format you use the most!
