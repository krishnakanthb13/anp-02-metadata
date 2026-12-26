import { MAX_NOTE_CONTENT_LENGTH, TAG_INPUT_LIMIT, UNTITLED_NOTE_NAME, AMPLENOTE_NOTES_URL_PREFIX } from './constants.js';
import { escapeLinkLabel } from './markdown.js';

export function normalizeError(error) {
    if (error && typeof error.message === 'string' && error.message) return error.message;
    if (error === null || error === undefined) return 'Unknown error';
    return String(error);
}

export function resolvePromptScalar(result) {
    if (Array.isArray(result)) return result.length > 0 ? result[0] : undefined;
    return result;
}

export function normalizeNameFilter(value) {
    if (typeof value !== 'string') return '';
    return value.trim();
}

export function normalizeNoteName(name) {
    if (typeof name !== 'string') return UNTITLED_NOTE_NAME;
    const trimmed = name.trim();
    return trimmed || UNTITLED_NOTE_NAME;
}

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
    const name = normalizeNoteName(noteHandle.name);
    return `[${escapeLinkLabel(name)}](${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(String(noteHandle.uuid))})`;
}

/**
 * Generates a timestamped filename string for report files.
 *
 * @param {Date} [now] - Clock value (defaults to the current time).
 * @returns {string} A filename like `Metadata_1.0_Report_YYMMDD_HHMMSS`.
 */
export function generateFilename(now = new Date()) {
    const date = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
    const pad = value => String(value).padStart(2, "0");
    const YYMMDD = `${pad(date.getFullYear() % 100)}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
    const HHMMSS = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
    return `Metadata_1.0_Report_${YYMMDD}_${HHMMSS}`;
}

/**
 * Parses a comma-separated tag string (or an array of tag strings) into a
 * deduplicated array of trimmed tag strings. Preserves leading `^` negation
 * markers and strips a leading `#` for convenience.
 *
 * @param {string|string[]|null|undefined} tagNames - Tag input from the prompt or embed payload.
 * @returns {string[]} Array of trimmed tag strings.
 */
export function parseTagsArray(tagNames) {
    if (tagNames === null || tagNames === undefined) return [];
    const rawItems = Array.isArray(tagNames) ? tagNames : [tagNames];
    const tags = [];
    for (const rawItem of rawItems) {
        if (typeof rawItem !== 'string') continue;
        for (const part of rawItem.split(',')) {
            const trimmed = part.trim();
            if (!trimmed) continue;
            const negated = trimmed.startsWith('^');
            const body = (negated ? trimmed.slice(1) : trimmed).replace(/^#+/, '');
            if (!body) continue;
            const normalized = negated ? `^${body}` : body;
            if (!tags.includes(normalized)) tags.push(normalized);
            if (tags.length >= TAG_INPUT_LIMIT) return tags;
        }
    }
    return tags;
}

/**
 * Splits content into chunks no larger than `maxLength`, preferring line boundaries.
 *
 * @param {string} content - Text to split.
 * @param {number} [maxLength] - Maximum characters per chunk.
 * @returns {string[]} Non-empty chunks whose concatenation with newlines preserves content.
 */
export function splitIntoChunks(content, maxLength = MAX_NOTE_CONTENT_LENGTH) {
    const text = String(content ?? '');
    const limit = Number.isFinite(maxLength) && maxLength > 0 ? maxLength : MAX_NOTE_CONTENT_LENGTH;
    if (text.length <= limit) return [text];

    const chunks = [];
    let current = '';
    for (const line of text.split('\n')) {
        if (line.length > limit) {
            if (current) {
                chunks.push(current);
                current = '';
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
            current = current ? `${current}\n${line}` : line;
        }
    }
    if (current || chunks.length === 0) chunks.push(current);
    return chunks;
}
