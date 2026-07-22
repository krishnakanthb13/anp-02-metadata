/**
 * Creates a Markdown hyperlink from an Amplenote note handle object.
 *
 * @param {object} noteHandle - The note handle returned by Amplenote API calls.
 * @param {string} noteHandle.name - Display name of the note.
 * @param {string} noteHandle.uuid - Unique identifier of the note.
 * @returns {string} A Markdown link string, e.g. `[My Note](https://www.amplenote.com/notes/uuid)`.
 * @throws {Error} If noteHandle is null or undefined.
 */
export function createMDLinkFromNoteHandle(noteHandle) {
    if (!noteHandle || !noteHandle.uuid) {
        throw new Error(`createMDLinkFromNoteHandle: invalid noteHandle received: ${JSON.stringify(noteHandle)}`);
    }
    const name = noteHandle.name || "Untitled Note";
    return `[${name}](https://www.amplenote.com/notes/${noteHandle.uuid})`;
}

/**
 * Generates a timestamped filename string for report files.
 *
 * @returns {string} A filename like `Metadata_1.0_Report_YYMMDD_HHMMSS`.
 */
export function generateFilename() {
    const now = new Date();
    const YYMMDD = now.toISOString().slice(2, 10).replace(/-/g, '');
    const HHMMSS = now.toTimeString().slice(0, 8).replace(/:/g, '');
    return `Metadata_1.0_Report_${YYMMDD}_${HHMMSS}`;
}

/**
 * Parses a comma-separated tag string into a trimmed array of tag strings.
 * Returns an empty array if tagNames is falsy.
 *
 * @param {string|null|undefined} tagNames - Comma-separated tag string from user input.
 * @returns {string[]} Array of trimmed tag strings.
 */
export function parseTagsArray(tagNames) {
    if (!tagNames) return [];
    return tagNames.split(',').map(tag => tag.trim()).filter(Boolean);
}
