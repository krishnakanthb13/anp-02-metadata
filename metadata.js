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
            const text = (payload || []).map(n => Array.isArray(n.tags) ? `- ${n.name} [${n.tags.join(', ')}]` : `- ${n.name} ${n.tags}`).join('\n');
            if (app.context && typeof app.context.replaceSelection === 'function') {
                await app.context.replaceSelection(text);
            } else if (typeof app.insertNoteContent === 'function') {
                await app.insertNoteContent(text);
            }
            if (typeof app.alert === 'function') {
                app.alert("Saved table results to current note!");
            }
        }
    },
    _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};