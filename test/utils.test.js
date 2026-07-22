import { createMDLinkFromNoteHandle, generateFilename, parseTagsArray } from '../lib/utils.js';

describe('utils.js', () => {
    describe('createMDLinkFromNoteHandle — Happy Path', () => {
        it('returns a markdown link for a valid note handle', () => {
            const handle = { name: "Test Note", uuid: "12345" };
            expect(createMDLinkFromNoteHandle(handle)).toBe("[Test Note](https://www.amplenote.com/notes/12345)");
        });
        
        it('uses "Untitled Note" if name is missing', () => {
            const handle = { uuid: "12345" };
            expect(createMDLinkFromNoteHandle(handle)).toBe("[Untitled Note](https://www.amplenote.com/notes/12345)");
        });
    });

    describe('createMDLinkFromNoteHandle — Error Handling', () => {
        it('throws an error if noteHandle is null', () => {
            expect(() => createMDLinkFromNoteHandle(null)).toThrow(/invalid noteHandle/);
        });

        it('throws an error if noteHandle lacks a uuid', () => {
            expect(() => createMDLinkFromNoteHandle({ name: "Only Name" })).toThrow(/invalid noteHandle/);
        });
    });

    describe('generateFilename — Happy Path', () => {
        it('returns a correctly formatted string', () => {
            const filename = generateFilename();
            expect(filename).toMatch(/^Metadata_1\.0_Report_\d{6}_\d{6}$/);
        });
    });

    describe('parseTagsArray — Happy Path', () => {
        it('splits comma separated string and trims whitespace', () => {
            expect(parseTagsArray("tag1, tag2 , tag3")).toEqual(["tag1", "tag2", "tag3"]);
        });
    });

    describe('parseTagsArray — Edge Cases', () => {
        it('filters out empty strings', () => {
            expect(parseTagsArray("tag1,,tag2")).toEqual(["tag1", "tag2"]);
        });

        it('returns empty array if input is falsy', () => {
            expect(parseTagsArray("")).toEqual([]);
            expect(parseTagsArray(null)).toEqual([]);
        });
    });
});
