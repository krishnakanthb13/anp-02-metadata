/** @jest-environment jsdom */
import { jest } from '@jest/globals';
import { handleAction } from '../lib/actions.js';

describe('actions.js', () => {
    let appMock;

    beforeEach(() => {
        appMock = {
            context: { replaceSelection: jest.fn() },
            createNote: jest.fn().mockResolvedValue("mock-uuid"),
            insertContent: jest.fn()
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
            expect(appMock.insertContent).toHaveBeenCalledWith({ uuid: "mock-uuid" }, "Text");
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
    });
});
