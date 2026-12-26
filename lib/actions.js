import { REPORT_TAG, VALID_INSERT_OPTIONS } from './constants.js';
import { splitIntoChunks } from './utils.js';

function applySentenceFormat(resultText) {
    const lines = resultText.split('\n');
    let inSummary = false;
    const sentenceLines = lines.map(line => {
        if (line.startsWith('### Report Details:')) {
            inSummary = true;
            return line;
        }
        if (inSummary) return line;
        if (!line.trim()) return line;
        if (/^\|[\s|:-]+\|$/.test(line.trim())) return line;
        if (line === '| Note Name | Tags |' || line === '| Notes | Public URL |') return line;

        if (line.startsWith('| ')) {
            return line.replace(/\s*\|\s*$/, ' / |');
        }
        return `${line} /`;
    });
    return sentenceLines.join('\n');
}

/**
 * Dispatches the final output to the destination specified by insertOption.
 *
 * @param {object} app - The Amplenote app object.
 * @param {string} resultText - The markdown/plain-text result to insert or download.
 * @param {string} resultCSV - The CSV-formatted result to download.
 * @param {string} insertOption - One of: "current_note", "new_note", "download_md", "download_csv", "download_txt".
 * @param {string} filename - Base filename (without extension) for downloads or new note title.
 * @param {string} [outputMode] - "bullet" or "sentence".
 * @returns {Promise<void>}
 * @throws {Error} If insertOption is unsupported, current selection is rejected, or note creation fails.
 */
export async function handleAction(app, resultText, resultCSV, insertOption, filename, outputMode = "bullet") {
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
            const noteUUID = typeof created === "string" ? created : (created ? created.uuid : null);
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

/**
 * Triggers a browser file download for the given content.
 * Revokes the object URL after clicking to prevent memory leaks while giving
 * the browser time to begin the download.
 *
 * @param {string} content - The string content to write into the file.
 * @param {string} filename - The target filename including extension.
 * @param {string} type - MIME type string (e.g. "text/csv;charset=utf-8").
 */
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
    }, 1000);
}
