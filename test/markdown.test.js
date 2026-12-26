import {
    sanitizeInlineText,
    escapeLinkLabel,
    escapeTableCell,
    escapeDelimitedField,
    formatMarkdownUrl,
    buildNoteUrl,
    formatNoteLink
} from '../lib/markdown.js';

describe('markdown.js', () => {
    it('sanitizes newlines to spaces', () => {
        expect(sanitizeInlineText('a\nb\r\nc')).toBe('a b c');
    });

    it('escapes brackets and backslashes in link labels', () => {
        expect(escapeLinkLabel('A[B]\\C')).toBe('A\\[B\\]\\\\C');
    });

    it('escapes pipes in table cells and delimited fields', () => {
        expect(escapeTableCell('a|b|c')).toBe('a\\|b\\|c');
        expect(escapeDelimitedField('a|b')).toBe('a\\|b');
    });

    it('escapes closing parens in Markdown URLs', () => {
        expect(formatMarkdownUrl('https://example.com/a)b')).toBe('https://example.com/a%29b');
    });

    it('builds encoded note URLs and formatted links', () => {
        expect(buildNoteUrl('u/1')).toBe('https://www.amplenote.com/notes/u%2F1');
        expect(formatNoteLink('A[B]', 'u1')).toBe('[A\\[B\\]](https://www.amplenote.com/notes/u1)');
    });
});
