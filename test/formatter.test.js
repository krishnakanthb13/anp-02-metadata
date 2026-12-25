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
            
            // Check text summary
            expect(finalText).toContain('<!-- {"collapsed":true} -->');
            expect(finalText).toContain("### Report Details:");
            expect(finalText).toContain("- Number of notes: 5");
            expect(finalText).toContain("- Tags to filter: test-tag");
            expect(finalText).toContain("- Sort tags alphabetically within a Note: Yes");
            
            // Check CSV summary
            expect(finalCSV).toContain("CSV Output");
            expect(finalCSV).toContain('### Report Details: | - Number of notes: 5 | - Tags to filter: test-tag');
        });
    });
});
