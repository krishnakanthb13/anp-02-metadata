(() => {
// anp-02-metadata/lib/constants.js
var UNTITLED_NOTE_NAME = "Untitled Note";
var REPORT_TAG = "-reports/-metadata-reports";
var TAG_INPUT_LIMIT = 10;
var MAX_NOTE_CONTENT_LENGTH = 1e5;
var AMPLENOTE_APP_ORIGIN = "https://www.amplenote.com";
var AMPLENOTE_NOTES_URL_PREFIX = "https://www.amplenote.com/notes/";
var AMPLENOTE_PLUGIN_NOTES_PREFIX = "https://www.amplenote.com/notes/plugins/";
var OUTPUT_MODES = /* @__PURE__ */ new Set(["bullet", "sentence"]);
var VALID_SORT_VALUES = /* @__PURE__ */ new Set(["", "asc", "desc"]);
var VALID_INSERT_OPTIONS = /* @__PURE__ */ new Set([
  "current_note",
  "new_note",
  "download_md",
  "download_csv",
  "download_txt"
]);
var METHOD1_FORMATS = /* @__PURE__ */ new Set([
  "both_table",
  "names_only",
  "tags_only",
  "published_only",
  "raw_data",
  "empty_names_only",
  "empty_tags_only"
]);
var FILTER_REQUIRED_FORMATS = /* @__PURE__ */ new Set(["both_table", "names_only", "tags_only", "raw_data"]);
var REPORT_FORMAT_OPTIONS = [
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
  { label: "This week - Updated-date", value: "thisWeek" },
  // Method 3
  { label: "Today - Edited-date", value: "today" },
  // Method 3
  { label: "Notes Saving - Low-level-queries", value: "saving" },
  // Method 3
  { label: "Notes Downloading - Low-level-queries", value: "stale" },
  // Method 3
  { label: "Notes Indexing - Low-level-queries", value: "indexing" },
  // Method 3
  { label: "Raw data", value: "raw_data" }
  // Method 1
];
var METHOD2_FORMATS = /* @__PURE__ */ new Set(["empty_content_only"]);
var VALID_REPORT_FORMATS = new Set(REPORT_FORMAT_OPTIONS.map((option) => option.value));
var GROUP_VALUES = new Set(
  REPORT_FORMAT_OPTIONS.map((option) => option.value).filter((value) => !METHOD1_FORMATS.has(value) && !METHOD2_FORMATS.has(value))
);
var FILTER_OPTIONS = [
  // Tag selection input
  {
    label: "Select Tags to filter (Max 10)",
    type: "tags",
    limit: TAG_INPUT_LIMIT,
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
    options: REPORT_FORMAT_OPTIONS
  }
];

// anp-02-metadata/lib/markdown.js
function sanitizeInlineText(value) {
  return String(value ?? "").replace(/\r?\n/g, " ");
}
function escapeLinkLabel(value) {
  return sanitizeInlineText(value).replace(/\\/g, "\\\\").replace(/\[/g, "\\[").replace(/\]/g, "\\]");
}
function escapeTableCell(value) {
  return sanitizeInlineText(value).replace(/\|/g, "\\|");
}
function escapeDelimitedField(value) {
  return sanitizeInlineText(value).replace(/\|/g, "\\|");
}
function formatMarkdownUrl(url) {
  return sanitizeInlineText(url).trim().replace(/\)/g, "%29");
}
function buildNoteUrl(uuid) {
  return `${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(String(uuid))}`;
}
function formatNoteLink(name, uuid) {
  return `[${escapeLinkLabel(name)}](${buildNoteUrl(uuid)})`;
}

// anp-02-metadata/lib/utils.js
function normalizeError(error) {
  if (error && typeof error.message === "string" && error.message) return error.message;
  if (error === null || error === void 0) return "Unknown error";
  return String(error);
}
function resolvePromptScalar(result) {
  if (Array.isArray(result)) return result.length > 0 ? result[0] : void 0;
  return result;
}
function normalizeNameFilter(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}
function normalizeNoteName(name) {
  if (typeof name !== "string") return UNTITLED_NOTE_NAME;
  const trimmed = name.trim();
  return trimmed || UNTITLED_NOTE_NAME;
}
function createMDLinkFromNoteHandle(noteHandle) {
  if (!noteHandle || !noteHandle.uuid) {
    throw new Error(`createMDLinkFromNoteHandle: invalid noteHandle received: ${JSON.stringify(noteHandle)}`);
  }
  const name = normalizeNoteName(noteHandle.name);
  return `[${escapeLinkLabel(name)}](${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(String(noteHandle.uuid))})`;
}
function generateFilename(now = /* @__PURE__ */ new Date()) {
  const date = now instanceof Date && !Number.isNaN(now.getTime()) ? now : /* @__PURE__ */ new Date();
  const pad = (value) => String(value).padStart(2, "0");
  const YYMMDD = `${pad(date.getFullYear() % 100)}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const HHMMSS = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `Metadata_1.0_Report_${YYMMDD}_${HHMMSS}`;
}
function parseTagsArray(tagNames) {
  if (tagNames === null || tagNames === void 0) return [];
  const rawItems = Array.isArray(tagNames) ? tagNames : [tagNames];
  const tags = [];
  for (const rawItem of rawItems) {
    if (typeof rawItem !== "string") continue;
    for (const part of rawItem.split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const negated = trimmed.startsWith("^");
      const body = (negated ? trimmed.slice(1) : trimmed).replace(/^#+/, "");
      if (!body) continue;
      const normalized = negated ? `^${body}` : body;
      if (!tags.includes(normalized)) tags.push(normalized);
      if (tags.length >= TAG_INPUT_LIMIT) return tags;
    }
  }
  return tags;
}
function splitIntoChunks(content, maxLength = MAX_NOTE_CONTENT_LENGTH) {
  const text = String(content ?? "");
  const limit = Number.isFinite(maxLength) && maxLength > 0 ? maxLength : MAX_NOTE_CONTENT_LENGTH;
  if (text.length <= limit) return [text];
  const chunks = [];
  let current = "";
  for (const line of text.split("\n")) {
    if (line.length > limit) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      let rest = line;
      while (rest.length > limit) {
        chunks.push(rest.slice(0, limit));
        rest = rest.slice(limit);
      }
      current = rest;
      continue;
    }
    if (current && current.length + 1 + line.length > limit) {
      chunks.push(current);
      current = line;
    } else {
      current = current ? `${current}
${line}` : line;
    }
  }
  if (current || chunks.length === 0) chunks.push(current);
  return chunks;
}

// anp-02-metadata/lib/filters.js
var HAS_MEANINGFUL_CONTENT = /[^\s\\]/m;
var HIDDEN_TASKS_RE = /^\s*#{1,6}\s+Hidden tasks\b/m;
var COMPLETED_TASKS_RE = /^\s*#{1,6}\s+Completed tasks\b[^\n]*$/m;
var PUBLIC_URL_CONCURRENCY = 10;
var CONTENT_CONCURRENCY = 8;
function compareNatural(a, b) {
  return String(a ?? "").localeCompare(String(b ?? ""), void 0, { numeric: true, sensitivity: "base" });
}
function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return tags.filter((tag) => typeof tag === "string" && tag.length > 0);
}
function orderTags(tags, sortTags) {
  const ordered = [...tags];
  if (sortTags) ordered.sort(compareNatural);
  return ordered;
}
function sortNotesInPlace(notes, sortOption, sortTagOption, defaultNameAsc = false) {
  const nameDir = sortOption === "asc" ? "asc" : sortOption === "desc" ? "desc" : defaultNameAsc ? "asc" : "";
  const tagDir = sortTagOption === "asc" ? "asc" : sortTagOption === "desc" ? "desc" : "";
  if (!nameDir && !tagDir) return;
  const direction = (dir) => dir === "desc" ? -1 : 1;
  const tagSortKey = (note) => [...note.tags || []].sort(compareNatural).join(", ");
  notes.sort((a, b) => {
    if (tagDir) {
      const cmp = compareNatural(tagSortKey(a), tagSortKey(b));
      if (cmp !== 0) return direction(tagDir) * cmp;
    }
    if (nameDir) {
      const cmp = compareNatural(a.name || "", b.name || "");
      if (cmp !== 0) return direction(nameDir) * cmp;
    }
    return 0;
  });
}
async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  for (let i = 0; i < items.length; i += limit) {
    const batch = items.slice(i, i + limit);
    const batchResults = await Promise.all(batch.map((item, offset) => worker(item, i + offset)));
    batchResults.forEach((result, offset) => {
      results[i + offset] = result;
    });
  }
  return results;
}
async function getNotes(app, inputs) {
  const { insertFormat } = inputs || {};
  if (METHOD1_FORMATS.has(insertFormat)) {
    return processMethod1(app, inputs);
  }
  if (METHOD2_FORMATS.has(insertFormat)) {
    return processMethod2(app, inputs);
  }
  if (GROUP_VALUES.has(insertFormat)) {
    return processMethod3(app, inputs);
  }
  throw new Error(`Unsupported insertFormat: "${insertFormat}"`);
}
async function fetchDeduplicatedNotes(app, group, tagNames, nameFilter) {
  const tagsArray = parseTagsArray(tagNames);
  const params = { group };
  if (tagsArray.length > 0) {
    params.tag = tagsArray.join(",");
  }
  const rawNotes = await app.filterNotes(params);
  const notes = [];
  const seenUuids = /* @__PURE__ */ new Set();
  if (Array.isArray(rawNotes)) {
    for (const note of rawNotes) {
      if (!note || typeof note !== "object") continue;
      if (note.uuid) {
        if (seenUuids.has(note.uuid)) continue;
        seenUuids.add(note.uuid);
      }
      notes.push(note);
    }
  }
  const needle = normalizeNameFilter(nameFilter).toLowerCase();
  if (!needle) return notes;
  return notes.filter((note) => typeof note.name === "string" && note.name.toLowerCase().includes(needle));
}
function withTimestamps(note, entry) {
  if (note.created != null && note.created !== "") entry.created = note.created;
  const modified = note.updated ?? note.changed;
  if (modified != null && modified !== "") entry.updated = modified;
  return entry;
}
async function processMethod1(app, inputs) {
  const { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertFormat } = inputs;
  const fetchedNotes = await fetchDeduplicatedNotes(app, "^vault", tagNames, nameFilter);
  const notes = fetchedNotes.map((note) => ({
    ...note,
    name: normalizeNoteName(note.name),
    tags: normalizeTags(note.tags)
  }));
  sortNotesInPlace(notes, sortOption, sortTagOption, false);
  let results = /* @__PURE__ */ new Set();
  const seenTags = /* @__PURE__ */ new Set();
  const publicResults = [];
  if (insertFormat === "published_only") {
    let failedCount = 0;
    for (let i = 0; i < notes.length; i += PUBLIC_URL_CONCURRENCY) {
      const batch = notes.slice(i, i + PUBLIC_URL_CONCURRENCY);
      const resolved = await Promise.all(batch.map(async (note) => {
        if (Object.prototype.hasOwnProperty.call(note, "published") && note.published !== true) {
          return null;
        }
        try {
          const publicURL = await app.getNotePublicURL({ uuid: note.uuid });
          return publicURL ? withTimestamps(note, { uuid: note.uuid, name: note.name, tags: [], publicURL }) : null;
        } catch (err) {
          failedCount++;
          console.error(`[Metadata] getNotePublicURL failed for ${note.uuid}:`, err);
          return null;
        }
      }));
      for (const entry of resolved) {
        if (entry) publicResults.push(entry);
      }
    }
    return { results, publicResults, skippedCount: failedCount };
  }
  for (const note of notes) {
    const tags = orderTags(note.tags, sortTags);
    if (insertFormat === "both_table") {
      results.add(withTimestamps(note, { uuid: note.uuid, name: note.name, tags }));
    } else if (insertFormat === "names_only") {
      results.add(withTimestamps(note, { uuid: note.uuid, name: note.name, tags: [] }));
    } else if (insertFormat === "tags_only") {
      tags.forEach((tag) => {
        if (tag) seenTags.add(tag);
      });
    } else if (insertFormat === "raw_data") {
      results.add(withTimestamps(note, { uuid: note.uuid, name: note.name, tags }));
    } else if (insertFormat === "empty_names_only") {
      if (note.name === UNTITLED_NOTE_NAME) {
        results.add(withTimestamps(note, { uuid: note.uuid, name: note.name, tags }));
      }
    } else if (insertFormat === "empty_tags_only") {
      if (!tags.length) {
        results.add(withTimestamps(note, { uuid: note.uuid, name: note.name, tags: [] }));
      }
    }
  }
  if (insertFormat === "tags_only") {
    const sortedTags = Array.from(seenTags).sort(compareNatural).map((name) => ({ uuid: "", name, tags: [] }));
    results = new Set(sortedTags);
  }
  return { results, publicResults, skippedCount: 0 };
}
async function processMethod2(app, inputs) {
  const { tagNames, nameFilter, sortOption, sortTagOption, sortTags } = inputs;
  const fetchedNotes = await fetchDeduplicatedNotes(app, "^vault", tagNames, nameFilter);
  const notes = fetchedNotes.map((note) => ({
    ...note,
    name: normalizeNoteName(note.name),
    tags: normalizeTags(note.tags)
  }));
  sortNotesInPlace(notes, sortOption, sortTagOption, true);
  let skippedCount = 0;
  const entries = await mapWithConcurrency(notes, CONTENT_CONCURRENCY, async (noteHandle) => {
    try {
      const noteContent = await app.getNoteContent(noteHandle);
      if (typeof noteContent !== "string") {
        skippedCount++;
        console.error(`[Metadata] getNoteContent returned non-string for ${noteHandle.uuid}`);
        return null;
      }
      if (HIDDEN_TASKS_RE.test(noteContent)) return null;
      const completedMatch = noteContent.match(COMPLETED_TASKS_RE);
      const scopedContent = completedMatch && typeof completedMatch.index === "number" ? noteContent.slice(0, completedMatch.index) : noteContent;
      const isEmpty = scopedContent.trim() === "" || !HAS_MEANINGFUL_CONTENT.test(scopedContent);
      if (!isEmpty) return null;
      return withTimestamps(noteHandle, {
        uuid: noteHandle.uuid,
        name: noteHandle.name,
        tags: orderTags(noteHandle.tags, sortTags)
      });
    } catch (err) {
      skippedCount++;
      console.error(`[Metadata] getNoteContent failed for ${noteHandle.uuid}:`, err);
      return null;
    }
  });
  return {
    results: new Set(entries.filter(Boolean)),
    publicResults: [],
    skippedCount
  };
}
async function processMethod3(app, inputs) {
  const { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertFormat } = inputs;
  const fetchedNotes = await fetchDeduplicatedNotes(app, insertFormat, tagNames, nameFilter);
  const notes = fetchedNotes.map((note) => ({
    ...note,
    name: normalizeNoteName(note.name),
    tags: normalizeTags(note.tags)
  }));
  sortNotesInPlace(notes, sortOption, sortTagOption, true);
  const groupResults = new Set(
    notes.map((noteHandle) => withTimestamps(noteHandle, {
      uuid: noteHandle.uuid,
      name: noteHandle.name,
      tags: orderTags(noteHandle.tags, sortTags)
    }))
  );
  return { results: groupResults, publicResults: [], skippedCount: 0 };
}

// anp-02-metadata/lib/formatter.js
function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}
function extractMarkdownLink(text) {
  const mdMatch = text.match(/^\[(.*)\]\((https?:\/\/[^\s)]+)\)$/);
  if (!mdMatch) return null;
  const uuidMatch = mdMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
  return { name: mdMatch[1], uuid: uuidMatch ? uuidMatch[1] : "" };
}
function isObjectItem(item) {
  return typeof item === "object" && item !== null;
}
function generateOutput(results, publicResults, insertFormat) {
  const resultsArr = Array.from(results);
  const parseItem = (item) => {
    if (isObjectItem(item)) {
      return {
        name: normalizeNoteName(item.name),
        uuid: item.uuid ? String(item.uuid) : "",
        tags: Array.isArray(item.tags) ? item.tags.filter((tag) => typeof tag === "string" && tag.length > 0) : [],
        publicURL: item.publicURL ? String(item.publicURL) : ""
      };
    }
    const cleanRow = String(item).trim();
    const parts = cleanRow.split("|");
    if (parts.length >= 3) {
      const cellName = parts[1] ? parts[1].trim() : "";
      const cellTags = parts[2] ? parts[2].trim().split(",").map((tag) => tag.trim()).filter(Boolean) : [];
      const md2 = extractMarkdownLink(cellName);
      return md2 ? { name: md2.name, uuid: md2.uuid, tags: cellTags, publicURL: "" } : { name: cellName, uuid: "", tags: cellTags, publicURL: "" };
    }
    const displayRow = cleanRow.startsWith("- ") ? cleanRow.slice(2).trim() : cleanRow;
    const md = extractMarkdownLink(displayRow);
    return md ? { name: md.name, uuid: md.uuid, tags: [], publicURL: "" } : { name: displayRow, uuid: "", tags: [], publicURL: "" };
  };
  if (insertFormat === "both_table" || insertFormat === "empty_names_only" || insertFormat === "empty_tags_only") {
    const rows2 = resultsArr.map((item) => {
      const parsed = parseItem(item);
      const nameCell = parsed.uuid ? formatNoteLink(parsed.name, parsed.uuid) : isObjectItem(item) ? escapeLinkLabel(parsed.name) : parsed.name;
      return `| ${escapeTableCell(nameCell)} | ${escapeTableCell(parsed.tags.join(", "))} |`;
    });
    const resultText2 = "| Note Name | Tags |\n|---|---|\n" + rows2.join("\n");
    const resultCSV2 = "Note Name,Tags\n" + resultsArr.map((item) => {
      const parsed = parseItem(item);
      return `${csvCell(parsed.name)},${csvCell(parsed.tags.join(", "))}`;
    }).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  if (insertFormat === "published_only") {
    const rows2 = publicResults.map((item) => {
      if (typeof item === "string") return item;
      const parsed = parseItem(item);
      const link = parsed.uuid ? formatNoteLink(parsed.name, parsed.uuid) : escapeLinkLabel(parsed.name);
      const publicLink = parsed.publicURL ? `[${formatMarkdownUrl(parsed.publicURL)}](${formatMarkdownUrl(parsed.publicURL)})` : "";
      return `| ${escapeTableCell(link)} | ${escapeTableCell(publicLink)} |`;
    });
    const resultText2 = "| Notes | Public URL |\n|---|---|\n" + rows2.join("\n");
    const resultCSV2 = "Notes,Public URL\n" + publicResults.map((item) => {
      if (typeof item === "string") {
        const parts = item.split("|");
        if (parts.length >= 3) {
          return `${csvCell(parts[1].trim())},${csvCell(parts[2].trim())}`;
        }
        return "";
      }
      const parsed = parseItem(item);
      return `${csvCell(parsed.name)},${csvCell(parsed.publicURL)}`;
    }).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  if (insertFormat === "names_only") {
    const rows2 = resultsArr.map((item) => {
      const parsed = parseItem(item);
      if (parsed.uuid) {
        return formatNoteLink(parsed.name, parsed.uuid);
      }
      if (typeof item === "string") return item;
      return sanitizeInlineText(parsed.name);
    });
    const resultText2 = rows2.join("\n");
    const resultCSV2 = rows2.map(csvCell).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  if (insertFormat === "tags_only") {
    const rows2 = resultsArr.map((item) => sanitizeInlineText(parseItem(item).name));
    const resultText2 = rows2.join("\n");
    const resultCSV2 = rows2.map(csvCell).join("\n");
    return { resultText: resultText2, resultCSV: resultCSV2 };
  }
  const rows = resultsArr.map((item) => {
    const parsed = parseItem(item);
    if (insertFormat === "raw_data") {
      return `${escapeDelimitedField(parsed.name)} | ${escapeDelimitedField(parsed.uuid)} | ${escapeDelimitedField(parsed.tags.join(", "))}`;
    }
    if (parsed.uuid) {
      return `- ${formatNoteLink(parsed.name, parsed.uuid)}`;
    }
    return `- ${isObjectItem(item) ? escapeLinkLabel(parsed.name) : parsed.name}`;
  });
  const resultText = rows.join("\n");
  const resultCSV = resultsArr.map((item) => {
    const parsed = parseItem(item);
    if (insertFormat === "raw_data") {
      return `${csvCell(parsed.name)},${csvCell(parsed.uuid)},${csvCell(parsed.tags.join(", "))}`;
    }
    if (parsed.uuid) {
      return csvCell(formatNoteLink(parsed.name, parsed.uuid));
    }
    return csvCell(parsed.name);
  }).join("\n");
  return { resultText, resultCSV };
}
function appendSummary(resultText, resultCSV, summaryObject) {
  const countLabel = summaryObject.insertFormat === "tags_only" ? "Number of tags" : "Number of notes";
  const summaryLines = [
    `### Report Details: <!-- {"collapsed":true} -->`,
    `- ${countLabel}: ${summaryObject.lineCount ?? "None"}`,
    `- Tags to filter: ${summaryObject.tagNames || "None"}`,
    `- Note name filter: ${summaryObject.nameFilter || "None"}`,
    `- Sort by name: ${summaryObject.sortOption || "None"}`,
    `- Sort tags by name: ${summaryObject.sortTagOption || "None"}`,
    `- Sort tags alphabetically within a Note: ${summaryObject.sortTags ? "Yes" : "No"}`,
    `- Insert option: ${summaryObject.insertOption}`,
    `- Format to insert: ${summaryObject.insertFormat}`,
    `- Filename: ${summaryObject.filename}`
  ];
  if (summaryObject.skippedCount > 0) {
    summaryLines.push(`- Unreadable/skipped notes: ${summaryObject.skippedCount}`);
  }
  const inputSummary = `${summaryLines.join("\n")}
`;
  const finalText = resultText + `

${inputSummary}`;
  const csvSummaryLine = inputSummary.replace(' <!-- {"collapsed":true} -->', "").trim().split("\n").join(" | ");
  const finalCSV = resultCSV + `

${csvCell(csvSummaryLine)}`;
  return { finalText, finalCSV };
}

// anp-02-metadata/lib/actions.js
function applySentenceFormat(resultText) {
  const lines = resultText.split("\n");
  let inSummary = false;
  const sentenceLines = lines.map((line) => {
    if (line.startsWith("### Report Details:")) {
      inSummary = true;
      return line;
    }
    if (inSummary) return line;
    if (!line.trim()) return line;
    if (/^\|[\s|:-]+\|$/.test(line.trim())) return line;
    if (line === "| Note Name | Tags |" || line === "| Notes | Public URL |") return line;
    if (line.startsWith("| ")) {
      return line.replace(/\s*\|\s*$/, " / |");
    }
    return `${line} /`;
  });
  return sentenceLines.join("\n");
}
async function handleAction(app, resultText, resultCSV, insertOption, filename, outputMode = "bullet") {
  try {
    if (!VALID_INSERT_OPTIONS.has(insertOption)) {
      throw new Error(`Unsupported insertOption: "${insertOption}"`);
    }
    const textForOutput = outputMode === "sentence" ? applySentenceFormat(resultText) : resultText;
    if (insertOption === "current_note") {
      if (!app.context || typeof app.context.replaceSelection !== "function") {
        throw new Error("Cannot insert into current note: app.context.replaceSelection is unavailable.");
      }
      const replaced = await app.context.replaceSelection(textForOutput);
      if (replaced === false) {
        throw new Error("Could not insert into the current note: the selection may have changed or the markdown was rejected.");
      }
    } else if (insertOption === "new_note") {
      const chunks = splitIntoChunks(textForOutput);
      const created = await app.createNote(`${filename}`, [REPORT_TAG]);
      const noteUUID = typeof created === "string" ? created : created ? created.uuid : null;
      if (!noteUUID) {
        throw new Error("Failed to create a new note. The returned note UUID was empty.");
      }
      for (let i = 0; i < chunks.length; i++) {
        if (i === 0) {
          await app.insertNoteContent({ uuid: noteUUID }, chunks[i]);
        } else {
          await app.insertNoteContent({ uuid: noteUUID }, chunks[i], { atEnd: true });
        }
      }
    } else if (insertOption === "download_md") {
      downloadFile(textForOutput, `${filename}.md`, "text/markdown;charset=utf-8");
    } else if (insertOption === "download_csv") {
      downloadFile(resultCSV, `${filename}.csv`, "text/csv;charset=utf-8");
    } else if (insertOption === "download_txt") {
      downloadFile(textForOutput, `${filename}.txt`, "text/plain;charset=utf-8");
    }
  } catch (err) {
    console.error("[Metadata] handleAction failed:", err);
    throw err;
  }
}
function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => {
    if (typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
  }, 1e3);
}

// anp-02-metadata/lib/main.js
async function runMetadataPlugin(app) {
  try {
    const settings = app.settings || {};
    const storedMode = settings["Output Mode"];
    let outputMode = OUTPUT_MODES.has(storedMode) ? storedMode : null;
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
      const choice = resolvePromptScalar(prefResult);
      if (OUTPUT_MODES.has(choice)) {
        outputMode = choice;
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
      await app.alert("Operation has been cancelled. Tata! Bye Bye! Cya!");
      return;
    }
    const [tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertOption, insertFormat] = result;
    if (!insertOption || !insertFormat) {
      await app.alert("Note: Both insertOption and insertFormat (Mandatory Fields) must be selected");
      return;
    }
    if (!VALID_INSERT_OPTIONS.has(insertOption) || !VALID_REPORT_FORMATS.has(insertFormat)) {
      await app.alert("Note: The selected insert option or report type is invalid.");
      return;
    }
    const tagList = parseTagsArray(tagNames);
    const normalizedTagNames = tagList.join(", ");
    const normalizedNameFilter = normalizeNameFilter(nameFilter);
    const normalizedSortOption = VALID_SORT_VALUES.has(sortOption) ? sortOption : "";
    const normalizedSortTagOption = VALID_SORT_VALUES.has(sortTagOption) ? sortTagOption : "";
    const normalizedSortTags = Boolean(sortTags);
    const hasFilter = tagList.length > 0 || normalizedNameFilter || normalizedSortOption || normalizedSortTagOption || normalizedSortTags;
    if (FILTER_REQUIRED_FORMATS.has(insertFormat) && !hasFilter) {
      await app.alert("Note: At least one of the Optional Items (tagNames, nameFilter, sortOption, sortTagOption, or sortTags) must be selected");
      return;
    }
    await app.alert("Working on it... This may take a few minutes for large notebooks. The app might seem unresponsive but we're working on it.");
    const inputs = {
      tagNames: normalizedTagNames,
      nameFilter: normalizedNameFilter,
      sortOption: normalizedSortOption,
      sortTagOption: normalizedSortTagOption,
      sortTags: normalizedSortTags,
      insertOption,
      insertFormat,
      outputMode
    };
    const { results, publicResults, skippedCount } = await getNotes(app, inputs);
    const { resultText, resultCSV } = generateOutput(results, publicResults, insertFormat);
    const filename = generateFilename();
    const lineCount = insertFormat === "published_only" ? publicResults.length : results.size;
    const summaryObject = {
      lineCount,
      tagNames: normalizedTagNames,
      nameFilter: normalizedNameFilter,
      sortOption: normalizedSortOption,
      sortTagOption: normalizedSortTagOption,
      sortTags: normalizedSortTags,
      insertOption,
      insertFormat,
      filename,
      outputMode,
      skippedCount
    };
    const { finalText, finalCSV } = appendSummary(resultText, resultCSV, summaryObject);
    await handleAction(app, finalText, finalCSV, insertOption, filename, outputMode);
    await app.alert("Results Generated and Pasted/Downloaded Successfully!");
  } catch (error) {
    console.error("[Metadata] runMetadataPlugin failed:", error);
    await app.alert(normalizeError(error));
  }
}

// anp-02-metadata/lib/embed/styles.js
var EMBED_STYLES = `
  /* 8 curated themes: 4 Light + 4 Dark */
  :root, [data-theme="midnight"] {
    --bg-primary: #0f172a;
    --bg-secondary: #1e293b;
    --bg-elevated: #273549;
    --bg-pill: #1a2538;
    --bg-pill-hover: #24334d;
    --text-primary: #e2e8f0;
    --text-muted: #94a3b8;
    --accent: #60a5fa;
    --accent-soft: rgba(96, 165, 250, 0.16);
    --accent-contrast: #0f172a;
    --border: #334155;
    --warn-bg: rgba(251, 191, 36, 0.14);
    --warn-text: #fde68a;
    --warn-border: rgba(251, 191, 36, 0.4);
    --shadow: rgba(0, 0, 0, 0.45);
  }
  [data-theme="nord"] {
    --bg-primary: #2e3440;
    --bg-secondary: #3b4252;
    --bg-elevated: #434c5e;
    --bg-pill: #353c4a;
    --bg-pill-hover: #434c5e;
    --text-primary: #eceff4;
    --text-muted: #a3b1c6;
    --accent: #88c0d0;
    --accent-soft: rgba(136, 192, 208, 0.18);
    --accent-contrast: #2e3440;
    --border: #4c566a;
    --warn-bg: rgba(235, 203, 139, 0.15);
    --warn-text: #ebcb8b;
    --warn-border: rgba(235, 203, 139, 0.42);
    --shadow: rgba(0, 0, 0, 0.4);
  }
  [data-theme="dracula"] {
    --bg-primary: #1e1f29;
    --bg-secondary: #282a36;
    --bg-elevated: #343746;
    --bg-pill: #242632;
    --bg-pill-hover: #343746;
    --text-primary: #f8f8f2;
    --text-muted: #a2a9c4;
    --accent: #bd93f9;
    --accent-soft: rgba(189, 147, 249, 0.18);
    --accent-contrast: #1e1f29;
    --border: #44475a;
    --warn-bg: rgba(241, 250, 140, 0.12);
    --warn-text: #f1fa8c;
    --warn-border: rgba(241, 250, 140, 0.38);
    --shadow: rgba(0, 0, 0, 0.5);
  }
  [data-theme="emerald"] {
    --bg-primary: #06211b;
    --bg-secondary: #0b2f27;
    --bg-elevated: #124237;
    --bg-pill: #0a2922;
    --bg-pill-hover: #134035;
    --text-primary: #d1fae5;
    --text-muted: #6ee7b7;
    --accent: #10b981;
    --accent-soft: rgba(16, 185, 129, 0.2);
    --accent-contrast: #04211a;
    --border: #175245;
    --warn-bg: rgba(251, 191, 36, 0.14);
    --warn-text: #fde68a;
    --warn-border: rgba(251, 191, 36, 0.4);
    --shadow: rgba(0, 0, 0, 0.48);
  }
  [data-theme="light"] {
    --bg-primary: #f8fafc;
    --bg-secondary: #ffffff;
    --bg-elevated: #f1f5f9;
    --bg-pill: #ffffff;
    --bg-pill-hover: #eef2f6;
    --text-primary: #0f172a;
    --text-muted: #64748b;
    --accent: #2563eb;
    --accent-soft: rgba(37, 99, 235, 0.1);
    --accent-contrast: #ffffff;
    --border: #e2e8f0;
    --warn-bg: #fffbeb;
    --warn-text: #92400e;
    --warn-border: #fcd34d;
    --shadow: rgba(15, 23, 42, 0.12);
  }
  [data-theme="sepia"] {
    --bg-primary: #f4ecd8;
    --bg-secondary: #fbf5e6;
    --bg-elevated: #ebe0c6;
    --bg-pill: #fcf8ee;
    --bg-pill-hover: #efe4ca;
    --text-primary: #3b2f20;
    --text-muted: #78664e;
    --accent: #a16207;
    --accent-soft: rgba(161, 98, 7, 0.12);
    --accent-contrast: #fffdf7;
    --border: #d9cbb0;
    --warn-bg: #fef3c7;
    --warn-text: #78350f;
    --warn-border: #d97706;
    --shadow: rgba(59, 47, 32, 0.14);
  }
  [data-theme="matcha"] {
    --bg-primary: #eff5ee;
    --bg-secondary: #f9fcf8;
    --bg-elevated: #e0ecde;
    --bg-pill: #ffffff;
    --bg-pill-hover: #e5f0e3;
    --text-primary: #1f3322;
    --text-muted: #527057;
    --accent: #3d7a47;
    --accent-soft: rgba(61, 122, 71, 0.12);
    --accent-contrast: #ffffff;
    --border: #c9dcc6;
    --warn-bg: #fefce8;
    --warn-text: #713f12;
    --warn-border: #ca8a04;
    --shadow: rgba(31, 51, 34, 0.12);
  }
  [data-theme="nord-light"] {
    --bg-primary: #eceff4;
    --bg-secondary: #f7f9fc;
    --bg-elevated: #e5e9f0;
    --bg-pill: #ffffff;
    --bg-pill-hover: #e5e9f0;
    --text-primary: #2e3440;
    --text-muted: #5c677d;
    --accent: #5e81ac;
    --accent-soft: rgba(94, 129, 172, 0.14);
    --accent-contrast: #ffffff;
    --border: #d8dee9;
    --warn-bg: #fef9c3;
    --warn-text: #854d0e;
    --warn-border: #eab308;
    --shadow: rgba(46, 52, 64, 0.14);
  }

  :root {
    --ctrl-h: 30px;
    --chip-h: 24px;
    --mini-h: 22px;
    --pill-h: 30px;
    --topbar-h: 44px;
    --footer-h: 30px;
    --sidebar-w: 268px;
    --radius-sm: 5px;
    --radius-md: 7px;
    --radius-lg: 10px;
    --radius-pill: 999px;
  }

  * { box-sizing: border-box; }

  html, body {
    height: 100%;
    margin: 0;
    padding: 0;
    background: var(--bg-primary);
    color: var(--text-primary);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    line-height: 1.35;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* Custom scrollbars */
  .scroll-thin::-webkit-scrollbar { width: 7px; height: 8px; }
  .scroll-thin::-webkit-scrollbar-track { background: transparent; }
  .scroll-thin::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }
  .scroll-thin::-webkit-scrollbar-thumb:hover { background: var(--accent); }

  /* Header Toolbar \u2014 precision chrome */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: var(--topbar-h);
    padding: 6px 14px;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border);
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.03) inset;
    flex-shrink: 0;
    z-index: 20;
  }
  .topbar-left, .topbar-right {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .topbar-divider {
    width: 1px;
    height: 18px;
    background: var(--border);
    margin: 0 2px;
    flex-shrink: 0;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: var(--ctrl-h);
    font-weight: 700;
    font-size: 13.5px;
    letter-spacing: -0.015em;
    white-space: nowrap;
    padding: 0 2px;
  }
  .mode-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 22px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.01em;
    padding: 0 8px;
    border-radius: 6px;
    background: var(--accent-soft);
    color: var(--accent);
    border: 1px solid transparent;
    white-space: nowrap;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .mode-pill::before {
    content: "";
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.9;
  }
  .mode-pill.is-ondemand {
    background: var(--warn-bg);
    color: var(--warn-text);
    border-color: var(--warn-border);
  }

  .btn, .icon-btn {
    background: var(--bg-elevated);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    font-family: inherit;
    line-height: 1;
    transition: background-color 0.14s ease, border-color 0.14s ease;
  }
  .btn { padding: 0 10px; height: var(--ctrl-h); }
  .icon-btn { width: var(--ctrl-h); height: var(--ctrl-h); padding: 0; flex-shrink: 0; }
  .btn:hover, .icon-btn:hover {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .btn:disabled, .icon-btn:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .btn:focus-visible, .icon-btn:focus-visible, .pill-icon-btn:focus-visible,
  .filter-chip:focus-visible, .mini-btn:focus-visible, .op-btn:focus-visible,
  .pill-title:focus-visible, .side-head:focus-visible, .tree-row:focus-visible,
  .tree-row .caret:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .btn.active {
    background: var(--accent);
    color: var(--accent-contrast);
    border-color: var(--accent);
    font-weight: 600;
  }
  .btn svg, .icon-btn svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex-shrink: 0;
  }

  @keyframes themeSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .icon-btn.spinning svg {
    animation: themeSpin 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes spinLoop {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .is-loading svg {
    animation: spinLoop 0.9s linear infinite;
  }

  select.compact-select {
    background: var(--bg-elevated);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    height: var(--ctrl-h);
    padding: 0 8px;
    font-size: 12px;
    font-family: inherit;
    outline: none;
    cursor: pointer;
    flex-shrink: 0;
  }
  select.compact-select:hover, select.compact-select:focus {
    border-color: var(--accent);
  }

  /* Dropdown Menus (Save & Download) */
  .menu-wrap { position: relative; display: inline-flex; }
  .dropdown-menu {
    display: none;
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    min-width: 195px;
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: 9px;
    box-shadow: 0 10px 28px var(--shadow);
    padding: 5px;
    z-index: 60;
    flex-direction: column;
    gap: 2px;
  }
  .dropdown-menu.open { display: flex; }
  .menu-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    padding: 4px 8px 2px;
  }
  .menu-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    text-align: left;
    background: transparent;
    color: var(--text-primary);
    border: none;
    border-radius: 6px;
    padding: 7px 9px;
    font-size: 12px;
    font-family: inherit;
    cursor: pointer;
  }
  .menu-item:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .menu-item .ext {
    font-size: 10px;
    color: var(--text-muted);
    font-weight: 600;
  }
  .menu-sep {
    height: 1px;
    background: var(--border);
    margin: 3px 4px;
  }

  /* Progress bar */
  .progress-wrap {
    height: 3px;
    width: 100%;
    background: var(--border);
    flex-shrink: 0;
    overflow: hidden;
  }
  .progress-bar {
    height: 100%;
    width: 0%;
    background: var(--accent);
    transition: width 0.25s ease;
  }

  /* Workspace */
  .workspace {
    display: flex;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    position: relative;
  }

  /* Left Filter Sidebar */
  .sidebar-backdrop {
    display: none;
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 25;
  }
  .sidebar-backdrop.visible { display: block; }

  .sidebar {
    width: var(--sidebar-w);
    min-width: var(--sidebar-w);
    max-width: var(--sidebar-w);
    background: var(--bg-secondary);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    overflow-x: hidden;
    flex-shrink: 0;
    z-index: 30;
  }
  .sidebar.hidden { display: none; }

  .side-section {
    border-bottom: 1px solid var(--border);
    display: flex;
    flex-direction: column;
  }
  .side-section.is-collapsed .side-body { display: none; }
  .side-section.tag-section {
    flex: 1;
    min-height: 180px;
    border-bottom: none;
  }
  .side-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    height: 36px;
    padding: 0 12px;
    background: var(--bg-secondary);
    color: inherit;
    border: 0;
    border-bottom: 1px solid transparent;
    font: inherit;
    text-align: left;
    cursor: pointer;
    user-select: none;
    position: sticky;
    top: 0;
    z-index: 2;
  }
  .side-section:not(.is-collapsed) .side-head {
    border-bottom-color: var(--border);
  }
  .side-head:hover { background: var(--bg-elevated); }
  .side-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    line-height: 1;
  }
  .side-badge {
    display: inline-flex;
    align-items: center;
    height: 20px;
    font-size: 10px;
    font-weight: 600;
    padding: 0 7px;
    border-radius: var(--radius-pill);
    background: var(--bg-elevated);
    color: var(--text-muted);
    line-height: 1;
    white-space: nowrap;
  }
  .side-badge.has-active {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .side-body {
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .field-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    margin-bottom: 4px;
    display: block;
    line-height: 1.2;
  }
  .side-input {
    width: 100%;
    height: var(--ctrl-h);
    background: var(--bg-primary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 0 9px;
    font-size: 12px;
    font-family: inherit;
    outline: none;
  }
  .side-input:focus { border-color: var(--accent); }

  .side-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  /* Precision Segmented Control (FREE / OR / AND) */
  .btn-group {
    display: inline-flex;
    align-items: center;
    gap: 1px;
    padding: 2px;
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: 6px;
  }
  .btn-group .mini-btn {
    border: none;
    background: transparent;
    color: var(--text-muted);
    height: 18px;
    padding: 0 7px;
    border-radius: 4px;
    letter-spacing: 0.03em;
  }
  .btn-group .mini-btn:hover {
    color: var(--text-primary);
    background: var(--bg-elevated);
  }
  .btn-group .mini-btn.active {
    background: var(--accent);
    color: var(--accent-contrast);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  }
  .mini-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--mini-h);
    padding: 0 8px;
    font-size: 10px;
    font-weight: 600;
    line-height: 1;
    border-radius: 5px;
    background: var(--bg-elevated);
    color: var(--text-muted);
    border: 1px solid var(--border);
    cursor: pointer;
    font-family: inherit;
    white-space: nowrap;
  }
  .mini-btn:hover { border-color: var(--accent); color: var(--text-primary); }
  .mini-btn.active {
    background: var(--accent);
    color: var(--accent-contrast);
    border-color: var(--accent);
    font-weight: 700;
  }

  .chip-wrap {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5px;
  }
  .filter-chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    width: 100%;
    min-width: 0;
    height: var(--chip-h);
    padding: 0 8px;
    border-radius: 6px;
    background: var(--bg-primary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    font-size: 11px;
    font-weight: 500;
    line-height: 1;
    font-family: inherit;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: border-color 0.12s ease, background-color 0.12s ease;
  }
  .filter-chip:hover {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }
  .filter-chip.active {
    background: var(--accent);
    color: var(--accent-contrast);
    border-color: var(--accent);
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16);
  }
  .filter-chip.ondemand::after {
    content: "\u21BB";
    font-size: 10px;
    opacity: 0.75;
  }

  .group-cat-label {
    font-size: 10px;
    font-weight: 600;
    color: var(--text-muted);
    margin-top: 6px;
    margin-bottom: 3px;
    line-height: 1.2;
  }
  .group-cat-label:first-child { margin-top: 0; }
  .toggle-inline {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: var(--mini-h);
    font-size: 11px;
    color: var(--text-muted);
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
  }
  .toggle-inline input { margin: 0; }
  .op-row {
    display: flex;
    flex-wrap: nowrap;
    gap: 3px;
  }
  .op-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--mini-h);
    padding: 0 6px;
    background: var(--bg-elevated);
    color: var(--text-muted);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    font-size: 10px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    white-space: nowrap;
  }
  .op-btn:hover { border-color: var(--accent); color: var(--accent); }

  /* Tag Tree (from anp-08-gallery) */
  .tag-tree {
    flex: 1;
    min-height: 120px;
    overflow-y: auto;
    padding: 2px 2px 6px;
  }
  .tree-row {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 7px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    user-select: none;
    color: var(--text-primary);
    font-size: 12px;
  }
  .tree-row:hover { background: var(--bg-elevated); }
  .tree-row:focus-visible { outline-offset: -2px; }
  .tree-row.selected {
    background: var(--accent);
    color: var(--accent-contrast);
    font-weight: 600;
  }
  .tree-row.selected .count {
    background: rgba(255, 255, 255, 0.22);
    color: inherit;
    opacity: 1;
  }
  .tree-row .caret {
    width: 14px;
    text-align: center;
    font-size: 10px;
    opacity: 0.75;
    flex-shrink: 0;
  }
  .tree-row .label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tree-row .count {
    display: inline-flex;
    align-items: center;
    height: 18px;
    font-size: 10px;
    opacity: 0.85;
    padding: 0 6px;
    border-radius: var(--radius-pill);
    background: rgba(128, 128, 128, 0.18);
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }

  /* Main Workspace & Horizontally Scrollable Multi-Row, Multi-Column Pill Grid */
  .main-pane {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 8px 10px;
    gap: 6px;
  }
  .active-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 26px;
    padding: 0 2px;
    flex-shrink: 0;
  }
  .active-chips {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .active-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: var(--chip-h);
    padding: 0 8px;
    font-size: 11px;
    line-height: 1;
    border-radius: var(--radius-pill);
    background: var(--accent-soft);
    color: var(--accent);
    border: 1px solid transparent;
    white-space: nowrap;
  }
  .active-pill button {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    padding: 0;
    font-size: 12px;
    line-height: 1;
    opacity: 0.8;
  }
  .active-pill button:hover { opacity: 1; }

  .pill-grid-wrap {
    flex: 1;
    min-height: 0;
    overflow-x: auto;
    overflow-y: hidden;
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px;
    position: relative;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06) inset;
  }
  .pill-grid {
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: repeat(auto-fill, 30px);
    grid-auto-columns: minmax(205px, 255px);
    gap: 5px;
    height: 100%;
    align-content: start;
    width: max-content;
    min-width: 100%;
  }

  /* Disable transitions briefly during theme switch for instant repaint */
  html.theme-switching,
  html.theme-switching *,
  html.theme-switching *::before,
  html.theme-switching *::after {
    transition: none !important;
  }

  /* Reduced motion accessibility (#6) */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  /* Offline banner (#4) */
  .offline-banner {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 14px;
    background: var(--warn-bg);
    color: var(--warn-text);
    border-bottom: 1px solid var(--warn-border);
    font-size: 11.5px;
    font-weight: 500;
    flex-shrink: 0;
  }
  .offline-banner.visible { display: flex; }

  /* Exclude states for Groups & Tags (#8) */
  .filter-chip.is-excluded {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.45);
    border-style: dashed;
    text-decoration: line-through;
  }
  .tree-row.is-excluded {
    background: rgba(239, 68, 68, 0.12);
    color: #f87171;
    text-decoration: line-through;
  }
  .active-pill.is-excluded {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.35);
  }

  /* Shortcuts Help Modal (#1) */
  .shortcuts-grid {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px 14px;
    text-align: left;
    margin-top: 4px;
  }
  .shortcut-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11.5px;
    color: var(--text-muted);
    padding: 3px 0;
    border-bottom: 1px solid var(--border);
  }
  kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 20px;
    padding: 0 5px;
    border-radius: 4px;
    background: var(--bg-primary);
    border: 1px solid var(--border);
    color: var(--text-primary);
    font-size: 10px;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .note-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
    height: 30px;
    padding: 0 4px 0 9px;
    border-radius: 6px;
    background: var(--bg-pill);
    border: 1px solid var(--border);
    color: var(--text-primary);
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
    contain: layout style paint;
    content-visibility: auto;
    contain-intrinsic-size: 225px 30px;
    min-width: 0;
  }
  .note-pill:hover {
    border-color: var(--accent);
    background: var(--bg-pill-hover);
  }
  .pill-title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 11.5px;
    font-weight: 500;
    letter-spacing: -0.005em;
    cursor: pointer;
    background: transparent;
    border: none;
    padding: 0;
    color: inherit;
    font-family: inherit;
    text-align: left;
  }
  .pill-actions {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
    opacity: 0.72;
  }
  .note-pill:hover .pill-actions,
  .note-pill:focus-within .pill-actions {
    opacity: 1;
  }
  .pill-icon-btn {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: all 0.14s ease;
  }
  .pill-icon-btn:hover {
    color: var(--accent);
    background: var(--accent-soft);
    border-color: var(--accent);
  }
  .pill-icon-btn.has-tags { color: var(--accent); }
  .pill-icon-btn svg {
    width: 13px;
    height: 13px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .empty-state {
    position: absolute;
    inset: 0;
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--text-muted);
    text-align: center;
    padding: 24px;
  }
  .empty-state.visible { display: flex; }

  /* Floating Tag Hover Popover */
  .tag-popover {
    position: fixed;
    z-index: 90;
    pointer-events: none;
    display: none;
    max-width: 260px;
    background: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 7px 9px;
    box-shadow: 0 8px 24px var(--shadow);
    font-size: 11px;
  }
  .tag-popover.visible { display: block; }
  .tag-popover-title {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    margin-bottom: 4px;
  }
  .tag-popover-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .tag-badge {
    display: inline-block;
    padding: 2px 6px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 10.5px;
    font-weight: 500;
  }

  /* Centered Blurred Modal Notice for Refresh / On-Demand Scans */
  .work-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 120;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .work-modal-backdrop.visible { display: flex; }

  .work-notice {
    width: 100%;
    max-width: 410px;
    background: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px 22px 18px;
    box-shadow: 0 20px 50px var(--shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 12px;
  }
  .work-notice-icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 20px;
    font-weight: 700;
  }
  .work-notice.is-error .work-notice-icon-wrap {
    background: rgba(239, 68, 68, 0.16);
    color: #ef4444;
  }
  .work-notice.is-done .work-notice-icon-wrap {
    background: rgba(16, 185, 129, 0.16);
    color: #10b981;
  }
  .work-notice-spinner {
    width: 22px;
    height: 22px;
    border: 2.5px solid var(--border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spinLoop 0.8s linear infinite;
  }
  .work-notice-title {
    font-size: 15px;
    font-weight: 700;
    color: var(--text-primary);
  }
  .work-notice-msg {
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.45;
  }
  .work-stats {
    width: 100%;
    display: none;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    margin-top: 2px;
  }
  .work-stats.visible { display: grid; }
  .work-stat-card {
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px 10px;
    text-align: left;
  }
  .work-stat-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    font-weight: 600;
  }
  .work-stat-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--text-primary);
    margin-top: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .work-notice-actions {
    width: 100%;
    display: none;
    justify-content: center;
    margin-top: 4px;
  }
  .work-notice-actions.visible { display: flex; }
  .work-ok-btn {
    min-width: 112px;
    height: 34px;
    padding: 0 20px;
    border-radius: 8px;
    border: 1px solid var(--accent);
    background: var(--accent);
    color: var(--accent-contrast);
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
  }
  .work-ok-btn:hover { opacity: 0.92; }

  /* Footer */
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--footer-h);
    padding: 4px 14px;
    background: var(--bg-secondary);
    border-top: 1px solid var(--border);
    font-size: 11px;
    line-height: 1;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .footer-group {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .footer strong { color: var(--text-primary); font-weight: 600; }

  @media (max-width: 760px) {
    .topbar { flex-wrap: wrap; padding: 6px 8px; }
    .sidebar {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      box-shadow: 4px 0 20px var(--shadow);
    }
    .pill-grid {
      grid-auto-columns: minmax(195px, 240px);
    }
  }
`;

// anp-02-metadata/lib/embed/template.js
var EMBED_TEMPLATE = `

<header class="topbar">
  <div class="topbar-left">
    <button id="sidebarToggleBtn" class="icon-btn" title="Toggle Filter Panel" aria-label="Toggle Filter Panel">
      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
    </button>
    <div class="brand">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
      <span>Metadata</span>
    </div>
    <span id="modePill" class="mode-pill" title="Current data source">Cached Vault</span>
    <select id="sortSelect" class="compact-select" title="Sort Notes" aria-label="Sort Notes">
      <option value="name_asc">Name (A \u2192 Z)</option>
      <option value="name_desc">Name (Z \u2192 A)</option>
      <option value="tags_asc">Tags (A \u2192 Z)</option>
      <option value="tags_desc">Tags (Z \u2192 A)</option>
      <option value="tagcount_desc">Most Tagged</option>
      <option value="created_desc">Created (Newest \u2192 Oldest)</option>
      <option value="created_asc">Created (Oldest \u2192 Newest)</option>
      <option value="updated_desc">Modified (Newest \u2192 Oldest)</option>
      <option value="updated_asc">Modified (Oldest \u2192 Newest)</option>
    </select>
  </div>

  <div class="topbar-right">
    <button id="themeBtn" class="icon-btn" title="Cycle Theme (4 Light / 4 Dark)" aria-label="Cycle Theme">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
    </button>

    <button id="refreshBtn" class="icon-btn" title="Refresh Metadata Cache / Active View" aria-label="Refresh">
      <svg viewBox="0 0 24 24"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
    </button>

    <span class="topbar-divider" aria-hidden="true"></span>

    <div class="menu-wrap">
      <button id="saveBtn" class="icon-btn" title="Save to Note (Table or List)" aria-label="Save to Note" aria-haspopup="menu" aria-expanded="false">
        <svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
      </button>
      <div id="saveMenu" class="dropdown-menu" role="menu">
        <div class="menu-label">Save to New Report Note</div>
        <button class="menu-item" data-save-format="table" data-save-target="new" role="menuitem"><span>New Note (Table)</span><span class="ext">MD</span></button>
        <button class="menu-item" data-save-format="list" data-save-target="new" role="menuitem"><span>New Note (List)</span><span class="ext">MD</span></button>
      </div>
    </div>

    <div class="menu-wrap">
      <button id="downloadBtn" class="icon-btn" title="Download Filtered Notes" aria-label="Download" aria-haspopup="menu" aria-expanded="false">
        <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </button>
      <div id="downloadMenu" class="dropdown-menu" role="menu">
        <div class="menu-label">Export Filtered Notes</div>
        <button class="menu-item" data-dl-format="md_table" role="menuitem"><span>Markdown (Table)</span><span class="ext">.md</span></button>
        <button class="menu-item" data-dl-format="md_list" role="menuitem"><span>Markdown (List)</span><span class="ext">.md</span></button>
        <button class="menu-item" data-dl-format="json" role="menuitem"><span>JSON</span><span class="ext">.json</span></button>
        <button class="menu-item" data-dl-format="txt" role="menuitem"><span>Plain Text</span><span class="ext">.txt</span></button>
        <button class="menu-item" data-dl-format="csv" role="menuitem"><span>CSV</span><span class="ext">.csv</span></button>
      </div>
    </div>

    <button id="shortcutsBtn" class="icon-btn" title="Keyboard Shortcuts (?)" aria-label="Keyboard Shortcuts">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
    </button>
  </div>
</header>

<div class="progress-wrap"><div id="progressBar" class="progress-bar"></div></div>

<div id="offlineBanner" class="offline-banner" role="alert">
  <span>You are offline \u2014 cached views still work, while on-demand fetches require an internet connection.</span>
</div>

<div id="shortcutsBackdrop" class="work-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="shortcutsTitle">
  <div class="work-notice" style="max-width:480px;">
    <div id="shortcutsTitle" class="work-notice-title">Shortcuts &amp; Quick Guide</div>

    <div class="field-label" style="width:100%;text-align:left;margin:2px 0 0;">Keyboard Shortcuts</div>
    <div class="shortcuts-grid">
      <div class="shortcut-row"><span>Focus search</span><kbd>/</kbd></div>
      <div class="shortcut-row"><span>Cycle theme</span><kbd>T</kbd></div>
      <div class="shortcut-row"><span>Toggle panel</span><kbd>S</kbd></div>
      <div class="shortcut-row"><span>Refresh view</span><kbd>R</kbd></div>
      <div class="shortcut-row"><span>Shortcuts help</span><kbd>?</kbd></div>
      <div class="shortcut-row"><span>Close popup</span><kbd>Esc</kbd></div>
    </div>

    <div class="field-label" style="width:100%;text-align:left;margin:6px 0 0;">Mouse &amp; Filter Interactions</div>
    <div class="shortcuts-grid" style="grid-template-columns:1fr;">
      <div class="shortcut-row"><span>Exclude a Group pill or Tag</span><span><kbd>Right-Click</kbd> / <kbd>Alt+Click</kbd></span></div>
      <div class="shortcut-row"><span>View a note's assigned tags</span><span>Hover <kbd>Tag icon</kbd></span></div>
      <div class="shortcut-row"><span>Open note directly in Amplenote</span><span>Click title or <kbd>Link icon</kbd></span></div>
      <div class="shortcut-row"><span>Scroll note grid horizontally</span><span>Mouse <kbd>Wheel</kbd></span></div>
      <div class="shortcut-row"><span>Filter modes (Groups &amp; Tags)</span><span><kbd>FREE</kbd> single \xB7 <kbd>OR</kbd> any \xB7 <kbd>AND</kbd> all</span></div>
      <div class="shortcut-row"><span>Match exact parent tag only</span><span>Check <kbd>Exclude child subtags</kbd></span></div>
      <div class="shortcut-row"><span>Keyword boolean search</span><span><kbd>"phrase"</kbd> <kbd>AND</kbd> <kbd>OR</kbd> <kbd>NOT</kbd></span></div>
      <div class="shortcut-row"><span>On-demand caching (\u21BB)</span><span>Cached after 1st click \xB7 <kbd>Saving/Stale/Indexing</kbd> live</span></div>
    </div>

    <div class="work-notice-actions visible">
      <button type="button" id="shortcutsCloseBtn" class="work-ok-btn">Close</button>
    </div>
  </div>
</div>

<div id="workModalBackdrop" class="work-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="workNoticeTitle">
  <div id="workNotice" class="work-notice" role="status" aria-live="polite">
    <div id="workNoticeIconWrap" class="work-notice-icon-wrap">
      <div id="workNoticeSpinner" class="work-notice-spinner"></div>
      <span id="workNoticeStatusIcon" style="display:none;">\u2713</span>
    </div>
    <div>
      <div id="workNoticeTitle" class="work-notice-title">Working in background\u2026</div>
      <div id="workNoticeMsg" class="work-notice-msg">This may take a moment depending on your number of notes and your computer's speed.</div>
    </div>
    <div id="workStats" class="work-stats"></div>
    <div id="workNoticeActions" class="work-notice-actions">
      <button type="button" id="workNoticeOk" class="work-ok-btn">OK</button>
    </div>
  </div>
</div>

<div class="workspace">
  <div id="sidebarBackdrop" class="sidebar-backdrop"></div>

  <aside id="sidebar" class="sidebar scroll-thin" aria-label="Filters Panel">
    <!-- Section 1: Notes Filter (Search bar only) -->
    <section id="notesFilterSection" class="side-section">
      <button type="button" class="side-head" data-toggle-section="notesFilterSection" aria-expanded="true">
        <span class="side-title"><span>\u25BE</span> Notes Filter</span>
        <span id="notesFilterBadge" class="side-badge">0 active</span>
      </button>
      <div class="side-body">
        <div>
          <label class="field-label" for="keywordInput">Keyword &amp; Operators</label>
          <input id="keywordInput" class="side-input" type="text" placeholder='Keyword, "exact phrase", AND / OR / NOT' />
          <div class="side-row" style="margin-top:6px;">
            <label class="toggle-inline">
              <input id="exactMatchChk" type="checkbox" />
              <span>Exact Match</span>
            </label>
            <div class="op-row">
              <button type="button" class="op-btn" data-insert='""'>" "</button>
              <button type="button" class="op-btn" data-insert=" AND ">AND</button>
              <button type="button" class="op-btn" data-insert=" OR ">OR</button>
              <button type="button" class="op-btn" data-insert=" NOT ">NOT</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 2: Group Filter (Quick Views + All Groups with OR / AND) -->
    <section id="groupFilterSection" class="side-section">
      <button type="button" class="side-head" data-toggle-section="groupFilterSection" aria-expanded="true">
        <span class="side-title"><span>\u25BE</span> Group Filter</span>
        <span id="groupFilterBadge" class="side-badge">All</span>
      </button>
      <div class="side-body">
        <div class="side-row">
          <div class="btn-group" role="group" aria-label="Group filter mode">
            <button type="button" id="btnGroupFree" class="mini-btn active" title="Single select">FREE</button>
            <button type="button" id="btnGroupOr" class="mini-btn" title="Match notes in ANY selected filter">OR</button>
            <button type="button" id="btnGroupAnd" class="mini-btn" title="Match notes in ALL selected filters">AND</button>
          </div>
          <button type="button" id="btnClearGroups" class="mini-btn" title="Clear selected groups">Clear</button>
        </div>

        <div>
          <span class="field-label">Quick Views</span>
          <div id="quickViewChips" class="chip-wrap">
            <button type="button" id="btnAllCached" class="filter-chip active" data-view="cached_all">All Cached</button>
            <button type="button" class="filter-chip" data-group="untitled" title="Local filter: Untitled notes">Untitled</button>
            <button type="button" class="filter-chip" data-group="untagged_local" title="Local filter: Untagged notes">Untagged</button>
            <button type="button" class="filter-chip ondemand" data-group="empty_content_only" title="On-demand: scans note contents">Undocumented</button>
            <button type="button" class="filter-chip ondemand" data-group="published_only" title="On-demand: checks public URLs">Published</button>
          </div>
        </div>

        <div>
          <span class="field-label">Groups (On-Demand)</span>
          <div id="groupCats"></div>
        </div>
      </div>
    </section>

    <!-- Section 3: Hierarchical Tag Tree Filter (from anp-08-gallery) -->
    <section id="tagFilterSection" class="side-section tag-section">
      <button type="button" class="side-head" data-toggle-section="tagFilterSection" aria-expanded="true">
        <span class="side-title"><span>\u25BE</span> Tag Tree</span>
        <span id="tagFilterBadge" class="side-badge">All</span>
      </button>
      <div class="side-body" style="flex:1;min-height:0;padding-bottom:6px;">
        <div class="side-row">
          <div class="btn-group" role="group" aria-label="Tag filter mode">
            <button type="button" id="btnTagFree" class="mini-btn active" title="Single select">FREE</button>
            <button type="button" id="btnTagOr" class="mini-btn" title="Match any selected tag">OR</button>
            <button type="button" id="btnTagAnd" class="mini-btn" title="Match all selected tags">AND</button>
          </div>
          <div class="btn-group" aria-label="Tag tree actions">
            <button type="button" id="btnExpandTags" class="mini-btn" title="Expand all tag folders">+</button>
            <button type="button" id="btnCollapseTags" class="mini-btn" title="Collapse all tag folders">\u2212</button>
          </div>
          <button type="button" id="btnClearTags" class="mini-btn" title="Clear selected & excluded tags">Clear</button>
        </div>
        <label class="toggle-inline">
          <input id="excludeSubtagsChk" type="checkbox" />
          <span>Exclude child subtags (^tag/)</span>
        </label>
        <input id="tagSearchInput" class="side-input" type="search" placeholder="Filter tags (right-click to exclude)..." />
        <div id="tagTree" class="tag-tree scroll-thin" role="tree" aria-label="Tag filter tree"></div>
      </div>
    </section>
  </aside>

  <main class="main-pane">
    <div class="active-strip">
      <div id="activeChips" class="active-chips"></div>
      <span id="resultCountLabel" style="font-size:11.5px;color:var(--text-muted);white-space:nowrap;">0 notes</span>
    </div>

    <div id="pillGridWrap" class="pill-grid-wrap scroll-thin" aria-label="Horizontally scrollable notes pill grid">
      <div id="pillGrid" class="pill-grid"></div>
      <div id="emptyState" class="empty-state">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" style="opacity:0.55;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <div id="emptyStateText">No notes match your current filters.</div>
        <button type="button" id="emptyResetBtn" class="btn">Reset Filters</button>
      </div>
    </div>
  </main>
</div>

<footer class="footer">
  <div class="footer-group">
    <span id="footerRefreshedWrap"><span id="footerRefreshedLabel">Last refreshed:</span> <strong id="footerRefreshed">Never</strong></span>
    <span>Showing <strong id="footerShowing">0</strong> of <strong id="footerTotal">0</strong></span>
  </div>
  <div class="footer-group">
    <span id="footerSource">Source: <strong>Cached Vault</strong></span>
    <span id="footerTheme">Theme: <strong>Midnight Slate</strong></span>
  </div>
</footer>

<div id="tagPopover" class="tag-popover" role="tooltip">
  <div class="tag-popover-title">Tags</div>
  <div id="tagPopoverList" class="tag-popover-list"></div>
</div>
`;

// anp-02-metadata/lib/embed/scriptState.js
var EMBED_SCRIPT_STATE = `    const THEMES = [
      { id: "light", name: "Clean Daylight", icon: "\u2600\uFE0F", type: "light" },
      { id: "sepia", name: "Sepia Parchment", icon: "\u{1F4DC}", type: "light" },
      { id: "matcha", name: "Matcha Latte", icon: "\u{1F375}", type: "light" },
      { id: "nord-light", name: "Nord Frost", icon: "\u{1F9CA}", type: "light" },
      { id: "midnight", name: "Midnight Slate", icon: "\u{1F30C}", type: "dark" },
      { id: "nord", name: "Nord Arctic", icon: "\u2744\uFE0F", type: "dark" },
      { id: "dracula", name: "Dracula Neo", icon: "\u{1F9DB}", type: "dark" },
      { id: "emerald", name: "Emerald Forest", icon: "\u{1F332}", type: "dark" }
    ];

    const GROUP_CATEGORIES = [
      { label: "Folders", items: [
        { value: "archived", label: "Archived" },
        { value: "deleted", label: "Deleted" },
        { value: "vault", label: "Vault" },
        { value: "plugin", label: "Plugins" }
      ]},
      { label: "Tags & People", items: [
        { value: "untagged", label: "Untagged" },
        { value: "person", label: "People" }
      ]},
      { label: "Shared", items: [
        { value: "created", label: "Created by Me" },
        { value: "public", label: "Public" },
        { value: "shared", label: "Shared" },
        { value: "shareReceived", label: "Shared w/ Me" },
        { value: "notCreated", label: "Not by Me" },
        { value: "shareSent", label: "Shared by Me" }
      ]},
      { label: "Date & Tasks", items: [
        { value: "today", label: "Today" },
        { value: "thisWeek", label: "This Week" },
        { value: "taskLists", label: "Task Lists" }
      ]},
      { label: "Low-Level", items: [
        { value: "saving", label: "Saving" },
        { value: "stale", label: "Downloading" },
        { value: "indexing", label: "Indexing" }
      ]}
    ];

    const ONDEMAND_LABELS = {
      untitled: "Untitled Notes",
      untagged_local: "Untagged Notes",
      empty_content_only: "Undocumented Notes",
      published_only: "Published Notes",
      archived: "Archived",
      deleted: "Deleted",
      vault: "Vault",
      plugin: "Active Plugins",
      untagged: "Untagged",
      person: "People",
      created: "Created by Me",
      public: "Public URL",
      shared: "Shared Notes",
      shareReceived: "Shared with Me",
      notCreated: "Not Created by Me",
      shareSent: "Shared by Me",
      today: "Today",
      thisWeek: "This Week",
      taskLists: "Task Lists",
      saving: "Saving",
      stale: "Downloading (Stale)",
      indexing: "Indexing"
    };

    const VALID_SORT_BY = new Set([
      "name_asc", "name_desc", "tags_asc", "tags_desc", "tagcount_desc",
      "created_desc", "created_asc", "updated_desc", "updated_asc"
    ]);
    const UNTAGGED_SENTINEL = "__metadata_untagged__";

    const CACHE_KEY_THEME = "metadata_plugin_theme_v2";
    const CACHE_KEY_LAST_REFRESH = "metadata_plugin_last_refreshed_v2";
    const CACHE_KEY_PREFS = "metadata_plugin_prefs_v2";
    const DB_NAME = "localindex_db";
    const DB_VERSION = 3;
    const STORE_NAME = "metadata_cache";
    const BASE_CACHE_KEY = "base_vault_v2";
    const ONDEMAND_CACHE_PREFIX = "ondemand_v2:";
    const VOLATILE_GROUPS = new Set(["saving", "stale", "indexing"]);
    const CACHE_VERSION = 4;
    const ONDEMAND_CACHE_TTL_MS = 60 * 60 * 1000;

    const state = {
      themeIdx: 4,
      sidebarOpen: window.innerWidth > 760,
      baseNotes: [],
      activeNotes: [],
      filteredNotes: [],
      lastRefreshedAt: null,
      activeRefreshedAt: null,
      activeSource: "both_table",
      selectedGroups: new Set(),
      excludedGroups: new Set(),
      excludedGroupUUIDs: new Set(),
      groupMode: "FREE",
      tagMode: "FREE",
      selectedTags: new Set(),
      excludedTags: new Set(),
      excludeSubtags: false,
      expandedNodes: new Set(),
      tagSearch: "",
      tagTreeRoot: null,
      untaggedCount: 0,
      keyword: "",
      exactMatch: false,
      sortBy: "name_asc",
      ondemandCache: new Map(),
      isLoading: false,
      requestSeq: 0,
      excludedSeq: 0
    };

    let db = null;
    let progressResetTimer = null;
    let noticeFocusTimer = null;
`;

// anp-02-metadata/lib/embed/scriptCache.js
var EMBED_SCRIPT_CACHE = `    // \u2500\u2500 IndexedDB Cache (Base Vault Only) \u2500\u2500
    function openCacheDB() {
      return new Promise(resolve => {
        try {
          if (!window.indexedDB) {
            console.warn("[Metadata] IndexedDB unavailable; caching disabled.");
            resolve(null);
            return;
          }
          const req = window.indexedDB.open(DB_NAME, DB_VERSION);
          let settled = false;
          const finish = value => {
            if (settled) return;
            settled = true;
            resolve(value);
          };
          req.onupgradeneeded = e => {
            const database = e.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
              database.createObjectStore(STORE_NAME, { keyPath: "key" });
            }
          };
          req.onsuccess = e => {
            if (settled) return;
            db = e.target.result;
            if (db) {
              db.onversionchange = () => {
                try { db.close(); } catch (err) { console.warn("[Metadata] Failed to close cache DB:", err); }
                db = null;
              };
              purgeStaleCacheEntries();
            }
            finish(db);
          };
          req.onerror = () => finish(null);
          req.onblocked = () => {
            console.warn("[Metadata] IndexedDB open blocked; caching disabled for this session.");
            finish(null);
          };
        } catch (err) {
          console.warn("[Metadata] IndexedDB open error:", err);
          resolve(null);
        }
      });
    }

    function purgeStaleCacheEntries() {
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.openCursor();
        req.onsuccess = e => {
          const cursor = e.target.result;
          if (!cursor) return;
          const value = cursor.value;
          const key = cursor.key;
          const knownKey = typeof key === "string" && (key === BASE_CACHE_KEY || key.startsWith(ONDEMAND_CACHE_PREFIX));
          if (!value || value.version !== CACHE_VERSION || !knownKey) {
            try { cursor.delete(); } catch (err) { console.warn("[Metadata] Cache cleanup delete error:", err); }
          }
          cursor.continue();
        };
        req.onerror = () => console.warn("[Metadata] Cache cleanup read error");
        tx.onerror = () => console.warn("[Metadata] Cache cleanup transaction error");
        tx.onabort = () => console.warn("[Metadata] Cache cleanup transaction aborted");
      } catch (err) {
        console.warn("[Metadata] Cache cleanup error:", err);
      }
    }

    function clearOnDemandCachePersistence() {
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAllKeys();
        req.onsuccess = () => {
          const keys = Array.isArray(req.result) ? req.result : [];
          keys.forEach(key => {
            if (typeof key === "string" && key.startsWith(ONDEMAND_CACHE_PREFIX)) {
              try { store.delete(key); } catch (err) { console.warn("[Metadata] On-demand cache delete error:", err); }
            }
          });
        };
        req.onerror = () => console.warn("[Metadata] On-demand cache key read error");
        tx.onerror = () => console.warn("[Metadata] On-demand cache clear transaction error");
        tx.onabort = () => console.warn("[Metadata] On-demand cache clear transaction aborted");
      } catch (err) {
        console.warn("[Metadata] On-demand cache clear error:", err);
      }
    }

    function readBaseCache() {
      return new Promise(resolve => {
        if (!db || !db.objectStoreNames.contains(STORE_NAME)) return resolve(null);
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          tx.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
          const req = tx.objectStore(STORE_NAME).get(BASE_CACHE_KEY);
          req.onsuccess = () => {
            const res = req.result;
            if (res && res.version === CACHE_VERSION && Array.isArray(res.notes)) {
              resolve(res);
            } else {
              resolve(null);
            }
          };
          req.onerror = () => resolve(null);
        } catch (err) {
          console.warn("[Metadata] Base cache read error:", err);
          resolve(null);
        }
      });
    }

    function writeBaseCache(notes, timestamp) {
      try { localStorage.setItem(CACHE_KEY_LAST_REFRESH, String(timestamp)); } catch (err) { console.warn("[Metadata] Failed to persist last refresh timestamp:", err); }
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.onerror = () => console.warn("[Metadata] Base cache write transaction error");
        tx.onabort = () => console.warn("[Metadata] Base cache write transaction aborted");
        const req = tx.objectStore(STORE_NAME).put({
          key: BASE_CACHE_KEY,
          notes,
          timestamp,
          version: CACHE_VERSION
        });
        req.onerror = () => console.warn("[Metadata] Base cache put error");
      } catch (err) {
        console.warn("[Metadata] Cache write error:", err);
      }
    }

    function readOnDemandCache(formatKey) {
      return new Promise(resolve => {
        if (!db || !db.objectStoreNames.contains(STORE_NAME)) return resolve(null);
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          tx.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
          const req = tx.objectStore(STORE_NAME).get(ONDEMAND_CACHE_PREFIX + formatKey);
          req.onsuccess = () => {
            const res = req.result;
            if (!res || res.version !== CACHE_VERSION || !Array.isArray(res.notes)) {
              resolve(null);
              return;
            }
            if (res.timestamp) {
              const age = Date.now() - Number(res.timestamp);
              if (!Number.isFinite(age) || age > ONDEMAND_CACHE_TTL_MS) {
                resolve(null);
                return;
              }
            }
            if (res.baseRefreshedAt != null && state.lastRefreshedAt != null && Number(res.baseRefreshedAt) !== Number(state.lastRefreshedAt)) {
              resolve(null);
              return;
            }
            resolve(res);
          };
          req.onerror = () => resolve(null);
        } catch (err) {
          console.warn("[Metadata] On-demand cache read error:", err);
          resolve(null);
        }
      });
    }

    function writeOnDemandCache(formatKey, notes, timestamp) {
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.onerror = () => console.warn("[Metadata] On-demand cache write transaction error");
        tx.onabort = () => console.warn("[Metadata] On-demand cache write transaction aborted");
        const req = tx.objectStore(STORE_NAME).put({
          key: ONDEMAND_CACHE_PREFIX + formatKey,
          notes,
          timestamp,
          baseRefreshedAt: state.lastRefreshedAt || 0,
          version: CACHE_VERSION
        });
        req.onerror = () => console.warn("[Metadata] On-demand cache put error");
      } catch (err) {
        console.warn("[Metadata] On-demand cache write error:", err);
      }
    }

    // \u2500\u2500 Fetch Base Cache & On-Demand Data \u2500\u2500
    function setLoadingState(loading) {
      state.isLoading = loading;
      const btn = document.getElementById("refreshBtn");
      if (btn) {
        btn.classList.toggle("is-loading", loading);
        btn.disabled = loading;
      }
    }

    function clearLoadingUI() {
      if (progressResetTimer) {
        clearTimeout(progressResetTimer);
        progressResetTimer = null;
      }
      setProgress(0);
      setLoadingState(false);
    }

    function beginSyncRequest(preserveNotice = false) {
      state.requestSeq += 1;
      clearLoadingUI();
      if (!preserveNotice) hideNotice();
      return state.requestSeq;
    }

    function scheduleProgressReset() {
      if (progressResetTimer) clearTimeout(progressResetTimer);
      progressResetTimer = setTimeout(() => {
        progressResetTimer = null;
        setProgress(0);
      }, 350);
    }

    async function fetchBaseVault(forceNoticeTitle) {
      if (!window.callAmplenotePlugin) {
        showNotice("Host API unavailable", "Run this dashboard inside Amplenote to fetch notes.", { state: "error", showOk: true });
        return null;
      }
      const requestId = ++state.requestSeq;
      if (progressResetTimer) {
        clearTimeout(progressResetTimer);
        progressResetTimer = null;
      }
      const startedAt = performance.now();
      setLoadingState(true);
      setProgress(20);
      showNotice(
        forceNoticeTitle || "Refreshing metadata cache\u2026",
        "Working in the background. Duration depends on your number of notes and your computer's speed."
      );
      try {
        const res = await window.callAmplenotePlugin("refreshNotes", { insertFormat: "both_table" });
        if (requestId !== state.requestSeq) return null;
        if (res && res.error) throw new Error(String(res.error));
        setProgress(75);
        const notes = normalizeNotes(res && res.notes ? res.notes : []);
        const ts = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
        const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
        const skipped = (res && res.skippedCount) ? res.skippedCount : 0;
        state.baseNotes = notes;
        state.activeNotes = notes;
        state.activeSource = "both_table";
        state.lastRefreshedAt = ts;
        state.activeRefreshedAt = ts;
        state.ondemandCache.clear();
        writeBaseCache(notes, ts);
        clearOnDemandCachePersistence();
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
        setProgress(100);
        scheduleProgressReset();
        setLoadingState(false);
        const stats = [
          { label: "Notes Cached", value: notes.length },
          { label: "Unique Tags", value: countUniqueTags(notes) },
          { label: "Duration", value: elapsed },
          { label: "Refreshed At", value: formatTimestamp(ts) }
        ];
        if (skipped > 0) stats.push({ label: "Skipped / Failed", value: skipped });
        showNotice("Refresh Complete", "Base vault metadata cache has been updated.", {
          state: "done",
          showOk: true,
          stats
        });
        return notes;
      } catch (err) {
        if (requestId !== state.requestSeq) return null;
        console.error("[Metadata] Base refresh failed:", err);
        clearLoadingUI();
        showNotice("Refresh Failed", String(err && err.message ? err.message : err), {
          state: "error",
          showOk: true
        });
        return null;
      }
    }

    async function fetchOnDemand(formatKey, forceRefresh = false) {
      const isVolatile = VOLATILE_GROUPS.has(formatKey);
      const requestId = ++state.requestSeq;
      if (state.isLoading) {
        clearLoadingUI();
        hideNotice();
      }

      if (!forceRefresh && !isVolatile) {
        if (state.ondemandCache.has(formatKey)) {
          const mem = state.ondemandCache.get(formatKey);
          state.activeNotes = mem.notes;
          state.activeSource = formatKey;
          state.activeRefreshedAt = mem.timestamp;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return true;
        }
        const persisted = await readOnDemandCache(formatKey);
        if (requestId !== state.requestSeq) return false;
        if (persisted) {
          const notes = normalizeNotes(persisted.notes);
          const ts = persisted.timestamp || Date.now();
          state.ondemandCache.set(formatKey, { notes, timestamp: ts });
          state.activeNotes = notes;
          state.activeSource = formatKey;
          state.activeRefreshedAt = ts;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return true;
        }
      }
      if (!window.callAmplenotePlugin) {
        showNotice("Host API unavailable", "Run this dashboard inside Amplenote to fetch notes.", { state: "error", showOk: true });
        return false;
      }

      const label = ONDEMAND_LABELS[formatKey] || formatKey;
      const startedAt = performance.now();
      setLoadingState(true);
      setProgress(25);
      showNotice(
        (isVolatile ? "Fetching live status: " : "Fetching on-demand: ") + label,
        "May take a couple of minutes as this is an on-demand feature \u2014 duration depends on your number of notes and your computer's speed."
      );

      try {
        const res = await window.callAmplenotePlugin("refreshNotes", { insertFormat: formatKey });
        if (requestId !== state.requestSeq) return false;
        if (res && res.error) throw new Error(String(res.error));
        setProgress(80);
        const notes = normalizeNotes(res && res.notes ? res.notes : []);
        const ts = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
        const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
        const skipped = (res && res.skippedCount) ? res.skippedCount : 0;
        if (!isVolatile) {
          state.ondemandCache.set(formatKey, { notes, timestamp: ts });
          writeOnDemandCache(formatKey, notes, ts);
        }
        state.activeNotes = notes;
        state.activeSource = formatKey;
        state.activeRefreshedAt = ts;
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
        setProgress(100);
        scheduleProgressReset();
        setLoadingState(false);
        const stats = [
          { label: "Notes Found", value: notes.length },
          { label: "Unique Tags", value: countUniqueTags(notes) },
          { label: "Duration", value: elapsed },
          { label: "Source", value: label }
        ];
        if (skipped > 0) stats.push({ label: "Skipped / Failed", value: skipped });
        showNotice(
          isVolatile ? "Live Fetch Complete" : "On-Demand Scan Complete",
          isVolatile
            ? ("Fetched live results for " + label + " (not cached).")
            : ("Saved " + label + " to local cache for faster future loads."),
          { state: "done", showOk: true, stats }
        );
        return true;
      } catch (err) {
        if (requestId !== state.requestSeq) return false;
        console.error("[Metadata] On-demand fetch failed:", err);
        clearLoadingUI();
        showNotice("On-Demand Fetch Failed", String(err && err.message ? err.message : err), {
          state: "error",
          showOk: true
        });
        return false;
      }
    }

    function combineGroupNoteSets(groupResults, mode) {
      if (!groupResults.length) return [];
      if (groupResults.length === 1) return groupResults[0].notes;

      if (mode === "AND") {
        const uuidSets = groupResults.map(gr => new Set(gr.notes.map(n => n && n.uuid).filter(Boolean)));
        return groupResults[0].notes.filter(n => n && n.uuid && uuidSets.every(set => set.has(n.uuid)));
      }

      const merged = new Map();
      groupResults.forEach((gr, gi) => {
        gr.notes.forEach((n, ni) => {
          const key = (n && n.uuid) ? ("u:" + n.uuid) : ("a:" + gi + ":" + ni);
          if (!merged.has(key)) merged.set(key, n);
        });
      });
      return Array.from(merged.values());
    }

    function resolveLocalQuickGroup(grp) {
      if (grp === "untitled") {
        return { grp, notes: state.baseNotes.filter(n => n.name === "Untitled Note"), timestamp: state.lastRefreshedAt };
      }
      if (grp === "untagged_local") {
        return { grp, notes: state.baseNotes.filter(n => !n.tags || !n.tags.length), timestamp: state.lastRefreshedAt };
      }
      return null;
    }

    async function applySelectedGroups(forceRefresh = false) {
      const groups = Array.from(state.selectedGroups);
      if (!groups.length) {
        switchToBaseCache();
        return;
      }
      if (groups.length === 1) {
        const single = groups[0];
        const local = resolveLocalQuickGroup(single);
        if (local) {
          beginSyncRequest();
          state.activeSource = single;
          state.activeNotes = local.notes;
          state.activeRefreshedAt = local.timestamp;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return;
        }
        return fetchOnDemand(single, forceRefresh);
      }

      const requestId = ++state.requestSeq;
      if (state.isLoading) {
        clearLoadingUI();
        hideNotice();
      }
      const toFetch = [];
      const resolved = [];

      for (const grp of groups) {
        const local = resolveLocalQuickGroup(grp);
        if (local) {
          resolved.push(local);
          continue;
        }
        const isVolatile = VOLATILE_GROUPS.has(grp);
        if (!forceRefresh && !isVolatile) {
          if (state.ondemandCache.has(grp)) {
            resolved.push({ grp, ...state.ondemandCache.get(grp) });
            continue;
          }
          const persisted = await readOnDemandCache(grp);
          if (requestId !== state.requestSeq) return;
          if (persisted) {
            const notes = normalizeNotes(persisted.notes);
            const timestamp = persisted.timestamp || Date.now();
            state.ondemandCache.set(grp, { notes, timestamp });
            resolved.push({ grp, notes, timestamp });
            continue;
          }
        }
        toFetch.push(grp);
      }

      if (requestId !== state.requestSeq) return;
      if (toFetch.length > 0 && window.callAmplenotePlugin) {
        const startedAt = performance.now();
        const labels = toFetch.map(g => ONDEMAND_LABELS[g] || g).join(", ");
        setLoadingState(true);
        setProgress(25);
        showNotice(
          "Fetching groups: " + labels,
          "May take a couple of minutes as these are on-demand features \u2014 duration depends on your number of notes and your computer's speed."
        );
        try {
          const fetched = await Promise.all(
            toFetch.map(grp =>
              window.callAmplenotePlugin("refreshNotes", { insertFormat: grp }).then(res => {
                if (res && res.error) throw new Error(String(res.error));
                const notes = normalizeNotes(res && res.notes ? res.notes : []);
                const timestamp = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
                const skipped = (res && res.skippedCount) ? res.skippedCount : 0;
                if (!VOLATILE_GROUPS.has(grp)) {
                  state.ondemandCache.set(grp, { notes, timestamp });
                  writeOnDemandCache(grp, notes, timestamp);
                }
                return { grp, notes, timestamp, skippedCount: skipped };
              })
            )
          );
          if (requestId !== state.requestSeq) return;
          resolved.push(...fetched);
          const combined = combineGroupNoteSets(resolved, state.groupMode);
          const maxTs = Math.max(...resolved.map(r => r.timestamp || 0), Date.now());
          const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
          const skippedTotal = resolved.reduce((sum, r) => sum + (r.skippedCount || 0), 0);

          state.activeNotes = combined;
          state.activeSource = "multi_group";
          state.activeRefreshedAt = maxTs;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          setProgress(100);
          scheduleProgressReset();
          setLoadingState(false);
          const stats = [
            { label: "Notes Matched", value: combined.length },
            { label: "Unique Tags", value: countUniqueTags(combined) },
            { label: "Duration", value: elapsed },
            { label: "Combine Mode", value: state.groupMode }
          ];
          if (skippedTotal > 0) stats.push({ label: "Skipped / Failed", value: skippedTotal });
          showNotice("Multi-Group Scan Complete", "Combined " + groups.length + " groups using " + state.groupMode + " mode.", {
            state: "done",
            showOk: true,
            stats
          });
          return;
        } catch (err) {
          if (requestId !== state.requestSeq) return;
          console.error("[Metadata] Multi-group fetch failed:", err);
          clearLoadingUI();
          showNotice("Group Fetch Failed", String(err && err.message ? err.message : err), {
            state: "error",
            showOk: true
          });
          return;
        }
      }

      const combined = combineGroupNoteSets(resolved, state.groupMode);
      const maxTs = resolved.length ? Math.max(...resolved.map(r => r.timestamp || 0)) : state.lastRefreshedAt;
      state.activeNotes = combined;
      state.activeSource = "multi_group";
      state.activeRefreshedAt = maxTs;
      rebuildTagTreeCache();
      renderTagTree();
      applyFiltersAndRender();
    }

    function switchToBaseCache(preserveNotice = false) {
      beginSyncRequest(preserveNotice);
      state.selectedGroups.clear();
      state.activeSource = "both_table";
      state.activeNotes = state.baseNotes;
      state.activeRefreshedAt = state.lastRefreshedAt;
      rebuildTagTreeCache();
      renderTagTree();
      applyFiltersAndRender();
    }
`;

// anp-02-metadata/lib/embed/scriptFilters.js
var EMBED_SCRIPT_FILTERS = `    // \u2500\u2500 Keyword Boolean Evaluator \u2500\u2500
    function tokenizeKeywordQuery(raw) {
      const q = String(raw || "").trim();
      const tokens = [];
      let i = 0;
      while (i < q.length) {
        const ch = q[i];
        if (/\\s/.test(ch)) { i++; continue; }
        if (ch === '"') {
          let j = i + 1;
          let value = "";
          while (j < q.length && q[j] !== '"') { value += q[j]; j++; }
          tokens.push({ type: "term", value: value.toLowerCase() });
          i = j < q.length ? j + 1 : q.length;
          continue;
        }
        if (ch === "(" || ch === ")") {
          tokens.push({ type: ch });
          i++;
          continue;
        }
        let j = i;
        while (j < q.length && !/\\s/.test(q[j]) && q[j] !== "(" && q[j] !== ")") j++;
        const word = q.slice(i, j);
        if (/^AND$/i.test(word)) tokens.push({ type: "and" });
        else if (/^OR$/i.test(word)) tokens.push({ type: "or" });
        else if (/^NOT$/i.test(word)) tokens.push({ type: "not" });
        else tokens.push({ type: "term", value: word.toLowerCase() });
        i = j;
      }
      return tokens;
    }

    function compileKeywordQuery(rawQuery, exactMatch) {
      const q = String(rawQuery || "").trim();
      if (!q) return function() { return true; };
      if (exactMatch) {
        const needle = q.replace(/^"+|"+$/g, "").toLowerCase();
        if (!needle) return function() { return true; };
        return function(note) {
          const haystack = ((note.name || "") + " " + (note.tags || []).join(" ")).toLowerCase();
          return haystack.includes(needle);
        };
      }
      const tokens = tokenizeKeywordQuery(q);
      if (!tokens.length) return function() { return true; };
      let pos = 0;
      function parseOr() {
        let left = parseAnd();
        while (pos < tokens.length && tokens[pos].type === "or") {
          pos++;
          const right = parseAnd();
          const l = left, r = right;
          left = function(h) { return l(h) || r(h); };
        }
        return left;
      }
      function parseAnd() {
        let left = parseUnary();
        while (pos < tokens.length) {
          const type = tokens[pos].type;
          if (type === "and") {
            pos++;
            const right = parseUnary();
            const l = left, r = right;
            left = function(h) { return l(h) && r(h); };
          } else if (type === "term" || type === "not" || type === "(") {
            const right = parseUnary();
            const l = left, r = right;
            left = function(h) { return l(h) && r(h); };
          } else {
            break;
          }
        }
        return left;
      }
      function parseUnary() {
        if (pos >= tokens.length) return function() { return true; };
        const token = tokens[pos];
        if (token.type === "not") {
          pos++;
          const inner = parseUnary();
          return function(h) { return !inner(h); };
        }
        if (token.type === "(") {
          pos++;
          const inner = parseOr();
          if (pos < tokens.length && tokens[pos].type === ")") pos++;
          return inner;
        }
        if (token.type === "term") {
          pos++;
          const value = token.value;
          return function(h) { return h.includes(value); };
        }
        return function() { return true; };
      }
      const predicate = parseOr();
      return function(note) {
        const haystack = ((note.name || "") + " " + (note.tags || []).join(" ")).toLowerCase();
        return predicate(haystack);
      };
    }

    function matchesKeyword(note, rawQuery, exactMatch) {
      return compileKeywordQuery(rawQuery, exactMatch)(note);
    }

    // \u2500\u2500 Tag Tree (from anp-08-gallery) \u2500\u2500
    function normalizeTagPath(tag) {
      return String(tag || "").split("/").filter(Boolean).join("/");
    }

    function rebuildTagTreeCache() {
      const root = { name: "", full: "", count: 0, children: new Map() };
      let untaggedCount = 0;

      state.activeNotes.forEach(note => {
        const tags = Array.isArray(note.tags) ? note.tags.map(normalizeTagPath).filter(Boolean) : [];
        if (!tags.length) {
          untaggedCount++;
          return;
        }
        const seen = new Set();
        tags.forEach(tag => {
          const parts = tag.split("/").filter(Boolean);
          let node = root;
          let path = "";
          parts.forEach(part => {
            path = path ? path + "/" + part : part;
            if (!node.children.has(part)) {
              node.children.set(part, { name: part, full: path, count: 0, children: new Map() });
            }
            node = node.children.get(part);
            if (!seen.has(path)) {
              node.count++;
              seen.add(path);
            }
          });
        });
      });

      state.tagTreeRoot = root;
      state.untaggedCount = untaggedCount;
    }

    function hasDescendantMatch(node, query) {
      for (const c of node.children.values()) {
        if (c.full.toLowerCase().includes(query) || hasDescendantMatch(c, query)) return true;
      }
      return false;
    }

    function toggleSelectedTag(tagPath, isExclude = false) {
      if (isExclude) {
        state.selectedTags.delete(tagPath);
        if (state.excludedTags.has(tagPath)) state.excludedTags.delete(tagPath);
        else state.excludedTags.add(tagPath);
      } else {
        state.excludedTags.delete(tagPath);
        if (state.tagMode === "FREE") {
          if (state.selectedTags.has(tagPath) && state.selectedTags.size === 1) {
            state.selectedTags.clear();
          } else {
            state.selectedTags.clear();
            state.selectedTags.add(tagPath);
          }
        } else {
          if (state.selectedTags.has(tagPath)) state.selectedTags.delete(tagPath);
          else state.selectedTags.add(tagPath);
        }
      }
      renderTagTree();
      applyFiltersAndRender();
    }

    function collectFolderPaths(node, out) {
      node.children.forEach(child => {
        if (child.children.size > 0) {
          out.add(child.full);
          collectFolderPaths(child, out);
        }
      });
    }

    function renderTagTree() {
      const container = document.getElementById("tagTree");
      if (!container) return;
      container.replaceChildren();
      if (!state.tagTreeRoot) rebuildTagTreeCache();
      const q = state.tagSearch.trim().toLowerCase();

      function addRow(label, count, depth, isSelected, isExcluded, onClick, onExclude, caretText, onCaret) {
        const row = document.createElement("div");
        row.className = "tree-row" + (isSelected ? " selected" : "") + (isExcluded ? " is-excluded" : "");
        row.style.paddingLeft = (6 + depth * 12) + "px";
        row.setAttribute("role", "treeitem");
        row.setAttribute("aria-selected", isSelected ? "true" : "false");
        row.setAttribute("aria-level", String(depth + 1));
        if (onCaret) row.setAttribute("aria-expanded", caretText === "\u25BE" ? "true" : "false");
        row.tabIndex = 0;

        const caret = document.createElement("span");
        caret.className = "caret";
        caret.textContent = caretText || "";
        if (onCaret) {
          caret.setAttribute("role", "button");
          caret.setAttribute("aria-label", (caretText === "\u25BE" ? "Collapse " : "Expand ") + label);
          caret.tabIndex = 0;
          caret.addEventListener("click", e => { e.stopPropagation(); onCaret(); });
          caret.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              onCaret();
            }
          });
        }

        const text = document.createElement("span");
        text.className = "label";
        text.textContent = (isExcluded ? "\u2212 " : "") + label;
        text.title = label + " (" + count + " notes)" + (onExclude ? " \xB7 Right-click to exclude" : "");

        const cnt = document.createElement("span");
        cnt.className = "count";
        cnt.textContent = String(count);

        row.append(caret, text, cnt);
        row.addEventListener("click", e => {
          if (onExclude && e.altKey) { e.preventDefault(); onExclude(); return; }
          onClick();
        });
        if (onExclude) {
          row.addEventListener("contextmenu", e => { e.preventDefault(); onExclude(); });
        }
        row.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); }
        });
        container.appendChild(row);
      }

      addRow("All Notes", state.activeNotes.length, 0, state.selectedTags.size === 0 && state.excludedTags.size === 0, false, () => {
        state.selectedTags.clear();
        state.excludedTags.clear();
        renderTagTree();
        applyFiltersAndRender();
      }, null);

      if (state.untaggedCount > 0) {
        addRow("Untagged", state.untaggedCount, 0, state.selectedTags.has(UNTAGGED_SENTINEL), state.excludedTags.has(UNTAGGED_SENTINEL), () => {
          toggleSelectedTag(UNTAGGED_SENTINEL, false);
        }, () => {
          toggleSelectedTag(UNTAGGED_SENTINEL, true);
        });
      }

      function walk(node, depth) {
        const sorted = [...node.children.values()].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
        sorted.forEach(child => {
          const hasChildren = child.children.size > 0;
          const matchesSelf = !q || child.full.toLowerCase().includes(q);
          const isExpanded = Boolean(q) || state.expandedNodes.has(child.full);
          const anyChildMatch = q && hasDescendantMatch(child, q);
          if (q && !matchesSelf && !anyChildMatch) return;

          addRow(
            child.name,
            child.count,
            depth,
            state.selectedTags.has(child.full),
            state.excludedTags.has(child.full),
            () => toggleSelectedTag(child.full, false),
            () => toggleSelectedTag(child.full, true),
            hasChildren ? (isExpanded ? "\u25BE" : "\u25B8") : "",
            hasChildren ? () => {
              if (state.expandedNodes.has(child.full)) state.expandedNodes.delete(child.full);
              else state.expandedNodes.add(child.full);
              renderTagTree();
            } : null
          );
          if (hasChildren && isExpanded) walk(child, depth + 1);
        });
      }

      walk(state.tagTreeRoot, 1);

      const totalTagFilters = state.selectedTags.size + state.excludedTags.size;
      const badge = document.getElementById("tagFilterBadge");
      if (badge) {
        badge.textContent = totalTagFilters ? totalTagFilters + " active" : "All";
        badge.classList.toggle("has-active", totalTagFilters > 0);
      }
    }

    function noteMatchesSingleTag(tags, sel) {
      if (sel === UNTAGGED_SENTINEL) return tags.length === 0;
      if (state.excludeSubtags) return tags.includes(sel);
      return tags.some(t => t === sel || t.startsWith(sel + "/"));
    }

    function noteMatchesSelectedTags(note) {
      const tags = Array.isArray(note.tags) ? note.tags.map(normalizeTagPath).filter(Boolean) : [];
      if (state.excludedTags.size > 0) {
        for (const ex of state.excludedTags) {
          if (noteMatchesSingleTag(tags, ex)) return false;
        }
      }
      if (!state.selectedTags.size) return true;
      const selected = Array.from(state.selectedTags);
      if (state.tagMode === "AND") return selected.every(sel => noteMatchesSingleTag(tags, sel));
      return selected.some(sel => noteMatchesSingleTag(tags, sel));
    }

    async function loadGroupNotesForExclusion(grp) {
      const local = resolveLocalQuickGroup(grp);
      if (local) return local.notes;
      const isVolatile = VOLATILE_GROUPS.has(grp);
      if (!isVolatile && state.ondemandCache.has(grp)) {
        return state.ondemandCache.get(grp).notes;
      }
      if (!isVolatile) {
        const persisted = await readOnDemandCache(grp);
        if (persisted) {
          const notes = normalizeNotes(persisted.notes);
          const timestamp = persisted.timestamp || Date.now();
          state.ondemandCache.set(grp, { notes, timestamp });
          return notes;
        }
      }
      if (!window.callAmplenotePlugin) return [];
      const res = await window.callAmplenotePlugin("refreshNotes", { insertFormat: grp });
      if (res && res.error) throw new Error(String(res.error));
      const notes = normalizeNotes(res && res.notes ? res.notes : []);
      const timestamp = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
      if (!isVolatile) {
        state.ondemandCache.set(grp, { notes, timestamp });
        writeOnDemandCache(grp, notes, timestamp);
      }
      return notes;
    }

    async function refreshExcludedGroupUUIDs() {
      const exGroups = Array.from(state.excludedGroups);
      const seq = ++state.excludedSeq;
      if (!exGroups.length) {
        state.excludedGroupUUIDs = new Set();
        return [];
      }
      const needsRemote = exGroups.some(grp => {
        if (resolveLocalQuickGroup(grp)) return false;
        if (!VOLATILE_GROUPS.has(grp) && state.ondemandCache.has(grp)) return false;
        return true;
      });
      const showNoticeForLoad = needsRemote && Boolean(window.callAmplenotePlugin);
      if (showNoticeForLoad) {
        setLoadingState(true);
        showNotice("Preparing excluded groups\u2026", "Loading data for excluded group filters \u2014 duration depends on your number of notes and your computer's speed.");
      }
      const failed = [];
      try {
        const results = await Promise.all(exGroups.map(async grp => {
          try {
            const notes = await loadGroupNotesForExclusion(grp);
            return { grp, notes };
          } catch (err) {
            console.warn("[Metadata] Failed to fetch excluded group:", grp, err);
            failed.push(grp);
            return { grp, notes: [] };
          }
        }));
        if (seq !== state.excludedSeq) return [];
        const out = new Set();
        results.forEach(entry => {
          (entry.notes || []).forEach(n => { if (n && n.uuid) out.add(n.uuid); });
        });
        state.excludedGroupUUIDs = out;
        if (failed.length > 0) {
          showNotice("Excluded Group Load Failed", "Could not load: " + failed.join(", "), { state: "error", showOk: true });
        }
        return failed;
      } finally {
        if (showNoticeForLoad && seq === state.excludedSeq) {
          clearLoadingUI();
          if (failed.length === 0) hideNotice();
        }
      }
    }

    function setGroupMode(mode) {
      state.groupMode = mode;
      document.getElementById("btnGroupFree").classList.toggle("active", mode === "FREE");
      document.getElementById("btnGroupOr").classList.toggle("active", mode === "OR");
      document.getElementById("btnGroupAnd").classList.toggle("active", mode === "AND");
      if (mode === "FREE" && state.selectedGroups.size > 1) {
        const first = state.selectedGroups.values().next().value;
        state.selectedGroups.clear();
        state.selectedGroups.add(first);
        savePrefs();
        applySelectedGroups(false);
        return;
      }
      savePrefs();
      if (state.selectedGroups.size > 1) {
        applySelectedGroups(false);
      }
    }
    document.getElementById("btnGroupFree").addEventListener("click", () => setGroupMode("FREE"));
    document.getElementById("btnGroupOr").addEventListener("click", () => setGroupMode("OR"));
    document.getElementById("btnGroupAnd").addEventListener("click", () => setGroupMode("AND"));
    document.getElementById("btnClearGroups").addEventListener("click", () => {
      state.selectedGroups.clear();
      state.excludedGroups.clear();
      state.excludedSeq += 1;
      state.excludedGroupUUIDs = new Set();
      switchToBaseCache();
    });

    async function toggleGroupPill(grp, isExclude) {
      if (isExclude) {
        state.selectedGroups.delete(grp);
        if (state.excludedGroups.has(grp)) state.excludedGroups.delete(grp);
        else state.excludedGroups.add(grp);
        const failedExcluded = await refreshExcludedGroupUUIDs();
        if (state.selectedGroups.size === 0) {
          switchToBaseCache(failedExcluded.length > 0);
        } else {
          applySelectedGroups(false);
        }
        return;
      }

      state.excludedGroups.delete(grp);
      if (state.groupMode === "FREE") {
        if (state.selectedGroups.has(grp) && state.selectedGroups.size === 1) {
          state.selectedGroups.clear();
        } else {
          state.selectedGroups.clear();
          state.selectedGroups.add(grp);
        }
      } else {
        if (state.selectedGroups.has(grp)) state.selectedGroups.delete(grp);
        else state.selectedGroups.add(grp);
      }
      const failedExcluded = await refreshExcludedGroupUUIDs();
      if (state.selectedGroups.size === 0) {
        switchToBaseCache(failedExcluded.length > 0);
      } else {
        applySelectedGroups(false);
      }
    }

    document.getElementById("groupFilterSection").addEventListener("click", e => {
      const btn = e.target.closest("[data-group]");
      if (!btn) return;
      toggleGroupPill(btn.getAttribute("data-group"), e.altKey);
    });
    document.getElementById("groupFilterSection").addEventListener("contextmenu", e => {
      const btn = e.target.closest("[data-group]");
      if (!btn) return;
      e.preventDefault();
      toggleGroupPill(btn.getAttribute("data-group"), true);
    });

    function setTagMode(mode) {
      state.tagMode = mode;
      document.getElementById("btnTagFree").classList.toggle("active", mode === "FREE");
      document.getElementById("btnTagOr").classList.toggle("active", mode === "OR");
      document.getElementById("btnTagAnd").classList.toggle("active", mode === "AND");
      if (mode === "FREE" && state.selectedTags.size > 1) {
        const first = state.selectedTags.values().next().value;
        state.selectedTags.clear();
        state.selectedTags.add(first);
        renderTagTree();
      }
      savePrefs();
      applyFiltersAndRender();
    }
    document.getElementById("btnTagFree").addEventListener("click", () => setTagMode("FREE"));
    document.getElementById("btnTagOr").addEventListener("click", () => setTagMode("OR"));
    document.getElementById("btnTagAnd").addEventListener("click", () => setTagMode("AND"));

    document.getElementById("btnExpandTags").addEventListener("click", () => {
      if (!state.tagTreeRoot) rebuildTagTreeCache();
      collectFolderPaths(state.tagTreeRoot, state.expandedNodes);
      renderTagTree();
    });
    document.getElementById("btnCollapseTags").addEventListener("click", () => {
      state.expandedNodes.clear();
      renderTagTree();
    });
    document.getElementById("excludeSubtagsChk").addEventListener("change", e => {
      state.excludeSubtags = e.target.checked;
      savePrefs();
      applyFiltersAndRender();
    });

    document.getElementById("btnClearTags").addEventListener("click", () => {
      state.selectedTags.clear();
      state.excludedTags.clear();
      renderTagTree();
      applyFiltersAndRender();
    });

    const debouncedRenderTagTree = debounce(() => renderTagTree(), 120);
    document.getElementById("tagSearchInput").addEventListener("input", e => {
      state.tagSearch = e.target.value;
      debouncedRenderTagTree();
    });

    function resetAllFilters() {
      state.keyword = "";
      state.exactMatch = false;
      state.selectedTags.clear();
      state.excludedTags.clear();
      state.selectedGroups.clear();
      state.excludedGroups.clear();
      state.excludedSeq += 1;
      state.excludedGroupUUIDs = new Set();
      state.tagSearch = "";
      document.getElementById("keywordInput").value = "";
      document.getElementById("exactMatchChk").checked = false;
      document.getElementById("tagSearchInput").value = "";
      switchToBaseCache();
    }`;

// anp-02-metadata/lib/embed/scriptUi.js
var EMBED_SCRIPT_UI = `    // \u2500\u2500 Helpers \u2500\u2500
    function sanitizeInlineText(value) {
      return String(value ?? "").split("\\r").join(" ").split("\\n").join(" ");
    }

    function escapeLinkLabel(value) {
      return sanitizeInlineText(value).split("[").join("&#91;").split("]").join("&#93;");
    }

    function escapeTableCell(value) {
      return sanitizeInlineText(value).split("|").join("&#124;");
    }

    function formatMarkdownUrl(url) {
      return sanitizeInlineText(url).trim().split(")").join("%29");
    }

    function buildNoteUrl(uuid) {
      return "https://www.amplenote.com/notes/" + encodeURIComponent(String(uuid));
    }

    function formatNoteLink(name, uuid) {
      return "[" + escapeLinkLabel(name) + "](" + buildNoteUrl(uuid) + ")";
    }

    function formatTimestamp(ts) {
      if (ts === null || ts === undefined || ts === "") return "Never";
      try {
        const date = ts instanceof Date ? ts : new Date(ts);
        if (Number.isNaN(date.getTime())) return "Never";
        return date.toLocaleString(undefined, {
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
      } catch {
        return "Never";
      }
    }

    function normalizeNotes(arr) {
      if (!Array.isArray(arr)) return [];
      return arr.map(n => ({
        uuid: (n && n.uuid) ? String(n.uuid) : "",
        name: (n && typeof n.name === "string" && n.name.trim()) ? n.name.trim() : "Untitled Note",
        tags: Array.isArray(n && n.tags) ? n.tags.filter(t => typeof t === "string" && t.length > 0) : [],
        publicURL: (n && n.publicURL) ? String(n.publicURL) : "",
        created: (n && n.created != null) ? n.created : "",
        updated: (n && (n.updated ?? n.changed) != null) ? (n.updated ?? n.changed) : ""
      }));
    }

    function toTimestampMs(val) {
      if (val == null || val === "") return NaN;
      if (typeof val === "number") return val < 1e11 ? val * 1000 : val;
      if (val instanceof Date) return val.getTime();
      const s = String(val).trim();
      if (/^\\d+$/.test(s)) {
        const num = Number(s);
        return num < 1e11 ? num * 1000 : num;
      }
      return Date.parse(s);
    }

    function setProgress(pct) {
      const el = document.getElementById("progressBar");
      if (el) el.style.width = Math.max(0, Math.min(100, pct)) + "%";
    }

    function debounce(fn, waitMs) {
      let timer = null;
      return function(...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), waitMs);
      };
    }

    function countUniqueTags(notes) {
      const s = new Set();
      (notes || []).forEach(n => (n.tags || []).forEach(t => s.add(t)));
      return s.size;
    }

    let noticeReturnFocus = null;

    function showNotice(title, message, options = {}) {
      const backdrop = document.getElementById("workModalBackdrop");
      const box = document.getElementById("workNotice");
      const spinner = document.getElementById("workNoticeSpinner");
      const statusIcon = document.getElementById("workNoticeStatusIcon");
      const tEl = document.getElementById("workNoticeTitle");
      const mEl = document.getElementById("workNoticeMsg");
      const statsEl = document.getElementById("workStats");
      const actionsEl = document.getElementById("workNoticeActions");
      const okBtn = document.getElementById("workNoticeOk");
      if (noticeFocusTimer) { clearTimeout(noticeFocusTimer); noticeFocusTimer = null; }
      if (backdrop && !backdrop.classList.contains("visible")) {
        noticeReturnFocus = document.activeElement;
      }

      tEl.textContent = title;
      mEl.textContent = message;

      const isDone = options.state === "done";
      const isError = options.state === "error";
      box.classList.toggle("is-done", isDone);
      box.classList.toggle("is-error", isError);

      if (isDone || isError || options.spinner === false) {
        spinner.style.display = "none";
        statusIcon.style.display = "inline";
        statusIcon.textContent = isError ? "!" : "\u2713";
      } else {
        spinner.style.display = "block";
        statusIcon.style.display = "none";
      }

      if (Array.isArray(options.stats) && options.stats.length) {
        statsEl.replaceChildren();
        options.stats.forEach(st => {
          const card = document.createElement("div");
          card.className = "work-stat-card";
          const lbl = document.createElement("div");
          lbl.className = "work-stat-label";
          lbl.textContent = st.label;
          const val = document.createElement("div");
          val.className = "work-stat-value";
          val.textContent = String(st.value);
          val.title = String(st.value);
          card.append(lbl, val);
          statsEl.appendChild(card);
        });
        statsEl.classList.add("visible");
      } else {
        statsEl.classList.remove("visible");
      }

      const showOk = Boolean(options.showOk || isDone || isError);
      actionsEl.classList.toggle("visible", showOk);
      backdrop.classList.add("visible");
      if (showOk && okBtn) {
        noticeFocusTimer = setTimeout(() => {
          noticeFocusTimer = null;
          okBtn.focus();
        }, 20);
      }
    }

    function hideNotice() {
      const backdrop = document.getElementById("workModalBackdrop");
      if (backdrop) backdrop.classList.remove("visible");
      if (noticeFocusTimer) { clearTimeout(noticeFocusTimer); noticeFocusTimer = null; }
      if (noticeReturnFocus && typeof noticeReturnFocus.focus === "function") {
        const el = noticeReturnFocus;
        noticeReturnFocus = null;
        try { el.focus(); } catch (err) { console.warn("[Metadata] Failed to restore focus:", err); }
      }
    }

    function trapFocus(container, e) {
      if (e.key !== "Tab" || !container) return;
      const focusables = Array.from(container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.getElementById("workNoticeOk").addEventListener("click", hideNotice);
    document.addEventListener("keydown", e => {
      const backdrop = document.getElementById("workModalBackdrop");
      if (!backdrop || !backdrop.classList.contains("visible")) return;
      const actionsEl = document.getElementById("workNoticeActions");
      if (e.key === "Escape") {
        e.preventDefault();
        hideNotice();
      } else if (e.key === "Enter" && actionsEl.classList.contains("visible")) {
        e.preventDefault();
        hideNotice();
      } else if (e.key === "Tab") {
        trapFocus(backdrop.querySelector(".work-notice"), e);
      }
    });

    // \u2500\u2500 Theme (4 Light + 4 Dark) \u2014 instant switch via theme-switching class \u2500\u2500
    function applyTheme(idx, spin = false) {
      state.themeIdx = ((idx % THEMES.length) + THEMES.length) % THEMES.length;
      const theme = THEMES[state.themeIdx];
      const root = document.documentElement;
      root.classList.add("theme-switching");
      root.setAttribute("data-theme", theme.id);
      const btn = document.getElementById("themeBtn");
      if (btn) {
        btn.title = "Theme: " + theme.icon + " " + theme.name + " (" + theme.type + ") \u2014 Click to cycle";
        if (spin) {
          btn.classList.remove("spinning");
          void btn.offsetWidth;
          btn.classList.add("spinning");
        }
      }
      const ft = document.getElementById("footerTheme");
      if (ft) {
        ft.textContent = "Theme: ";
        const strong = document.createElement("strong");
        strong.textContent = theme.icon + " " + theme.name;
        ft.appendChild(strong);
      }
      try { localStorage.setItem(CACHE_KEY_THEME, theme.id); } catch (err) { console.warn("[Metadata] Failed to persist theme preference:", err); }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => root.classList.remove("theme-switching"));
      });
    }

    (function initTheme() {
      try {
        const saved = localStorage.getItem(CACHE_KEY_THEME);
        const found = THEMES.findIndex(t => t.id === saved);
        applyTheme(found >= 0 ? found : 4, false);
      } catch (err) {
        console.warn("[Metadata] Failed to load theme preference:", err);
        applyTheme(4, false);
      }
    })();

    document.getElementById("themeBtn").addEventListener("click", () => {
      applyTheme(state.themeIdx + 1, true);
    });

    // \u2500\u2500 Sidebar Toggle & Collapsible Sections \u2500\u2500
    function syncSidebar() {
      const sb = document.getElementById("sidebar");
      const bd = document.getElementById("sidebarBackdrop");
      if (!sb || !bd) return;
      sb.classList.toggle("hidden", !state.sidebarOpen);
      bd.classList.toggle("visible", state.sidebarOpen && window.innerWidth <= 760);
    }
    syncSidebar();
    window.addEventListener("resize", syncSidebar);

    document.getElementById("sidebarToggleBtn").addEventListener("click", () => {
      state.sidebarOpen = !state.sidebarOpen;
      syncSidebar();
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", () => {
      state.sidebarOpen = false;
      syncSidebar();
    });

    document.querySelectorAll("[data-toggle-section]").forEach(head => {
      head.addEventListener("click", () => {
        const id = head.getAttribute("data-toggle-section");
        const sec = document.getElementById(id);
        if (!sec) return;
        const collapsed = sec.classList.toggle("is-collapsed");
        head.setAttribute("aria-expanded", collapsed ? "false" : "true");
        const arrow = head.querySelector(".side-title span");
        if (arrow) arrow.textContent = collapsed ? "\u25B8" : "\u25BE";
      });
    });

    // \u2500\u2500 Build Group Chips (anp-04-url-search-gui style) \u2500\u2500
    (function renderGroupCategories() {
      const root = document.getElementById("groupCats");
      const frag = document.createDocumentFragment();
      GROUP_CATEGORIES.forEach(cat => {
        const lbl = document.createElement("div");
        lbl.className = "group-cat-label";
        lbl.textContent = cat.label;
        frag.appendChild(lbl);

        const wrap = document.createElement("div");
        wrap.className = "chip-wrap";
        cat.items.forEach(item => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "filter-chip ondemand";
          btn.setAttribute("data-group", item.value);
          btn.title = "On-demand group: " + item.label;
          btn.textContent = item.label;
          wrap.appendChild(btn);
        });
        frag.appendChild(wrap);
      });
      root.appendChild(frag);
    })();

    // \u2500\u2500 Filtering, Sorting & Rendering \u2500\u2500
    function applyFiltersAndRender() {
      const keywordMatcher = compileKeywordQuery(state.keyword, state.exactMatch);
      let list = state.activeNotes.filter(note => {
        if (state.excludedGroupUUIDs && state.excludedGroupUUIDs.size > 0 && state.excludedGroupUUIDs.has(note.uuid)) return false;
        if (!noteMatchesSelectedTags(note)) return false;
        if (!keywordMatcher(note)) return false;
        return true;
      });

      const compareDate = (a, b, field, dir) => {
        const aMs = toTimestampMs(a[field]);
        const bMs = toTimestampMs(b[field]);
        const aOk = !Number.isNaN(aMs);
        const bOk = !Number.isNaN(bMs);
        if (!aOk && !bOk) return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
        if (!aOk) return 1;
        if (!bOk) return -1;
        return dir === "asc" ? aMs - bMs : bMs - aMs;
      };

      list = [...list];
      switch (state.sortBy) {
        case "name_desc":
          list.sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: "base" }));
          break;
        case "tags_asc":
          list.sort((a, b) => a.tags.join(", ").localeCompare(b.tags.join(", "), undefined, { numeric: true, sensitivity: "base" }));
          break;
        case "tags_desc":
          list.sort((a, b) => b.tags.join(", ").localeCompare(a.tags.join(", "), undefined, { numeric: true, sensitivity: "base" }));
          break;
        case "tagcount_desc":
          list.sort((a, b) => (b.tags.length - a.tags.length) || a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
          break;
        case "created_desc":
          list.sort((a, b) => compareDate(a, b, "created", "desc"));
          break;
        case "created_asc":
          list.sort((a, b) => compareDate(a, b, "created", "asc"));
          break;
        case "updated_desc":
          list.sort((a, b) => compareDate(a, b, "updated", "desc"));
          break;
        case "updated_asc":
          list.sort((a, b) => compareDate(a, b, "updated", "asc"));
          break;
        default:
          list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
      }

      state.filteredNotes = list;
      renderPills(list);
      renderActiveChips();
      syncBadgesAndFooter();
    }

    function renderPills(list) {
      hideTagPopover();
      const grid = document.getElementById("pillGrid");
      const empty = document.getElementById("emptyState");
      if (!list.length) {
        grid.replaceChildren();
        empty.classList.add("visible");
        document.getElementById("emptyStateText").textContent = state.isLoading
          ? "Loading notes\u2026"
          : "No notes match your current filters.";
        return;
      }
      empty.classList.remove("visible");

      const frag = document.createDocumentFragment();
      list.forEach(note => {
        const pill = document.createElement("div");
        pill.className = "note-pill";

        const title = document.createElement("button");
        title.type = "button";
        title.className = "pill-title";
        title.textContent = note.name;
        const metaLines = [note.name];
        if (note.created) metaLines.push("Created: " + formatTimestamp(toTimestampMs(note.created)));
        if (note.updated) metaLines.push("Modified: " + formatTimestamp(toTimestampMs(note.updated)));
        title.title = metaLines.join("\\n");
        if (note.uuid) {
          title.addEventListener("click", () => openNote(note.uuid));
        }

        const actions = document.createElement("div");
        actions.className = "pill-actions";

        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = "pill-icon-btn" + (note.tags.length ? " has-tags" : "");
        tagBtn.setAttribute("aria-label", "View tags for " + note.name);
        tagBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>';
        tagBtn.addEventListener("mouseenter", e => showTagPopover(e.currentTarget, note));
        tagBtn.addEventListener("focus", e => showTagPopover(e.currentTarget, note));
        tagBtn.addEventListener("mouseleave", hideTagPopover);
        tagBtn.addEventListener("blur", hideTagPopover);

        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "pill-icon-btn";
        openBtn.title = "Open note in Amplenote";
        openBtn.setAttribute("aria-label", "Open " + note.name);
        openBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
        openBtn.addEventListener("click", e => {
          e.stopPropagation();
          if (note.uuid) openNote(note.uuid);
        });

        actions.append(tagBtn, openBtn);
        pill.append(title, actions);
        frag.appendChild(pill);
      });

      grid.replaceChildren(frag);
    }

    function openNote(uuid) {
      if (window.callAmplenotePlugin) {
        window.callAmplenotePlugin("navigateNote", { uuid }).catch(console.error);
      }
    }

    // \u2500\u2500 Tag Hover Popover \u2500\u2500
    const tagPopover = document.getElementById("tagPopover");
    const tagPopoverList = document.getElementById("tagPopoverList");

    function showTagPopover(anchor, note) {
      tagPopoverList.replaceChildren();
      const titleEl = tagPopover.querySelector(".tag-popover-title");
      titleEl.textContent = note.tags.length ? ("Tags (" + note.tags.length + ")") : "Tags";

      if (!note.tags.length) {
        const span = document.createElement("span");
        span.style.color = "var(--text-muted)";
        span.textContent = "No tags assigned";
        tagPopoverList.appendChild(span);
      } else {
        note.tags.forEach(t => {
          const b = document.createElement("span");
          b.className = "tag-badge";
          b.textContent = "#" + t;
          tagPopoverList.appendChild(b);
        });
      }

      tagPopover.classList.add("visible");
      const rect = anchor.getBoundingClientRect();
      const popRect = tagPopover.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - popRect.width / 2;
      left = Math.max(8, Math.min(window.innerWidth - popRect.width - 8, left));
      let top = rect.top - popRect.height - 8;
      if (top < 8) top = rect.bottom + 8;
      tagPopover.style.left = left + "px";
      tagPopover.style.top = top + "px";
    }

    function hideTagPopover() {
      if (tagPopover) tagPopover.classList.remove("visible");
    }

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") hideTagPopover();
    });

    // \u2500\u2500 Active Filter Chips & Footer \u2500\u2500
    function renderActiveChips() {
      const wrap = document.getElementById("activeChips");
      wrap.replaceChildren();

      function addChip(label, onRemove, isExcluded = false) {
        const chip = document.createElement("span");
        chip.className = "active-pill" + (isExcluded ? " is-excluded" : "");
        chip.textContent = label;
        if (onRemove) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = "\xD7";
          btn.setAttribute("aria-label", "Remove " + label);
          btn.addEventListener("click", onRemove);
          chip.appendChild(btn);
        }
        wrap.appendChild(chip);
      }

      state.excludedGroups.forEach(grp => {
        addChip("\u2212 Group: " + (ONDEMAND_LABELS[grp] || grp), async () => {
          state.excludedGroups.delete(grp);
          const failedExcluded = await refreshExcludedGroupUUIDs();
          if (state.selectedGroups.size === 0) {
            switchToBaseCache(failedExcluded.length > 0);
          } else {
            applySelectedGroups(false);
          }
        }, true);
      });

      if (state.selectedGroups.size > 0) {
        state.selectedGroups.forEach(grp => {
          addChip("Group: " + (ONDEMAND_LABELS[grp] || grp), () => {
            state.selectedGroups.delete(grp);
            if (state.selectedGroups.size === 0) {
              switchToBaseCache();
            } else {
              applySelectedGroups(false);
            }
          });
        });
        if (state.selectedGroups.size > 1) {
          addChip("Mode: " + state.groupMode, null);
        }
      }

      if (state.keyword.trim()) {
        addChip('Keyword: ' + state.keyword.trim(), () => {
          state.keyword = "";
          document.getElementById("keywordInput").value = "";
          applyFiltersAndRender();
        });
      }

      state.selectedTags.forEach(t => {
        const label = t === UNTAGGED_SENTINEL ? "Untagged" : ("#" + t);
        addChip(label, () => {
          state.selectedTags.delete(t);
          renderTagTree();
          applyFiltersAndRender();
        });
      });
      state.excludedTags.forEach(t => {
        const label = "\u2212 " + (t === UNTAGGED_SENTINEL ? "Untagged" : ("#" + t));
        addChip(label, () => {
          state.excludedTags.delete(t);
          renderTagTree();
          applyFiltersAndRender();
        }, true);
      });
    }

    function syncBadgesAndFooter() {
      const notesFilterCount = state.keyword.trim() ? 1 : 0;
      const nBadge = document.getElementById("notesFilterBadge");
      if (nBadge) {
        nBadge.textContent = notesFilterCount + " active";
        nBadge.classList.toggle("has-active", notesFilterCount > 0);
      }

      const gBadge = document.getElementById("groupFilterBadge");
      if (gBadge) {
        const gCount = state.selectedGroups.size + state.excludedGroups.size;
        gBadge.textContent = gCount ? (gCount + " active") : "All";
        gBadge.classList.toggle("has-active", gCount > 0);
      }

      const isMultiGroup = state.activeSource === "multi_group" && state.selectedGroups.size > 1;
      const isLocalQuick = state.activeSource === "untitled" || state.activeSource === "untagged_local";
      const isOnDemand = state.activeSource !== "both_table" && !isLocalQuick;
      const isVolatile = isMultiGroup
        ? Array.from(state.selectedGroups).some(g => VOLATILE_GROUPS.has(g))
        : VOLATILE_GROUPS.has(state.activeSource);
      const sourceText = isMultiGroup
        ? ("Groups (" + state.selectedGroups.size + " \xB7 " + state.groupMode + ")")
        : (isLocalQuick
            ? ("Cached: " + (ONDEMAND_LABELS[state.activeSource] || state.activeSource))
            : (isOnDemand
                ? ((isVolatile ? "Live: " : "On-demand: ") + (ONDEMAND_LABELS[state.activeSource] || state.activeSource))
                : "Cached Vault"));

      const modePill = document.getElementById("modePill");
      modePill.textContent = sourceText;
      modePill.classList.toggle("is-ondemand", isOnDemand);
      modePill.title = isOnDemand
        ? (isVolatile
            ? "Includes volatile live-status group(s) \u2014 fetched fresh on click"
            : "Cached in IndexedDB after first visit \u2014 click Refresh to update")
        : "Base vault metadata cached in IndexedDB";

      const refreshedLabel = document.getElementById("footerRefreshedLabel");
      if (refreshedLabel) {
        refreshedLabel.textContent = isOnDemand
          ? (isVolatile ? "Live fetched:" : "View refreshed:")
          : "Last refreshed:";
      }
      document.getElementById("resultCountLabel").textContent = state.filteredNotes.length + " note" + (state.filteredNotes.length === 1 ? "" : "s");
      document.getElementById("footerShowing").textContent = String(state.filteredNotes.length);
      document.getElementById("footerTotal").textContent = String(state.activeNotes.length);
      document.getElementById("footerRefreshed").textContent = formatTimestamp(state.activeRefreshedAt || state.lastRefreshedAt);
      const footerSource = document.getElementById("footerSource");
      if (footerSource) {
        footerSource.textContent = "Source: ";
        const strong = document.createElement("strong");
        strong.textContent = sourceText;
        footerSource.appendChild(strong);
      }

      document.querySelectorAll("[data-view]").forEach(btn => {
        btn.classList.toggle("active", state.selectedGroups.size === 0 && state.excludedGroups.size === 0 && btn.getAttribute("data-view") === "cached_all");
      });
      document.querySelectorAll("[data-group]").forEach(btn => {
        const grp = btn.getAttribute("data-group");
        btn.classList.toggle("active", state.selectedGroups.has(grp));
        btn.classList.toggle("is-excluded", state.excludedGroups.has(grp));
      });
    }

    // \u2500\u2500 Horizontal Mouse Wheel Scrolling \u2500\u2500
    document.getElementById("pillGridWrap").addEventListener("wheel", e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.currentTarget.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });

    // \u2500\u2500 Refresh Active View \u2500\u2500
    async function refreshCurrentView() {
      if (state.isLoading) return;
      const source = state.activeSource;
      if (source === "both_table") {
        await fetchBaseVault("Refreshing metadata cache\u2026");
        return;
      }
      if (source === "multi_group") {
        const hasLocal = Array.from(state.selectedGroups).some(grp => grp === "untitled" || grp === "untagged_local");
        if (hasLocal) {
          const refreshed = await fetchBaseVault("Refreshing metadata cache\u2026");
          if (!refreshed) return;
        }
        await applySelectedGroups(true);
        return;
      }
      if (source === "untitled" || source === "untagged_local") {
        const refreshed = await fetchBaseVault("Refreshing metadata cache\u2026");
        if (!refreshed) return;
        if (state.selectedGroups.has(source)) {
          await applySelectedGroups(false);
        }
        return;
      }
      await fetchOnDemand(source, true);
    }

    // \u2500\u2500 Event Wiring \u2500\u2500
    document.getElementById("refreshBtn").addEventListener("click", () => {
      refreshCurrentView();
    });

    document.getElementById("sortSelect").addEventListener("change", e => {
      state.sortBy = e.target.value;
      applyFiltersAndRender();
    });

    const debouncedApplyFilters = debounce(() => applyFiltersAndRender(), 120);
    document.getElementById("keywordInput").addEventListener("input", e => {
      state.keyword = e.target.value;
      debouncedApplyFilters();
    });

    document.getElementById("exactMatchChk").addEventListener("change", e => {
      state.exactMatch = e.target.checked;
      applyFiltersAndRender();
    });

    document.querySelectorAll(".op-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = document.getElementById("keywordInput");
        const ins = btn.getAttribute("data-insert");
        const start = typeof input.selectionStart === "number" ? input.selectionStart : input.value.length;
        const end = typeof input.selectionEnd === "number" ? input.selectionEnd : input.value.length;
        input.value = input.value.slice(0, start) + ins + input.value.slice(end);
        const nextPos = start + ins.length;
        input.focus();
        if (typeof input.setSelectionRange === "function") input.setSelectionRange(nextPos, nextPos);
        state.keyword = input.value;
        applyFiltersAndRender();
      });
    });

    document.querySelectorAll("[data-view]").forEach(btn => {
      btn.addEventListener("click", () => {
        const view = btn.getAttribute("data-view");
        if (view === "cached_all") {
          state.selectedGroups.clear();
          switchToBaseCache();
        }
      });
    });

    const emptyResetBtn = document.getElementById("emptyResetBtn");
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

    // \u2500\u2500 Dropdown Menus (Save & Download) \u2500\u2500
    function closeAllMenus() {
      document.querySelectorAll(".dropdown-menu.open").forEach(m => m.classList.remove("open"));
      document.getElementById("saveBtn").setAttribute("aria-expanded", "false");
      document.getElementById("downloadBtn").setAttribute("aria-expanded", "false");
    }

    function toggleMenu(btnId, menuId) {
      const btn = document.getElementById(btnId);
      const menu = document.getElementById(menuId);
      const willOpen = !menu.classList.contains("open");
      closeAllMenus();
      if (willOpen) {
        menu.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    }

    document.getElementById("saveBtn").addEventListener("click", e => {
      e.stopPropagation();
      toggleMenu("saveBtn", "saveMenu");
    });
    document.getElementById("downloadBtn").addEventListener("click", e => {
      e.stopPropagation();
      toggleMenu("downloadBtn", "downloadMenu");
    });
    document.addEventListener("click", closeAllMenus);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeAllMenus(); });

    document.getElementById("saveMenu").addEventListener("click", e => {
      const item = e.target.closest("[data-save-format]");
      if (!item) return;
      const format = item.getAttribute("data-save-format");
      const target = item.getAttribute("data-save-target");
      closeAllMenus();
      if (!window.callAmplenotePlugin) {
        showNotice("Host API unavailable", "Run this dashboard inside Amplenote to save notes.", { state: "error", showOk: true });
        return;
      }
      if (!state.filteredNotes.length) {
        showNotice("Nothing to save", "No notes match the current filters.", { state: "done", showOk: true });
        return;
      }
      const sourceLabel = (document.getElementById("modePill") && document.getElementById("modePill").textContent) || state.activeSource || "Cached Vault";
      const summary = {
        source: sourceLabel,
        groupMode: state.groupMode,
        selectedGroups: Array.from(state.selectedGroups || []),
        excludedGroups: Array.from(state.excludedGroups || []),
        tagMode: state.tagMode,
        selectedTags: Array.from(state.selectedTags || []).map(t => t === UNTAGGED_SENTINEL ? "Untagged" : t),
        excludedTags: Array.from(state.excludedTags || []).map(t => t === UNTAGGED_SENTINEL ? "Untagged" : t),
        excludeSubtags: Boolean(state.excludeSubtags),
        keyword: state.keyword || "",
        exactMatch: Boolean(state.exactMatch),
        sortBy: state.sortBy || "name_asc",
        lastRefreshedAt: state.activeRefreshedAt || state.lastRefreshedAt || null
      };
      window.callAmplenotePlugin("saveToNote", {
        notes: state.filteredNotes,
        format,
        target,
        summary
      }).catch(console.error);
    });

    // Download (MD, JSON, TXT, CSV)
    function makeFilename(ext) {
      const now = new Date();
      const stamp = now.toISOString().slice(0, 19).replace(/[:T]/g, "-");
      return "metadata-export-" + stamp + "." + ext;
    }

    function triggerDownload(content, filename, mime) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    document.getElementById("downloadMenu").addEventListener("click", e => {
      const item = e.target.closest("[data-dl-format]");
      if (!item) return;
      const fmt = item.getAttribute("data-dl-format");
      const notes = state.filteredNotes;
      closeAllMenus();

      if (!notes.length) {
        showNotice("Nothing to export", "No notes match the current filters.", { state: "done", showOk: true });
        return;
      }

      if (fmt === "md_table") {
        const hasPub = notes.some(n => Boolean(n.publicURL));
        const header = hasPub ? "| Note Name | Tags | Public URL |\\n|---|---|---|\\n" : "| Note Name | Tags |\\n|---|---|\\n";
        const rows = notes.map(n => {
          const link = n.uuid ? formatNoteLink(n.name, n.uuid) : escapeLinkLabel(n.name);
          const tags = escapeTableCell(n.tags.join(", "));
          if (hasPub) {
            const pub = n.publicURL ? "[" + formatMarkdownUrl(n.publicURL) + "](" + formatMarkdownUrl(n.publicURL) + ")" : "";
            return "| " + escapeTableCell(link) + " | " + tags + " | " + escapeTableCell(pub) + " |";
          }
          return "| " + escapeTableCell(link) + " | " + tags + " |";
        }).join("\\n");
        triggerDownload(header + rows, makeFilename("md"), "text/markdown;charset=utf-8");
      } else if (fmt === "md_list") {
        const rows = notes.map(n => {
          const link = n.uuid ? formatNoteLink(n.name, n.uuid) : escapeLinkLabel(n.name);
          const tags = n.tags.length ? " [" + sanitizeInlineText(n.tags.join(", ")) + "]" : "";
          const pub = n.publicURL ? " \u2014 " + formatMarkdownUrl(n.publicURL) : "";
          return "- " + link + tags + pub;
        }).join("\\n");
        triggerDownload(rows, makeFilename("md"), "text/markdown;charset=utf-8");
      } else if (fmt === "json") {
        const payload = {
          exportedAt: new Date().toISOString(),
          lastRefreshedAt: state.lastRefreshedAt ? new Date(state.lastRefreshedAt).toISOString() : null,
          source: state.activeSource,
          count: notes.length,
          notes: notes.map(n => ({
            name: n.name,
            uuid: n.uuid,
            url: n.uuid ? buildNoteUrl(n.uuid) : "",
            tags: n.tags,
            ...(n.created ? { created: n.created } : {}),
            ...(n.updated ? { updated: n.updated } : {}),
            ...(n.publicURL ? { publicURL: n.publicURL } : {})
          }))
        };
        triggerDownload(JSON.stringify(payload, null, 2), makeFilename("json"), "application/json;charset=utf-8");
      } else if (fmt === "txt") {
        const rows = notes.map(n => {
          const tags = n.tags.length ? " | Tags: " + sanitizeInlineText(n.tags.join(", ")) : "";
          const url = n.uuid ? " | " + buildNoteUrl(n.uuid) : "";
          const pub = n.publicURL ? " | Public: " + formatMarkdownUrl(n.publicURL) : "";
          return sanitizeInlineText(n.name) + tags + url + pub;
        }).join("\\n");
        triggerDownload(rows, makeFilename("txt"), "text/plain;charset=utf-8");
      } else if (fmt === "csv") {
        const esc = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
        const lines = [String.fromCharCode(0xFEFF) + "Note Name,UUID,Tags,URL,Public URL"];
        notes.forEach(n => {
          lines.push([
            esc(n.name),
            esc(n.uuid),
            esc(n.tags.join(", ")),
            esc(n.uuid ? buildNoteUrl(n.uuid) : ""),
            esc(n.publicURL || "")
          ].join(","));
        });
        triggerDownload(lines.join("\\n"), makeFilename("csv"), "text/csv;charset=utf-8");
      }
    });

    // \u2500\u2500 Persisted UI Preferences \u2500\u2500
    function savePrefs() {
      try {
        const collapsed = [];
        document.querySelectorAll(".side-section.is-collapsed").forEach(sec => {
          if (sec.id) collapsed.push(sec.id);
        });
        localStorage.setItem(CACHE_KEY_PREFS, JSON.stringify({
          sidebarOpen: state.sidebarOpen,
          collapsed,
          sortBy: state.sortBy,
          groupMode: state.groupMode,
          tagMode: state.tagMode,
          excludeSubtags: state.excludeSubtags
        }));
      } catch (err) {
        console.warn("[Metadata] Failed to save preferences:", err);
      }
    }

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(CACHE_KEY_PREFS);
        if (!raw) return;
        const p = JSON.parse(raw);
        if (typeof p.sidebarOpen === "boolean") {
          state.sidebarOpen = p.sidebarOpen;
          syncSidebar();
        }
        if (Array.isArray(p.collapsed)) {
          p.collapsed.forEach(id => {
            const sec = document.getElementById(id);
            if (!sec) return;
            sec.classList.add("is-collapsed");
            const head = sec.querySelector(".side-head");
            if (head) head.setAttribute("aria-expanded", "false");
            const arrow = sec.querySelector(".side-title span");
            if (arrow) arrow.textContent = "\u25B8";
          });
        }
        if (typeof p.sortBy === "string" && VALID_SORT_BY.has(p.sortBy)) {
          state.sortBy = p.sortBy;
          const sel = document.getElementById("sortSelect");
          if (sel) sel.value = p.sortBy;
        }
        if (p.groupMode === "FREE" || p.groupMode === "OR" || p.groupMode === "AND") {
          state.groupMode = p.groupMode;
          document.getElementById("btnGroupFree").classList.toggle("active", p.groupMode === "FREE");
          document.getElementById("btnGroupOr").classList.toggle("active", p.groupMode === "OR");
          document.getElementById("btnGroupAnd").classList.toggle("active", p.groupMode === "AND");
        }
        if (p.tagMode === "FREE" || p.tagMode === "OR" || p.tagMode === "AND") {
          state.tagMode = p.tagMode;
          document.getElementById("btnTagFree").classList.toggle("active", p.tagMode === "FREE");
          document.getElementById("btnTagOr").classList.toggle("active", p.tagMode === "OR");
          document.getElementById("btnTagAnd").classList.toggle("active", p.tagMode === "AND");
        }
        if (typeof p.excludeSubtags === "boolean") {
          state.excludeSubtags = p.excludeSubtags;
          const chk = document.getElementById("excludeSubtagsChk");
          if (chk) chk.checked = p.excludeSubtags;
        }
      } catch (err) {
        console.warn("[Metadata] Failed to load preferences:", err);
      }
    }

    document.getElementById("sidebarToggleBtn").addEventListener("click", savePrefs);
    document.getElementById("sortSelect").addEventListener("change", savePrefs);
    document.querySelectorAll("[data-toggle-section]").forEach(head => {
      head.addEventListener("click", savePrefs);
    });

    // \u2500\u2500 Offline Banner \u2500\u2500
    function syncOfflineBanner() {
      const banner = document.getElementById("offlineBanner");
      if (banner) banner.classList.toggle("visible", !navigator.onLine);
    }
    window.addEventListener("online", syncOfflineBanner);
    window.addEventListener("offline", syncOfflineBanner);
    syncOfflineBanner();

    // \u2500\u2500 Keyboard Shortcuts Modal & Bindings \u2500\u2500
    const shortcutsBackdrop = document.getElementById("shortcutsBackdrop");
    let shortcutsReturnFocus = null;
    function toggleShortcutsModal(show) {
      if (!shortcutsBackdrop) return;
      const open = typeof show === "boolean" ? show : !shortcutsBackdrop.classList.contains("visible");
      shortcutsBackdrop.classList.toggle("visible", open);
      if (open) {
        shortcutsReturnFocus = document.activeElement;
        const closeBtn = document.getElementById("shortcutsCloseBtn");
        if (closeBtn) setTimeout(() => closeBtn.focus(), 20);
      } else if (shortcutsReturnFocus && typeof shortcutsReturnFocus.focus === "function") {
        const el = shortcutsReturnFocus;
        shortcutsReturnFocus = null;
        try { el.focus(); } catch (err) { console.warn("[Metadata] Failed to restore focus:", err); }
      }
    }
    document.getElementById("shortcutsBtn").addEventListener("click", () => toggleShortcutsModal(true));
    document.getElementById("shortcutsCloseBtn").addEventListener("click", () => toggleShortcutsModal(false));
    shortcutsBackdrop.addEventListener("click", e => {
      if (e.target === shortcutsBackdrop) toggleShortcutsModal(false);
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && shortcutsBackdrop.classList.contains("visible")) {
        toggleShortcutsModal(false);
        return;
      }
      if (shortcutsBackdrop.classList.contains("visible")) {
        if (e.key === "Tab") trapFocus(shortcutsBackdrop.querySelector(".work-notice"), e);
        return;
      }
      const workBackdrop = document.getElementById("workModalBackdrop");
      if (workBackdrop && workBackdrop.classList.contains("visible")) return;

      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "/") {
        e.preventDefault();
        const kw = document.getElementById("keywordInput");
        if (!state.sidebarOpen) { state.sidebarOpen = true; syncSidebar(); savePrefs(); }
        if (kw) kw.focus();
      } else if (e.key === "t" || e.key === "T") {
        applyTheme(state.themeIdx + 1, true);
      } else if (e.key === "s" || e.key === "S") {
        state.sidebarOpen = !state.sidebarOpen;
        syncSidebar();
        savePrefs();
      } else if (e.key === "r" || e.key === "R") {
        document.getElementById("refreshBtn").click();
      } else if (e.key === "?") {
        e.preventDefault();
        toggleShortcutsModal();
      }
    });

    // \u2500\u2500 Boot \u2500\u2500
    loadPrefs();
    openCacheDB().then(async () => {
      try {
        const savedTs = localStorage.getItem(CACHE_KEY_LAST_REFRESH);
        if (savedTs !== null && savedTs !== "") {
          const parsed = Number(savedTs);
          if (Number.isFinite(parsed)) state.lastRefreshedAt = parsed;
        }
      } catch (err) {
        console.warn("[Metadata] Failed to read last refresh timestamp:", err);
      }

      const cached = await readBaseCache();
      if (cached && Array.isArray(cached.notes)) {
        state.baseNotes = normalizeNotes(cached.notes);
        state.activeNotes = state.baseNotes;
        if (cached.timestamp) state.lastRefreshedAt = cached.timestamp;
        state.activeRefreshedAt = state.lastRefreshedAt;
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
      } else {
        applyFiltersAndRender();
        fetchBaseVault("First-time setup: building metadata cache\u2026");
      }
    }).catch(err => {
      console.error("[Metadata] Boot failed:", err);
      showNotice("Initialization Failed", String(err && err.message ? err.message : err), { state: "error", showOk: true });
    });`;

// anp-02-metadata/lib/embed.js
function renderMetadataEmbed(app) {
  return `
<!DOCTYPE html>
<html lang="en" data-theme="midnight">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Metadata Dashboard</title>
<script>
  (function() {
    try {
      var saved = localStorage.getItem("metadata_plugin_theme_v2");
      if (saved) document.documentElement.setAttribute("data-theme", saved);
    } catch (err) {}
  })();
</script>
<style>${EMBED_STYLES}</style>
</head>
<body>
${EMBED_TEMPLATE}
<script>
  (function() {
${EMBED_SCRIPT_STATE}

${EMBED_SCRIPT_CACHE}

${EMBED_SCRIPT_FILTERS}

${EMBED_SCRIPT_UI}
  })();
</script>
</body>
</html>
`;
}

// anp-02-metadata/lib/embedHandlers.js
function parseEmbedNoteItem(item) {
  if (typeof item === "object" && item !== null) {
    const entry = {
      uuid: item.uuid ? String(item.uuid) : "",
      name: normalizeNoteName(item.name),
      tags: Array.isArray(item.tags) ? item.tags.filter((tag) => typeof tag === "string" && tag.length > 0) : []
    };
    if (item.publicURL) entry.publicURL = String(item.publicURL);
    if (item.created != null && item.created !== "") entry.created = item.created;
    const modified = item.updated ?? item.changed;
    if (modified != null && modified !== "") entry.updated = modified;
    return entry;
  }
  const extractLink = (text) => {
    const mdMatch = text.match(/^\[(.*)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdMatch) {
      const uuidMatch = mdMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
      return { name: mdMatch[1], uuid: uuidMatch ? uuidMatch[1] : "" };
    }
    const htmlMatch = text.match(/<a\s+href=["']([^"']+)["'][^>]*>(.*?)<\/a>/i);
    if (htmlMatch) {
      const uuidMatch = htmlMatch[1].match(/\/notes\/([a-zA-Z0-9-]+)/);
      return { name: htmlMatch[2], uuid: uuidMatch ? uuidMatch[1] : "" };
    }
    return null;
  };
  let cleanRow = String(item ?? "").trim();
  const parts = cleanRow.split("|");
  if (parts.length >= 3) {
    const cellName = parts[1] ? parts[1].trim() : "";
    const thirdCell = parts[2] ? parts[2].trim() : "";
    const thirdIsUrl = /^https?:\/\//i.test(thirdCell);
    const cellTags = thirdIsUrl ? [] : thirdCell.split(",").map((tag) => tag.trim()).filter(Boolean);
    const link2 = extractLink(cellName);
    const parsed = link2 ? { name: normalizeNoteName(link2.name), uuid: link2.uuid, tags: cellTags } : { name: normalizeNoteName(cellName), uuid: "", tags: cellTags };
    if (thirdIsUrl) parsed.publicURL = thirdCell;
    return parsed;
  }
  if (cleanRow.startsWith("- ")) cleanRow = cleanRow.slice(2).trim();
  const link = extractLink(cleanRow);
  return link ? { name: normalizeNoteName(link.name), uuid: link.uuid, tags: [] } : { name: normalizeNoteName(cleanRow), uuid: "", tags: [] };
}
function formatSaveNoteText(notes, saveFormat) {
  const list = (Array.isArray(notes) ? notes : []).filter((note) => note && typeof note === "object");
  const buildNoteLink = (note) => {
    const name = normalizeNoteName(note.name);
    return note.uuid ? formatNoteLink(name, note.uuid) : escapeLinkLabel(name);
  };
  if (saveFormat === "table") {
    const hasPublicURL = list.some((note) => Boolean(note.publicURL));
    const header = hasPublicURL ? "| Note Name | Tags | Public URL |\n|---|---|---|\n" : "| Note Name | Tags |\n|---|---|\n";
    const rows = list.map((note) => {
      const link = buildNoteLink(note);
      const tags = Array.isArray(note.tags) ? note.tags.join(", ") : "";
      if (hasPublicURL) {
        const pub = note.publicURL ? `[${formatMarkdownUrl(note.publicURL)}](${formatMarkdownUrl(note.publicURL)})` : "";
        return `| ${escapeTableCell(link)} | ${escapeTableCell(tags)} | ${escapeTableCell(pub)} |`;
      }
      return `| ${escapeTableCell(link)} | ${escapeTableCell(tags)} |`;
    });
    return header + rows.join("\n");
  }
  return list.map((note) => {
    const link = buildNoteLink(note);
    const tags = Array.isArray(note.tags) && note.tags.length ? ` [${sanitizeInlineText(note.tags.join(", "))}]` : "";
    const pub = note.publicURL ? ` \u2014 ${formatMarkdownUrl(note.publicURL)}` : "";
    return `- ${link}${tags}${pub}`;
  }).join("\n");
}
function formatSaveSummary(summary, notesCount, saveFormat, filename) {
  const s = summary && typeof summary === "object" ? summary : {};
  const formatList = (items) => {
    if (!Array.isArray(items) || !items.length) return "None";
    return items.map((v) => sanitizeInlineText(v)).filter(Boolean).join(", ") || "None";
  };
  const groupMode = typeof s.groupMode === "string" && s.groupMode.trim() ? sanitizeInlineText(s.groupMode.trim()) : "FREE";
  const tagMode = typeof s.tagMode === "string" && s.tagMode.trim() ? sanitizeInlineText(s.tagMode.trim()) : "FREE";
  const keyword = typeof s.keyword === "string" && s.keyword.trim() ? `${sanitizeInlineText(s.keyword.trim())}${s.exactMatch ? " (exact match)" : ""}` : "None";
  const refreshed = typeof s.lastRefreshedAt === "number" && Number.isFinite(s.lastRefreshedAt) ? new Date(s.lastRefreshedAt).toLocaleString() : "Unknown";
  const source = typeof s.source === "string" && s.source.trim() ? sanitizeInlineText(s.source.trim()) : "Cached Vault";
  const sortBy = typeof s.sortBy === "string" && s.sortBy.trim() ? sanitizeInlineText(s.sortBy.trim()) : "name_asc";
  const tagsIncluded = formatList(s.selectedTags);
  const subtagSuffix = s.excludeSubtags && tagsIncluded !== "None" ? " (exclude child subtags)" : "";
  const lines = [
    `### Report Details: <!-- {"collapsed":true} -->`,
    `- Number of notes: ${notesCount}`,
    `- Source: ${source}`,
    `- Groups included (${groupMode}): ${formatList(s.selectedGroups)}`,
    `- Groups excluded: ${formatList(s.excludedGroups)}`,
    `- Tags included (${tagMode}): ${tagsIncluded}${subtagSuffix}`,
    `- Tags excluded: ${formatList(s.excludedTags)}`,
    `- Keyword filter: ${keyword}`,
    `- Sort: ${sortBy}`,
    `- Format to insert: ${saveFormat}`,
    `- Filename: ${filename}`,
    `- Last refreshed: ${refreshed}`
  ];
  return `${lines.join("\n")}
`;
}
async function insertTextInChunks(app, uuid, text) {
  const chunks = splitIntoChunks(text);
  for (const chunk of chunks) {
    await app.insertNoteContent({ uuid }, chunk, { atEnd: true });
  }
}
async function openMetadataDashboard(app) {
  try {
    const lastChoice = (app.settings || {})["Last Embed View"];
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
    if (choiceResult === null || choiceResult === void 0) return;
    const target = resolvePromptScalar(choiceResult);
    if (target !== "sidebar" && target !== "fullscreen") return;
    if (typeof app.setSetting === "function") {
      await app.setSetting("Last Embed View", target);
    }
    const navigateToPlugin = async () => {
      if (!(app.context && app.context.pluginUUID)) return;
      const url = AMPLENOTE_PLUGIN_NOTES_PREFIX + encodeURIComponent(String(app.context.pluginUUID));
      const navigated = await app.navigate(url);
      if (navigated === false && typeof app.alert === "function") {
        app.alert("Could not navigate to the plugin note.");
      }
    };
    if (target === "fullscreen") {
      await app.openEmbed();
      await navigateToPlugin();
    } else {
      const opened = await app.openSidebarEmbed(1);
      if (opened === false) {
        await app.openEmbed();
        await navigateToPlugin();
      }
    }
  } catch (err) {
    console.error("[Metadata] openMetadataDashboard failed:", err);
    if (typeof app.alert === "function") {
      app.alert("Failed to open Metadata Dashboard: " + normalizeError(err));
    }
  }
}
async function openMetadataSettings(app) {
  try {
    const stored = (app.settings || {})["Output Mode"];
    const current = OUTPUT_MODES.has(stored) ? stored : "bullet";
    const result = await app.prompt("Metadata Plugin Settings", {
      inputs: [
        {
          label: "Default List Layout",
          type: "select",
          options: [
            { label: "Bullet Points", value: "bullet" },
            { label: "Sentences with / Comments", value: "sentence" }
          ],
          value: current
        }
      ]
    });
    if (result === null || result === void 0) return false;
    const choice = resolvePromptScalar(result);
    if (!OUTPUT_MODES.has(choice)) return false;
    if (typeof app.setSetting === "function") {
      await app.setSetting("Output Mode", choice);
    }
    if (typeof app.alert === "function") {
      await app.alert("Metadata settings updated: " + choice + " layout.");
    }
    return true;
  } catch (err) {
    console.error("[Metadata] openMetadataSettings failed:", err);
    if (typeof app.alert === "function") {
      app.alert("Failed to update Metadata settings: " + normalizeError(err));
    }
    return false;
  }
}
async function handleEmbedCall(app, actionName, payload) {
  if (actionName === "refreshNotes") {
    try {
      const safePayload = payload && typeof payload === "object" ? payload : {};
      const format = safePayload.insertFormat ? safePayload.insertFormat : "both_table";
      if (!VALID_REPORT_FORMATS.has(format)) {
        throw new Error(`Unsupported insertFormat: "${format}"`);
      }
      const inputs = {
        tagNames: parseTagsArray(safePayload.tagNames ?? "").join(", "),
        nameFilter: normalizeNameFilter(safePayload.nameFilter),
        sortOption: VALID_SORT_VALUES.has(safePayload.sortOption) ? safePayload.sortOption : "",
        sortTagOption: VALID_SORT_VALUES.has(safePayload.sortTagOption) ? safePayload.sortTagOption : "",
        sortTags: Boolean(safePayload.sortTags),
        insertFormat: format
      };
      const { results, publicResults, skippedCount } = await getNotes(app, inputs);
      const dataSource = format === "published_only" ? publicResults : Array.from(results);
      const notes = dataSource.map(parseEmbedNoteItem);
      return { type: "SET_NOTES", notes, insertFormat: format, lastRefreshedAt: Date.now(), skippedCount: skippedCount || 0 };
    } catch (err) {
      console.error("[Metadata] refreshNotes failed:", err);
      return { type: "SET_NOTES", notes: [], error: normalizeError(err), lastRefreshedAt: Date.now() };
    }
  }
  if (actionName === "navigateNote") {
    try {
      let url = null;
      if (payload && typeof payload === "object") {
        if (payload.uuid !== void 0 && payload.uuid !== null && payload.uuid !== "") {
          if (typeof payload.uuid !== "string") throw new Error("Invalid note UUID.");
          url = `${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(payload.uuid)}`;
        } else if (typeof payload.url === "string") {
          const parsed = new URL(payload.url);
          if (parsed.protocol !== "https:") {
            throw new Error(`Blocked non-HTTPS navigation URL: ${parsed.protocol}`);
          }
          if (parsed.origin !== AMPLENOTE_APP_ORIGIN || !parsed.pathname.startsWith("/notes")) {
            throw new Error("Blocked non-Amplenote navigation URL.");
          }
          url = parsed.href;
        }
      }
      if (url) {
        const navigated = await app.navigate(url);
        if (navigated === false && typeof app.alert === "function") {
          app.alert("Failed to navigate to the selected note.");
        }
      }
    } catch (err) {
      console.error("[Metadata] navigateNote failed:", err);
      if (typeof app.alert === "function") {
        app.alert("Failed to navigate to note: " + normalizeError(err));
      }
    }
    return;
  }
  if (actionName === "saveToNote") {
    const isStructured = payload && !Array.isArray(payload) && typeof payload === "object" && Array.isArray(payload.notes);
    const rawNotes = isStructured ? payload.notes : Array.isArray(payload) ? payload : [];
    const saveFormat = isStructured && payload.format === "table" ? "table" : "list";
    try {
      const notes = rawNotes.filter((item) => item !== null && item !== void 0).map(parseEmbedNoteItem).filter(Boolean);
      if (!notes.length) throw new Error("No notes to save.");
      const filename = generateFilename();
      const summary = isStructured && payload.summary ? payload.summary : null;
      const text = `${formatSaveNoteText(notes, saveFormat)}

${formatSaveSummary(summary, notes.length, saveFormat, filename)}`;
      const created = await app.createNote(filename, [REPORT_TAG]);
      const newUUID = typeof created === "string" ? created : created ? created.uuid : null;
      if (!newUUID) throw new Error("Failed to create a new report note.");
      await insertTextInChunks(app, newUUID, text);
      const navigated = await app.navigate(`${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(newUUID)}`);
      if (navigated === false && typeof app.alert === "function") {
        app.alert("Saved, but could not navigate to the new report note.");
      }
      if (typeof app.alert === "function") {
        app.alert(`\u2705 Saved (${saveFormat}) to new Metadata Report note!`);
      }
      return { success: true, format: saveFormat, target: "new" };
    } catch (err) {
      console.error("[Metadata] saveToNote failed:", err);
      const errorMessage = normalizeError(err);
      if (typeof app.alert === "function") {
        app.alert("Failed to save: " + errorMessage);
      }
      return { success: false, error: errorMessage };
    }
  }
}

// anp-02-metadata/metadata.js
var metadata_default = {
  insertText: {
    "Name_Tag": runMetadataPlugin
  },
  appOption: {
    "Open Metadata Dashboard": openMetadataDashboard,
    "Metadata Plugin Settings": openMetadataSettings
  },
  /**
   * Renders the standalone HTML document for the Metadata Dashboard embed.
   *
   * @param {object} app - The Amplenote plugin app instance.
   * @returns {string} Complete HTML markup for the embed iframe.
   */
  renderEmbed(app) {
    return renderMetadataEmbed(app);
  },
  /**
   * Dispatches RPC calls sent from the Metadata Dashboard embed client.
   *
   * @param {object} app - The Amplenote plugin app instance.
   * @param {string} actionName - Embed action identifier (`refreshNotes`, `navigateNote`, `saveToNote`).
   * @param {*} payload - Action-specific payload object or legacy array.
   * @returns {Promise<object|undefined>} Structured response payload for the embed client.
   */
  onEmbedCall(app, actionName, payload) {
    return handleEmbedCall(app, actionName, payload);
  },
  _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};


return metadata_default;
})()