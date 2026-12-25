import { runMetadataPlugin } from './lib/main.js';
import { createMDLinkFromNoteHandle } from './lib/utils.js';
import { renderMetadataEmbed } from './lib/embed.js';
import { openMetadataDashboard, handleEmbedCall } from './lib/embedHandlers.js';

export default {
    insertText: {
        "Name_Tag": runMetadataPlugin
    },
    appOption: {
        "Open Metadata Dashboard": openMetadataDashboard
    },
    renderEmbed(app) {
        return renderMetadataEmbed(app);
    },
    onEmbedCall(app, actionName, payload) {
        return handleEmbedCall(app, actionName, payload);
    },
    _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};
