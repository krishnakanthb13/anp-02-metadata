import { normalizeNoteName, normalizeNameFilter, parseTagsArray } from './utils.js';
import { METHOD1_FORMATS, METHOD2_FORMATS, GROUP_VALUES, UNTITLED_NOTE_NAME } from './constants.js';

/** Regex to detect any non-whitespace, non-backslash content in a note body. */
const HAS_MEANINGFUL_CONTENT = /[^\s\\]/m;

/** Line-anchored heading detection for Amplenote's generated task sections. */
const HIDDEN_TASKS_RE = /^\s*#{1,6}\s+Hidden tasks\b/m;
const COMPLETED_TASKS_RE = /^\s*#{1,6}\s+Completed tasks\b[^\n]*$/m;

const PUBLIC_URL_CONCURRENCY = 10;
const CONTENT_CONCURRENCY = 8;

function compareNatural(a, b) {
    return String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true, sensitivity: "base" });
}

function normalizeTags(tags) {
    if (!Array.isArray(tags)) return [];
    return tags.filter(tag => typeof tag === "string" && tag.length > 0);
}

function orderTags(tags, sortTags) {
    const ordered = [...tags];
    if (sortTags) ordered.sort(compareNatural);
    return ordered;
}

function sortNotesInPlace(notes, sortOption, sortTagOption, defaultNameAsc = false) {
    const nameDir = sortOption === "asc" ? "asc" : sortOption === "desc" ? "desc" : (defaultNameAsc ? "asc" : "");
    const tagDir = sortTagOption === "asc" ? "asc" : sortTagOption === "desc" ? "desc" : "";
    if (!nameDir && !tagDir) return;

    const direction = dir => (dir === "desc" ? -1 : 1);
    const tagSortKey = note => [...(note.tags || [])].sort(compareNatural).join(", ");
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

/**
 * Routes note-fetching to the appropriate method based on insertFormat.
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - User-selected filter/sort/format inputs.
 * @returns {Promise<{results: Set<object>, publicResults: object[], skippedCount: number}>}
 */
export async function getNotes(app, inputs) {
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

/**
 * Fetches notes for the given group/tag filter and deduplicates by UUID.
 * Name filtering is applied client-side so all report methods share one
 * name-only, case-insensitive substring contract (not Amplenote's fuzzy query).
 *
 * @param {object} app - The Amplenote app object.
 * @param {string} group - Amplenote note group (e.g. "^vault", "archived").
 * @param {string|string[]|null|undefined} tagNames - Tag filter input.
 * @param {string|null|undefined} nameFilter - Optional partial/full note name filter.
 * @returns {Promise<object[]>}
 */
async function fetchDeduplicatedNotes(app, group, tagNames, nameFilter) {
    const tagsArray = parseTagsArray(tagNames);
    const params = { group };
    if (tagsArray.length > 0) {
        params.tag = tagsArray.join(",");
    }

    const rawNotes = await app.filterNotes(params);
    const notes = [];
    const seenUuids = new Set();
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
    return notes.filter(note => typeof note.name === "string" && note.name.toLowerCase().includes(needle));
}

/**
 * Attaches optional ISO 8601 `created`/`updated` timestamps from a noteHandle onto an output entry
 * so the Embed Dashboard can sort by created or last modified date.
 *
 * @param {object} note - Source Amplenote noteHandle.
 * @param {object} entry - Target normalized note object.
 * @returns {object}
 */
function withTimestamps(note, entry) {
    if (note.created != null && note.created !== "") entry.created = note.created;
    const modified = note.updated ?? note.changed;
    if (modified != null && modified !== "") entry.updated = modified;
    return entry;
}

/**
 * Method 1: Fetches and formats notes for table/name/tag/published/raw reports.
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - Destructured user inputs.
 * @returns {Promise<{results: Set<object>, publicResults: object[], skippedCount: number}>}
 */
async function processMethod1(app, inputs) {
    const { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertFormat } = inputs;
    const fetchedNotes = await fetchDeduplicatedNotes(app, "^vault", tagNames, nameFilter);

    const notes = fetchedNotes.map(note => ({
        ...note,
        name: normalizeNoteName(note.name),
        tags: normalizeTags(note.tags)
    }));

    sortNotesInPlace(notes, sortOption, sortTagOption, false);

    let results = new Set();
    const seenTags = new Set();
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
            tags.forEach(tag => {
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
        const sortedTags = Array.from(seenTags)
            .sort(compareNatural)
            .map(name => ({ uuid: "", name, tags: [] }));
        results = new Set(sortedTags);
    }

    return { results, publicResults, skippedCount: 0 };
}

/**
 * Method 2: Finds notes that appear to have no meaningful content
 * (excluding hidden/completed task sections).
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - Destructured user inputs.
 * @returns {Promise<{results: Set<object>, publicResults: object[], skippedCount: number}>}
 */
async function processMethod2(app, inputs) {
    const { tagNames, nameFilter, sortOption, sortTagOption, sortTags } = inputs;
    const fetchedNotes = await fetchDeduplicatedNotes(app, "^vault", tagNames, nameFilter);

    const notes = fetchedNotes.map(note => ({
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
            const scopedContent = completedMatch && typeof completedMatch.index === "number"
                ? noteContent.slice(0, completedMatch.index)
                : noteContent;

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

/**
 * Method 3: Fetches notes belonging to a specific Amplenote group
 * (e.g. "archived", "vault", "deleted", "taskLists", etc.).
 *
 * @param {object} app - The Amplenote app object.
 * @param {object} inputs - Destructured user inputs.
 * @returns {Promise<{results: Set<object>, publicResults: object[], skippedCount: number}>}
 */
async function processMethod3(app, inputs) {
    const { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertFormat } = inputs;
    const fetchedNotes = await fetchDeduplicatedNotes(app, insertFormat, tagNames, nameFilter);

    const notes = fetchedNotes.map(note => ({
        ...note,
        name: normalizeNoteName(note.name),
        tags: normalizeTags(note.tags)
    }));
    sortNotesInPlace(notes, sortOption, sortTagOption, true);

    const groupResults = new Set(
        notes.map(noteHandle => withTimestamps(noteHandle, {
            uuid: noteHandle.uuid,
            name: noteHandle.name,
            tags: orderTags(noteHandle.tags, sortTags)
        }))
    );

    return { results: groupResults, publicResults: [], skippedCount: 0 };
}
