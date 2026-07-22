(() => {
// anp-02-metadata/lib/constants.js
var FILTER_OPTIONS = [
  // Tag selection input
  {
    label: "Select Tags to filter (Max 10)",
    type: "tags",
    limit: 10,
    placeholder: "Enter tag/'s' (Max 10)"
  },
  // Name filter input
  {
    label: "Type Partial or Full name of the Note",
    type: "string",
    placeholder: "Enter Partial or Full name"
  },
  // Sort by note name option
  {
    label: "Sort by Note Name",
    type: "select",
    options: [
      { label: "None (Default)", value: "" },
      { label: "Ascending (ASC)", value: "asc" },
      { label: "Descending (DESC)", value: "desc" }
    ]
  },
  // Sort by tags option
  {
    label: "Sort by Tags",
    type: "select",
    options: [
      { label: "None (Default)", value: "" },
      { label: "Ascending (ASC)", value: "asc" },
      { label: "Descending (DESC)", value: "desc" }
    ]
  },
  // Alphabetically sort tags within a note
  {
    label: "Sort tags alphabetically (within a Note!)",
    type: "checkbox"
  },
  // Insert / Export options
  {
    label: "Insert / Export Options (Mandatory)",
    type: "select",
    options: [
      { label: "Insert into current note", value: "current_note" },
      { label: "Insert into new note", value: "new_note" },
      { label: "Download as markdown", value: "download_md" },
      { label: "Download as CSV", value: "download_csv" },
      { label: "Download as TXT", value: "download_txt" }
    ]
  },
  // Format selection option
  {
    label: "Select Report Type (Mandatory)",
    type: "select",
    options: [
      { label: "Note Name & Tags (Table)", value: "both_table" },
      // Method 1
      { label: "Note Names Only", value: "names_only" },
      // Method 1
      { label: "Note Tags Only", value: "tags_only" },
      // Method 1
      { label: "Untitled Notes (Table)", value: "empty_names_only" },
      // Method 1
      { label: "Untagged Notes (Table)", value: "empty_tags_only" },
      // Method 1
      { label: "Undocumented Notes (w/Hidden-task/s)", value: "empty_content_only" },
      // Method 2
      { label: "Published Notes (Table)", value: "published_only" },
      // Method 1
      { label: "Archived - Grouped-folders", value: "archived" },
      // Method 3
      { label: "Vault Notes - Grouped-folders", value: "vault" },
      // Method 3
      { label: "Deleted Notes - Grouped-folders", value: "deleted" },
      // Method 3
      { label: "Active plugin notes - Grouped-folders", value: "plugin" },
      // Method 3
      { label: "Task Lists - Notes-having-tasks", value: "taskLists" },
      // Method 3
      { label: "Un-tagged - Notes-untagged", value: "untagged" },
      // Method 3
      { label: "Created by me - Shared-notes", value: "created" },
      // Method 3
      { label: "Shared publicly - Shared-notes", value: "public" },
      // Method 3
      { label: "Shared notes - Shared-notes", value: "shared" },
      // Method 3
      { label: "Notes shared with me  - Shared-notes", value: "shareReceived" },
      // Method 3
      { label: "Notes not created by me - Shared-notes", value: "notCreated" },
      // Method 3
      { label: "Notes I shared with others - Shared-notes", value: "shareSent" },
      // Method 3
      { label: "This week - Created-date", value: "thisWeek" },
      // Method 3
      { label: "Today - Created-date", value: "today" },
      // Method 3
      { label: "Notes Saving - Low-level-queries", value: "saving" },
      // Method 3
      { label: "Notes Downloading - Low-level-queries", value: "stale" },
      // Method 3
      { label: "Notes Indexing - Low-level-queries", value: "indexing" },
      // Method 3
      { label: "Raw data", value: "raw_data" }
      // Method 1
    ]
  }
];

// anp-02-metadata/lib/utils.js
function createMDLinkFromNoteHandle(noteHandle) {
  if (!noteHandle || !noteHandle.uuid) {
    throw new Error(`createMDLinkFromNoteHandle: invalid noteHandle received: ${JSON.stringify(noteHandle)}`);
  }
  const name = noteHandle.name || "Untitled Note";
  return `[${name}](https://www.amplenote.com/notes/${noteHandle.uuid})`;
}
function generateFilename() {
  const now = /* @__PURE__ */ new Date();
  const YYMMDD = now.toISOString().slice(2, 10).replace(/-/g, "");
  const HHMMSS = now.toTimeString().slice(0, 8).replace(/:/g, "");
  return `Metadata_1.0_Report_${YYMMDD}_${HHMMSS}`;
}
function parseTagsArray(tagNames) {
  if (!tagNames) return [];
  return tagNames.split(",").map((tag) => tag.trim()).filter(Boolean);
}

// anp-02-metadata/lib/filters.js
var HAS_MEANINGFUL_CONTENT = /[^\s\\]/m;
var HIDDEN_TASKS_MARKER = "# Hidden tasks";
var COMPLETED_TASKS_MARKER = '# Completed tasks<!-- {"omit":true} -->';
async function getNotes(app, inputs) {
  const { insertFormat } = inputs;
  if (["both_table", "names_only", "tags_only", "published_only", "raw_data", "empty_names_only", "empty_tags_only"].includes(insertFormat)) {
    return processMethod1(app, inputs);
  }
  if (insertFormat === "empty_content_only") {
    return processMethod2(app, inputs);
  }
  return processMethod3(app, inputs);
}
async function processMethod1(app, inputs) {
  const { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertFormat } = inputs;
  const tagsArray = parseTagsArray(tagNames);
  let notes = tagsArray.length > 0 ? (await Promise.all(tagsArray.map((tag) => app.filterNotes({ tag, group: "^vault", query: nameFilter })))).flat() : await app.filterNotes({ group: "^vault", query: nameFilter });
  const notesByUUID = new Map(notes.map((note) => [note.uuid, note]));
  notes = Array.from(notesByUUID.values());
  notes.forEach((note) => {
    if (!note.name) note.name = "Untitled Note";
    if (!note.tags) note.tags = [];
  });
  if (sortTagOption === "asc") {
    notes.sort((a, b) => (a.tags || []).join(", ").localeCompare((b.tags || []).join(", "), void 0, { numeric: true, sensitivity: "base" }));
  } else if (sortTagOption === "desc") {
    notes.sort((a, b) => (b.tags || []).join(", ").localeCompare((a.tags || []).join(", "), void 0, { numeric: true, sensitivity: "base" }));
  }
  if (sortOption === "asc") {
    notes.sort((a, b) => a.name.localeCompare(b.name, void 0, { numeric: true, sensitivity: "base" }));
  } else if (sortOption === "desc") {
    notes.sort((a, b) => b.name.localeCompare(a.name, void 0, { numeric: true, sensitivity: "base" }));
  }
  let results = /* @__PURE__ */ new Set();
  const publicResults = [];
  for (const note of notes) {
    const tags = sortTags ? [...note.tags || []].sort((a, b) => a.localeCompare(b, void 0, { numeric: true, sensitivity: "base" })) : note.tags || [];
    if (insertFormat === "both_table") {
      results.add({ uuid: note.uuid, name: note.name, tags });
    } else if (insertFormat === "names_only") {
      results.add({ uuid: note.uuid, name: note.name, tags: [] });
    } else if (insertFormat === "tags_only") {
      tags.forEach((tag) => results.add({ uuid: "", name: tag, tags: [] }));
    } else if (insertFormat === "published_only") {
      try {
        const publicURL = await app.getNotePublicURL({ uuid: note.uuid });
        if (publicURL) {
          publicResults.push({ uuid: note.uuid, name: note.name, tags: [], publicURL });
        }
      } catch (err) {
        console.error(`[Metadata] getNotePublicURL failed for ${note.uuid}:`, err);
      }
    } else if (insertFormat === "raw_data") {
      results.add({ uuid: note.uuid, name: note.name, tags });
    } else if (insertFormat === "empty_names_only") {
      if (note.name === "Untitled Note") {
        results.add({ uuid: note.uuid, name: note.name, tags });
      }
    } else if (insertFormat === "empty_tags_only") {
      if (!tags.length) {
        results.add({ uuid: note.uuid, name: note.name, tags: [] });
      }
    }
  }
  if (insertFormat === "tags_only") {
    const sortedTags = Array.from(results).filter((item) => item && item.name).sort((a, b) => a.name.localeCompare(b.name, void 0, { numeric: true, sensitivity: "base" }));
    results = new Set(sortedTags);
  }
  return { results, publicResults };
}
async function processMethod2(app, inputs) {
  const { tagNames, nameFilter } = inputs;
  const tagsArray = parseTagsArray(tagNames);
  let notes = tagsArray.length > 0 ? (await Promise.all(tagsArray.map((tag) => app.filterNotes({ tag, group: "^vault", query: nameFilter })))).flat() : await app.filterNotes({ group: "^vault", query: nameFilter });
  const notesByUUID = new Map(notes.map((note) => [note.uuid, note]));
  notes = Array.from(notesByUUID.values());
  if (nameFilter) {
    const lowerCaseFilter = nameFilter.toLowerCase();
    notes = notes.filter((note) => note.name && note.name.toLowerCase().includes(lowerCaseFilter));
  }
  notes.sort((a, b) => (a.name || "").localeCompare(b.name || "", void 0, { numeric: true, sensitivity: "base" }));
  const emptyNotes = /* @__PURE__ */ new Set();
  for (const noteHandle of notes) {
    try {
      let noteContent = await app.getNoteContent(noteHandle);
      if (noteContent.includes(HIDDEN_TASKS_MARKER)) continue;
      const cutoff = noteContent.indexOf(COMPLETED_TASKS_MARKER);
      if (cutoff !== -1) {
        noteContent = noteContent.slice(0, cutoff);
      }
      const isEmpty = noteContent.trim() === "" || !HAS_MEANINGFUL_CONTENT.test(noteContent);
      if (isEmpty) {
        emptyNotes.add({ uuid: noteHandle.uuid, name: noteHandle.name || "Untitled Note", tags: noteHandle.tags || [] });
      }
    } catch (err) {
      if (err instanceof TypeError) continue;
      console.error(`[Metadata] getNoteContent failed for ${noteHandle.uuid}:`, err);
    }
  }
  return { results: emptyNotes, publicResults: [] };
}
async function processMethod3(app, inputs) {
  const { tagNames, nameFilter, insertFormat } = inputs;
  const tagsArray = parseTagsArray(tagNames);
  const notesGroup = insertFormat;
  let notes = tagsArray.length > 0 ? (await Promise.all(tagsArray.map((tag) => app.filterNotes({ tag, group: notesGroup, query: nameFilter })))).flat() : await app.filterNotes({ group: notesGroup, query: nameFilter });
  const notesByUUID = new Map(notes.map((note) => [note.uuid, note]));
  notes = Array.from(notesByUUID.values());
  if (nameFilter) {
    const lowerCaseFilter = nameFilter.toLowerCase();
    notes = notes.filter((note) => note.name && note.name.toLowerCase().includes(lowerCaseFilter));
  }
  notes.sort((a, b) => (a.name || "").localeCompare(b.name || "", void 0, { numeric: true, sensitivity: "base" }));
  const groupResults = new Set(
    notes.map((noteHandle) => ({
      uuid: noteHandle.uuid,
      name: noteHandle.name || "Untitled Note",
      tags: noteHandle.tags || []
    }))
  );
  return { results: groupResults, publicResults: [] };
}

// anp-02-metadata/lib/formatter.js
function generateOutput(results, publicResults, insertFormat) {
  const resultsArr = Array.from(results);
  const parseItem = (item) => {
    if (typeof item === "object" && item !== null) {
      return {
        name: item.name || "Untitled Note",
        uuid: item.uuid || "",
        tags: Array.isArray(item.tags) ? item.tags : [],
        publicURL: item.publicURL || ""
      };
    }
    const cleanRow = String(item).trim();
    const parts = cleanRow.split("|");
    if (parts.length >= 3) {
      let cellName = parts[1] ? parts[1].trim() : "";
      const cellTags = parts[2] ? parts[2].trim().split(", ").map((t) => t.trim()).filter(Boolean) : [];
      const mdMatch = cellName.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
      if (mdMatch) {
        const uuidMatch = mdMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
        return {
          name: mdMatch[1],
          uuid: uuidMatch ? uuidMatch[1] : "",
          tags: cellTags,
          publicURL: parts[2] ? parts[2].trim() : ""
        };
      }
      return {
        name: cellName,
        uuid: "",
        tags: cellTags,
        publicURL: parts[2] ? parts[2].trim() : ""
      };
    }
    let displayRow = cleanRow;
    if (displayRow.startsWith("- ")) displayRow = displayRow.slice(2).trim();
    const mdLinkMatch = displayRow.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      const uuidMatch = mdLinkMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
      return { name: mdLinkMatch[1], uuid: uuidMatch ? uuidMatch[1] : "", tags: [], publicURL: "" };
    }
    return { name: displayRow, uuid: "", tags: [], publicURL: "" };
  };
  if (insertFormat === "both_table" || insertFormat === "empty_names_only" || insertFormat === "empty_tags_only") {
    const rows2 = resultsArr.map((item) => {
      const parsed = parseItem(item);
      const link = parsed.uuid ? `[${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})` : typeof item === "string" && item.includes("[") ? item.split("|")[1].trim() : parsed.name;
      return `| ${link} | ${parsed.tags.join(", ")} |`;
    });
    const resultText2 = "| Note Name | Tags |\n|---|---|\n" + rows2.join("\n");
    const resultCSV2 = "Note Name,Tags\n" + resultsArr.map((item) => {
      const parsed = parseItem(item);
      const nameField = typeof item === "string" && item.includes("[") ? item.split("|")[1].trim() : parsed.name;
      return `"${nameField.replace(/"/g, '""')}","${parsed.tags.join(", ").replace(/"/g, '""')}"`;
    }).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  if (insertFormat === "published_only") {
    const rows2 = publicResults.map((item) => {
      if (typeof item === "string") {
        return item;
      }
      const parsed = parseItem(item);
      const link = parsed.uuid ? `[${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})` : parsed.name;
      const publicLink = parsed.publicURL ? `[${parsed.publicURL}](${parsed.publicURL})` : "";
      return `| ${link} | ${publicLink} |`;
    });
    const resultText2 = "| Notes | Public URL |\n|---|---|\n" + rows2.join("\n");
    const resultCSV2 = "Notes,Public URL\n" + publicResults.map((item) => {
      if (typeof item === "string") {
        const parts = item.split("|");
        if (parts.length >= 3) {
          const name = parts[1].trim();
          const url = parts[2].trim();
          return `"${name.replace(/"/g, '""')}","${url.replace(/"/g, '""')}"`;
        }
        return "";
      }
      const parsed = parseItem(item);
      const nameField = parsed.name;
      const urlField = parsed.publicURL;
      return `"${nameField.replace(/"/g, '""')}","${urlField.replace(/"/g, '""')}"`;
    }).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  if (insertFormat === "names_only") {
    const rows2 = resultsArr.map((item) => {
      const parsed = parseItem(item);
      if (parsed.uuid) {
        return `[${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})`;
      }
      return typeof item === "string" ? item : parsed.name;
    });
    const resultText2 = rows2.join("\n");
    const resultCSV2 = rows2.map((item) => `"${item.replace(/"/g, '""')}"`).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  if (insertFormat === "tags_only") {
    const rows2 = resultsArr.map((item) => {
      const parsed = parseItem(item);
      return parsed.name;
    });
    const resultText2 = rows2.join("\n");
    const resultCSV2 = rows2.map((item) => `"${item.replace(/"/g, '""')}"`).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  const rows = resultsArr.map((item) => {
    const parsed = parseItem(item);
    if (insertFormat === "raw_data") {
      return `${parsed.name} | ${parsed.uuid} | ${parsed.tags.join(", ")}`;
    }
    return `- [${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})`;
  });
  const resultText = rows.join("\n");
  const resultCSV = resultsArr.map((item) => {
    const parsed = parseItem(item);
    if (insertFormat === "raw_data") {
      return `"${parsed.name.replace(/"/g, '""')}","${parsed.uuid}","${parsed.tags.join(", ").replace(/"/g, '""')}"`;
    }
    return `"[${parsed.name.replace(/"/g, '""')}](https://www.amplenote.com/notes/${parsed.uuid})"`;
  }).join("\n");
  return { resultText, resultCSV };
}
function appendSummary(resultText, resultCSV, summaryObject) {
  const inputSummary = `### Report Details: <!-- {"collapsed":true} -->
- Number of notes: ${summaryObject.lineCount ?? "None"}
- Tags to filter: ${summaryObject.tagNames || "None"}
- Note name filter: ${summaryObject.nameFilter || "None"}
- Sort by name: ${summaryObject.sortOption || "None"}
- Sort tags by name: ${summaryObject.sortTagOption || "None"}
- Sort tags alphabetically within a Note: ${summaryObject.sortTags ? "Yes" : "No"}
- Insert option: ${summaryObject.insertOption}
- Format to insert: ${summaryObject.insertFormat}
- Filename: ${summaryObject.filename}
`;
  const finalText = resultText + `

${inputSummary}`;
  const csvSummaryLine = inputSummary.replace(' <!-- {"collapsed":true} -->', "").trim().split("\n").join(" | ");
  const finalCSV = resultCSV + `

"${csvSummaryLine}"`;
  return { finalText, finalCSV };
}

// anp-02-metadata/lib/actions.js
async function handleAction(app, resultText, resultCSV, insertOption, filename, outputMode = "bullet") {
  try {
    let contentToInsert = resultText;
    if (outputMode === "sentence" && insertOption === "current_note") {
      const lines = resultText.split("\n");
      const sentenceLines = lines.map((line) => {
        if (line.startsWith("- ") || line.startsWith("| ")) {
          return `${line} /`;
        }
        return line;
      });
      contentToInsert = sentenceLines.join("\n");
    }
    if (insertOption === "current_note") {
      await app.context.replaceSelection(contentToInsert);
    } else if (insertOption === "new_note") {
      const noteUUID = await app.createNote(`${filename}`, ["-reports/-metadata-reports"]);
      if (!noteUUID) {
        throw new Error("Failed to create a new note. The returned note UUID was empty.");
      }
      await app.insertContent({ uuid: noteUUID }, contentToInsert);
    } else if (insertOption === "download_md") {
      downloadFile(contentToInsert, `${filename}.md`, "text/markdown;charset=utf-8");
    } else if (insertOption === "download_csv") {
      downloadFile(resultCSV, `${filename}.csv`, "text/csv;charset=utf-8");
    } else if (insertOption === "download_txt") {
      downloadFile(contentToInsert, `${filename}.txt`, "text/plain;charset=utf-8");
    }
  } catch (err) {
    console.error("[Metadata] handleAction failed:", err);
    throw err;
  }
}
function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

// anp-02-metadata/lib/main.js
var TABLE_FORMATS = /* @__PURE__ */ new Set(["both_table", "empty_names_only", "empty_tags_only", "published_only"]);
async function runMetadataPlugin(app) {
  try {
    const settings = app.settings || {};
    let outputMode = settings["Output Mode"];
    if (!outputMode) {
      const prefResult = await app.prompt("Welcome to Metadata Plugin! Choose your default preferences:", {
        inputs: [
          {
            label: "Default List Layout",
            type: "select",
            options: [
              { label: "Bullet Points", value: "bullet" },
              { label: "Sentences with / Comments", value: "sentence" }
            ]
          }
        ]
      });
      if (prefResult && prefResult[0]) {
        outputMode = prefResult[0];
        if (typeof app.setSetting === "function") {
          await app.setSetting("Output Mode", outputMode);
        }
      } else {
        outputMode = "bullet";
      }
    }
    const result = await app.prompt("Enter your filter criteria (Anyone or Both [Name_Tag]!)", {
      inputs: FILTER_OPTIONS
    });
    if (!result) {
      app.alert("Operation has been cancelled. Tata! Bye Bye! Cya!");
      return;
    }
    const [tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertOption, insertFormat] = result;
    if (!insertOption || !insertFormat) {
      app.alert("Note: Both insertOption and insertFormat (Mandatory Fields) must be selected");
      return;
    }
    const hasFilter = tagNames || nameFilter || sortOption || sortTagOption || sortTags;
    if (!hasFilter) {
      app.alert("Note: At least one of the Optional Items (tagNames, nameFilter, sortOption, sortTagOption, or sortTags) must be selected");
      return;
    }
    app.alert("Working on it... This may take a few minutes for large notebooks. The app might seem unresponsive but we're working on it.");
    const inputs = { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertOption, insertFormat, outputMode };
    const { results, publicResults } = await getNotes(app, inputs);
    const { resultText, resultCSV } = generateOutput(results, publicResults, insertFormat);
    const filename = generateFilename();
    const rawContent = insertOption === "download_csv" ? resultCSV : resultText;
    const rawLineCount = rawContent.split("\n").length;
    const lineCount = TABLE_FORMATS.has(insertFormat) ? rawLineCount - 2 : rawLineCount;
    const summaryObject = {
      lineCount,
      tagNames,
      nameFilter,
      sortOption,
      sortTagOption,
      sortTags,
      insertOption,
      insertFormat,
      filename,
      outputMode
    };
    const { finalText, finalCSV } = appendSummary(resultText, resultCSV, summaryObject);
    await handleAction(app, finalText, finalCSV, insertOption, filename, outputMode);
    app.alert("Results Generated and Pasted/Downloaded Successfully!");
  } catch (error) {
    console.error("[Metadata] runMetadataPlugin failed:", error);
    app.alert(String(error));
  }
}

// anp-02-metadata/lib/embed.js
function renderMetadataEmbed(app) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Metadata Embed Interface</title>
<style>
  :root {
    --bg-color: #1a1b26;
    --card-bg: #24283b;
    --text-color: #c0caf5;
    --accent-color: #7aa2f7;
    --border-color: #414868;
    --heart-color: #f7768e;
  }

  body.theme-cyber {
    --bg-color: #0d0f18;
    --card-bg: #151928;
    --text-color: #00f0ff;
    --accent-color: #ff007f;
    --border-color: #263354;
    --heart-color: #ff0055;
  }

  body.theme-solarized {
    --bg-color: #fdf6e3;
    --card-bg: #eee8d5;
    --text-color: #657b83;
    --accent-color: #268bd2;
    --border-color: #cbd2c0;
    --heart-color: #dc322f;
  }

  body.theme-emerald {
    --bg-color: #062c24;
    --card-bg: #0b3c32;
    --text-color: #a7f3d0;
    --accent-color: #10b981;
    --border-color: #155e75;
    --heart-color: #f43f5e;
  }

  body.theme-midnight {
    --bg-color: #000000;
    --card-bg: #111111;
    --text-color: #ffffff;
    --accent-color: #3b82f6;
    --border-color: #333333;
    --heart-color: #ef4444;
  }

  body.theme-pastel {
    --bg-color: #fcf4f6;
    --card-bg: #fff0f5;
    --text-color: #4a4e69;
    --accent-color: #9a8c98;
    --border-color: #f2e9e1;
    --heart-color: #e29578;
  }

  html, body {
    height: 100%;
    margin: 0;
    padding: 8px 12px;
    box-sizing: border-box;
    background-color: var(--bg-color);
    color: var(--text-color);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.3s ease;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
    gap: 6px;
    flex-shrink: 0;
  }

  .title-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-grow: 1;
    flex-wrap: wrap;
  }

  .title {
    font-size: 0.95rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }

  select.report-select {
    background: var(--card-bg);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    padding: 5px 8px;
    border-radius: 5px;
    font-size: 0.78rem;
    outline: none;
    cursor: pointer;
    flex-grow: 1;
    max-width: 240px;
    transition: border-color 0.2s ease;
  }

  input.filter-input {
    background: var(--card-bg);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    padding: 5px 8px;
    border-radius: 5px;
    font-size: 0.78rem;
    outline: none;
    width: 120px;
    transition: border-color 0.2s ease;
  }

  select.report-select:hover, select.report-select:focus,
  input.filter-input:hover, input.filter-input:focus {
    border-color: var(--accent-color);
  }

  .controls {
    display: flex;
    gap: 5px;
    align-items: center;
  }

  .icon-btn {
    background: var(--card-bg);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    width: 30px;
    height: 30px;
    padding: 0;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.15s ease, background-color 0.2s ease, border-color 0.2s ease;
  }

  .icon-btn:hover {
    transform: translateY(-1px);
    border-color: var(--accent-color);
    background: rgba(255, 255, 255, 0.05);
  }

  .icon-btn svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .progress-container {
    width: 100%;
    height: 3px;
    background: var(--border-color);
    border-radius: 2px;
    overflow: hidden;
    margin-bottom: 8px;
    flex-shrink: 0;
  }

  .progress-bar {
    height: 100%;
    width: 0%;
    background: var(--accent-color);
    transition: width 0.3s ease;
  }

  .table-container {
    flex-grow: 1;
    overflow-y: auto;
    overflow-x: auto;
    background: var(--card-bg);
    border-radius: 6px;
    border: 1px solid var(--border-color);
  }

  .table-container::-webkit-scrollbar {
    width: 7px;
    height: 7px;
  }
  .table-container::-webkit-scrollbar-track {
    background: var(--card-bg);
  }
  .table-container::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 4px;
  }
  .table-container::-webkit-scrollbar-thumb:hover {
    background: var(--accent-color);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 0.78rem;
  }

  th, td {
    padding: 7px 10px;
    border-bottom: 1px solid var(--border-color);
    word-break: break-word;
  }

  th {
    position: sticky;
    top: 0;
    z-index: 2;
    cursor: pointer;
    user-select: none;
    background: var(--card-bg);
    border-bottom: 2px solid var(--border-color);
    font-size: 0.8rem;
  }

  th:hover {
    color: var(--accent-color);
  }

  .badge {
    display: inline-block;
    padding: 2px 6px;
    font-size: 0.75rem;
    border-radius: 4px;
    background: var(--border-color);
    margin-right: 4px;
  }

  .note-link:focus-visible {
    outline: 2px solid var(--accent-color);
    outline-offset: 2px;
    border-radius: 2px;
  }

  @media (max-width: 480px) {
    select.report-select {
      max-width: 100%;
      width: 100%;
    }
    input.filter-input {
      width: 100%;
    }
    .title {
      font-size: 0.88rem;
    }
  }
</style>
</head>
<body class="theme-dark">

<div class="header">
  <div class="title-group">
    <div class="title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
      Metadata
    </div>
    <select id="reportSelect" class="report-select">
      <option value="both_table">Note Name & Tags (Table)</option>
      <option value="names_only">Note Names Only</option>
      <option value="tags_only">Note Tags Only</option>
      <option value="empty_names_only">Untitled Notes (Table)</option>
      <option value="empty_tags_only">Untagged Notes (Table)</option>
      <option value="empty_content_only">Undocumented Notes (w/Hidden-task/s)</option>
      <option value="published_only">Published Notes (Table)</option>
      <option value="archived">Archived - Grouped-folders</option>
      <option value="vault">Vault Notes - Grouped-folders</option>
      <option value="deleted">Deleted Notes - Grouped-folders</option>
      <option value="plugin">Active plugin notes - Grouped-folders</option>
      <option value="taskLists">Task Lists - Notes-having-tasks</option>
      <option value="untagged">Un-tagged - Notes-untagged</option>
      <option value="created">Created by me - Shared-notes</option>
      <option value="public">Shared publicly - Shared-notes</option>
      <option value="shared">Shared notes - Shared-notes</option>
      <option value="shareReceived">Notes shared with me - Shared-notes</option>
      <option value="notCreated">Notes not created by me - Shared-notes</option>
      <option value="shareSent">Notes I shared with others - Shared-notes</option>
      <option value="thisWeek">This week - Created-date</option>
      <option value="today">Today - Created-date</option>
      <option value="saving">Notes Saving - Low-level-queries</option>
      <option value="stale">Notes Downloading - Low-level-queries</option>
      <option value="indexing">Notes Indexing - Low-level-queries</option>
      <option value="raw_data">Raw data</option>
    </select>
    <input type="text" id="filterInput" class="filter-input" placeholder="Filter items..." />
  </div>
  
  <div class="controls">
    <button id="themeBtn" class="icon-btn" title="Cycle Theme">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
    </button>
    
    <button id="refreshBtn" class="icon-btn" title="Fetch / Refresh Report Data">
      <svg viewBox="0 0 24 24"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
    </button>

    <button id="saveBtn" class="icon-btn" title="Save Table to Active Note">
      <svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
    </button>
  </div>
</div>

<div class="progress-container">
  <div id="progressBar" class="progress-bar"></div>
</div>

<div class="table-container">
  <table id="metadataTable">
    <thead>
      <tr>
        <th id="thName">Note / Item \u21D5</th>
        <th id="thTags">Tags / Detail \u21D5</th>
      </tr>
    </thead>
    <tbody id="tableBody">
      <tr><td colspan="2" style="text-align:center; padding: 24px;">Select a Report Option or click Refresh to fetch data on-demand.</td></tr>
    </tbody>
  </table>
</div>

<script>
  const themes = ['theme-dark', 'theme-cyber', 'theme-solarized', 'theme-emerald', 'theme-midnight', 'theme-pastel'];
  let currentThemeIdx = 0;
  let notesData = [];
  let sortDir = { name: 1, tags: 1 };

  const savedTheme = localStorage.getItem('metadata_plugin_theme') || 'theme-dark';
  currentThemeIdx = themes.indexOf(savedTheme);
  if (currentThemeIdx === -1) currentThemeIdx = 0;
  document.body.className = themes[currentThemeIdx];

  document.getElementById('themeBtn').addEventListener('click', () => {
    document.body.classList.remove(themes[currentThemeIdx]);
    currentThemeIdx = (currentThemeIdx + 1) % themes.length;
    document.body.classList.add(themes[currentThemeIdx]);
    localStorage.setItem('metadata_plugin_theme', themes[currentThemeIdx]);
  });

  document.getElementById('filterInput').addEventListener('input', () => {
    renderRows();
  });

  document.getElementById('thName').addEventListener('click', () => sortTable('name'));
  document.getElementById('thTags').addEventListener('click', () => sortTable('tags'));

  function sortTable(key) {
    sortDir[key] *= -1;
    notesData.sort((a, b) => {
      const valA = String(a[key] || '');
      const valB = String(b[key] || '');
      return valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' }) * sortDir[key];
    });
    renderRows();
  }

  function setNotesData(data) {
    notesData = (data || []).map(n => ({
      ...n,
      _searchStr: (String(n.name || '') + ' ' + (Array.isArray(n.tags) ? n.tags.join(' ') : String(n.tags || ''))).toLowerCase()
    }));
  }

  function updateProgressBar(percentage) {
    const pb = document.getElementById('progressBar');
    if (pb) pb.style.width = percentage + '%';
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('.note-link');
    if (link) {
      e.preventDefault();
      const uuid = link.getAttribute('data-note-uuid');
      if (uuid && window.callAmplenotePlugin) {
        window.callAmplenotePlugin('navigateNote', { uuid }).catch(console.error);
      } else {
        const url = link.getAttribute('data-note-url');
        if (url && window.callAmplenotePlugin) {
          window.callAmplenotePlugin('navigateNote', { url }).catch(console.error);
        }
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    const link = e.target.closest('.note-link');
    if (link && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      link.click();
    }
  });

  function renderRows() {
    const tbody = document.getElementById('tableBody');
    const query = (document.getElementById('filterInput').value || '').toLowerCase().trim();
    
    let filtered = notesData;
    if (query) {
      filtered = notesData.filter(n => n._searchStr ? n._searchStr.includes(query) : true);
    }

    if (!filtered.length) {
      tbody.replaceChildren();
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 2;
      td.style.textAlign = 'center';
      td.style.padding = '20px';
      td.textContent = 'No entries match your search.';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach(n => {
      const tr = document.createElement('tr');
      const tdName = document.createElement('td');
      const tdTags = document.createElement('td');
      
      const displayName = n.name || 'Untitled Note';
      if (n.uuid) {
        const span = document.createElement('span');
        span.className = 'note-link';
        span.setAttribute('data-note-uuid', n.uuid);
        span.setAttribute('role', 'button');
        span.setAttribute('tabindex', '0');
        span.style.cssText = 'color:var(--accent-color);cursor:pointer;font-weight:600;text-decoration:none;';
        span.textContent = displayName;
        tdName.appendChild(span);
      } else {
        const strong = document.createElement('strong');
        strong.textContent = displayName;
        tdName.appendChild(strong);
      }

      if (Array.isArray(n.tags)) {
        n.tags.forEach(t => {
          const badge = document.createElement('span');
          badge.className = 'badge';
          badge.textContent = '#' + t;
          tdTags.appendChild(badge);
        });
      } else if (n.tags) {
        tdTags.textContent = String(n.tags);
      }

      tr.appendChild(tdName);
      tr.appendChild(tdTags);
      fragment.appendChild(tr);
    });

    tbody.replaceChildren(fragment);
  }

  // IndexedDB Cache with Expiration & Automatic Cleanup
  let db;
  const dbReq = indexedDB.open('localindex_db', 2);
  dbReq.onupgradeneeded = (e) => {
    db = e.target.result;
    if (!db.objectStoreNames.contains('reports')) {
      db.createObjectStore('reports', { keyPath: 'format' });
    }
  };
  dbReq.onsuccess = (e) => {
    db = e.target.result;
    loadCacheForCurrentFormat();
  };

  function loadCacheForCurrentFormat() {
    if (!db || !db.objectStoreNames.contains('reports')) {
      triggerRefresh();
      return;
    }
    const selectedFormat = document.getElementById('reportSelect').value;
    try {
      const tx = db.transaction('reports', 'readonly');
      const store = tx.objectStore('reports');
      const req = store.get(selectedFormat);
      req.onsuccess = () => {
        if (req.result && req.result.data && req.result.data.length) {
          const age = Date.now() - (req.result.timestamp || 0);
          const isExpired = age > 86400000; // 24h TTL
          const isWrongVersion = req.result.version !== 1;
          
          if (!isExpired && !isWrongVersion) {
            updateProgressBar(40);
            setNotesData(req.result.data);
            updateProgressBar(80);
            renderRows();
            updateProgressBar(100);
          } else {
            deleteCacheEntry(selectedFormat);
            triggerRefresh();
          }
        } else {
          triggerRefresh();
        }
      };
      req.onerror = () => triggerRefresh();
    } catch (err) {
      console.warn('IDB Load Error:', err);
      triggerRefresh();
    }
  }

  function deleteCacheEntry(format) {
    if (!db || !db.objectStoreNames.contains('reports')) return;
    try {
      const tx = db.transaction('reports', 'readwrite');
      const store = tx.objectStore('reports');
      store.delete(format);
    } catch (err) {
      console.warn('IDB Delete Error:', err);
    }
  }

  function saveCache(format, data) {
    if (!db || !db.objectStoreNames.contains('reports')) return;
    try {
      const tx = db.transaction('reports', 'readwrite');
      const store = tx.objectStore('reports');
      store.put({ 
        format, 
        data,
        timestamp: Date.now(),
        version: 1
      });
    } catch (err) {
      console.warn('IDB Save Error:', err);
    }
  }

  function triggerRefresh() {
    const selectedFormat = document.getElementById('reportSelect').value;
    updateProgressBar(20);
    if (window.callAmplenotePlugin) {
      updateProgressBar(50);
      window.callAmplenotePlugin('refreshNotes', { insertFormat: selectedFormat }).then((res) => {
        if (res && res.notes) {
          updateProgressBar(75);
          setNotesData(res.notes);
          saveCache(selectedFormat, res.notes);
          updateProgressBar(90);
          renderRows();
          updateProgressBar(100);
        }
      }).catch((err) => {
        console.error(err);
        updateProgressBar(0);
      });
    }
  }

  document.getElementById('reportSelect').addEventListener('change', loadCacheForCurrentFormat);
  document.getElementById('refreshBtn').addEventListener('click', triggerRefresh);

  setTimeout(() => {
    if (!notesData.length) {
      triggerRefresh();
    }
  }, 300);

  document.getElementById('saveBtn').addEventListener('click', () => {
    if (window.callAmplenotePlugin) {
      window.callAmplenotePlugin('saveToNote', notesData);
    }
  });
</script>
</body>
</html>
`;
}

// anp-02-metadata/metadata.js
var metadata_default = {
  insertText: {
    "Name_Tag": runMetadataPlugin
  },
  appOption: {
    "Open Metadata Dashboard": async function(app) {
      let lastChoice = (app.settings || {})["Last Embed View"];
      const choiceResult = await app.prompt("Choose Embed Launcher Target:", {
        inputs: [
          {
            label: "Launch Target",
            type: "select",
            options: [
              { label: "Peek Viewer (Sidebar)", value: "sidebar" },
              { label: "Full Embed (Dashboard)", value: "fullscreen" }
            ],
            value: lastChoice || "sidebar"
          }
        ]
      });
      if (!choiceResult) return;
      const target = Array.isArray(choiceResult) ? choiceResult[0] : choiceResult;
      if (typeof app.setSetting === "function") {
        await app.setSetting("Last Embed View", target);
      }
      if (target === "fullscreen") {
        await app.openEmbed();
        if (app.context && app.context.pluginUUID) {
          await app.navigate("https://www.amplenote.com/notes/plugins/" + app.context.pluginUUID);
        }
      } else {
        await app.openSidebarEmbed(1);
      }
    }
  },
  noteOption: {
    "Open Metadata Dashboard": async function(app) {
      let lastChoice = (app.settings || {})["Last Embed View"];
      const choiceResult = await app.prompt("Choose Embed Launcher Target:", {
        inputs: [
          {
            label: "Launch Target",
            type: "select",
            options: [
              { label: "Peek Viewer (Sidebar)", value: "sidebar" },
              { label: "Full Embed (Dashboard)", value: "fullscreen" }
            ],
            value: lastChoice || "sidebar"
          }
        ]
      });
      if (!choiceResult) return;
      const target = Array.isArray(choiceResult) ? choiceResult[0] : choiceResult;
      if (typeof app.setSetting === "function") {
        await app.setSetting("Last Embed View", target);
      }
      if (target === "fullscreen") {
        await app.openEmbed();
        if (app.context && app.context.pluginUUID) {
          await app.navigate("https://www.amplenote.com/notes/plugins/" + app.context.pluginUUID);
        }
      } else {
        await app.openSidebarEmbed(1);
      }
    }
  },
  renderEmbed(app) {
    return renderMetadataEmbed(app);
  },
  async onEmbedCall(app, actionName, payload) {
    if (actionName === "refreshNotes") {
      const format = payload && payload.insertFormat ? payload.insertFormat : "both_table";
      const inputs = {
        tagNames: "",
        nameFilter: "",
        sortOption: "",
        sortTagOption: "",
        sortTags: false,
        insertFormat: format
      };
      const { results, publicResults } = await getNotes(app, inputs);
      const dataSource = format === "published_only" ? publicResults : Array.from(results);
      const notes = dataSource.map((item) => {
        if (typeof item === "object" && item !== null) {
          return {
            uuid: item.uuid || "",
            name: item.name || "Untitled Note",
            tags: Array.isArray(item.tags) ? item.tags : []
          };
        }
        let cleanRow = String(item).trim();
        const parts = cleanRow.split("|");
        if (parts.length >= 3) {
          let cellName = parts[1] ? parts[1].trim() : "";
          const cellTags = parts[2] ? parts[2].trim().split(", ").filter(Boolean) : [];
          const mdMatch = cellName.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
          if (mdMatch) {
            const uuidMatch = mdMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
            return { name: mdMatch[1], uuid: uuidMatch ? uuidMatch[1] : "", tags: cellTags };
          }
          const htmlMatch = cellName.match(/<a\s+href=["']([^"']+)["'][^>]*>(.*?)<\/a>/i);
          if (htmlMatch) {
            const uuidMatch = htmlMatch[1].match(/\/notes\/([a-zA-Z0-9-]+)/);
            return { name: htmlMatch[2], uuid: uuidMatch ? uuidMatch[1] : "", tags: cellTags };
          }
          return { name: cellName, uuid: "", tags: cellTags };
        }
        if (cleanRow.startsWith("- ")) cleanRow = cleanRow.slice(2).trim();
        const mdLinkMatch = cleanRow.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
        if (mdLinkMatch) {
          const uuidMatch = mdLinkMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
          return { name: mdLinkMatch[1], uuid: uuidMatch ? uuidMatch[1] : "", tags: [] };
        }
        const htmlLinkMatch = cleanRow.match(/<a\s+href=["']([^"']+)["'][^>]*>(.*?)<\/a>/i);
        if (htmlLinkMatch) {
          const uuidMatch = htmlLinkMatch[1].match(/\/notes\/([a-zA-Z0-9-]+)/);
          return { name: htmlLinkMatch[2], uuid: uuidMatch ? uuidMatch[1] : [], tags: [] };
        }
        return { name: cleanRow, uuid: "", tags: [] };
      });
      return { type: "SET_NOTES", notes };
    }
    if (actionName === "navigateNote") {
      if (payload && payload.uuid) {
        await app.navigate(`https://www.amplenote.com/notes/${payload.uuid}`);
      } else if (payload && payload.url) {
        await app.navigate(payload.url);
      }
    }
    if (actionName === "saveToNote") {
      const notes = payload || [];
      const text = notes.map((n) => {
        const name = n.name || "Untitled Note";
        const tags = Array.isArray(n.tags) && n.tags.length ? ` [${n.tags.join(", ")}]` : "";
        return `- ${name}${tags}`;
      }).join("\n");
      try {
        console.log("[Metadata] saveToNote app.context:", app.context);
        const targetUUID = app.context?.noteUUID || app.context?.uuid || app.noteUUID || (typeof app.context?.getNoteUUID === "function" ? await app.context.getNoteUUID() : null);
        if (targetUUID && typeof app.insertNoteContent === "function") {
          await app.insertNoteContent({ uuid: targetUUID }, text, { atEnd: true });
          if (typeof app.alert === "function") {
            app.alert("\u2705 Saved to current note!");
          }
          return { success: true };
        } else if (app.context && typeof app.context.replaceSelection === "function") {
          await app.context.replaceSelection(text);
          if (typeof app.alert === "function") {
            app.alert("\u2705 Saved to current note!");
          }
          return { success: true };
        } else {
          const created = await app.createNote("Metadata Report", ["-reports/-metadata-reports"]);
          const newUUID = typeof created === "string" ? created : created ? created.uuid : null;
          if (newUUID) {
            await app.insertNoteContent({ uuid: newUUID }, text, { atEnd: true });
            await app.navigate(`https://www.amplenote.com/notes/${newUUID}`);
            if (typeof app.alert === "function") {
              app.alert("\u2705 Saved to new Metadata Report note!");
            }
            return { success: true };
          }
          throw new Error("Could not find current note or create a report note.");
        }
      } catch (err) {
        console.error("[Metadata] saveToNote failed:", err);
        if (typeof app.alert === "function") {
          app.alert("Failed to save: " + err.message);
        }
        return { success: false, error: err.message };
      }
    }
  },
  _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};


return metadata_default;
})()