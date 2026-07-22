import { createMDLinkFromNoteHandle, parseTagsArray } from './utils.js';

/** Regex to detect any non-whitespace, non-backslash content in a note body. */
const HAS_MEANINGFUL_CONTENT = /[^\s\\]/m;

/** Sentinel string used to mark the start of the hidden-tasks section. */
const HIDDEN_TASKS_MARKER = "# Hidden tasks";

/** Sentinel string used to mark the start of completed tasks (to be excluded from content checks). */
const COMPLETED_TASKS_MARKER = '# Completed tasks<!-- {"omit":true} -->';

/**
 * Routes note-fetching to the appropriate method based on insertFormat.
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - User-selected filter/sort/format inputs.
 * @returns {Promise<{results: Set<object>, publicResults: object[]}>}
 */
export async function getNotes(app, inputs) {
    const { insertFormat } = inputs;
    if (["both_table", "names_only", "tags_only", "published_only", "raw_data", "empty_names_only", "empty_tags_only"].includes(insertFormat)) {
        return processMethod1(app, inputs);
    }
    if (insertFormat === "empty_content_only") {
        return processMethod2(app, inputs);
    }
    return processMethod3(app, inputs);
}

/**
 * Method 1: Fetches and formats notes for table/name/tag/published/raw reports.
 * Uses Promise.all for parallel tag-based queries and Map-based O(n) deduplication.
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - Destructured user inputs.
 * @returns {Promise<{results: Set<object>, publicResults: object[]}>}
 */
async function processMethod1(app, inputs) {
    const { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertFormat } = inputs;
    const tagsArray = parseTagsArray(tagNames);

    // Fetch notes — parallel per-tag or single unfiltered call
    let notes = tagsArray.length > 0
        ? (await Promise.all(tagsArray.map(tag => app.filterNotes({ tag, group: "^vault", query: nameFilter })))).flat()
        : await app.filterNotes({ group: "^vault", query: nameFilter });

    // Deduplicate by UUID using Map — O(n) instead of O(n²)
    const notesByUUID = new Map(notes.map(note => [note.uuid, note]));
    notes = Array.from(notesByUUID.values());

    // Assign safe default values in-place
    notes.forEach(note => {
        if (!note.name) note.name = "Untitled Note";
        if (!note.tags) note.tags = [];
    });

    // Sort by tag string using natural sorting
    if (sortTagOption === "asc") {
        notes.sort((a, b) => (a.tags || []).join(", ").localeCompare((b.tags || []).join(", "), undefined, { numeric: true, sensitivity: "base" }));
    } else if (sortTagOption === "desc") {
        notes.sort((a, b) => (b.tags || []).join(", ").localeCompare((a.tags || []).join(", "), undefined, { numeric: true, sensitivity: "base" }));
    }

    // Sort by note name (secondary sort, applied after tag sort) using natural sorting
    if (sortOption === "asc") {
        notes.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
    } else if (sortOption === "desc") {
        notes.sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: "base" }));
    }

    let results = new Set();
    const publicResults = [];

    for (const note of notes) {
        const tags = sortTags ? [...(note.tags || [])].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })) : (note.tags || []);

        if (insertFormat === "both_table") {
            results.add({ uuid: note.uuid, name: note.name, tags });
        } else if (insertFormat === "names_only") {
            results.add({ uuid: note.uuid, name: note.name, tags: [] });
        } else if (insertFormat === "tags_only") {
            tags.forEach(tag => results.add({ uuid: "", name: tag, tags: [] }));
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

    // Post-process tags_only: sort the collected unique tags alphabetically using natural sorting
    if (insertFormat === "tags_only") {
        const sortedTags = Array.from(results)
            .filter(item => item && item.name)
            .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
        results = new Set(sortedTags);
    }

    return { results, publicResults };
}

/**
 * Method 2: Finds notes that appear to have no meaningful content
 * (excluding hidden/completed task sections).
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - Destructured user inputs.
 * @returns {Promise<{results: Set<object>, publicResults: string[]}>}
 */
async function processMethod2(app, inputs) {
    const { tagNames, nameFilter } = inputs;
    const tagsArray = parseTagsArray(tagNames);

    let notes = tagsArray.length > 0
        ? (await Promise.all(tagsArray.map(tag => app.filterNotes({ tag, group: "^vault", query: nameFilter })))).flat()
        : await app.filterNotes({ group: "^vault", query: nameFilter });

    // Deduplicate by UUID
    const notesByUUID = new Map(notes.map(note => [note.uuid, note]));
    notes = Array.from(notesByUUID.values());

    if (nameFilter) {
        const lowerCaseFilter = nameFilter.toLowerCase();
        notes = notes.filter(note => note.name && note.name.toLowerCase().includes(lowerCaseFilter));
    }

    notes.sort((a, b) => (a.name || "").localeCompare(b.name || "", undefined, { numeric: true, sensitivity: "base" }));

    const emptyNotes = new Set();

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

/**
 * Method 3: Fetches notes belonging to a specific Amplenote group
 * (e.g. "archived", "vault", "deleted", "taskLists", etc.).
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - Destructured user inputs.
 * @returns {Promise<{results: Set<object>, publicResults: string[]}>}
 */
async function processMethod3(app, inputs) {
    const { tagNames, nameFilter, insertFormat } = inputs;
    const tagsArray = parseTagsArray(tagNames);
    const notesGroup = insertFormat; // The format value IS the group name for Method 3

    let notes = tagsArray.length > 0
        ? (await Promise.all(tagsArray.map(tag => app.filterNotes({ tag, group: notesGroup, query: nameFilter })))).flat()
        : await app.filterNotes({ group: notesGroup, query: nameFilter });

    // Deduplicate by UUID
    const notesByUUID = new Map(notes.map(note => [note.uuid, note]));
    notes = Array.from(notesByUUID.values());

    if (nameFilter) {
        const lowerCaseFilter = nameFilter.toLowerCase();
        notes = notes.filter(note => note.name && note.name.toLowerCase().includes(lowerCaseFilter));
    }

    notes.sort((a, b) => (a.name || "").localeCompare(b.name || "", undefined, { numeric: true, sensitivity: "base" }));

    const groupResults = new Set(
        notes.map(noteHandle => ({
            uuid: noteHandle.uuid,
            name: noteHandle.name || "Untitled Note",
            tags: noteHandle.tags || []
        }))
    );

    return { results: groupResults, publicResults: [] };
}
