import { runMetadataPlugin } from './lib/main.js';
import { createMDLinkFromNoteHandle } from './lib/utils.js';
import { renderMetadataEmbed } from './lib/embed.js';
import { getNotes } from './lib/filters.js';

export default {
    insertText: {
        "Name_Tag": runMetadataPlugin
    },
    appOption: {
        "Open Metadata Dashboard": async function(app) {
            let lastChoice = (app.settings || {})["Last Embed View"];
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
        }
    },
    renderEmbed(app) {
        return renderMetadataEmbed(app);
    },
    async onEmbedCall(app, actionName, payload) {
        if (actionName === "refreshNotes") {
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
            const notes = dataSource.map(item => {
                if (typeof item === 'object' && item !== null) {
                    const entry = {
                        uuid: item.uuid || "",
                        name: item.name || "Untitled Note",
                        tags: Array.isArray(item.tags) ? item.tags : []
                    };
                    if (item.publicURL) entry.publicURL = item.publicURL;
                    return entry;
                }
                // Fallback/Legacy parsing in case format of elements in set is string
                let cleanRow = String(item).trim();
                const parts = cleanRow.split('|');
                if (parts.length >= 3) {
                    let cellName = parts[1] ? parts[1].trim() : "";
                    const cellTags = parts[2] ? parts[2].trim().split(', ').filter(Boolean) : [];
                    
                    const mdMatch = cellName.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
                    if (mdMatch) {
                        const uuidMatch = mdMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
                        return { name: mdMatch[1], uuid: uuidMatch ? uuidMatch[1] : "", tags: cellTags };
                    }
                    const htmlMatch = cellName.match(/<a\s+href=["']([^"']+)["'][^>]*>(.*?)<\/a>/i);
                    if (htmlMatch) {
                        const uuidMatch = htmlMatch[1].match(/\/notes\/([a-zA-Z0-9-]+)/);
                        return { name: htmlMatch[2], uuid: uuidMatch ? uuidMatch[1] : "", tags: cellTags };
                    }
                    return { name: cellName, uuid: "", tags: cellTags };
                }
                if (cleanRow.startsWith('- ')) cleanRow = cleanRow.slice(2).trim();
                
                const mdLinkMatch = cleanRow.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
                if (mdLinkMatch) {
                    const uuidMatch = mdLinkMatch[2].match(/\/notes\/([a-zA-Z0-9-]+)/);
                    return { name: mdLinkMatch[1], uuid: uuidMatch ? uuidMatch[1] : "", tags: [] };
                }
                const htmlLinkMatch = cleanRow.match(/<a\s+href=["']([^"']+)["'][^>]*>(.*?)<\/a>/i);
                if (htmlLinkMatch) {
                    const uuidMatch = htmlLinkMatch[1].match(/\/notes\/([a-zA-Z0-9-]+)/);
                    return { name: htmlLinkMatch[2], uuid: uuidMatch ? uuidMatch[1] : "", tags: [] };
                }
                return { name: cleanRow, uuid: "", tags: [] };
            });
            return { type: "SET_NOTES", notes, insertFormat: format, lastRefreshedAt: Date.now() };
        }
        if (actionName === "navigateNote") {
            if (payload && payload.uuid) {
                await app.navigate(`https://www.amplenote.com/notes/${payload.uuid}`);
            } else if (payload && payload.url) {
                await app.navigate(payload.url);
            }
        }
        if (actionName === "saveToNote") {
            const isStructured = payload && !Array.isArray(payload) && Array.isArray(payload.notes);
            const notes = isStructured ? payload.notes : (Array.isArray(payload) ? payload : []);
            const saveFormat = isStructured && payload.format === "table" ? "table" : "list";
            const saveTarget = isStructured && payload.target === "new" ? "new" : "current";

            let text = "";
            if (saveFormat === "table") {
                const hasPublicURL = notes.some(n => Boolean(n && n.publicURL));
                if (hasPublicURL) {
                    const rows = notes.map((n) => {
                        const name = n.name || 'Untitled Note';
                        const link = n.uuid ? `[${name}](https://www.amplenote.com/notes/${n.uuid})` : name;
                        const pub = n.publicURL ? `[${n.publicURL}](${n.publicURL})` : '';
                        const tags = Array.isArray(n.tags) ? n.tags.join(", ") : '';
                        return `| ${link} | ${tags} | ${pub} |`;
                    });
                    text = "| Note Name | Tags | Public URL |\n|---|---|---|\n" + rows.join("\n");
                } else {
                    const rows = notes.map((n) => {
                        const name = n.name || 'Untitled Note';
                        const link = n.uuid ? `[${name}](https://www.amplenote.com/notes/${n.uuid})` : name;
                        const tags = Array.isArray(n.tags) ? n.tags.join(", ") : '';
                        return `| ${link} | ${tags} |`;
                    });
                    text = "| Note Name | Tags |\n|---|---|\n" + rows.join("\n");
                }
            } else {
                text = notes.map((n) => {
                    const name = n.name || 'Untitled Note';
                    const link = n.uuid ? `[${name}](https://www.amplenote.com/notes/${n.uuid})` : name;
                    const tags = Array.isArray(n.tags) && n.tags.length ? ` [${n.tags.join(", ")}]` : '';
                    const pub = n.publicURL ? ` — ${n.publicURL}` : '';
                    return `- ${link}${tags}${pub}`;
                }).join("\n");
            }
            
            try {
                console.log("[Metadata] saveToNote app.context:", app.context);
                const targetUUID = saveTarget === "current"
                    ? (app.context?.noteUUID || app.context?.uuid || app.noteUUID || (typeof app.context?.getNoteUUID === "function" ? await app.context.getNoteUUID() : null))
                    : null;
                if (targetUUID && typeof app.insertNoteContent === "function") {
                    await app.insertNoteContent({ uuid: targetUUID }, text, { atEnd: true });
                    if (typeof app.alert === "function") {
                        app.alert(`✅ Saved (${saveFormat}) to current note!`);
                    }
                    return { success: true, format: saveFormat, target: "current" };
                } else if (saveTarget === "current" && app.context && typeof app.context.replaceSelection === "function") {
                    await app.context.replaceSelection(text);
                    if (typeof app.alert === "function") {
                        app.alert(`✅ Saved (${saveFormat}) to current note!`);
                    }
                    return { success: true, format: saveFormat, target: "current" };
                } else {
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
                }
            } catch (err) {
                console.error("[Metadata] saveToNote failed:", err);
                if (typeof app.alert === "function") {
                    app.alert("Failed to save: " + err.message);
                }
                return { success: false, error: err.message };
            }
        }
    },
    _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};