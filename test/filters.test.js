import { jest } from '@jest/globals';
import { getNotes } from '../lib/filters.js';

function baseInputs(overrides = {}) {
    return {
        tagNames: '',
        nameFilter: '',
        sortOption: '',
        sortTagOption: '',
        sortTags: false,
        insertFormat: 'both_table',
        ...overrides
    };
}

describe('filters.js', () => {
    describe('processMethod1 — Happy Path & Deduplication', () => {
        it('deduplicates and naturally sorts tags for tags_only format', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'n1', name: 'Note 1', tags: ['work', 'alpha', 'tag10'] },
                    { uuid: 'n2', name: 'Note 2', tags: ['work', 'tag2', 'alpha'] }
                ])
            };

            const { results } = await getNotes(appMock, baseInputs({ insertFormat: 'tags_only' }));

            expect(Array.from(results).map(item => item.name)).toEqual([
                'alpha',
                'tag2',
                'tag10',
                'work'
            ]);
        });

        it('deduplicates notes across multiple tags using a single comma-separated tag filter', async () => {
            const shared = { uuid: 'u1', name: 'Shared', tags: ['a', 'b'] };
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([shared, { uuid: 'u2', name: 'Only B', tags: ['b'] }, shared])
            };

            const { results } = await getNotes(appMock, baseInputs({
                tagNames: 'a, b',
                sortOption: 'asc',
                insertFormat: 'both_table'
            }));

            expect(appMock.filterNotes).toHaveBeenCalledWith({ group: '^vault', tag: 'a,b' });
            expect(Array.from(results).map(n => n.uuid)).toEqual(['u2', 'u1']);
        });

        it('accepts array tag input and preserves negation markers', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([{ uuid: 'u1', name: 'N', tags: [] }])
            };

            await getNotes(appMock, baseInputs({ tagNames: ['a', '^#b'], insertFormat: 'both_table' }));

            expect(appMock.filterNotes).toHaveBeenCalledWith({ group: '^vault', tag: 'a,^b' });
        });

        it('applies nameFilter as a case-insensitive client-side name-only filter (no fuzzy query)', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'u1', name: 'Project Alpha', tags: [] },
                    { uuid: 'u2', name: 'Other Note', tags: [] },
                    { uuid: 'u3', name: null, tags: [] }
                ])
            };

            const { results } = await getNotes(appMock, baseInputs({ nameFilter: '  alpha ', insertFormat: 'both_table' }));

            expect(appMock.filterNotes).toHaveBeenCalledWith({ group: '^vault' });
            expect(Array.from(results).map(n => n.uuid)).toEqual(['u1']);
        });

        it('sorts by tags as primary key and note name as tiebreaker when both are selected', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'a', name: 'Alpha', tags: ['z'] },
                    { uuid: 'b', name: 'Zeta', tags: ['a'] },
                    { uuid: 'c', name: 'Beta', tags: ['a'] }
                ])
            };

            const { results } = await getNotes(appMock, baseInputs({
                sortOption: 'asc',
                sortTagOption: 'asc',
                insertFormat: 'both_table'
            }));

            expect(Array.from(results).map(n => n.uuid)).toEqual(['c', 'b', 'a']);
        });

        it('does not mutate source note handles', async () => {
            const source = { uuid: 'u1', name: null, tags: null };
            const appMock = { filterNotes: jest.fn().mockResolvedValue([source]) };

            const { results } = await getNotes(appMock, baseInputs({ insertFormat: 'both_table' }));

            expect(source.name).toBeNull();
            expect(source.tags).toBeNull();
            const entry = Array.from(results)[0];
            expect(entry.name).toBe('Untitled Note');
            expect(entry.tags).toEqual([]);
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

            const { publicResults, skippedCount } = await getNotes(appMock, baseInputs({ insertFormat: 'published_only' }));

            expect(appMock.getNotePublicURL).toHaveBeenCalledTimes(12);
            expect(publicResults).toHaveLength(10);
            expect(publicResults.map(r => r.uuid)).not.toContain('u3');
            expect(publicResults.map(r => r.uuid)).not.toContain('u5');
            expect(skippedCount).toBe(1);
            errSpy.mockRestore();
        });

        it('skips public URL lookups for handles explicitly marked published: false', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'unpub', name: 'Not Published', tags: [], published: false },
                    { uuid: 'pub', name: 'Published', tags: [], published: true }
                ]),
                getNotePublicURL: jest.fn().mockResolvedValue('https://public.amplenote.com/pub')
            };

            const { publicResults } = await getNotes(appMock, baseInputs({ insertFormat: 'published_only' }));

            expect(appMock.getNotePublicURL).toHaveBeenCalledTimes(1);
            expect(appMock.getNotePublicURL).toHaveBeenCalledWith({ uuid: 'pub' });
            expect(publicResults.map(r => r.uuid)).toEqual(['pub']);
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

            const { results } = await getNotes(appMock, baseInputs({ insertFormat: 'empty_content_only' }));

            expect(Array.from(results).map(n => n.uuid)).toEqual(['e2', 'e1']);
        });

        it('tolerates heading level/spacing variations for task-section markers', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'h1', name: 'Hidden H2', tags: [] },
                    { uuid: 'c1', name: 'Completed H3', tags: [] },
                    { uuid: 'ok', name: 'Body', tags: [] }
                ]),
                getNoteContent: jest.fn(async ({ uuid }) => {
                    if (uuid === 'h1') return '  ## Hidden tasks\n- [ ] x';
                    if (uuid === 'c1') return '### Completed tasks <!-- { "omit": true } -->\n- [x] done';
                    return 'keep me';
                })
            };

            const { results } = await getNotes(appMock, baseInputs({ insertFormat: 'empty_content_only' }));

            expect(Array.from(results).map(n => n.uuid)).toEqual(['c1']);
        });

        it('counts unreadable notes and still returns readable matches', async () => {
            const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'bad', name: 'Bad', tags: [] },
                    { uuid: 'good', name: 'Good', tags: [] }
                ]),
                getNoteContent: jest.fn(async ({ uuid }) => {
                    if (uuid === 'bad') throw new TypeError('unreadable');
                    return '   ';
                })
            };

            const { results, skippedCount } = await getNotes(appMock, baseInputs({ insertFormat: 'empty_content_only' }));

            expect(Array.from(results).map(n => n.uuid)).toEqual(['good']);
            expect(skippedCount).toBe(1);
            errSpy.mockRestore();
        });

        it('honors nameFilter and sort options', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: '1', name: 'Alpha', tags: [] },
                    { uuid: '2', name: 'Beta', tags: [] }
                ]),
                getNoteContent: jest.fn().mockResolvedValue('')
            };

            const { results } = await getNotes(appMock, baseInputs({
                insertFormat: 'empty_content_only',
                nameFilter: 'et',
                sortOption: 'desc'
            }));

            expect(Array.from(results).map(n => n.uuid)).toEqual(['2']);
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

            const { results } = await getNotes(appMock, baseInputs({
                nameFilter: 'alpha',
                insertFormat: 'archived'
            }));

            expect(appMock.filterNotes).toHaveBeenCalledWith({ group: 'archived' });
            expect(Array.from(results).map(n => n.uuid)).toEqual(['g1']);
        });

        it('honors sortOption, sortTagOption, and sortTags in group reports', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'n1', name: 'Alpha', tags: ['zeta', 'alpha'] },
                    { uuid: 'n2', name: 'Beta', tags: ['beta'] }
                ])
            };

            const desc = await getNotes(appMock, baseInputs({
                insertFormat: 'archived',
                sortOption: 'desc',
                sortTags: true
            }));
            expect(Array.from(desc.results).map(n => n.uuid)).toEqual(['n2', 'n1']);
            expect(Array.from(desc.results)[1].tags).toEqual(['alpha', 'zeta']);

            const byTag = await getNotes(appMock, baseInputs({
                insertFormat: 'archived',
                sortTagOption: 'asc'
            }));
            expect(Array.from(byTag.results).map(n => n.uuid)).toEqual(['n1', 'n2']);
        });
    });

    describe('format validation', () => {
        it('throws on an unsupported insertFormat instead of treating it as a group', async () => {
            await expect(getNotes({ filterNotes: jest.fn() }, baseInputs({ insertFormat: 'not-a-format' })))
                .rejects
                .toThrow(/Unsupported insertFormat/);
        });
    });

    describe('timestamp forwarding for Embed UI sorting', () => {
        it('preserves created and updated timestamps when present and omits them when absent', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'n1', name: 'With Dates', tags: [], created: '2025-01-10T10:00:00Z', updated: '2026-03-01T10:00:00Z' },
                    { uuid: 'n2', name: 'No Dates', tags: [] }
                ])
            };

            const { results } = await getNotes(appMock, baseInputs({ insertFormat: 'both_table' }));
            const arr = Array.from(results);
            expect(arr[0]).toMatchObject({ uuid: 'n1', created: '2025-01-10T10:00:00Z', updated: '2026-03-01T10:00:00Z' });
            expect(arr[1].created).toBeUndefined();
            expect(arr[1].updated).toBeUndefined();
        });
    });
});
