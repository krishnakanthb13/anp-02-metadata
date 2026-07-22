/**
 * Generates Markdown and CSV output strings from the note results.
 *
 * @param {Set<string>} results - The primary results set (note rows or tag strings).
 * @param {string[]} publicResults - Array of public-URL row strings (used for "published_only" format).
 * @param {string} insertFormat - The selected report format value.
 * @returns {{ resultText: string, resultCSV: string }}
 */
export function generateOutput(results, publicResults, insertFormat) {
    const resultsArr = Array.from(results);

    // Helper to get structured note from item (string or object)
    const parseItem = (item) => {
        if (typeof item === 'object' && item !== null) {
            return {
                name: item.name || "Untitled Note",
                uuid: item.uuid || "",
                tags: Array.isArray(item.tags) ? item.tags : [],
                publicURL: item.publicURL || ""
            };
        }
        // Fallback/Legacy parsing for string items (e.g. from tests)
        const cleanRow = String(item).trim();
        const parts = cleanRow.split('|');
        if (parts.length >= 3) {
            let cellName = parts[1] ? parts[1].trim() : "";
            const cellTags = parts[2] ? parts[2].trim().split(', ').map(t => t.trim()).filter(Boolean) : [];
            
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
        if (displayRow.startsWith('- ')) displayRow = displayRow.slice(2).trim();
        const mdLinkMatch = displayRow.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
        if (mdLinkMatch) {
            const uuidMatch = mdLinkMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
            return { name: mdLinkMatch[1], uuid: uuidMatch ? uuidMatch[1] : "", tags: [], publicURL: "" };
        }
        return { name: displayRow, uuid: "", tags: [], publicURL: "" };
    };

    if (insertFormat === "both_table" || insertFormat === "empty_names_only" || insertFormat === "empty_tags_only") {
        const rows = resultsArr.map(item => {
            const parsed = parseItem(item);
            const link = parsed.uuid ? `[${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})` : (typeof item === 'string' && item.includes('[') ? item.split('|')[1].trim() : parsed.name);
            return `| ${link} | ${parsed.tags.join(', ')} |`;
        });
        const resultText = "| Note Name | Tags |\n|---|---|\n" + rows.join("\n");
        const resultCSV = "Note Name,Tags\n" + resultsArr.map(item => {
            const parsed = parseItem(item);
            const nameField = typeof item === 'string' && item.includes('[') ? item.split('|')[1].trim() : parsed.name;
            return `"${nameField.replace(/"/g, '""')}","${parsed.tags.join(', ').replace(/"/g, '""')}"`;
        }).join("\n");
        return { resultText, resultCSV };
    }

    if (insertFormat === "published_only") {
        const rows = publicResults.map(item => {
            if (typeof item === 'string') {
                return item;
            }
            const parsed = parseItem(item);
            const link = parsed.uuid ? `[${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})` : parsed.name;
            const publicLink = parsed.publicURL ? `[${parsed.publicURL}](${parsed.publicURL})` : "";
            return `| ${link} | ${publicLink} |`;
        });
        const resultText = "| Notes | Public URL |\n|---|---|\n" + rows.join("\n");
        const resultCSV = "Notes,Public URL\n" + publicResults.map(item => {
            if (typeof item === 'string') {
                const parts = item.split('|');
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
        return { resultText, resultCSV };
    }

    if (insertFormat === "names_only") {
        const rows = resultsArr.map(item => {
            const parsed = parseItem(item);
            if (parsed.uuid) {
                return `[${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})`;
            }
            return typeof item === 'string' ? item : parsed.name;
        });
        const resultText = rows.join("\n");
        const resultCSV = rows.map(item => `"${item.replace(/"/g, '""')}"`).join("\n");
        return { resultText, resultCSV };
    }

    if (insertFormat === "tags_only") {
        const rows = resultsArr.map(item => {
            const parsed = parseItem(item);
            return parsed.name;
        });
        const resultText = rows.join("\n");
        const resultCSV = rows.map(item => `"${item.replace(/"/g, '""')}"`).join("\n");
        return { resultText, resultCSV };
    }

    // Default lists (raw_data, empty_content_only, or Method 3 formats)
    const rows = resultsArr.map(item => {
        const parsed = parseItem(item);
        if (insertFormat === "raw_data") {
            return `${parsed.name} | ${parsed.uuid} | ${parsed.tags.join(', ')}`;
        }
        return `- [${parsed.name}](https://www.amplenote.com/notes/${parsed.uuid})`;
    });
    const resultText = rows.join("\n");
    const resultCSV = resultsArr.map(item => {
        const parsed = parseItem(item);
        if (insertFormat === "raw_data") {
            return `"${parsed.name.replace(/"/g, '""')}","${parsed.uuid}","${parsed.tags.join(', ').replace(/"/g, '""')}"`;
        }
        return `"[${parsed.name.replace(/"/g, '""')}](https://www.amplenote.com/notes/${parsed.uuid})"`;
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
 * @returns {{ finalText: string, finalCSV: string }}
 */
export function appendSummary(resultText, resultCSV, summaryObject) {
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
    const finalText = resultText + `\n\n${inputSummary}`;
    // CSV summary: collapse multiline into a single readable line with " | " separators
    const csvSummaryLine = inputSummary.replace(' <!-- {"collapsed":true} -->', '').trim().split("\n").join(" | ");
    const finalCSV = resultCSV + `\n\n"${csvSummaryLine}"`;

    return { finalText, finalCSV };
}
