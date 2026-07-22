# Metadata Plugin

Get a dump of your Note Names, and their Tags. In various Formats and Methods, to cater best of your requirements. With extensive ways to choose and filter the data that you are looking for.

## Installation

1. **Create a Plugin Note**: Create a new note in Amplenote (e.g., named "Metadata Plugin").
2. **Setup Metadata Table**: At the very top of the note, create a table with the following rows:

| Field | Value |
| :--- | :--- |
| `name` | Metadata |
| `description` | Get a dump of your Note Names, and their Tags. In various Formats and Methods, to cater best of your requirements. |
| `icon` | account_tree |

3. **Insert Code Block**: Below the table, create a single Javascript code block (type ` ```javascript `).
4. **Paste Compiled Code**: Copy the content from `build/metadata.compiled.js` and paste it inside that code block.
5. **Activate**: Go to **Account Settings** -> **Plugins**, and select the note you just created.

## Usage

Once installed, use the following command anywhere in your notes:

- `{Name_Tag}`: This triggers the Metadata Plugin. It will prompt you with several options to filter, sort, and select the output format of your notes data. You can filter by tags, filter by note names, and choose how you want the output to be generated (e.g., as a new note, appended to the current note, or downloaded as a `.md` file).

## Technical Details

The plugin is structured modularly inside the `lib/` directory for better maintainability and testability:
- `main.js`: Orchestrates the prompt flow and validates user input.
- `filters.js`: Queries the Amplenote API and filters note results.
- `formatter.js`: Constructs the text, table, and CSV formats based on the results.
- `actions.js`: Handles side-effects like inserting into notes, creating new notes, and downloading files.
- `utils.js`: Contains pure utility functions for string formatting and tag parsing.

The source code is bundled into a single file suitable for Amplenote using `esbuild`. The build command (`node esbuild.js 02`) wraps the plugin in an IIFE (`(() => { ... })()`) to ensure compatibility with Amplenote's plugin execution sandbox. All code contains detailed JSDoc comments.

---

## Historical Audit Reports

### Security Audit (2026-07-11)
- **🔴 Critical**: 0
- **🟡 Warnings**: 0
- **🟢 Passed**: 4 (No hardcoded secrets, no `eval()`, no `document.write`/`innerHTML` injections, and no vulnerable string templates).

### Unit Test Execution Summary
- **Total tests**: 21
- **Passed**: 21 ✅
- **Confidence Score**: 9/10
- Generated using Jest targeting `lib/` modules with Happy Paths, Edge Cases, and Error Handling suites.

### Optimization & Prettify Report

| Check | Result |
|---|---|
| **Files Audited** | 6 (`metadata.js`, `main.js`, `actions.js`, `filters.js`, `formatter.js`, `utils.js`) |
| **Findings Fixed** | 20 of 20 findings resolved |
| **Performance Improvements** | O(n²) deduplication replaced with O(n) `Map` lookup; sequential `filterNotes` calls optimized to run in parallel using `Promise.all`. |
| **Error Handling Hardening** | Added `try/catch` wrappers around all critical external Amplenote API interfaces (`getNotePublicURL`, `getNoteContent`, `handleAction`); added null-checks for note UUID creation. |
| **Memory Leak Fix** | Added `URL.revokeObjectURL` inside `downloadFile` to prevent browser memory leaks on repeated exports. |
| **Logic & Validation Fixes** | Fixed validation in `main.js` so boolean options (like `sortTags`) do not trigger a false "missing parameters" warning. Separated mandatory field checks from optional ones. |
| **Formatting Bug Fixes** | Fixed a bug in `formatter.js` where CSV summary strings had all their newlines stripped into an unreadable block; they now format cleanly with inline ` \| ` separators. |
| **Modern JS & Clean Code** | Refactored `var` to `const`/`let`, extracted the shared parser helper `parseTagsArray`, removed dead code fragments, and added comprehensive JSDoc to all functions. |
| **Prettier** | ✅ Standardized styling, indentation, quoting, and spacing across all Javascript modules. |
| **ESLint** | ✅ Fixed `no-undef` warnings by specifying environment globals for browser targets (`URL`). |
