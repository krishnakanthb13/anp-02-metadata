import { jest } from '@jest/globals';
import { renderMetadataEmbed } from '../lib/embed.js';
import metadata from '../metadata.js';

describe('embed.js & metadata.js embed handlers — Happy Path & Edge Cases', () => {
    describe('renderMetadataEmbed', () => {
        it('returns complete HTML string with theme styles and controls', () => {
            const html = renderMetadataEmbed({});
            expect(html).toContain('<!DOCTYPE html>');
            expect(html).toContain('Metadata');
            expect(html).toContain('theme-dark');
            expect(html).toContain('theme-cyber');
            expect(html).toContain('id="themeBtn"');
            expect(html).toContain('id="refreshBtn"');
            expect(html).toContain('id="saveBtn"');
            expect(html).toContain('id="metadataTable"');
        });
    });

    describe('metadata.js — appOption & noteOption launcher handlers', () => {
        it('prompts user and opens sidebar embed by default', async () => {
            const appMock = {
                settings: {},
                prompt: jest.fn().mockResolvedValue(["sidebar"]),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(),
                openEmbed: jest.fn().mockResolvedValue()
            };

            await metadata.appOption["Open Metadata Dashboard"](appMock);

            expect(appMock.prompt).toHaveBeenCalled();
            expect(appMock.setSetting).toHaveBeenCalledWith("Last Embed View", "sidebar");
            expect(appMock.openSidebarEmbed).toHaveBeenCalled();
        });

        it('opens fullscreen embed when fullscreen target selected', async () => {
            const appMock = {
                settings: { "Last Embed View": "fullscreen" },
                prompt: jest.fn().mockResolvedValue(["fullscreen"]),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(),
                openEmbed: jest.fn().mockResolvedValue()
            };

            await metadata.noteOption["Open Metadata Dashboard"](appMock);

            expect(appMock.setSetting).toHaveBeenCalledWith("Last Embed View", "fullscreen");
            expect(appMock.openEmbed).toHaveBeenCalled();
        });
    });

    describe('metadata.js — onEmbedCall handler', () => {
        it('handles saveToNote action and appends to current note', async () => {
            const appMock = {
                context: {
                    noteUUID: "current-note-uuid"
                },
                insertNoteContent: jest.fn().mockResolvedValue(),
                alert: jest.fn()
            };

            const payload = [
                { name: "Test Note 1", tags: ["tag1", "tag2"] },
                { name: "Test Note 2", tags: ["work"] }
            ];

            const result = await metadata.onEmbedCall(appMock, "saveToNote", payload);

            expect(appMock.insertNoteContent).toHaveBeenCalledWith(
                { uuid: "current-note-uuid" },
                "- Test Note 1 [tag1, tag2]\n- Test Note 2 [work]",
                { atEnd: true }
            );
            expect(appMock.alert).toHaveBeenCalledWith(expect.stringContaining("Saved to current note"));
            expect(result).toEqual({ success: true });
        });
    });
});
