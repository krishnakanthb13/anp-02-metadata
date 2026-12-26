import { jest } from '@jest/globals';
import { runMetadataPlugin } from '../lib/main.js';

describe('main.js', () => {
    let appMock;

    beforeEach(() => {
        appMock = {
            prompt: jest.fn(),
            alert: jest.fn(),
            filterNotes: jest.fn().mockResolvedValue([]),
            getNoteContent: jest.fn()
        };
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('runMetadataPlugin — Edge Cases (Validation)', () => {
        it('bails out if user cancels prompt (returns null)', async () => {
            appMock.prompt.mockResolvedValue(null);

            await runMetadataPlugin(appMock);

            expect(appMock.alert).toHaveBeenCalledWith(expect.stringContaining("Operation has been cancelled"));
        });

        it('bails out if mandatory fields are missing', async () => {
            appMock.prompt.mockResolvedValue(["tags", "filter", null, null, false, null, null]);

            await runMetadataPlugin(appMock);

            expect(appMock.alert).toHaveBeenCalledWith(expect.stringContaining("Mandatory Fields"));
        });

        it('bails out if no filter or sort options are provided', async () => {
            appMock.prompt.mockResolvedValue([null, null, null, null, false, "current_note", "names_only"]);

            await runMetadataPlugin(appMock);

            expect(appMock.alert).toHaveBeenCalledWith(expect.stringContaining("Optional Items"));
        });

        it('bails out on an invalid report format', async () => {
            appMock.settings = { "Output Mode": "bullet" };
            appMock.prompt.mockResolvedValue([null, null, "asc", null, false, "current_note", "bogus_format"]);

            await runMetadataPlugin(appMock);

            expect(appMock.alert).toHaveBeenCalledWith(expect.stringContaining("invalid"));
            expect(appMock.filterNotes).not.toHaveBeenCalled();
        });

        it('allows standalone group reports without optional filters and reports 0 for empty results', async () => {
            appMock.settings = { "Output Mode": "bullet" };
            appMock.context = { replaceSelection: jest.fn().mockResolvedValue(true) };
            appMock.filterNotes.mockResolvedValue([]);
            appMock.prompt.mockResolvedValue([null, null, null, null, false, "current_note", "archived"]);

            await runMetadataPlugin(appMock);

            expect(appMock.filterNotes).toHaveBeenCalledWith({ group: "archived" });
            expect(appMock.context.replaceSelection).toHaveBeenCalledWith(expect.stringContaining("- Number of notes: 0"));
        });
    });

    describe('runMetadataPlugin — first-run settings & SCC normalization', () => {
        it('handles a scalar first-run prompt result and persists "sentence"', async () => {
            appMock.setSetting = jest.fn().mockResolvedValue();
            appMock.context = { replaceSelection: jest.fn().mockResolvedValue(true) };
            appMock.filterNotes.mockResolvedValue([{ uuid: "u1", name: "Alpha", tags: [] }]);
            appMock.prompt
                .mockResolvedValueOnce("sentence")
                .mockResolvedValueOnce([null, null, "asc", null, false, "current_note", "names_only"]);

            await runMetadataPlugin(appMock);

            expect(appMock.setSetting).toHaveBeenCalledWith("Output Mode", "sentence");
            expect(appMock.context.replaceSelection).toHaveBeenCalledWith(
                expect.stringContaining("[Alpha](https://www.amplenote.com/notes/u1) /")
            );
            expect(appMock.alert).toHaveBeenCalledWith("Results Generated and Pasted/Downloaded Successfully!");
        });

        it('re-prompts when a stored Output Mode is invalid instead of using it', async () => {
            appMock.settings = { "Output Mode": "s" };
            appMock.setSetting = jest.fn().mockResolvedValue();
            appMock.context = { replaceSelection: jest.fn().mockResolvedValue(true) };
            appMock.filterNotes.mockResolvedValue([{ uuid: "u1", name: "Alpha", tags: [] }]);
            appMock.prompt
                .mockResolvedValueOnce("bullet")
                .mockResolvedValueOnce([null, null, "asc", null, false, "current_note", "names_only"]);

            await runMetadataPlugin(appMock);

            expect(appMock.setSetting).toHaveBeenCalledWith("Output Mode", "bullet");
            expect(appMock.context.replaceSelection).toHaveBeenCalledWith(
                expect.stringContaining("[Alpha](https://www.amplenote.com/notes/u1)")
            );
        });

        it('accepts an array of tags from the tags prompt without crashing', async () => {
            appMock.settings = { "Output Mode": "bullet" };
            appMock.context = { replaceSelection: jest.fn().mockResolvedValue(true) };
            appMock.filterNotes.mockResolvedValue([{ uuid: "u1", name: "Alpha", tags: ["work", "tag2"] }]);
            appMock.prompt.mockResolvedValueOnce([["work", "tag2"], null, null, null, false, "current_note", "both_table"]);

            await runMetadataPlugin(appMock);

            expect(appMock.filterNotes).toHaveBeenCalledWith({ group: "^vault", tag: "work,tag2" });
            expect(appMock.context.replaceSelection).toHaveBeenCalledWith(expect.stringContaining("- Tags to filter: work, tag2"));
        });

        it('does not claim success when replaceSelection returns false', async () => {
            appMock.settings = { "Output Mode": "bullet" };
            appMock.context = { replaceSelection: jest.fn().mockResolvedValue(false) };
            appMock.prompt.mockResolvedValue([null, null, "asc", null, false, "current_note", "names_only"]);

            await runMetadataPlugin(appMock);

            expect(appMock.alert).toHaveBeenCalledWith(expect.stringContaining("Could not insert into the current note"));
            expect(appMock.alert).not.toHaveBeenCalledWith("Results Generated and Pasted/Downloaded Successfully!");
        });
    });
});
