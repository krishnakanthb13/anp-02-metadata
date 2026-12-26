import { generateOutput, appendSummary } from '../lib/formatter.js';

describe('formatter.js', () => {
    describe('generateOutput — Happy Path', () => {
        it('generates table and CSV for both_table format', () => {
            const results = new Set(["| [Note 1](url1) | tag1 |", "| [Note 2](url2) | tag2, tag3 |"]);
            const { resultText, resultCSV } = generateOutput(results, [], "both_table");

            expect(resultText).toContain("| Note Name | Tags |");
            expect(resultText).toContain("| [Note 1](url1) | tag1 |");

            expect(resultCSV).toContain("Note Name,Tags");
            expect(resultCSV).toContain('"[Note 1](url1)","tag1"');
        });

        it('generates output for published_only format', () => {
            const publicResults = ["| [Note 1](url1) | url2 |"];
            const { resultText, resultCSV } = generateOutput(new Set(), publicResults, "published_only");

            expect(resultText).toContain("| Notes | Public URL |");
            expect(resultText).toContain("| [Note 1](url1) | url2 |");

            expect(resultCSV).toContain("Notes,Public URL");
            expect(resultCSV).toContain('"[Note 1](url1)","url2"');
        });

        it('generates raw output for names_only', () => {
            const results = new Set(["[Note 1](url1)", "[Note 2](url2)"]);
            const { resultText, resultCSV } = generateOutput(results, [], "names_only");

            expect(resultText).toBe("[Note 1](url1)\n[Note 2](url2)");
            expect(resultCSV).toBe('"[Note 1](url1)"\n"[Note 2](url2)"');
        });
    });

    describe('generateOutput — Edge Cases', () => {
        it('handles empty results set', () => {
            const { resultText, resultCSV } = generateOutput(new Set(), [], "names_only");
            expect(resultText).toBe("");
            expect(resultCSV).toBe("");
        });

        it('does not generate broken links when uuid is missing in default list format', () => {
            const results = new Set([{ uuid: "", name: "Orphan Note", tags: [] }]);
            const { resultText, resultCSV } = generateOutput(results, [], "archived");
            expect(resultText).toBe("- Orphan Note");
            expect(resultCSV).toBe('"Orphan Note"');
        });

        it('does not crash on legacy list strings passed to both_table (regression)', () => {
            const results = new Set(["- [Note](https://www.amplenote.com/notes/u1)"]);
            const { resultText } = generateOutput(results, [], "both_table");
            expect(resultText).toContain("| [Note](https://www.amplenote.com/notes/u1) |  |");
        });

        it('trims legacy tags and does not treat table tags as public URLs', () => {
            const results = new Set(["| [Note 1](url1) | tag1,tag2 |"]);
            const { resultText } = generateOutput(results, [], "both_table");
            expect(resultText).toContain("| [Note 1](url1) | tag1, tag2 |");
            const { resultText: rawText } = generateOutput(new Set([{ uuid: "u1", name: "N", tags: [] }]), [], "raw_data");
            expect(rawText).toContain("N | u1 | ");
        });
    });

    describe('generateOutput — Markdown & CSV escaping', () => {
        it('escapes pipes and brackets in table output for object items', () => {
            const results = new Set([{ uuid: "u1", name: "A|B[C]", tags: ["tag|1", "t2"] }]);
            const { resultText, resultCSV } = generateOutput(results, [], "both_table");
            expect(resultText).toContain("| [A\\|B\\[C\\]](https://www.amplenote.com/notes/u1) | tag\\|1, t2 |");
            expect(resultCSV).toContain('"A|B[C]","tag|1, t2"');
        });

        it('escapes delimiters in raw_data text', () => {
            const results = new Set([{ uuid: "u1", name: "Name|X", tags: ["t|y"] }]);
            const { resultText } = generateOutput(results, [], "raw_data");
            expect(resultText).toBe("Name\\|X | u1 | t\\|y");
        });

        it('escapes link labels and public URLs in published_only output', () => {
            const publicResults = [{
                uuid: "u1",
                name: "Pub|Note[1]",
                tags: [],
                publicURL: "https://public.example/a)b"
            }];
            const { resultText, resultCSV } = generateOutput(new Set(), publicResults, "published_only");
            expect(resultText).toContain("| [Pub\\|Note\\[1\\]](https://www.amplenote.com/notes/u1) | [https://public.example/a%29b](https://public.example/a%29b) |");
            expect(resultCSV).toContain('"Pub|Note[1]","https://public.example/a)b"');
        });

        it('sanitizes newlines in note names for list output', () => {
            const results = new Set([{ uuid: "u1", name: "Line1\nLine2", tags: [] }]);
            const { resultText } = generateOutput(results, [], "archived");
            expect(resultText).toBe("- [Line1 Line2](https://www.amplenote.com/notes/u1)");
        });
    });

    describe('appendSummary — Happy Path', () => {
        it('appends summary correctly to text and CSV', () => {
            const summary = {
                lineCount: 5,
                tagNames: "test-tag",
                nameFilter: null,
                sortOption: "asc",
                sortTagOption: null,
                sortTags: true,
                insertOption: "new_note",
                insertFormat: "both_table",
                filename: "Test_File"
            };

            const { finalText, finalCSV } = appendSummary("Text Output", "CSV Output", summary);

            expect(finalText).toContain('<!-- {"collapsed":true} -->');
            expect(finalText).toContain("### Report Details:");
            expect(finalText).toContain("- Number of notes: 5");
            expect(finalText).toContain("- Tags to filter: test-tag");
            expect(finalText).toContain("- Sort tags alphabetically within a Note: Yes");

            expect(finalCSV).toContain("CSV Output");
            expect(finalCSV).toContain('### Report Details: | - Number of notes: 5 | - Tags to filter: test-tag');
        });

        it('CSV-escapes quotes in summary fields', () => {
            const summary = {
                lineCount: 1,
                tagNames: 'tag "quoted"',
                nameFilter: 'say "hi"',
                sortOption: "",
                sortTagOption: "",
                sortTags: false,
                insertOption: "current_note",
                insertFormat: "both_table",
                filename: "file"
            };
            const { finalCSV } = appendSummary("CSV Output", "CSV Initial", summary);
            expect(finalCSV).toContain('""quoted""');
            expect(finalCSV).toContain('""hi""');
        });

        it('uses "Number of tags" for tags_only and includes skipped counts when present', () => {
            const summary = {
                lineCount: 3,
                tagNames: "",
                nameFilter: "",
                sortOption: "",
                sortTagOption: "",
                sortTags: false,
                insertOption: "current_note",
                insertFormat: "tags_only",
                filename: "file",
                skippedCount: 2
            };
            const { finalText, finalCSV } = appendSummary("", "", summary);
            expect(finalText).toContain("- Number of tags: 3");
            expect(finalText).toContain("- Unreadable/skipped notes: 2");
            expect(finalCSV).toContain("Unreadable/skipped notes: 2");
        });
    });
});
