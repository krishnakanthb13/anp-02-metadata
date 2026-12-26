/**
 * Amplenote Metadata Plugin — entry point.
 *
 * Exposes the `{Name_Tag}` report prompt workflow, Metadata Plugin Settings,
 * and the interactive Web Embed Dashboard (bundled via `node esbuild.js 02`).
 */
import { runMetadataPlugin } from './lib/main.js';
import { createMDLinkFromNoteHandle } from './lib/utils.js';
import { renderMetadataEmbed } from './lib/embed.js';
import { openMetadataDashboard, openMetadataSettings, handleEmbedCall } from './lib/embedHandlers.js';

export default {
    insertText: {
        "Name_Tag": runMetadataPlugin
    },
    appOption: {
        "Open Metadata Dashboard": openMetadataDashboard,
        "Metadata Plugin Settings": openMetadataSettings
    },
    /**
     * Renders the standalone HTML document for the Metadata Dashboard embed.
     *
     * @param {object} app - The Amplenote plugin app instance.
     * @returns {string} Complete HTML markup for the embed iframe.
     */
    renderEmbed(app) {
        return renderMetadataEmbed(app);
    },
    /**
     * Dispatches RPC calls sent from the Metadata Dashboard embed client.
     *
     * @param {object} app - The Amplenote plugin app instance.
     * @param {string} actionName - Embed action identifier (`refreshNotes`, `navigateNote`, `saveToNote`).
     * @param {*} payload - Action-specific payload object or legacy array.
     * @returns {Promise<object|undefined>} Structured response payload for the embed client.
     */
    onEmbedCall(app, actionName, payload) {
        return handleEmbedCall(app, actionName, payload);
    },
    _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};
