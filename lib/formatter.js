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

    if (insertFormat === "both_table" || insertFormat === "empty_names_only" || insertFormat === "empty_tags_only") {
        const resultText = "| Note Name | Tags |\n|---|---|\n" + resultsArr.join("\n");
        const resultCSV = "Note Name,Tags\n" + resultsArr.map(row => {
            const parts = row.split('|');
            if (parts.length >= 3) {
                const name = parts[1].trim();
                const tags = parts[2].trim();
                return `"${name.replace(/"/g, '""')}","${tags.replace(/"/g, '""')}"`;
            }
            return "";
        }).join("\n");
        return { resultText, resultCSV };
    }

    if (insertFormat === "published_only") {
        const resultText = "| Notes | Public URL |\n|---|---|\n" + publicResults.join("\n");
        const resultCSV = "Notes,Public URL\n" + publicResults.map(row => {
            const parts = row.split('|');
            if (parts.length >= 3) {
                const name = parts[1].trim();
                const url = parts[2].trim();
                return `"${name.replace(/"/g, '""')}","${url.replace(/"/g, '""')}"`;
            }
            return "";
        }).join("\n");
        return { resultText, resultCSV };
    }

    // Covers "raw_data", "names_only", "tags_only", and all Method 2/3 formats
    const resultText = resultsArr.join("\n");
    const resultCSV = resultsArr.map(item => `"${item.replace(/"/g, '""')}"`).join("\n");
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
