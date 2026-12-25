import { jest } from '@jest/globals';
import { getNotes } from '../lib/filters.js';

describe('filters.js', () => {
    describe('processMethod1 — Happy Path & Deduplication', () => {
        it('deduplicates and naturally sorts tags for tags_only format', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'n1', name: 'Note 1', tags: ['work', 'alpha', 'tag10'] },
                    { uuid: 'n2', name: 'Note 2', tags: ['work', 'tag2', 'alpha'] }
                ])
            };

            const { results } = await getNotes(appMock, {
                tagNames: '',
                nameFilter: '',
                sortOption: '',
                sortTagOption: '',
                sortTags: false,
                insertFormat: 'tags_only'
            });

            expect(Array.from(results).map(item => item.name)).toEqual([
                'alpha',
                'tag2',
                'tag10',
                'work'
            ]);
        });

        it('deduplicates notes across multiple tag queries by UUID', async () => {
            const shared = { uuid: 'u1', name: 'Shared', tags: ['a', 'b'] };
            const appMock = {
                filterNotes: jest.fn()
                    .mockResolvedValueOnce([shared])
                    .mockResolvedValueOnce([shared, { uuid: 'u2', name: 'Only B', tags: ['b'] }])
            };

            const { results } = await getNotes(appMock, {
                tagNames: 'a, b',
                nameFilter: '',
                sortOption: 'asc',
                sortTagOption: '',
                sortTags: false,
                insertFormat: 'both_table'
            });

            expect(Array.from(results).map(n => n.uuid)).toEqual(['u2', 'u1']);
        });

        it('batches published_only public URL lookups and skips failed notes safely', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const notes = Array.from({ length: 12 }, (_, i) => ({
                uuid: `u${i}`,
                name: `Note ${i}`,
                tags: []
            }));
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue(notes),
                getNotePublicURL: jest.fn(async ({ uuid }) => {
                    if (uuid === 'u3') throw new Error('API glitch');
                    if (uuid === 'u5') return null;
                    return `https://public.amplenote.com/${uuid}`;
                })
            };

            const { publicResults } = await getNotes(appMock, {
                tagNames: '',
                nameFilter: '',
                sortOption: '',
                sortTagOption: '',
                sortTags: false,
                insertFormat: 'published_only'
            });

            expect(appMock.getNotePublicURL).toHaveBeenCalledTimes(12);
            expect(publicResults).toHaveLength(10);
            expect(publicResults.map(r => r.uuid)).not.toContain('u3');
            expect(publicResults.map(r => r.uuid)).not.toContain('u5');
            errSpy.mockRestore();
        });
    });

    describe('processMethod2 — empty_content_only', () => {
        it('includes empty notes, excludes notes with hidden tasks, and strips completed tasks section', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'e1', name: 'Empty', tags: [] },
                    { uuid: 'e2', name: 'Completed Only', tags: [] },
                    { uuid: 'e3', name: 'Hidden', tags: [] },
                    { uuid: 'e4', name: 'Has Body', tags: [] }
                ]),
                getNoteContent: jest.fn(async ({ uuid }) => {
                    if (uuid === 'e1') return '   \n ';
                    if (uuid === 'e2') return '\n# Completed tasks<!-- {"omit":true} -->\n- [x] Done';
                    if (uuid === 'e3') return '# Hidden tasks\n- [ ] Secret';
                    return 'Real note content';
                })
            };

            const { results } = await getNotes(appMock, {
                tagNames: '',
                nameFilter: '',
                sortOption: '',
                sortTagOption: '',
                sortTags: false,
                insertFormat: 'empty_content_only'
            });

            expect(Array.from(results).map(n => n.uuid)).toEqual(['e2', 'e1']);
        });
    });

    describe('processMethod3 — Group Queries', () => {
        it('queries the specified group and filters by nameFilter case-insensitively', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'g1', name: 'Project Alpha', tags: ['proj'] },
                    { uuid: 'g2', name: 'Other Note', tags: [] }
                ])
            };

            const { results } = await getNotes(appMock, {
                tagNames: '',
                nameFilter: 'alpha',
                sortOption: '',
                sortTagOption: '',
                sortTags: false,
                insertFormat: 'archived'
            });

            expect(appMock.filterNotes).toHaveBeenCalledWith({ group: 'archived', query: 'alpha' });
            expect(Array.from(results).map(n => n.uuid)).toEqual(['g1']);
        });
    });
});
