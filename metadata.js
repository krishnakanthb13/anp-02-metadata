import { runMetadataPlugin } from './lib/main.js';
import { createMDLinkFromNoteHandle } from './lib/utils.js';

/**
 * Metadata Plugin — Amplenote plugin entry point.
 *
 * Exposes:
 * - `insertText["Name_Tag"]`: Main plugin action. Prompts for filter/sort/export
 *   options and generates a report of note names, tags, and metadata.
 * - `_createMDLinkFromNoteHandle`: Test-accessible utility that creates a Markdown
 *   hyperlink from an Amplenote note handle object.
 */
export default {
    insertText: {
        "Name_Tag": runMetadataPlugin
    },
    _createMDLinkFromNoteHandle: createMDLinkFromNoteHandle
};