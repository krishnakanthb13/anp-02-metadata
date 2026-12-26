/** @jest-environment jsdom */
import { jest } from '@jest/globals';
import { renderMetadataEmbed } from '../lib/embed.js';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function mountEmbed(rpc) {
    const html = renderMetadataEmbed({});
    const bodyStart = html.indexOf('<body>') + '<body>'.length;
    const scriptStart = html.lastIndexOf('<script>');
    const bodyMarkup = html.slice(bodyStart, scriptStart);
    const mainScript = html.slice(scriptStart + '<script>'.length, html.lastIndexOf('</script>'));

    document.body.innerHTML = bodyMarkup;
    document.documentElement.setAttribute('data-theme', 'midnight');
    localStorage.clear();
    Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true });
    window.requestAnimationFrame = cb => setTimeout(() => cb(Date.now()), 0);
    global.requestAnimationFrame = window.requestAnimationFrame;
    window.callAmplenotePlugin = rpc;

    new Function(mainScript)();
}

function refreshNotesCalls(rpc) {
    return rpc.mock.calls
        .filter(call => call[0] === 'refreshNotes')
        .map(call => call[1]);
}

function pillTitles() {
    return Array.from(document.querySelectorAll('#pillGrid .pill-title')).map(el => el.textContent);
}

function setKeyword(value) {
    const input = document.getElementById('keywordInput');
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Metadata embed client script (jsdom)', () => {
    afterEach(() => {
        document.body.innerHTML = '';
        localStorage.clear();
        jest.restoreAllMocks();
    });

    it('shows an error and does not persist a refresh timestamp when refreshNotes resolves with an error', async () => {
        const rpc = jest.fn().mockResolvedValue({
            type: 'SET_NOTES',
            notes: [],
            error: 'boom',
            lastRefreshedAt: Date.now()
        });
        mountEmbed(rpc);
        await wait(40);

        expect(document.getElementById('workNoticeTitle').textContent).toBe('Refresh Failed');
        expect(document.getElementById('workNoticeMsg').textContent).toContain('boom');
        expect(localStorage.getItem('metadata_plugin_last_refreshed_v2')).toBeNull();
        expect(document.getElementById('footerShowing').textContent).toBe('0');
    });

    it('renders notes on boot and evaluates quoted boolean keywords correctly', async () => {
        const baseNotes = [
            { uuid: 'a', name: 'Alpha', tags: ['work'] },
            { uuid: 'b', name: 'Beta', tags: ['home'] },
            { uuid: 'c', name: 'Candy', tags: [] },
            { uuid: 'd', name: 'Gamma', tags: ['work'] },
            { uuid: 'e', name: 'Alpha OR Gamma', tags: [] }
        ];
        const rpc = jest.fn().mockResolvedValue({
            type: 'SET_NOTES',
            notes: baseNotes,
            lastRefreshedAt: Date.now(),
            skippedCount: 0
        });
        mountEmbed(rpc);
        await wait(40);

        expect(pillTitles()).toHaveLength(5);
        expect(document.getElementById('footerShowing').textContent).toBe('5');

        setKeyword('"AND"');
        await wait(160);
        expect(pillTitles()).toEqual(['Candy']);

        setKeyword('"Alpha OR Gamma"');
        await wait(160);
        expect(pillTitles()).toEqual(['Alpha OR Gamma']);

        setKeyword('alpha OR gamma');
        await wait(160);
        expect(pillTitles().sort()).toEqual(['Alpha', 'Alpha OR Gamma', 'Gamma']);

        setKeyword('');
        await wait(160);
        expect(pillTitles()).toHaveLength(5);
    });

    it('excludes the active group by returning to the filtered base vault (not an empty group view)', async () => {
        const rpc = jest.fn(async (action, payload) => {
            if (action !== 'refreshNotes') return;
            if (payload.insertFormat === 'both_table') {
                return {
                    type: 'SET_NOTES',
                    notes: [
                        { uuid: 'a1', name: 'Base A', tags: [] },
                        { uuid: 'b1', name: 'Base B', tags: [] }
                    ],
                    lastRefreshedAt: Date.now()
                };
            }
            if (payload.insertFormat === 'archived') {
                return {
                    type: 'SET_NOTES',
                    notes: [{ uuid: 'a1', name: 'Base A', tags: [] }],
                    lastRefreshedAt: Date.now()
                };
            }
            return { type: 'SET_NOTES', notes: [], lastRefreshedAt: Date.now() };
        });
        mountEmbed(rpc);
        await wait(40);

        const archivedChip = document.querySelector('#groupFilterSection [data-group="archived"]');
        archivedChip.click();
        await wait(40);
        expect(pillTitles()).toEqual(['Base A']);

        archivedChip.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, altKey: true }));
        await wait(40);
        expect(pillTitles()).toEqual(['Base B']);
    });

    it('re-shows notes when an excluded-group chip is removed', async () => {
        const rpc = jest.fn(async (action, payload) => {
            if (action !== 'refreshNotes') return;
            if (payload.insertFormat === 'both_table') {
                return {
                    type: 'SET_NOTES',
                    notes: [
                        { uuid: 'a1', name: 'Base A', tags: [] },
                        { uuid: 'b1', name: 'Base B', tags: [] }
                    ],
                    lastRefreshedAt: Date.now()
                };
            }
            if (payload.insertFormat === 'archived') {
                return {
                    type: 'SET_NOTES',
                    notes: [{ uuid: 'a1', name: 'Base A', tags: [] }],
                    lastRefreshedAt: Date.now()
                };
            }
            return { type: 'SET_NOTES', notes: [], lastRefreshedAt: Date.now() };
        });
        mountEmbed(rpc);
        await wait(40);

        const archivedChip = document.querySelector('#groupFilterSection [data-group="archived"]');
        archivedChip.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, altKey: true }));
        await wait(40);
        expect(pillTitles()).toEqual(['Base B']);

        const removeBtn = document.querySelector('.active-pill.is-excluded button');
        expect(removeBtn).toBeTruthy();
        removeBtn.click();
        await wait(40);
        expect(pillTitles().sort()).toEqual(['Base A', 'Base B']);
    });

    it('refreshes the base vault (not an invalid "untitled" group) when refreshing a local quick view', async () => {
        const rpc = jest.fn(async (action, payload) => {
            if (action !== 'refreshNotes') return;
            return {
                type: 'SET_NOTES',
                notes: [
                    { uuid: 't1', name: 'Untitled Note', tags: [] },
                    { uuid: 'a1', name: 'Alpha', tags: [] }
                ],
                lastRefreshedAt: Date.now()
            };
        });
        mountEmbed(rpc);
        await wait(40);

        const untitledChip = document.querySelector('#groupFilterSection [data-group="untitled"]');
        untitledChip.click();
        await wait(20);
        expect(pillTitles()).toEqual(['Untitled Note']);

        document.getElementById('refreshBtn').click();
        await wait(50);

        const formats = refreshNotesCalls(rpc).map(payload => payload.insertFormat);
        expect(formats).not.toContain('untitled');
        expect(formats.filter(f => f === 'both_table').length).toBeGreaterThanOrEqual(2);
        expect(pillTitles()).toEqual(['Untitled Note']);
    });

    it('surfaces on-demand fetch errors without replacing the active notes', async () => {
        const rpc = jest.fn(async (action, payload) => {
            if (action !== 'refreshNotes') return;
            if (payload.insertFormat === 'both_table') {
                return {
                    type: 'SET_NOTES',
                    notes: [
                        { uuid: 'a1', name: 'Base A', tags: [] },
                        { uuid: 'b1', name: 'Base B', tags: [] }
                    ],
                    lastRefreshedAt: Date.now()
                };
            }
            if (payload.insertFormat === 'archived') {
                return { type: 'SET_NOTES', notes: [], error: 'archive failed', lastRefreshedAt: Date.now() };
            }
            return { type: 'SET_NOTES', notes: [], lastRefreshedAt: Date.now() };
        });
        mountEmbed(rpc);
        await wait(40);

        document.querySelector('#groupFilterSection [data-group="archived"]').click();
        await wait(40);

        expect(document.getElementById('workNoticeTitle').textContent).toBe('On-Demand Fetch Failed');
        expect(pillTitles().sort()).toEqual(['Base A', 'Base B']);
    });

    it('inserts operator text at caret position 0', async () => {
        const rpc = jest.fn().mockResolvedValue({
            type: 'SET_NOTES',
            notes: [{ uuid: 'f', name: 'foo', tags: [] }],
            lastRefreshedAt: Date.now()
        });
        mountEmbed(rpc);
        await wait(40);

        const input = document.getElementById('keywordInput');
        input.value = 'foo';
        input.setSelectionRange(0, 0);
        const andBtn = Array.from(document.querySelectorAll('.op-btn')).find(btn => btn.getAttribute('data-insert') === ' AND ');
        andBtn.click();

        expect(input.value).toBe(' AND foo');
        expect(input.selectionStart).toBe(5);
    });

    it('toggles collapsible sidebar headers with aria-expanded', async () => {
        const rpc = jest.fn().mockResolvedValue({ type: 'SET_NOTES', notes: [], lastRefreshedAt: Date.now() });
        mountEmbed(rpc);
        await wait(40);

        const head = document.querySelector('[data-toggle-section="notesFilterSection"]');
        expect(head.getAttribute('aria-expanded')).toBe('true');
        head.click();
        expect(head.getAttribute('aria-expanded')).toBe('false');
        expect(document.getElementById('notesFilterSection').classList.contains('is-collapsed')).toBe(true);
    });

    it('ignores a stale on-demand response that resolves after a newer selection', async () => {
        const resolvers = {};
        const rpc = jest.fn((action, payload) => new Promise(resolve => {
            resolvers[payload.insertFormat] = resolve;
        }));
        mountEmbed(rpc);
        await wait(20);
        resolvers.both_table({ type: 'SET_NOTES', notes: [{ uuid: 'base', name: 'Base', tags: [] }], lastRefreshedAt: Date.now() });
        await wait(40);

        document.querySelector('#groupFilterSection [data-group="archived"]').click();
        await wait(15);
        document.querySelector('#groupFilterSection [data-group="plugin"]').click();
        await wait(15);

        resolvers.plugin({ type: 'SET_NOTES', notes: [{ uuid: 'p', name: 'Plugin Notes', tags: [] }], lastRefreshedAt: Date.now() });
        await wait(30);
        expect(pillTitles()).toEqual(['Plugin Notes']);

        resolvers.archived({ type: 'SET_NOTES', notes: [{ uuid: 'a', name: 'Archived Notes', tags: [] }], lastRefreshedAt: Date.now() });
        await wait(30);
        expect(pillTitles()).toEqual(['Plugin Notes']);
    });

    it('ignores refresh while a fetch is already loading', async () => {
        let resolveBoot;
        const rpc = jest.fn(() => new Promise(resolve => { resolveBoot = resolve; }));
        mountEmbed(rpc);
        await wait(20);

        expect(document.getElementById('refreshBtn').disabled).toBe(true);
        document.getElementById('refreshBtn').click();
        await wait(10);
        expect(rpc).toHaveBeenCalledTimes(1);

        resolveBoot({ type: 'SET_NOTES', notes: [], lastRefreshedAt: Date.now() });
        await wait(40);
        expect(document.getElementById('refreshBtn').disabled).toBe(false);
    });

    it('keeps the excluded-group error notice visible when switching back to base view', async () => {
        const rpc = jest.fn(async (action, payload) => {
            if (action !== 'refreshNotes') return;
            if (payload.insertFormat === 'both_table') {
                return {
                    type: 'SET_NOTES',
                    notes: [{ uuid: 'a1', name: 'Base A', tags: [] }],
                    lastRefreshedAt: Date.now()
                };
            }
            if (payload.insertFormat === 'archived') {
                return { type: 'SET_NOTES', notes: [], error: 'exclude failed', lastRefreshedAt: Date.now() };
            }
            return { type: 'SET_NOTES', notes: [], lastRefreshedAt: Date.now() };
        });
        mountEmbed(rpc);
        await wait(40);

        const archivedChip = document.querySelector('#groupFilterSection [data-group="archived"]');
        archivedChip.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
        await wait(40);

        expect(document.getElementById('workModalBackdrop').classList.contains('visible')).toBe(true);
        expect(document.getElementById('workNoticeTitle').textContent).toBe('Excluded Group Load Failed');
        expect(document.getElementById('workNoticeMsg').textContent).toContain('archived');
        expect(pillTitles()).toEqual(['Base A']);
    });
});
