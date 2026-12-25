/** @jest-environment jsdom */
import { jest } from '@jest/globals';
import { handleAction } from '../lib/actions.js';

describe('actions.js', () => {
    let appMock;

    beforeEach(() => {
        appMock = {
            context: { replaceSelection: jest.fn() },
            createNote: jest.fn().mockResolvedValue("mock-uuid"),
            insertNoteContent: jest.fn()
        };

        // Mock browser globals for downloadFile
        global.URL.createObjectURL = jest.fn();
        global.URL.revokeObjectURL = jest.fn();
        global.Blob = class Blob { constructor(c) { this.c = c; } };
        
        // Mock document.createElement
        jest.spyOn(document, 'createElement').mockReturnValue({
            click: jest.fn()
        });
        jest.spyOn(document.body, 'appendChild').mockImplementation(() => {});
        jest.spyOn(document.body, 'removeChild').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('handleAction — Happy Path', () => {
        it('inserts into current note when current_note is selected', async () => {
            await handleAction(appMock, "Text", "CSV", "current_note", "file");
            expect(appMock.context.replaceSelection).toHaveBeenCalledWith("Text");
        });

        it('creates a new note and inserts content when new_note is selected', async () => {
            await handleAction(appMock, "Text", "CSV", "new_note", "file");
            expect(appMock.createNote).toHaveBeenCalledWith("file", ["-reports/-metadata-reports"]);
            expect(appMock.insertNoteContent).toHaveBeenCalledWith({ uuid: "mock-uuid" }, "Text");
        });

        it('handles createNote returning a handle object with uuid', async () => {
            appMock.createNote.mockResolvedValue({ uuid: "handle-uuid" });
            await handleAction(appMock, "Text", "CSV", "new_note", "file");
            expect(appMock.insertNoteContent).toHaveBeenCalledWith({ uuid: "handle-uuid" }, "Text");
        });

        it('appends / only to body items in sentence mode, leaving table headers and summary intact', async () => {
            const input = [
                "| Note Name | Tags |",
                "|---|---|",
                "| [Alpha](https://www.amplenote.com/notes/1) | work |",
                "- [Beta](https://www.amplenote.com/notes/2)",
                "",
                "### Report Details: <!-- {\"collapsed\":true} -->",
                "- Number of notes: 2"
            ].join("\n");
            await handleAction(appMock, input, "", "current_note", "file", "sentence");
            expect(appMock.context.replaceSelection).toHaveBeenCalledWith([
                "| Note Name | Tags |",
                "|---|---|",
                "| [Alpha](https://www.amplenote.com/notes/1) | work | /",
                "- [Beta](https://www.amplenote.com/notes/2) /",
                "",
                "### Report Details: <!-- {\"collapsed\":true} -->",
                "- Number of notes: 2"
            ].join("\n"));
        });

        it('downloads MD when download_md is selected', async () => {
            await handleAction(appMock, "Text", "CSV", "download_md", "file");
            expect(global.URL.createObjectURL).toHaveBeenCalled();
            expect(document.createElement).toHaveBeenCalledWith("a");
        });
    });

    describe('handleAction — Error Handling', () => {
        it('throws an error if note creation fails for new_note', async () => {
            appMock.createNote.mockResolvedValue(null);
            
            await expect(handleAction(appMock, "Text", "CSV", "new_note", "file"))
                .rejects
                .toThrow(/Failed to create a new note/);
        });

        it('re-throws error from app.context.replaceSelection', async () => {
            appMock.context.replaceSelection.mockRejectedValue(new Error("API Error"));
            
            await expect(handleAction(appMock, "Text", "CSV", "current_note", "file"))
                .rejects
                .toThrow("API Error");
        });

        it('throws when app.context.replaceSelection is unavailable for current_note', async () => {
            await expect(handleAction({ context: {} }, "Text", "CSV", "current_note", "file"))
                .rejects
                .toThrow(/replaceSelection is unavailable/);
        });

        it('throws for an unsupported insertOption', async () => {
            await expect(handleAction(appMock, "Text", "CSV", "unknown_option", "file"))
                .rejects
                .toThrow(/Unsupported insertOption/);
        });
    });
});
