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
  });
  if (sortTagOption === "asc") {
    notes.sort((a, b) => a.tags.join(", ").localeCompare(b.tags.join(", ")));
  } else if (sortTagOption === "desc") {
    notes.sort((a, b) => b.tags.join(", ").localeCompare(a.tags.join(", ")));
  }
  if (sortOption === "asc") {
    notes.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortOption === "desc") {
    notes.sort((a, b) => b.name.localeCompare(a.name));
  }
  let results = /* @__PURE__ */ new Set();
  const publicResults = [];
  for (const note of notes) {
    const tags = sortTags ? [...note.tags].sort((a, b) => a.localeCompare(b)) : note.tags;
    const noteLink = createMDLinkFromNoteHandle(note);
    const tagString = tags.join(", ");
    if (insertFormat === "both_table") {
      results.add(`| ${noteLink} | ${tagString} |`);
    } else if (insertFormat === "names_only") {
      results.add(noteLink);
    } else if (insertFormat === "tags_only") {
      tags.forEach((tag) => results.add(tag));
    } else if (insertFormat === "published_only") {
      try {
        const publicURL = await app.getNotePublicURL({ uuid: note.uuid });
        if (publicURL) {
          publicResults.push(`| [${note.name}](https://www.amplenote.com/notes/${note.uuid}) | [${publicURL}](${publicURL}) |`);
        }
      } catch (err) {
        console.error(`[Metadata] getNotePublicURL failed for ${note.uuid}:`, err);
      }
    } else if (insertFormat === "raw_data") {
      results.add(`${note.name} | ${note.uuid} | ${tagString}`);
    } else if (insertFormat === "empty_names_only") {
      if (note.name === "Untitled Note") {
        results.add(`| ${noteLink} | ${tagString} |`);
      }
    } else if (insertFormat === "empty_tags_only") {
      if (!tagString) {
        results.add(`| ${noteLink} | ${tagString} |`);
      }
    }
  }
  if (insertFormat === "tags_only") {
    const sortedTags = Array.from(results).filter(Boolean).sort((a, b) => a.localeCompare(b));
    results = new Set(sortedTags);
  }
  return { results, publicResults };
}
async function processMethod2(app, inputs) {
  const { tagNames, nameFilter } = inputs;
  const tagsArray = parseTagsArray(tagNames);
  let notes = tagsArray.length > 0 ? (await Promise.all(tagsArray.map((tag) => app.filterNotes({ tag, group: "^vault", query: nameFilter })))).flat() : await app.filterNotes({ group: "^vault", query: nameFilter });
  if (nameFilter) {
    const lowerCaseFilter = nameFilter.toLowerCase();
    notes = notes.filter((note) => note.name && note.name.toLowerCase().includes(lowerCaseFilter));
  }
  notes.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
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
        emptyNotes.add(`- [${noteHandle.name || "Untitled Note"}](https://www.amplenote.com/notes/${noteHandle.uuid})`);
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
  if (nameFilter) {
    const lowerCaseFilter = nameFilter.toLowerCase();
    notes = notes.filter((note) => note.name && note.name.toLowerCase().includes(lowerCaseFilter));
  }
  notes.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const groupResults = new Set(
    notes.map((noteHandle) => `- [${noteHandle.name || "Untitled Note"}](https://www.amplenote.com/notes/${noteHandle.uuid})`)
  );
  return { results: groupResults, publicResults: [] };
}

// anp-02-metadata/lib/formatter.js
function generateOutput(results, publicResults, insertFormat) {
  const resultsArr = Array.from(results);
  if (insertFormat === "both_table" || insertFormat === "empty_names_only" || insertFormat === "empty_tags_only") {
    const resultText2 = "| Note Name | Tags |\n|---|---|\n" + resultsArr.join("\n");
    const resultCSV2 = "Note Name,Tags\n" + resultsArr.map((row) => {
      const parts = row.split("|");
      if (parts.length >= 3) {
        const name = parts[1].trim();
        const tags = parts[2].trim();
        return `"${name.replace(/"/g, '""')}","${tags.replace(/"/g, '""')}"`;
      }
      return "";
    }).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  if (insertFormat === "published_only") {
    const resultText2 = "| Notes | Public URL |\n|---|---|\n" + publicResults.join("\n");
    const resultCSV2 = "Notes,Public URL\n" + publicResults.map((row) => {
      const parts = row.split("|");
      if (parts.length >= 3) {
        const name = parts[1].trim();
        const url = parts[2].trim();
        return `"${name.replace(/"/g, '""')}","${url.replace(/"/g, '""')}"`;
      }
      return "";
    }).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  const resultText = resultsArr.join("\n");
  const resultCSV = resultsArr.map((item) => `"${item.replace(/"/g, '""')}"`).join("\n");
  return { resultText, resultCSV };
}
function appendSummary(resultText, resultCSV, summaryObject) {
  const inputSummary = `
### Input Selections:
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
  const csvSummaryLine = inputSummary.trim().split("\n").join(" | ");
  const finalCSV = resultCSV + `

"${csvSummaryLine}"`;
  return { finalText, finalCSV };
}

// anp-02-metadata/lib/actions.js
async function handleAction(app, resultText, resultCSV, insertOption, filename) {
  try {
    if (insertOption === "current_note") {
      await app.context.replaceSelection(resultText);
    } else if (insertOption === "new_note") {
      const noteUUID = await app.createNote(`${filename}`, ["-reports/-metadata-reports"]);
      if (!noteUUID) {
        throw new Error("Failed to create a new note. The returned note UUID was empty.");
      }
      await app.insertContent({ uuid: noteUUID }, resultText);
    } else if (insertOption === "download_md") {
      downloadFile(resultText, `${filename}.md`, "text/markdown;charset=utf-8");
    } else if (insertOption === "download_csv") {
      downloadFile(resultCSV, `${filename}.csv`, "text/csv;charset=utf-8");
    } else if (insertOption === "download_txt") {
      downloadFile(resultText, `${filename}.txt`, "text/plain;charset=utf-8");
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
    const inputs = { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertOption, insertFormat };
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
      filename
    };
    const { finalText, finalCSV } = appendSummary(resultText, resultCSV, summaryObject);
    await handleAction(app, finalText, finalCSV, insertOption, filename);
    app.alert("Results Generated and Pasted/Downloaded Successfully!");
  } catch (error) {
    console.error("[Metadata] runMetadataPlugin failed:", error);
    app.alert(String(error));
  }
}

// anp-02-metadata/metadata.js
var metadata_default = {
  insertText: {
    "Name_Tag": runMetadataPlugin
  },
  _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};


return metadata_default;
})()