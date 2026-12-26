import { jest } from '@jest/globals';
import { openMetadataDashboard, openMetadataSettings, handleEmbedCall } from '../lib/embedHandlers.js';

describe('embedHandlers.js', () => {
    describe('openMetadataDashboard — Happy Path', () => {
        it('opens sidebar embed by default when user chooses sidebar', async () => {
            const app = {
                settings: {},
                prompt: jest.fn().mockResolvedValue(['sidebar']),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(),
                openEmbed: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(),
                alert: jest.fn()
            };

            await openMetadataDashboard(app);

            expect(app.setSetting).toHaveBeenCalledWith('Last Embed View', 'sidebar');
            expect(app.openSidebarEmbed).toHaveBeenCalledWith(1);
            expect(app.openEmbed).not.toHaveBeenCalled();
        });

        it('accepts a scalar prompt result', async () => {
            const app = {
                settings: {},
                prompt: jest.fn().mockResolvedValue('sidebar'),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(true),
                openEmbed: jest.fn(),
                navigate: jest.fn(),
                alert: jest.fn()
            };

            await openMetadataDashboard(app);

            expect(app.setSetting).toHaveBeenCalledWith('Last Embed View', 'sidebar');
            expect(app.openSidebarEmbed).toHaveBeenCalledWith(1);
        });

        it('opens fullscreen embed and navigates to pluginUUID when user chooses fullscreen', async () => {
            const app = {
                settings: { 'Last Embed View': 'fullscreen' },
                context: { pluginUUID: 'plug-123' },
                prompt: jest.fn().mockResolvedValue('fullscreen'),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(),
                openEmbed: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(),
                alert: jest.fn()
            };

            await openMetadataDashboard(app);

            expect(app.setSetting).toHaveBeenCalledWith('Last Embed View', 'fullscreen');
            expect(app.openEmbed).toHaveBeenCalled();
            expect(app.navigate).toHaveBeenCalledWith('https://www.amplenote.com/notes/plugins/plug-123');
        });

        it('falls back to fullscreen embed when sidebar embed returns false (mobile)', async () => {
            const app = {
                settings: {},
                context: { pluginUUID: 'plug-999' },
                prompt: jest.fn().mockResolvedValue('sidebar'),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(false),
                openEmbed: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            await openMetadataDashboard(app);

            expect(app.openEmbed).toHaveBeenCalled();
            expect(app.navigate).toHaveBeenCalledWith('https://www.amplenote.com/notes/plugins/plug-999');
        });
    });

    describe('openMetadataDashboard — Edge Cases & Error Handling', () => {
        it('returns early when user cancels prompt', async () => {
            const app = {
                settings: {},
                prompt: jest.fn().mockResolvedValue(null),
                setSetting: jest.fn(),
                openSidebarEmbed: jest.fn()
            };

            await openMetadataDashboard(app);

            expect(app.setSetting).not.toHaveBeenCalled();
            expect(app.openSidebarEmbed).not.toHaveBeenCalled();
        });

        it('returns early for an empty prompt array or invalid target', async () => {
            const app = {
                settings: {},
                prompt: jest.fn().mockResolvedValue([]),
                setSetting: jest.fn(),
                openSidebarEmbed: jest.fn()
            };

            await openMetadataDashboard(app);

            expect(app.setSetting).not.toHaveBeenCalled();
            expect(app.openSidebarEmbed).not.toHaveBeenCalled();
        });

        it('catches errors and alerts the user instead of throwing', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const app = {
                settings: {},
                prompt: jest.fn().mockRejectedValue(new Error('Prompt failed')),
                alert: jest.fn()
            };

            await openMetadataDashboard(app);

            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('Prompt failed'));
            errSpy.mockRestore();
        });
    });

    describe('openMetadataSettings', () => {
        it('persists the selected output mode from a scalar prompt result', async () => {
            const app = {
                settings: { 'Output Mode': 'bullet' },
                prompt: jest.fn().mockResolvedValue('sentence'),
                setSetting: jest.fn().mockResolvedValue(),
                alert: jest.fn()
            };

            const ok = await openMetadataSettings(app);

            expect(ok).toBe(true);
            expect(app.prompt).toHaveBeenCalledWith('Metadata Plugin Settings', expect.objectContaining({
                inputs: [expect.objectContaining({ type: 'select', value: 'bullet' })]
            }));
            expect(app.setSetting).toHaveBeenCalledWith('Output Mode', 'sentence');
        });

        it('returns false when cancelled or invalid', async () => {
            const app = {
                settings: {},
                prompt: jest.fn().mockResolvedValue(null),
                setSetting: jest.fn(),
                alert: jest.fn()
            };
            expect(await openMetadataSettings(app)).toBe(false);
            expect(app.setSetting).not.toHaveBeenCalled();

            app.prompt.mockResolvedValue('bogus');
            expect(await openMetadataSettings(app)).toBe(false);
        });
    });

    describe('handleEmbedCall — refreshNotes', () => {
        it('returns structured SET_NOTES payload for matching notes including created/updated timestamps', async () => {
            const app = {
                filterNotes: jest.fn().mockResolvedValue([
                    {
                        uuid: 'u1',
                        name: 'Alpha',
                        tags: ['work'],
                        created: '2025-01-01T00:00:00Z',
                        updated: '2026-06-01T12:00:00Z'
                    }
                ])
            };

            const res = await handleEmbedCall(app, 'refreshNotes', { insertFormat: 'both_table' });

            expect(res.type).toBe('SET_NOTES');
            expect(res.insertFormat).toBe('both_table');
            expect(res.skippedCount).toBe(0);
            expect(res.notes).toEqual([{
                uuid: 'u1',
                name: 'Alpha',
                tags: ['work'],
                created: '2025-01-01T00:00:00Z',
                updated: '2026-06-01T12:00:00Z'
            }]);
        });

        it('returns empty notes with error message when getNotes fails', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const app = {
                filterNotes: jest.fn().mockRejectedValue(new Error('Filter boom'))
            };

            const res = await handleEmbedCall(app, 'refreshNotes', { insertFormat: 'both_table' });

            expect(res.type).toBe('SET_NOTES');
            expect(res.notes).toEqual([]);
            expect(res.error).toBe('Filter boom');
            errSpy.mockRestore();
        });

        it('rejects unsupported insertFormat values with an error payload', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const app = { filterNotes: jest.fn() };

            const res = await handleEmbedCall(app, 'refreshNotes', { insertFormat: 'untitled' });

            expect(res.notes).toEqual([]);
            expect(res.error).toMatch(/Unsupported insertFormat/);
            expect(app.filterNotes).not.toHaveBeenCalled();
            errSpy.mockRestore();
        });

        it('normalizes array tag filters in the payload', async () => {
            const app = {
                filterNotes: jest.fn().mockResolvedValue([{ uuid: 'u1', name: 'Alpha', tags: [] }])
            };

            await handleEmbedCall(app, 'refreshNotes', { insertFormat: 'both_table', tagNames: ['a', 'b'] });

            expect(app.filterNotes).toHaveBeenCalledWith({ group: '^vault', tag: 'a,b' });
        });
    });

    describe('handleEmbedCall — navigateNote (Security Regression)', () => {
        it('encodes uuid before navigating', async () => {
            const app = { navigate: jest.fn().mockResolvedValue(), alert: jest.fn() };
            await handleEmbedCall(app, 'navigateNote', { uuid: 'abc/def?x=1' });
            expect(app.navigate).toHaveBeenCalledWith('https://www.amplenote.com/notes/abc%2Fdef%3Fx%3D1');
        });

        it('allows valid https Amplenote URL navigation', async () => {
            const app = { navigate: jest.fn().mockResolvedValue(), alert: jest.fn() };
            await handleEmbedCall(app, 'navigateNote', { url: 'https://www.amplenote.com/notes/u1' });
            expect(app.navigate).toHaveBeenCalledWith('https://www.amplenote.com/notes/u1');
        });

        it('blocks non-HTTPS URLs such as javascript: or http:', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const app = { navigate: jest.fn().mockResolvedValue(), alert: jest.fn() };

            await handleEmbedCall(app, 'navigateNote', { url: 'javascript:alert(1)' });
            expect(app.navigate).not.toHaveBeenCalled();
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('Blocked non-HTTPS'));

            await handleEmbedCall(app, 'navigateNote', { url: 'http://www.amplenote.com/notes/u1' });
            expect(app.navigate).not.toHaveBeenCalled();
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('Blocked non-HTTPS'));
            errSpy.mockRestore();
        });

        it('blocks non-Amplenote HTTPS URLs', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const app = { navigate: jest.fn().mockResolvedValue(), alert: jest.fn() };

            await handleEmbedCall(app, 'navigateNote', { url: 'https://example.com/notes/u1' });

            expect(app.navigate).not.toHaveBeenCalled();
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('Blocked non-Amplenote'));
            errSpy.mockRestore();
        });

        it('rejects non-string uuid values', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const app = { navigate: jest.fn().mockResolvedValue(), alert: jest.fn() };

            await handleEmbedCall(app, 'navigateNote', { uuid: { bad: true } });

            expect(app.navigate).not.toHaveBeenCalled();
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('Invalid note UUID'));
            errSpy.mockRestore();
        });

        it('alerts when app.navigate returns false', async () => {
            const app = { navigate: jest.fn().mockResolvedValue(false), alert: jest.fn() };

            await handleEmbedCall(app, 'navigateNote', { uuid: 'u1' });

            expect(app.navigate).toHaveBeenCalledWith('https://www.amplenote.com/notes/u1');
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('Failed to navigate'));
        });
    });

    describe('handleEmbedCall — saveToNote', () => {
        it('handles legacy array saveToNote as list and saves to a new report note', async () => {
            const app = {
                createNote: jest.fn().mockResolvedValue('new-report-uuid'),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            const result = await handleEmbedCall(app, 'saveToNote', [
                { name: 'Test Note 1', tags: ['tag1', 'tag2'] },
                { name: 'Test Note 2', tags: ['work'] }
            ]);

            expect(app.createNote).toHaveBeenCalled();
            expect(app.insertNoteContent).toHaveBeenCalledWith(
                { uuid: 'new-report-uuid' },
                expect.stringContaining('- Test Note 1 [tag1, tag2]\n- Test Note 2 [work]\n\n### Report Details: <!-- {"collapsed":true} -->'),
                { atEnd: true }
            );
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('new Metadata Report note'));
            expect(result).toEqual({ success: true, format: 'list', target: 'new' });
        });

        it('handles structured saveToNote as table in a new report note', async () => {
            const app = {
                createNote: jest.fn().mockResolvedValue('new-report-uuid'),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            const result = await handleEmbedCall(app, 'saveToNote', {
                format: 'table',
                target: 'new',
                notes: [
                    { name: 'Note A', uuid: 'uuid-a', tags: ['alpha', 'beta'] }
                ]
            });

            expect(app.createNote).toHaveBeenCalled();
            expect(app.insertNoteContent).toHaveBeenCalledWith(
                { uuid: 'new-report-uuid' },
                expect.stringContaining('| Note Name | Tags |\n|---|---|\n| [Note A](https://www.amplenote.com/notes/uuid-a) | alpha, beta |\n\n### Report Details: <!-- {"collapsed":true} -->'),
                { atEnd: true }
            );
            expect(result).toEqual({ success: true, format: 'table', target: 'new' });
        });

        it('escapes table cells when saving notes with pipes and brackets', async () => {
            const app = {
                createNote: jest.fn().mockResolvedValue('new-report-uuid'),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            await handleEmbedCall(app, 'saveToNote', {
                format: 'table',
                target: 'new',
                notes: [{ name: 'A|B[C]', uuid: 'u1', tags: ['x|y'] }]
            });

            const saved = app.insertNoteContent.mock.calls[0][1];
            expect(saved).toContain('| [A\\|B\\[C\\]](https://www.amplenote.com/notes/u1) | x\\|y |');
        });

        it('always saves to a new report note even if target is omitted or current', async () => {
            const app = {
                context: { noteUUID: 'current-note-uuid' },
                createNote: jest.fn().mockResolvedValue('new-report-uuid'),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            const result = await handleEmbedCall(app, 'saveToNote', {
                format: 'list',
                target: 'current',
                notes: [{ name: 'Note A', tags: [] }]
            });

            expect(app.createNote).toHaveBeenCalled();
            expect(app.insertNoteContent).toHaveBeenCalledWith(
                { uuid: 'new-report-uuid' },
                expect.stringContaining('- Note A\n\n### Report Details: <!-- {"collapsed":true} -->'),
                { atEnd: true }
            );
            expect(result).toEqual({ success: true, format: 'list', target: 'new' });
        });

        it('saves to a timestamped new report note, navigates, and returns target new', async () => {
            const app = {
                createNote: jest.fn().mockResolvedValue('new-uuid'),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            const result = await handleEmbedCall(app, 'saveToNote', {
                format: 'list',
                target: 'new',
                notes: [{ name: 'Note A', uuid: 'u1', tags: ['t'] }],
                summary: {
                    source: 'Cached Vault',
                    groupMode: 'OR',
                    selectedGroups: ['archived'],
                    excludedGroups: ['deleted'],
                    tagMode: 'AND',
                    selectedTags: ['work'],
                    excludedTags: ['old'],
                    excludeSubtags: true,
                    keyword: 'alpha',
                    exactMatch: true,
                    sortBy: 'updated_desc'
                }
            });

            expect(app.createNote).toHaveBeenCalledWith(
                expect.stringMatching(/^Metadata_1\.0_Report_\d{6}_\d{6}$/),
                ['-reports/-metadata-reports']
            );
            const savedContent = app.insertNoteContent.mock.calls[0][1];
            expect(savedContent).toContain('- [Note A](https://www.amplenote.com/notes/u1) [t]');
            expect(savedContent).toContain('### Report Details: <!-- {"collapsed":true} -->');
            expect(savedContent).toContain('- Number of notes: 1');
            expect(savedContent).toContain('- Groups included (OR): archived');
            expect(savedContent).toContain('- Groups excluded: deleted');
            expect(savedContent).toContain('- Tags included (AND): work (exclude child subtags)');
            expect(savedContent).toContain('- Tags excluded: old');
            expect(savedContent).toContain('- Keyword filter: alpha (exact match)');
            expect(savedContent).toContain('- Sort: updated_desc');
            expect(app.navigate).toHaveBeenCalledWith('https://www.amplenote.com/notes/new-uuid');
            expect(result).toEqual({ success: true, format: 'list', target: 'new' });
        });

        it('reports failure for empty notes without throwing', async () => {
            const app = { createNote: jest.fn(), insertNoteContent: jest.fn(), alert: jest.fn() };

            const result = await handleEmbedCall(app, 'saveToNote', { format: 'list', target: 'new', notes: [] });

            expect(result.success).toBe(false);
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining('No notes to save'));
        });

        it('does not crash on malformed legacy payloads and preserves legacy public URLs as URLs, not tags', async () => {
            const app = {
                createNote: jest.fn().mockResolvedValue('new-report-uuid'),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            const result = await handleEmbedCall(app, 'saveToNote', [
                null,
                '| [N](https://www.amplenote.com/notes/note-u1) | https://public.example/n |'
            ]);

            expect(result.success).toBe(true);
            const saved = app.insertNoteContent.mock.calls[0][1];
            expect(saved).toContain('- [N](https://www.amplenote.com/notes/note-u1) — https://public.example/n');
            expect(saved).not.toContain('[https://public.example/n]');
        });

        it('chunks large saved reports to stay under the insert limit', async () => {
            const app = {
                createNote: jest.fn().mockResolvedValue('new-report-uuid'),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };
            const notes = Array.from({ length: 6000 }, (_, i) => ({
                name: `Note-${String(i).padStart(5, '0')}-${'x'.repeat(30)}`,
                uuid: `uuid-${i}`,
                tags: ['tag']
            }));

            const result = await handleEmbedCall(app, 'saveToNote', { format: 'list', target: 'new', notes });

            expect(result.success).toBe(true);
            expect(app.insertNoteContent.mock.calls.length).toBeGreaterThan(1);
        });
    });

    describe('handleEmbedCall — refreshNotes preserved publicURL', () => {
        it('returns lastRefreshedAt and preserves publicURL in refreshNotes', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: "u1", name: "Published Note", tags: ["pub"] }
                ]),
                getNotePublicURL: jest.fn().mockResolvedValue("https://public.amplenote.com/abc")
            };

            const res = await handleEmbedCall(appMock, 'refreshNotes', { insertFormat: 'published_only' });

            expect(res.type).toBe("SET_NOTES");
            expect(res.insertFormat).toBe("published_only");
            expect(typeof res.lastRefreshedAt).toBe("number");
            expect(res.notes).toEqual([
                { uuid: "u1", name: "Published Note", tags: [], publicURL: "https://public.amplenote.com/abc" }
            ]);
        });
    });
});
