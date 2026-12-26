import { normalizeNoteName } from './utils.js';
import {
    escapeDelimitedField,
    escapeLinkLabel,
    escapeTableCell,
    formatMarkdownUrl,
    formatNoteLink,
    sanitizeInlineText
} from './markdown.js';

/**
 * Escapes a single CSV field value in double quotes.
 *
 * @param {string} value - Raw cell value.
 * @returns {string} Quoted, RFC-4180-escaped CSV field.
 */
function csvCell(value) {
    return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

/**
 * Extracts note name and optional Amplenote UUID from a Markdown link string.
 *
 * @param {string} text - Input string possibly containing `[name](url)`.
 * @returns {{ name: string, uuid: string } | null}
 */
function extractMarkdownLink(text) {
    const mdMatch = text.match(/^\[(.*)\]\((https?:\/\/[^\s)]+)\)$/);
    if (!mdMatch) return null;
    const uuidMatch = mdMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
    return { name: mdMatch[1], uuid: uuidMatch ? uuidMatch[1] : "" };
}

function isObjectItem(item) {
    return typeof item === 'object' && item !== null;
}

/**
 * Generates Markdown and CSV output strings from the note results.
 *
 * @param {Set<object|string>} results - The primary results set (note objects, rows, or tag strings).
 * @param {Array<object|string>} publicResults - Array of public-URL note objects or rows (used for "published_only").
 * @param {string} insertFormat - The selected report format value.
 * @returns {{ resultText: string, resultCSV: string }}
 */
export function generateOutput(results, publicResults, insertFormat) {
    const resultsArr = Array.from(results);

    const parseItem = (item) => {
        if (isObjectItem(item)) {
            return {
                name: normalizeNoteName(item.name),
                uuid: item.uuid ? String(item.uuid) : "",
                tags: Array.isArray(item.tags) ? item.tags.filter(tag => typeof tag === 'string' && tag.length > 0) : [],
                publicURL: item.publicURL ? String(item.publicURL) : ""
            };
        }

        const cleanRow = String(item).trim();
        const parts = cleanRow.split('|');
        if (parts.length >= 3) {
            const cellName = parts[1] ? parts[1].trim() : "";
            const cellTags = parts[2] ? parts[2].trim().split(',').map(tag => tag.trim()).filter(Boolean) : [];
            const md = extractMarkdownLink(cellName);
            return md
                ? { name: md.name, uuid: md.uuid, tags: cellTags, publicURL: "" }
                : { name: cellName, uuid: "", tags: cellTags, publicURL: "" };
        }

        const displayRow = cleanRow.startsWith('- ') ? cleanRow.slice(2).trim() : cleanRow;
        const md = extractMarkdownLink(displayRow);
        return md
            ? { name: md.name, uuid: md.uuid, tags: [], publicURL: "" }
            : { name: displayRow, uuid: "", tags: [], publicURL: "" };
    };

    if (insertFormat === "both_table" || insertFormat === "empty_names_only" || insertFormat === "empty_tags_only") {
        const rows = resultsArr.map(item => {
            const parsed = parseItem(item);
            const nameCell = parsed.uuid
                ? formatNoteLink(parsed.name, parsed.uuid)
                : (isObjectItem(item) ? escapeLinkLabel(parsed.name) : parsed.name);
            return `| ${escapeTableCell(nameCell)} | ${escapeTableCell(parsed.tags.join(', '))} |`;
        });
        const resultText = "| Note Name | Tags |\n|---|---|\n" + rows.join("\n");
        const resultCSV = "Note Name,Tags\n" + resultsArr.map(item => {
            const parsed = parseItem(item);
            return `${csvCell(parsed.name)},${csvCell(parsed.tags.join(', '))}`;
        }).join("\n");
        return { resultText, resultCSV };
    }

    if (insertFormat === "published_only") {
        const rows = publicResults.map(item => {
            if (typeof item === 'string') return item;
            const parsed = parseItem(item);
            const link = parsed.uuid ? formatNoteLink(parsed.name, parsed.uuid) : escapeLinkLabel(parsed.name);
            const publicLink = parsed.publicURL
                ? `[${formatMarkdownUrl(parsed.publicURL)}](${formatMarkdownUrl(parsed.publicURL)})`
                : "";
            return `| ${escapeTableCell(link)} | ${escapeTableCell(publicLink)} |`;
        });
        const resultText = "| Notes | Public URL |\n|---|---|\n" + rows.join("\n");
        const resultCSV = "Notes,Public URL\n" + publicResults.map(item => {
            if (typeof item === 'string') {
                const parts = item.split('|');
                if (parts.length >= 3) {
                    return `${csvCell(parts[1].trim())},${csvCell(parts[2].trim())}`;
                }
                return "";
            }
            const parsed = parseItem(item);
            return `${csvCell(parsed.name)},${csvCell(parsed.publicURL)}`;
        }).join("\n");
        return { resultText, resultCSV };
    }

    if (insertFormat === "names_only") {
        const rows = resultsArr.map(item => {
            const parsed = parseItem(item);
            if (parsed.uuid) {
                return formatNoteLink(parsed.name, parsed.uuid);
            }
            if (typeof item === 'string') return item;
            return sanitizeInlineText(parsed.name);
        });
        const resultText = rows.join("\n");
        const resultCSV = rows.map(csvCell).join("\n");
        return { resultText, resultCSV };
    }

    if (insertFormat === "tags_only") {
        const rows = resultsArr.map(item => sanitizeInlineText(parseItem(item).name));
        const resultText = rows.join("\n");
        const resultCSV = rows.map(csvCell).join("\n");
        return { resultText, resultCSV };
    }

    // Default lists (raw_data, empty_content_only, or Method 3 formats)
    const rows = resultsArr.map(item => {
        const parsed = parseItem(item);
        if (insertFormat === "raw_data") {
            return `${escapeDelimitedField(parsed.name)} | ${escapeDelimitedField(parsed.uuid)} | ${escapeDelimitedField(parsed.tags.join(', '))}`;
        }
        if (parsed.uuid) {
            return `- ${formatNoteLink(parsed.name, parsed.uuid)}`;
        }
        return `- ${isObjectItem(item) ? escapeLinkLabel(parsed.name) : parsed.name}`;
    });
    const resultText = rows.join("\n");
    const resultCSV = resultsArr.map(item => {
        const parsed = parseItem(item);
        if (insertFormat === "raw_data") {
            return `${csvCell(parsed.name)},${csvCell(parsed.uuid)},${csvCell(parsed.tags.join(', '))}`;
        }
        if (parsed.uuid) {
            return csvCell(formatNoteLink(parsed.name, parsed.uuid));
        }
        return csvCell(parsed.name);
    }).join("\n");
    return { resultText, resultCSV };
}

/**
 * Appends a human-readable input-summary section to the result text and CSV.
 *
 * @param {string} resultText - The primary Markdown result body.
 * @param {string} resultCSV - The primary CSV result body.
 * @param {object} summaryObject - Metadata about the user's selections.
 * @param {number} summaryObject.lineCount - Number of result rows.
 * @param {string|null} summaryObject.tagNames - Selected tags filter.
 * @param {string|null} summaryObject.nameFilter - Note name filter string.
 * @param {string|null} summaryObject.sortOption - Sort-by-name direction.
 * @param {string|null} summaryObject.sortTagOption - Sort-by-tag direction.
 * @param {boolean} summaryObject.sortTags - Whether per-note tags are sorted alphabetically.
 * @param {string} summaryObject.insertOption - Chosen insert/export action.
 * @param {string} summaryObject.insertFormat - Chosen report format.
 * @param {string} summaryObject.filename - Generated report filename.
 * @param {number} [summaryObject.skippedCount] - Notes that could not be read during the scan.
 * @returns {{ finalText: string, finalCSV: string }}
 */
export function appendSummary(resultText, resultCSV, summaryObject) {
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
    const inputSummary = `${summaryLines.join('\n')}\n`;
    const finalText = resultText + `\n\n${inputSummary}`;
    const csvSummaryLine = inputSummary.replace(' <!-- {"collapsed":true} -->', '').trim().split("\n").join(" | ");
    const finalCSV = resultCSV + `\n\n${csvCell(csvSummaryLine)}`;

    return { finalText, finalCSV };
}
