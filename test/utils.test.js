import { createMDLinkFromNoteHandle, generateFilename, parseTagsArray, splitIntoChunks, normalizeError, resolvePromptScalar, normalizeNameFilter, normalizeNoteName } from '../lib/utils.js';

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

        it('escapes markdown-sensitive characters in the link label', () => {
            const handle = { name: "A[B] Note", uuid: "u1" };
            expect(createMDLinkFromNoteHandle(handle)).toBe("[A\\[B\\] Note](https://www.amplenote.com/notes/u1)");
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

        it('uses one consistent clock (local date and local time) when given a date', () => {
            const fixed = new Date(2026, 0, 2, 3, 4, 5);
            expect(generateFilename(fixed)).toBe('Metadata_1.0_Report_260102_030405');
        });

        it('falls back safely for an invalid date', () => {
            const filename = generateFilename(new Date('invalid'));
            expect(filename).toMatch(/^Metadata_1\.0_Report_\d{6}_\d{6}$/);
        });
    });

    describe('parseTagsArray — Happy Path', () => {
        it('splits comma separated string and trims whitespace', () => {
            expect(parseTagsArray("tag1, tag2 , tag3")).toEqual(["tag1", "tag2", "tag3"]);
        });

        it('accepts an array of tag strings and flattens comma-separated entries', () => {
            expect(parseTagsArray(["tag1,tag2", "tag3"])).toEqual(["tag1", "tag2", "tag3"]);
        });
    });

    describe('parseTagsArray — Edge Cases', () => {
        it('filters out empty strings', () => {
            expect(parseTagsArray("tag1,,tag2")).toEqual(["tag1", "tag2"]);
        });

        it('returns empty array if input is falsy', () => {
            expect(parseTagsArray("")).toEqual([]);
            expect(parseTagsArray(null)).toEqual([]);
            expect(parseTagsArray(undefined)).toEqual([]);
        });

        it('deduplicates tags and strips leading # while preserving ^ negation', () => {
            expect(parseTagsArray("#work, work, ^#done, ^done")).toEqual(["work", "^done"]);
        });

        it('caps the number of tags at 10', () => {
            const input = Array.from({ length: 14 }, (_, i) => `tag${i}`).join(", ");
            expect(parseTagsArray(input)).toHaveLength(10);
        });

        it('ignores non-string entries in an array input', () => {
            expect(parseTagsArray([null, 42, "ok", { bad: true }])).toEqual(["ok"]);
        });
    });

    describe('splitIntoChunks', () => {
        it('returns a single chunk when content fits', () => {
            expect(splitIntoChunks("hello", 100)).toEqual(["hello"]);
        });

        it('splits on line boundaries without exceeding the limit', () => {
            const content = Array.from({ length: 10 }, (_, i) => `line-${i}`).join("\n");
            const chunks = splitIntoChunks(content, 30);
            expect(chunks.length).toBeGreaterThan(1);
            chunks.forEach(chunk => expect(chunk.length).toBeLessThanOrEqual(30));
            expect(chunks.join("\n")).toBe(content);
        });

        it('hard-splits a single line longer than the limit', () => {
            const content = "a".repeat(25);
            const chunks = splitIntoChunks(content, 10);
            expect(chunks).toEqual(["aaaaaaaaaa", "aaaaaaaaaa", "aaaaa"]);
        });
    });

    describe('normalization helpers', () => {
        it('normalizeError handles Error, strings, and nullish values', () => {
            expect(normalizeError(new Error("boom"))).toBe("boom");
            expect(normalizeError("plain")).toBe("plain");
            expect(normalizeError(null)).toBe("Unknown error");
        });

        it('resolvePromptScalar handles scalar and array prompt results', () => {
            expect(resolvePromptScalar("sentence")).toBe("sentence");
            expect(resolvePromptScalar(["sentence"])).toBe("sentence");
            expect(resolvePromptScalar([])).toBeUndefined();
            expect(resolvePromptScalar(null)).toBeNull();
        });

        it('normalizes name filters and note names', () => {
            expect(normalizeNameFilter("  Alpha  ")).toBe("Alpha");
            expect(normalizeNameFilter(null)).toBe("");
            expect(normalizeNoteName("  My Note  ")).toBe("My Note");
            expect(normalizeNoteName("   ")).toBe("Untitled Note");
            expect(normalizeNoteName(null)).toBe("Untitled Note");
        });
    });
});
