import { getNotes } from './filters.js';

/**
 * Extracts a note object `{ name, uuid, tags }` from a structured object or legacy string row.
 *
 * @param {object|string} item - Note item from `getNotes()`.
 * @returns {{ name: string, uuid: string, tags: string[], publicURL?: string }}
 */
function parseEmbedNoteItem(item) {
    if (typeof item === 'object' && item !== null) {
        const entry = {
            uuid: item.uuid || "",
            name: item.name || "Untitled Note",
            tags: Array.isArray(item.tags) ? item.tags : []
        };
        if (item.publicURL) entry.publicURL = item.publicURL;
        return entry;
    }

    const extractLink = (text) => {
        const mdMatch = text.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
        if (mdMatch) {
            const uuidMatch = mdMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
            return { name: mdMatch[1], uuid: uuidMatch ? uuidMatch[1] : "" };
        }
        const htmlMatch = text.match(/<a\s+href=["']([^"']+)["'][^>]*>(.*?)<\/a>/i);
        if (htmlMatch) {
            const uuidMatch = htmlMatch[1].match(/\/notes\/([a-zA-Z0-9-]+)/);
            return { name: htmlMatch[2], uuid: uuidMatch ? uuidMatch[1] : "" };
        }
        return null;
    };

    let cleanRow = String(item).trim();
    const parts = cleanRow.split('|');
    if (parts.length >= 3) {
        const cellName = parts[1] ? parts[1].trim() : "";
        const cellTags = parts[2] ? parts[2].trim().split(', ').filter(Boolean) : [];
        const link = extractLink(cellName);
        return link
            ? { name: link.name, uuid: link.uuid, tags: cellTags }
            : { name: cellName, uuid: "", tags: cellTags };
    }

    if (cleanRow.startsWith('- ')) cleanRow = cleanRow.slice(2).trim();
    const link = extractLink(cleanRow);
    return link
        ? { name: link.name, uuid: link.uuid, tags: [] }
        : { name: cleanRow, uuid: "", tags: [] };
}

/**
 * Formats an array of note objects as a Markdown table or bullet list.
 *
 * @param {object[]} notes - Notes to format.
 * @param {"table"|"list"} saveFormat - Desired output format.
 * @returns {string}
 */
function formatSaveNoteText(notes, saveFormat) {
    const buildNoteLink = (note) => {
        const name = note.name || 'Untitled Note';
        return note.uuid ? `[${name}](https://www.amplenote.com/notes/${note.uuid})` : name;
    };

    if (saveFormat === "table") {
        const hasPublicURL = notes.some(n => Boolean(n && n.publicURL));
        const header = hasPublicURL
            ? "| Note Name | Tags | Public URL |\n|---|---|---|\n"
            : "| Note Name | Tags |\n|---|---|\n";
        const rows = notes.map((n) => {
            const link = buildNoteLink(n);
            const tags = Array.isArray(n.tags) ? n.tags.join(", ") : '';
            if (hasPublicURL) {
                const pub = n.publicURL ? `[${n.publicURL}](${n.publicURL})` : '';
                return `| ${link} | ${tags} | ${pub} |`;
            }
            return `| ${link} | ${tags} |`;
        });
        return header + rows.join("\n");
    }

    return notes.map((n) => {
        const link = buildNoteLink(n);
        const tags = Array.isArray(n.tags) && n.tags.length ? ` [${n.tags.join(", ")}]` : '';
        const pub = n.publicURL ? ` — ${n.publicURL}` : '';
        return `- ${link}${tags}${pub}`;
    }).join("\n");
}

/**
 * Prompts the user to choose a dashboard launch target (sidebar or fullscreen)
 * and opens the embed accordingly.
 *
 * @param {object} app - The Amplenote app object.
 * @returns {Promise<void>}
 */
export async function openMetadataDashboard(app) {
    try {
        const lastChoice = (app.settings || {})["Last Embed View"];
        const choiceResult = await app.prompt("Choose Embed Launcher Target:", {
            inputs: [
                {
                    label: "Launch Target",
                    type: "select",
                    options: [
                        { label: "Peek Viewer (Sidebar)", value: "sidebar" },
                        { label: "Full Embed (Dashboard)", value: "fullscreen" }
                    ],
                    value: lastChoice || "sidebar"
                }
            ]
        });
        if (!choiceResult) return;
        const target = Array.isArray(choiceResult) ? choiceResult[0] : choiceResult;
        if (typeof app.setSetting === 'function') {
            await app.setSetting("Last Embed View", target);
        }

        if (target === "fullscreen") {
            await app.openEmbed();
            if (app.context && app.context.pluginUUID) {
                await app.navigate("https://www.amplenote.com/notes/plugins/" + app.context.pluginUUID);
            }
        } else {
            await app.openSidebarEmbed(1);
        }
    } catch (err) {
        console.error("[Metadata] openMetadataDashboard failed:", err);
        if (typeof app.alert === "function") {
            app.alert("Failed to open Metadata Dashboard: " + err.message);
        }
    }
}

/**
 * Handles RPC actions sent from the Metadata web embed via callAmplenotePlugin.
 *
 * @param {object} app - The Amplenote app object.
 * @param {string} actionName - One of: "refreshNotes", "navigateNote", "saveToNote".
 * @param {object|Array} payload - Action-specific payload.
 * @returns {Promise<object|undefined>}
 */
export async function handleEmbedCall(app, actionName, payload) {
    if (actionName === "refreshNotes") {
        try {
            const format = (payload && payload.insertFormat) ? payload.insertFormat : "both_table";
            const inputs = {
                tagNames: (payload && payload.tagNames) ? payload.tagNames : "",
                nameFilter: (payload && payload.nameFilter) ? payload.nameFilter : "",
                sortOption: "",
                sortTagOption: "",
                sortTags: false,
                insertFormat: format
            };
            const { results, publicResults } = await getNotes(app, inputs);
            const dataSource = format === "published_only" ? publicResults : Array.from(results);
            const notes = dataSource.map(parseEmbedNoteItem);
            return { type: "SET_NOTES", notes, insertFormat: format, lastRefreshedAt: Date.now() };
        } catch (err) {
            console.error("[Metadata] refreshNotes failed:", err);
            return { type: "SET_NOTES", notes: [], error: err.message, lastRefreshedAt: Date.now() };
        }
    }

    if (actionName === "navigateNote") {
        try {
            if (payload && payload.uuid) {
                await app.navigate(`https://www.amplenote.com/notes/${encodeURIComponent(payload.uuid)}`);
            } else if (payload && typeof payload.url === "string") {
                const parsed = new URL(payload.url);
                if (parsed.protocol !== "https:") {
                    throw new Error(`Blocked non-HTTPS navigation URL: ${parsed.protocol}`);
                }
                await app.navigate(parsed.href);
            }
        } catch (err) {
            console.error("[Metadata] navigateNote failed:", err);
            if (typeof app.alert === "function") {
                app.alert("Failed to navigate to note: " + err.message);
            }
        }
        return;
    }

    if (actionName === "saveToNote") {
        const isStructured = payload && !Array.isArray(payload) && Array.isArray(payload.notes);
        const notes = isStructured ? payload.notes : (Array.isArray(payload) ? payload : []);
        const saveFormat = isStructured && payload.format === "table" ? "table" : "list";
        const saveTarget = isStructured && payload.target === "new" ? "new" : "current";
        const text = formatSaveNoteText(notes, saveFormat);

        try {
            const targetUUID = saveTarget === "current"
                ? (app.context?.noteUUID || app.context?.uuid || app.noteUUID || (typeof app.context?.getNoteUUID === "function" ? await app.context.getNoteUUID() : null))
                : null;
            if (targetUUID && typeof app.insertNoteContent === "function") {
                await app.insertNoteContent({ uuid: targetUUID }, text, { atEnd: true });
                if (typeof app.alert === "function") {
                    app.alert(`✅ Saved (${saveFormat}) to current note!`);
                }
                return { success: true, format: saveFormat, target: "current" };
            }
            if (saveTarget === "current" && app.context && typeof app.context.replaceSelection === "function") {
                await app.context.replaceSelection(text);
                if (typeof app.alert === "function") {
                    app.alert(`✅ Saved (${saveFormat}) to current note!`);
                }
                return { success: true, format: saveFormat, target: "current" };
            }
            const created = await app.createNote("Metadata Report", ["-reports/-metadata-reports"]);
            const newUUID = typeof created === "string" ? created : (created ? created.uuid : null);
            if (newUUID) {
                await app.insertNoteContent({ uuid: newUUID }, text, { atEnd: true });
                await app.navigate(`https://www.amplenote.com/notes/${newUUID}`);
                if (typeof app.alert === "function") {
                    app.alert(`✅ Saved (${saveFormat}) to new Metadata Report note!`);
                }
                return { success: true, format: saveFormat, target: "new" };
            }
            throw new Error("Could not find current note or create a report note.");
        } catch (err) {
            console.error("[Metadata] saveToNote failed:", err);
            if (typeof app.alert === "function") {
                app.alert("Failed to save: " + err.message);
            }
            return { success: false, error: err.message };
        }
    }
}
