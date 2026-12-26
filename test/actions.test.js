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

        global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
        global.URL.revokeObjectURL = jest.fn();
        global.Blob = class Blob { constructor(c) { this.c = c; } };

        jest.spyOn(document, 'createElement').mockReturnValue({
            click: jest.fn()
        });
        jest.spyOn(document.body, 'appendChild').mockImplementation(() => {});
        jest.spyOn(document.body, 'removeChild').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
        jest.useRealTimers();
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

        it('chunks new_note content above the 100k insertNoteContent limit', async () => {
            const big = Array.from({ length: 12000 }, (_, i) => `- line ${String(i).padStart(5, '0')}`).join('\n');
            expect(big.length).toBeGreaterThan(100000);
            await handleAction(appMock, big, "", "new_note", "file");
            expect(appMock.insertNoteContent.mock.calls.length).toBeGreaterThan(1);
            const calls = appMock.insertNoteContent.mock.calls;
            expect(calls[0][2]).toBeUndefined();
            calls.slice(1).forEach(call => expect(call[2]).toEqual({ atEnd: true }));
            const reconstructed = calls.map(call => call[1]).join('\n');
            expect(reconstructed).toBe(big);
        });

        it('appends / inside table cells and on body items in sentence mode, leaving table headers and summary intact', async () => {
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
                "| [Alpha](https://www.amplenote.com/notes/1) | work / |",
                "- [Beta](https://www.amplenote.com/notes/2) /",
                "",
                "### Report Details: <!-- {\"collapsed\":true} -->",
                "- Number of notes: 2"
            ].join("\n"));
        });

        it('applies sentence mode to new_note and download_md as well', async () => {
            await handleAction(appMock, "- Alpha\n- Beta", "", "new_note", "file", "sentence");
            expect(appMock.insertNoteContent).toHaveBeenCalledWith({ uuid: "mock-uuid" }, "- Alpha /\n- Beta /");

            let captured = null;
            global.Blob = class Blob { constructor(c) { captured = Array.isArray(c) ? c.join('') : c; } };
            await handleAction(appMock, "| Note Name | Tags |\n|---|---|\n| A | t |\nraw | row", "", "download_md", "file", "sentence");
            expect(captured).toContain("| A | t / |");
            expect(captured).toContain("raw | row /");
        });

        it('downloads MD when download_md is selected', async () => {
            await handleAction(appMock, "Text", "CSV", "download_md", "file");
            expect(global.URL.createObjectURL).toHaveBeenCalled();
            expect(document.createElement).toHaveBeenCalledWith("a");
        });

        it('delays revoking the download object URL', async () => {
            jest.useFakeTimers();
            await handleAction(appMock, "Text", "CSV", "download_md", "file");
            expect(global.URL.revokeObjectURL).not.toHaveBeenCalled();
            jest.advanceTimersByTime(1000);
            expect(global.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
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

        it('throws when replaceSelection returns false', async () => {
            appMock.context.replaceSelection.mockResolvedValue(false);
            await expect(handleAction(appMock, "Text", "CSV", "current_note", "file"))
                .rejects
                .toThrow(/Could not insert into the current note/);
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
