import { jest } from '@jest/globals';
import { openMetadataDashboard, handleEmbedCall } from '../lib/embedHandlers.js';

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
    });

    describe('openMetadataDashboard — Edge Cases & Error Handling', () => {
        it('returns early when user cancels prompt', async () => {
            const app = {
                settings: {},
                prompt: jest.fn().mockResolvedValue(null),
                openSidebarEmbed: jest.fn()
            };

            await openMetadataDashboard(app);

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

    describe('handleEmbedCall — refreshNotes', () => {
        it('returns structured SET_NOTES payload for matching notes', async () => {
            const app = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: 'u1', name: 'Alpha', tags: ['work'] }
                ])
            };

            const res = await handleEmbedCall(app, 'refreshNotes', { insertFormat: 'both_table' });

            expect(res.type).toBe('SET_NOTES');
            expect(res.insertFormat).toBe('both_table');
            expect(res.notes).toEqual([{ uuid: 'u1', name: 'Alpha', tags: ['work'] }]);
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
    });

    describe('handleEmbedCall — navigateNote (Security Regression)', () => {
        it('encodes uuid before navigating', async () => {
            const app = { navigate: jest.fn().mockResolvedValue(), alert: jest.fn() };
            await handleEmbedCall(app, 'navigateNote', { uuid: 'abc/def?x=1' });
            expect(app.navigate).toHaveBeenCalledWith('https://www.amplenote.com/notes/abc%2Fdef%3Fx%3D1');
        });

        it('allows valid https URL navigation', async () => {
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
            errSpy.mockRestore();
        });
    });
});
