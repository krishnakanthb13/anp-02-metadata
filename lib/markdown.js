import { AMPLENOTE_NOTES_URL_PREFIX } from './constants.js';

export function sanitizeInlineText(value) {
    return String(value ?? '').replace(/\r?\n/g, ' ');
}

export function escapeLinkLabel(value) {
    return sanitizeInlineText(value)
        .replace(/\\/g, '\\\\')
        .replace(/\[/g, '\\[')
        .replace(/\]/g, '\\]');
}

export function escapeTableCell(value) {
    return sanitizeInlineText(value).replace(/\|/g, '\\|');
}

export function escapeDelimitedField(value) {
    return sanitizeInlineText(value).replace(/\|/g, '\\|');
}

export function formatMarkdownUrl(url) {
    return sanitizeInlineText(url).trim().replace(/\)/g, '%29');
}

export function buildNoteUrl(uuid) {
    return `${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(String(uuid))}`;
}

export function formatNoteLink(name, uuid) {
    return `[${escapeLinkLabel(name)}](${buildNoteUrl(uuid)})`;
}
