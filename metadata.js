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
    noteOption: {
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
                tagNames: "",
                nameFilter: "",
                sortOption: "",
                sortTagOption: "",
                sortTags: false,
                insertFormat: format
            };
            const { results, publicResults } = await getNotes(app, inputs);
            const dataSource = format === "published_only" ? publicResults : Array.from(results);
            const notes = dataSource.map(item => {
                if (typeof item === 'object' && item !== null) {
                    return {
                        uuid: item.uuid || "",
                        name: item.name || "Untitled Note",
                        tags: Array.isArray(item.tags) ? item.tags : []
                    };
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
                    return { name: htmlLinkMatch[2], uuid: uuidMatch ? uuidMatch[1] : [], tags: [] };
                }
                return { name: cleanRow, uuid: "", tags: [] };
            });
            return { type: "SET_NOTES", notes };
        }
        if (actionName === "navigateNote") {
            if (payload && payload.uuid) {
                await app.navigate(`https://www.amplenote.com/notes/${payload.uuid}`);
            } else if (payload && payload.url) {
                await app.navigate(payload.url);
            }
        }
        if (actionName === "saveToNote") {
            const notes = payload || [];
            const text = notes.map((n) => {
                const name = n.name || 'Untitled Note';
                const tags = Array.isArray(n.tags) && n.tags.length ? ` [${n.tags.join(", ")}]` : '';
                return `- ${name}${tags}`;
            }).join("\n");
            
            try {
                console.log("[Metadata] saveToNote app.context:", app.context);
                const targetUUID = app.context?.noteUUID || app.context?.uuid || app.noteUUID || (typeof app.context?.getNoteUUID === "function" ? await app.context.getNoteUUID() : null);
                if (targetUUID && typeof app.insertNoteContent === "function") {
                    await app.insertNoteContent({ uuid: targetUUID }, text, { atEnd: true });
                    if (typeof app.alert === "function") {
                        app.alert("✅ Saved to current note!");
                    }
                    return { success: true };
                } else if (app.context && typeof app.context.replaceSelection === "function") {
                    await app.context.replaceSelection(text);
                    if (typeof app.alert === "function") {
                        app.alert("✅ Saved to current note!");
                    }
                    return { success: true };
                } else {
                    const created = await app.createNote("Metadata Report", ["-reports/-metadata-reports"]);
                    const newUUID = typeof created === "string" ? created : (created ? created.uuid : null);
                    if (newUUID) {
                        await app.insertNoteContent({ uuid: newUUID }, text, { atEnd: true });
                        await app.navigate(`https://www.amplenote.com/notes/${newUUID}`);
                        if (typeof app.alert === "function") {
                            app.alert("✅ Saved to new Metadata Report note!");
                        }
                        return { success: true };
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