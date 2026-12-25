/**
 * Dispatches the final output to the destination specified by insertOption.
 *
 * @param {object} app - The Amplenote app object.
 * @param {string} resultText - The markdown/plain-text result to insert or download.
 * @param {string} resultCSV - The CSV-formatted result to download.
 * @param {string} insertOption - One of: "current_note", "new_note", "download_md", "download_csv", "download_txt".
 * @param {string} filename - Base filename (without extension) for downloads or new note title.
 * @returns {Promise<void>}
 * @throws {Error} If insertOption is "new_note" and note creation fails.
 */
export async function handleAction(app, resultText, resultCSV, insertOption, filename, outputMode = "bullet") {
    try {
        let contentToInsert = resultText;
        if (outputMode === "sentence" && insertOption === "current_note") {
            // Convert body list/table data lines into sentence format with / separators,
            // leaving report details summary and markdown table header/separator lines untouched.
            const lines = resultText.split('\n');
            let inSummary = false;
            const sentenceLines = lines.map(line => {
                if (line.startsWith('### Report Details:')) {
                    inSummary = true;
                    return line;
                }
                if (inSummary) return line;
                if (/^\|[\s|:-]+\|$/.test(line.trim())) return line;
                if (line === '| Note Name | Tags |' || line === '| Notes | Public URL |') return line;
                if (line.startsWith('- ') || line.startsWith('| ')) {
                    return `${line} /`;
                }
                return line;
            });
            contentToInsert = sentenceLines.join('\n');
        }

        if (insertOption === "current_note") {
            if (!app.context || typeof app.context.replaceSelection !== "function") {
                throw new Error("Cannot insert into current note: app.context.replaceSelection is unavailable.");
            }
            await app.context.replaceSelection(contentToInsert);
        } else if (insertOption === "new_note") {
            const created = await app.createNote(`${filename}`, ["-reports/-metadata-reports"]);
            const noteUUID = typeof created === "string" ? created : (created ? created.uuid : null);
            if (!noteUUID) {
                throw new Error("Failed to create a new note. The returned note UUID was empty.");
            }
            await app.insertNoteContent({ uuid: noteUUID }, contentToInsert);
        } else if (insertOption === "download_md") {
            downloadFile(contentToInsert, `${filename}.md`, "text/markdown;charset=utf-8");
        } else if (insertOption === "download_csv") {
            downloadFile(resultCSV, `${filename}.csv`, "text/csv;charset=utf-8");
        } else if (insertOption === "download_txt") {
            downloadFile(contentToInsert, `${filename}.txt`, "text/plain;charset=utf-8");
        } else {
            throw new Error(`Unsupported insertOption: "${insertOption}"`);
        }
    } catch (err) {
        console.error("[Metadata] handleAction failed:", err);
        throw err;
    }
}

/**
 * Triggers a browser file download for the given content.
 * Revokes the object URL after clicking to prevent memory leaks.
 *
 * @param {string} content - The string content to write into the file.
 * @param {string} filename - The target filename including extension.
 * @param {string} type - MIME type string (e.g. "text/csv;charset=utf-8").
 */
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
