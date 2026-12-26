import { jest } from '@jest/globals';
import { renderMetadataEmbed } from '../lib/embed.js';
import metadata from '../metadata.js';

describe('embed.js & metadata.js embed handlers — Upgraded UI & Handlers', () => {
    describe('renderMetadataEmbed', () => {
        it('returns complete HTML with 8 themes (4 light + 4 dark), sidebar, pill grid, and menus', () => {
            const html = renderMetadataEmbed({});
            expect(html).toContain('<!DOCTYPE html>');
            expect(html).toContain('Metadata');

            // 8 themes (4 light + 4 dark)
            ['light', 'sepia', 'matcha', 'nord-light', 'midnight', 'nord', 'dracula', 'emerald'].forEach(theme => {
                expect(html).toContain(`data-theme="${theme}"`);
            });

            // Toolbar controls & menus
            expect(html).toContain('id="themeBtn"');
            expect(html).toContain('id="refreshBtn"');
            expect(html).toContain('id="saveBtn"');
            expect(html).toContain('id="saveMenu"');
            expect(html).toContain('id="downloadBtn"');
            expect(html).toContain('id="downloadMenu"');

            // Left panel: 3 sections — Notes Filter (search), Group Filter (quick views + groups OR/AND), Tag Tree
            expect(html).toContain('id="sidebar"');
            expect(html).toContain('id="notesFilterSection"');
            expect(html).toContain('id="keywordInput"');
            expect(html).toContain('id="groupFilterSection"');
            expect(html).toContain('id="groupFilterBadge"');
            expect(html).toContain('id="groupCats"');
            expect(html).toContain('id="btnGroupFree"');
            expect(html).toContain('id="btnGroupOr"');
            expect(html).toContain('id="btnGroupAnd"');
            expect(html).toContain('id="btnClearGroups"');
            expect(html).toContain('resolveLocalQuickGroup');
            expect(html).toContain('applySelectedGroups');
            expect(html).toContain('id="tagFilterSection"');
            expect(html).toContain('id="tagTree"');

            // Horizontally scrollable multi-row pill grid
            expect(html).toContain('id="pillGrid"');
            expect(html).toContain('grid-auto-flow: column');

            // Centered blur modal notice, stats, footer timestamp & lazy persistent on-demand cache
            expect(html).toContain('id="workModalBackdrop"');
            expect(html).toContain('id="workNotice"');
            expect(html).toContain('id="workStats"');
            expect(html).toContain('id="workNoticeOk"');
            expect(html).toContain('backdrop-filter: blur(6px)');
            expect(html).toContain('theme-switching');
            expect(html).toContain('id="footerRefreshed"');
            expect(html).toContain('id="footerRefreshedLabel"');
            expect(html).toContain('readOnDemandCache');
            expect(html).toContain('writeOnDemandCache');
            expect(html).toContain('VOLATILE_GROUPS');

            // Approved features: #1 shortcuts, #2 prefs, #4 offline, #5 expand/collapse, #6 reduced motion, #8 exclude, #9 exclude subtags
            expect(html).toContain('id="shortcutsBtn"');
            expect(html).toContain('id="shortcutsBackdrop"');
            expect(html).toContain('savePrefs');
            expect(html).toContain('loadPrefs');
            expect(html).toContain('id="offlineBanner"');
            expect(html).toContain('id="btnExpandTags"');
            expect(html).toContain('id="btnCollapseTags"');
            expect(html).toContain('prefers-reduced-motion');
            expect(html).toContain('excludedTags');
            expect(html).toContain('excludedGroups');
            expect(html).toContain('id="excludeSubtagsChk"');

            // Date sorting options
            expect(html).toContain('value="created_desc"');
            expect(html).toContain('value="created_asc"');
            expect(html).toContain('value="updated_desc"');
            expect(html).toContain('value="updated_asc"');
        });
    });

    describe('metadata.js — appOption launcher handler', () => {
        it('prompts user and opens sidebar embed by default', async () => {
            const appMock = {
                settings: {},
                prompt: jest.fn().mockResolvedValue(["sidebar"]),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(),
                openEmbed: jest.fn().mockResolvedValue()
            };

            await metadata.appOption["Open Metadata Dashboard"](appMock);

            expect(appMock.prompt).toHaveBeenCalled();
            expect(appMock.setSetting).toHaveBeenCalledWith("Last Embed View", "sidebar");
            expect(appMock.openSidebarEmbed).toHaveBeenCalled();
        });

        it('opens fullscreen embed when fullscreen target selected', async () => {
            const appMock = {
                settings: { "Last Embed View": "fullscreen" },
                prompt: jest.fn().mockResolvedValue(["fullscreen"]),
                setSetting: jest.fn().mockResolvedValue(),
                openSidebarEmbed: jest.fn().mockResolvedValue(),
                openEmbed: jest.fn().mockResolvedValue()
            };

            await metadata.appOption["Open Metadata Dashboard"](appMock);

            expect(appMock.setSetting).toHaveBeenCalledWith("Last Embed View", "fullscreen");
            expect(appMock.openEmbed).toHaveBeenCalled();
        });
    });

    describe('metadata.js — onEmbedCall handler', () => {
        it('handles legacy array saveToNote as list and saves to a new report note', async () => {
            const appMock = {
                createNote: jest.fn().mockResolvedValue("new-report-uuid"),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            const payload = [
                { name: "Test Note 1", tags: ["tag1", "tag2"] },
                { name: "Test Note 2", tags: ["work"] }
            ];

            const result = await metadata.onEmbedCall(appMock, "saveToNote", payload);

            expect(appMock.createNote).toHaveBeenCalled();
            expect(appMock.insertNoteContent).toHaveBeenCalledWith(
                { uuid: "new-report-uuid" },
                expect.stringContaining("- Test Note 1 [tag1, tag2]\n- Test Note 2 [work]\n\n### Report Details: <!-- {\"collapsed\":true} -->"),
                { atEnd: true }
            );
            expect(appMock.alert).toHaveBeenCalledWith(expect.stringContaining("new Metadata Report note"));
            expect(result).toEqual({ success: true, format: "list", target: "new" });
        });

        it('handles structured saveToNote as table', async () => {
            const appMock = {
                createNote: jest.fn().mockResolvedValue("new-report-uuid"),
                insertNoteContent: jest.fn().mockResolvedValue(),
                navigate: jest.fn().mockResolvedValue(true),
                alert: jest.fn()
            };

            const payload = {
                format: "table",
                target: "new",
                notes: [
                    { name: "Note A", uuid: "uuid-a", tags: ["alpha", "beta"] }
                ]
            };

            const result = await metadata.onEmbedCall(appMock, "saveToNote", payload);

            expect(appMock.createNote).toHaveBeenCalled();
            expect(appMock.insertNoteContent).toHaveBeenCalledWith(
                { uuid: "new-report-uuid" },
                expect.stringContaining("| Note Name | Tags |\n|---|---|\n| [Note A](https://www.amplenote.com/notes/uuid-a) | alpha, beta |\n\n### Report Details: <!-- {\"collapsed\":true} -->"),
                { atEnd: true }
            );
            expect(result).toEqual({ success: true, format: "table", target: "new" });
        });

        it('returns lastRefreshedAt and preserves publicURL in refreshNotes', async () => {
            const appMock = {
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: "u1", name: "Published Note", tags: ["pub"] }
                ]),
                getNotePublicURL: jest.fn().mockResolvedValue("https://public.amplenote.com/abc")
            };

            const res = await metadata.onEmbedCall(appMock, "refreshNotes", { insertFormat: "published_only" });

            expect(res.type).toBe("SET_NOTES");
            expect(res.insertFormat).toBe("published_only");
            expect(typeof res.lastRefreshedAt).toBe("number");
            expect(res.notes).toEqual([
                { uuid: "u1", name: "Published Note", tags: [], publicURL: "https://public.amplenote.com/abc" }
            ]);
        });
    });

    describe('metadata.js — settings appOption', () => {
        it('exposes Metadata Plugin Settings and updates Output Mode', async () => {
            const appMock = {
                settings: { "Output Mode": "bullet" },
                prompt: jest.fn().mockResolvedValue("sentence"),
                setSetting: jest.fn().mockResolvedValue(),
                alert: jest.fn()
            };

            const result = await metadata.appOption["Metadata Plugin Settings"](appMock);

            expect(result).toBe(true);
            expect(appMock.setSetting).toHaveBeenCalledWith("Output Mode", "sentence");
        });
    });

    describe('renderMetadataEmbed — accessibility & hardening', () => {
        it('uses accessible sidebar header buttons, early theme bootstrap, and escaping helpers', () => {
            const html = renderMetadataEmbed({});
            expect(html).toContain('class="side-head" data-toggle-section="notesFilterSection" aria-expanded="true"');
            expect(html).toContain('aria-level');
            expect(html).toContain('escapeLinkLabel');
            expect(html).toContain('formatNoteLink');
            expect(html).toContain('escapeTableCell');
            expect(html).toContain('metadata_plugin_theme_v2');
            expect(html).not.toContain('Save to Current Note');
            expect(html).not.toContain('data-save-target="current"');
            expect(html).toContain('Save to New Report Note');
        });
    });
});
