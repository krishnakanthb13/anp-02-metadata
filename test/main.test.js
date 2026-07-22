import { jest } from '@jest/globals';
import { runMetadataPlugin } from '../lib/main.js';

describe('main.js', () => {
    let appMock;

    beforeEach(() => {
        appMock = {
            prompt: jest.fn(),
            alert: jest.fn(),
            filterNotes: jest.fn(),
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
    });
});
