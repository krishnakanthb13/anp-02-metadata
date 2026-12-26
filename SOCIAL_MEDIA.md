# Released: Metadata Plugin v0.0.29

## LinkedIn
Excited to share v0.0.29 of the Metadata Plugin for Amplenote!

This update brings the full interactive Web Embed Dashboard alongside the classic {Name_Tag} report workflow, making it much faster to audit, filter, and export notes across large vaults.

What's new in v0.0.29:
- Interactive Dashboard (Sidebar Peek Viewer or Full Embed) with 8 curated themes (4 light + 4 dark) and persistent preferences
- 2-column equal-width group filter pill grid for cleaner scanning alongside Quick Views and OR/AND/exclude controls
- Hierarchical Tag Tree filter with FREE/OR/AND modes, subtag exclusion, and keyboard navigation
- Quote-aware boolean keyword search with AND, OR, NOT, and parentheses
- Save to New Report Note (Table or List) for reliable, timestamped exports without losing context, plus local downloads as Markdown, JSON, plain text, and CSV (with BOM and proper escaping)
- New Metadata Plugin Settings option to switch between bullet and sentence output modes anytime
- Full code audit remediation: safer IndexedDB caching with 1-hour on-demand TTL, request sequencing, chunked writes, and 125 passing unit tests across 9 suites

Check out the open-source code, install link, and video walkthrough below:
Install: https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF
YouTube: https://youtu.be/6_ADsWS1ZK0
GitHub: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata

#OpenSource #Amplenote #Dev #Update #PKM #Productivity #JavaScript #NoteTaking

## Twitter / X
Metadata Plugin v0.0.29 for Amplenote is out! 🚀

Interactive dashboard, 8 themes, 2-col group grid, Tag Tree, boolean search & Save to New Report Note.

Install: https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF
Demo: https://youtu.be/6_ADsWS1ZK0

## Bluesky
Metadata Plugin v0.0.29 for Amplenote is live! 🚀 Interactive dashboard, 8 themes, 2-col group grid, Tag Tree, boolean search & Save to New Report Note.

Install: https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF
Demo: https://youtu.be/6_ADsWS1ZK0 #Amplenote #PKM

## Mastodon
Released **Metadata Plugin v0.0.29** for Amplenote! 🚀

- Dashboard (8 themes) + 2-col group grid + Tag Tree + boolean search
- Save to New Report Note (w/ Report Details footer) + MD/JSON/TXT/CSV
- 9/9 test suites (125 tests) passing

Install: https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF
Demo: https://youtu.be/6_ADsWS1ZK0
Source: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata

#Amplenote #OpenSource #PKM

## Reddit
**Subreddits**: r/Amplenote, r/NoteTaking, r/PKM, r/Productivity, r/javascript, r/SideProject
**Title**: Metadata Plugin v0.0.29 for Amplenote — Interactive Dashboard, 2-Column Group Filters, Tag Tree & Full Audit Overhaul

Hey everyone, I just shipped **v0.0.29** of the open-source **Metadata Plugin** for Amplenote.

In addition to the classic `{Name_Tag}` command for quick reports, v0.0.29 delivers a hardened, interactive Web Embed Dashboard designed to make auditing and exploring large Amplenote vaults fast and painless.

**What's new in v0.0.29:**
- **Interactive Dashboard**: Open it in the Peek Viewer (Sidebar) or Full Embed mode, with 8 themes (4 light, 4 dark), keyboard shortcuts (`?`), and an offline-friendly IndexedDB cache.
- **Cleaner 2-Column Group Filter Grid**: Group and quick-view pills now sit in an equal-width 2-column grid with ellipsis truncation so the sidebar stays tidy and easy to scan.
- **Tag Tree & Boolean Search**: Filter with a hierarchical `/` Tag Tree (FREE/OR/AND + exclude child subtags) and a quote-aware keyword parser supporting `AND`, `OR`, `NOT`, and parentheses.
- **Reliable Saves & Exports**: Simplified the embed save menu to **Save to New Report Note** (Table or List) so it always creates a timestamped report note under `-reports/-metadata-reports` with chunked writes and a collapsed Report Details footer. Local downloads support `.md`, `.json`, `.txt`, and `.csv` (with BOM and Markdown escaping).
- **Settings Menu**: Added `Metadata Plugin Settings` to toggle default `Output Mode` (`bullet` vs `sentence`) after first run.

**Under the hood:**
- Modularized into `lib/markdown.js` and `lib/embed/*` submodules, bundled via `esbuild` into a single IIFE.
- Completed a full code audit pass: error-safe RPC caching, request sequencing tokens, Amplenote-only navigation allowlist, and bounded concurrency for public URL / content lookups.
- **9 test suites / 125 tests passing**, including a new jsdom client-script suite.

- **Install from Amplenote Plugin Directory**: https://www.amplenote.com/plugins/WL34r5m5xnFX2C1bVcL7RypF
- **Video Walkthrough (YouTube)**: https://youtu.be/6_ADsWS1ZK0
- **Source & Bundle (GitHub)**: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata

Let me know what you think of the new 2-column filter layout and dashboard workflow!

---

# Released: Metadata Plugin v0.0.1

## LinkedIn
Excited to announce the initial release of the Metadata Plugin for Amplenote! 🎉 

Managing a large "Second Brain" or Zettelkasten can get chaotic if you can't properly audit your data. If you've ever wanted to extract, sort, and filter your Amplenote notes by tags and names into a beautiful Markdown table or CSV, this plugin solves exactly that problem. 

I built the Metadata Plugin to give users total control over their data extraction. Simply type the command `{Name_Tag}` and you're presented with a powerful filtering wizard:
🔹 Filter by up to 10 specific tags or search by note name keywords.
🔹 Sort outputs alphabetically by Note Title or by assigned Tags.
🔹 Export as rich Markdown tables (with clickable note links!), CSVs, or just plain text lists.
🔹 Insert the result into your current note, spawn a brand new report note automatically, or download the data directly to your local file system.

The codebase is heavily optimized with an O(n) Map-based deduplication system and parallelized API requests to ensure it runs lightning-fast even on massive notebooks. 

Check out the open-source code and grab the installation link below. I'd love to hear how this fits into your personal knowledge management workflow!

🔗 GitHub & Installation: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata

#OpenSource #Amplenote #Productivity #NoteTaking #Javascript #Dev #PKM #SecondBrain #KnowledgeManagement

## Twitter / X
Just shipped v0.0.1 of the Metadata Plugin for Amplenote! 🚀 

Extract your note names & tags, filter them, and export them as Markdown tables or CSVs in a single command. Say goodbye to messy tag management! 

Source & Install: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata

## Bluesky
Just shipped v0.0.1 of the Metadata Plugin for Amplenote! 🚀 Extract your note names & tags, filter them, and export them as Markdown tables or CSVs in a single command. Say goodbye to messy tag management! 

Source & Install: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata #Amplenote #PKM

## Mastodon
I'm thrilled to share the initial release of the Metadata Plugin for Amplenote! 🚀 

If you manage a complex web of notes, this plugin allows you to instantly extract, filter, and sort your note titles and tags. You can output the results as a rich Markdown table (with functional internal links) or a raw CSV for external spreadsheet analysis. It even lets you download the results directly to your machine. 

Check out the open-source code and try it out here: https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata

#Amplenote #OpenSource #Productivity #PKM #NoteTaking

## Reddit
**Subreddits**: r/Amplenote, r/NoteTaking, r/Productivity, r/SideProject, r/PKM
**Title**: I built an open-source Metadata Plugin for Amplenote to easily extract and export Note Names & Tags

Hey everyone, I just released the **Metadata Plugin (v0.0.1)** for Amplenote. 

One thing I've always wanted was a way to quickly dump a list of my notes and their corresponding tags, filter them, and export them into a format I can use elsewhere (like a Markdown table or CSV). This plugin does exactly that by adding a `{Name_Tag}` command to your Amplenote workspace.

**What it does:**
When you trigger the plugin, it opens an interactive prompt allowing you to:
- **Filter**: Narrow down your extraction by selecting up to 10 specific tags, or by searching for keywords in the note titles.
- **Sort**: Alphabetize the resulting list by Note Title, or group them logically by their Tags.
- **Format**: Generate rich Markdown tables (where every note name is a clickable internal hyperlink back to the source note), raw CSV text blocks for spreadsheet analysis, or simple flat lists.
- **Export**: Insert the generated report directly into your current note, have the plugin automatically create a brand new report note, or safely download the results locally to your machine as a `.md` or `.csv` file.

**Technical details:**
For the developers here, the plugin is fully open-source and modularized. To ensure it doesn't freeze the browser on massive notebooks, I implemented O(n) deduplication using JavaScript `Map` structures and parallelized the Amplenote API requests using `Promise.all`. It's also fully covered by a Jest test suite and bundled using ESBuild to adhere to Amplenote's sandbox constraints.

If you're interested in giving it a try, you can find the installation instructions and the full source code on the GitHub repository: 

🔗 [https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata](https://github.com/krishnakanthb13/amplenote_stg_plugins/tree/main/anp-02-metadata)

I'd love any feedback or feature requests! How do you handle metadata and tag auditing in your PKM setup?
