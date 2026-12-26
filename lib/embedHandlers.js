import { getNotes } from './filters.js';
import {
    normalizeError,
    normalizeNameFilter,
    normalizeNoteName,
    resolvePromptScalar,
    generateFilename,
    splitIntoChunks,
    parseTagsArray
} from './utils.js';
import {
    AMPLENOTE_APP_ORIGIN,
    AMPLENOTE_NOTES_URL_PREFIX,
    AMPLENOTE_PLUGIN_NOTES_PREFIX,
    OUTPUT_MODES,
    REPORT_TAG,
    VALID_REPORT_FORMATS,
    VALID_SORT_VALUES
} from './constants.js';
import {
    escapeLinkLabel,
    escapeTableCell,
    formatMarkdownUrl,
    formatNoteLink,
    sanitizeInlineText
} from './markdown.js';

/**
 * Extracts a note object `{ name, uuid, tags }` from a structured object or legacy string row.
 *
 * @param {object|string} item - Note item from `getNotes()`.
 * @returns {{ name: string, uuid: string, tags: string[], publicURL?: string }}
 */
function parseEmbedNoteItem(item) {
    if (typeof item === 'object' && item !== null) {
        const entry = {
            uuid: item.uuid ? String(item.uuid) : "",
            name: normalizeNoteName(item.name),
            tags: Array.isArray(item.tags) ? item.tags.filter(tag => typeof tag === 'string' && tag.length > 0) : []
        };
        if (item.publicURL) entry.publicURL = String(item.publicURL);
        if (item.created != null && item.created !== "") entry.created = item.created;
        const modified = item.updated ?? item.changed;
        if (modified != null && modified !== "") entry.updated = modified;
        return entry;
    }

    const extractLink = (text) => {
        const mdMatch = text.match(/^\[(.*)\]\((https?:\/\/[^\s)]+)\)$/);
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

    let cleanRow = String(item ?? '').trim();
    const parts = cleanRow.split('|');
    if (parts.length >= 3) {
        const cellName = parts[1] ? parts[1].trim() : "";
        const thirdCell = parts[2] ? parts[2].trim() : "";
        const thirdIsUrl = /^https?:\/\//i.test(thirdCell);
        const cellTags = thirdIsUrl
            ? []
            : thirdCell.split(',').map(tag => tag.trim()).filter(Boolean);
        const link = extractLink(cellName);
        const parsed = link
            ? { name: normalizeNoteName(link.name), uuid: link.uuid, tags: cellTags }
            : { name: normalizeNoteName(cellName), uuid: "", tags: cellTags };
        if (thirdIsUrl) parsed.publicURL = thirdCell;
        return parsed;
    }

    if (cleanRow.startsWith('- ')) cleanRow = cleanRow.slice(2).trim();
    const link = extractLink(cleanRow);
    return link
        ? { name: normalizeNoteName(link.name), uuid: link.uuid, tags: [] }
        : { name: normalizeNoteName(cleanRow), uuid: "", tags: [] };
}

/**
 * Formats an array of note objects as a Markdown table or bullet list.
 *
 * @param {object[]} notes - Notes to format.
 * @param {"table"|"list"} saveFormat - Desired output format.
 * @returns {string}
 */
function formatSaveNoteText(notes, saveFormat) {
    const list = (Array.isArray(notes) ? notes : []).filter(note => note && typeof note === 'object');
    const buildNoteLink = (note) => {
        const name = normalizeNoteName(note.name);
        return note.uuid ? formatNoteLink(name, note.uuid) : escapeLinkLabel(name);
    };

    if (saveFormat === "table") {
        const hasPublicURL = list.some(note => Boolean(note.publicURL));
        const header = hasPublicURL
            ? "| Note Name | Tags | Public URL |\n|---|---|---|\n"
            : "| Note Name | Tags |\n|---|---|\n";
        const rows = list.map((note) => {
            const link = buildNoteLink(note);
            const tags = Array.isArray(note.tags) ? note.tags.join(", ") : '';
            if (hasPublicURL) {
                const pub = note.publicURL
                    ? `[${formatMarkdownUrl(note.publicURL)}](${formatMarkdownUrl(note.publicURL)})`
                    : '';
                return `| ${escapeTableCell(link)} | ${escapeTableCell(tags)} | ${escapeTableCell(pub)} |`;
            }
            return `| ${escapeTableCell(link)} | ${escapeTableCell(tags)} |`;
        });
        return header + rows.join("\n");
    }

    return list.map((note) => {
        const link = buildNoteLink(note);
        const tags = Array.isArray(note.tags) && note.tags.length ? ` [${sanitizeInlineText(note.tags.join(", "))}]` : '';
        const pub = note.publicURL ? ` — ${formatMarkdownUrl(note.publicURL)}` : '';
        return `- ${link}${tags}${pub}`;
    }).join("\n");
}

function formatSaveSummary(summary, notesCount, saveFormat, filename) {
    const s = (summary && typeof summary === "object") ? summary : {};
    const formatList = (items) => {
        if (!Array.isArray(items) || !items.length) return "None";
        return items.map(v => sanitizeInlineText(v)).filter(Boolean).join(", ") || "None";
    };
    const groupMode = (typeof s.groupMode === "string" && s.groupMode.trim()) ? sanitizeInlineText(s.groupMode.trim()) : "FREE";
    const tagMode = (typeof s.tagMode === "string" && s.tagMode.trim()) ? sanitizeInlineText(s.tagMode.trim()) : "FREE";
    const keyword = (typeof s.keyword === "string" && s.keyword.trim())
        ? `${sanitizeInlineText(s.keyword.trim())}${s.exactMatch ? " (exact match)" : ""}`
        : "None";
    const refreshed = (typeof s.lastRefreshedAt === "number" && Number.isFinite(s.lastRefreshedAt))
        ? new Date(s.lastRefreshedAt).toLocaleString()
        : "Unknown";
    const source = (typeof s.source === "string" && s.source.trim()) ? sanitizeInlineText(s.source.trim()) : "Cached Vault";
    const sortBy = (typeof s.sortBy === "string" && s.sortBy.trim()) ? sanitizeInlineText(s.sortBy.trim()) : "name_asc";
    const tagsIncluded = formatList(s.selectedTags);
    const subtagSuffix = s.excludeSubtags && tagsIncluded !== "None" ? " (exclude child subtags)" : "";

    const lines = [
        `### Report Details: <!-- {"collapsed":true} -->`,
        `- Number of notes: ${notesCount}`,
        `- Source: ${source}`,
        `- Groups included (${groupMode}): ${formatList(s.selectedGroups)}`,
        `- Groups excluded: ${formatList(s.excludedGroups)}`,
        `- Tags included (${tagMode}): ${tagsIncluded}${subtagSuffix}`,
        `- Tags excluded: ${formatList(s.excludedTags)}`,
        `- Keyword filter: ${keyword}`,
        `- Sort: ${sortBy}`,
        `- Format to insert: ${saveFormat}`,
        `- Filename: ${filename}`,
        `- Last refreshed: ${refreshed}`
    ];
    return `${lines.join("\n")}\n`;
}

async function insertTextInChunks(app, uuid, text) {
    const chunks = splitIntoChunks(text);
    for (const chunk of chunks) {
        await app.insertNoteContent({ uuid }, chunk, { atEnd: true });
    }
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
        if (choiceResult === null || choiceResult === undefined) return;
        const target = resolvePromptScalar(choiceResult);
        if (target !== "sidebar" && target !== "fullscreen") return;

        if (typeof app.setSetting === 'function') {
            await app.setSetting("Last Embed View", target);
        }

        const navigateToPlugin = async () => {
            if (!(app.context && app.context.pluginUUID)) return;
            const url = AMPLENOTE_PLUGIN_NOTES_PREFIX + encodeURIComponent(String(app.context.pluginUUID));
            const navigated = await app.navigate(url);
            if (navigated === false && typeof app.alert === "function") {
                app.alert("Could not navigate to the plugin note.");
            }
        };

        if (target === "fullscreen") {
            await app.openEmbed();
            await navigateToPlugin();
        } else {
            const opened = await app.openSidebarEmbed(1);
            if (opened === false) {
                await app.openEmbed();
                await navigateToPlugin();
            }
        }
    } catch (err) {
        console.error("[Metadata] openMetadataDashboard failed:", err);
        if (typeof app.alert === "function") {
            app.alert("Failed to open Metadata Dashboard: " + normalizeError(err));
        }
    }
}

/**
 * Allows the user to change persisted plugin settings from the app options menu.
 *
 * @param {object} app - The Amplenote app object.
 * @returns {Promise<boolean>}
 */
export async function openMetadataSettings(app) {
    try {
        const stored = (app.settings || {})["Output Mode"];
        const current = OUTPUT_MODES.has(stored) ? stored : "bullet";
        const result = await app.prompt("Metadata Plugin Settings", {
            inputs: [
                {
                    label: "Default List Layout",
                    type: "select",
                    options: [
                        { label: "Bullet Points", value: "bullet" },
                        { label: "Sentences with / Comments", value: "sentence" }
                    ],
                    value: current
                }
            ]
        });
        if (result === null || result === undefined) return false;
        const choice = resolvePromptScalar(result);
        if (!OUTPUT_MODES.has(choice)) return false;
        if (typeof app.setSetting === 'function') {
            await app.setSetting("Output Mode", choice);
        }
        if (typeof app.alert === 'function') {
            await app.alert("Metadata settings updated: " + choice + " layout.");
        }
        return true;
    } catch (err) {
        console.error("[Metadata] openMetadataSettings failed:", err);
        if (typeof app.alert === "function") {
            app.alert("Failed to update Metadata settings: " + normalizeError(err));
        }
        return false;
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
            const safePayload = payload && typeof payload === 'object' ? payload : {};
            const format = safePayload.insertFormat ? safePayload.insertFormat : "both_table";
            if (!VALID_REPORT_FORMATS.has(format)) {
                throw new Error(`Unsupported insertFormat: "${format}"`);
            }
            const inputs = {
                tagNames: parseTagsArray(safePayload.tagNames ?? "").join(", "),
                nameFilter: normalizeNameFilter(safePayload.nameFilter),
                sortOption: VALID_SORT_VALUES.has(safePayload.sortOption) ? safePayload.sortOption : "",
                sortTagOption: VALID_SORT_VALUES.has(safePayload.sortTagOption) ? safePayload.sortTagOption : "",
                sortTags: Boolean(safePayload.sortTags),
                insertFormat: format
            };
            const { results, publicResults, skippedCount } = await getNotes(app, inputs);
            const dataSource = format === "published_only" ? publicResults : Array.from(results);
            const notes = dataSource.map(parseEmbedNoteItem);
            return { type: "SET_NOTES", notes, insertFormat: format, lastRefreshedAt: Date.now(), skippedCount: skippedCount || 0 };
        } catch (err) {
            console.error("[Metadata] refreshNotes failed:", err);
            return { type: "SET_NOTES", notes: [], error: normalizeError(err), lastRefreshedAt: Date.now() };
        }
    }

    if (actionName === "navigateNote") {
        try {
            let url = null;
            if (payload && typeof payload === 'object') {
                if (payload.uuid !== undefined && payload.uuid !== null && payload.uuid !== "") {
                    if (typeof payload.uuid !== 'string') throw new Error("Invalid note UUID.");
                    url = `${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(payload.uuid)}`;
                } else if (typeof payload.url === 'string') {
                    const parsed = new URL(payload.url);
                    if (parsed.protocol !== "https:") {
                        throw new Error(`Blocked non-HTTPS navigation URL: ${parsed.protocol}`);
                    }
                    if (parsed.origin !== AMPLENOTE_APP_ORIGIN || !parsed.pathname.startsWith("/notes")) {
                        throw new Error("Blocked non-Amplenote navigation URL.");
                    }
                    url = parsed.href;
                }
            }
            if (url) {
                const navigated = await app.navigate(url);
                if (navigated === false && typeof app.alert === "function") {
                    app.alert("Failed to navigate to the selected note.");
                }
            }
        } catch (err) {
            console.error("[Metadata] navigateNote failed:", err);
            if (typeof app.alert === "function") {
                app.alert("Failed to navigate to note: " + normalizeError(err));
            }
        }
        return;
    }

    if (actionName === "saveToNote") {
        const isStructured = payload && !Array.isArray(payload) && typeof payload === 'object' && Array.isArray(payload.notes);
        const rawNotes = isStructured ? payload.notes : (Array.isArray(payload) ? payload : []);
        const saveFormat = isStructured && payload.format === "table" ? "table" : "list";

        try {
            const notes = rawNotes
                .filter(item => item !== null && item !== undefined)
                .map(parseEmbedNoteItem)
                .filter(Boolean);
            if (!notes.length) throw new Error("No notes to save.");
            const filename = generateFilename();
            const summary = isStructured && payload.summary ? payload.summary : null;
            const text = `${formatSaveNoteText(notes, saveFormat)}\n\n${formatSaveSummary(summary, notes.length, saveFormat, filename)}`;

            const created = await app.createNote(filename, [REPORT_TAG]);
            const newUUID = typeof created === "string" ? created : (created ? created.uuid : null);
            if (!newUUID) throw new Error("Failed to create a new report note.");
            await insertTextInChunks(app, newUUID, text);
            const navigated = await app.navigate(`${AMPLENOTE_NOTES_URL_PREFIX}${encodeURIComponent(newUUID)}`);
            if (navigated === false && typeof app.alert === "function") {
                app.alert("Saved, but could not navigate to the new report note.");
            }
            if (typeof app.alert === "function") {
                app.alert(`✅ Saved (${saveFormat}) to new Metadata Report note!`);
            }
            return { success: true, format: saveFormat, target: "new" };
        } catch (err) {
            console.error("[Metadata] saveToNote failed:", err);
            const errorMessage = normalizeError(err);
            if (typeof app.alert === "function") {
                app.alert("Failed to save: " + errorMessage);
            }
            return { success: false, error: errorMessage };
        }
    }
}
