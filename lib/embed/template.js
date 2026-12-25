/**
 * HTML body markup for the Metadata Dashboard embed.
 */
export const EMBED_TEMPLATE = `

<header class="topbar">
  <div class="topbar-left">
    <button id="sidebarToggleBtn" class="icon-btn" title="Toggle Filter Panel" aria-label="Toggle Filter Panel">
      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
    </button>
    <div class="brand">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
      <span>Metadata</span>
    </div>
    <span id="modePill" class="mode-pill" title="Current data source">Cached Vault</span>
    <select id="sortSelect" class="compact-select" title="Sort Notes" aria-label="Sort Notes">
      <option value="name_asc">Name (A → Z)</option>
      <option value="name_desc">Name (Z → A)</option>
      <option value="tags_asc">Tags (A → Z)</option>
      <option value="tags_desc">Tags (Z → A)</option>
      <option value="tagcount_desc">Most Tagged</option>
    </select>
  </div>

  <div class="topbar-right">
    <button id="themeBtn" class="icon-btn" title="Cycle Theme (4 Light / 4 Dark)" aria-label="Cycle Theme">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
    </button>

    <button id="refreshBtn" class="icon-btn" title="Refresh Metadata Cache / Active View" aria-label="Refresh">
      <svg viewBox="0 0 24 24"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
    </button>

    <span class="topbar-divider" aria-hidden="true"></span>

    <div class="menu-wrap">
      <button id="saveBtn" class="icon-btn" title="Save to Note (Table or List)" aria-label="Save to Note" aria-haspopup="menu" aria-expanded="false">
        <svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
      </button>
      <div id="saveMenu" class="dropdown-menu" role="menu">
        <div class="menu-label">Save to Current Note</div>
        <button class="menu-item" data-save-format="table" data-save-target="current" role="menuitem"><span>Save as Table</span><span class="ext">MD</span></button>
        <button class="menu-item" data-save-format="list" data-save-target="current" role="menuitem"><span>Save as List</span><span class="ext">MD</span></button>
        <div class="menu-sep"></div>
        <div class="menu-label">Save to New Report Note</div>
        <button class="menu-item" data-save-format="table" data-save-target="new" role="menuitem"><span>New Note (Table)</span><span class="ext">MD</span></button>
        <button class="menu-item" data-save-format="list" data-save-target="new" role="menuitem"><span>New Note (List)</span><span class="ext">MD</span></button>
      </div>
    </div>

    <div class="menu-wrap">
      <button id="downloadBtn" class="icon-btn" title="Download Filtered Notes" aria-label="Download" aria-haspopup="menu" aria-expanded="false">
        <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </button>
      <div id="downloadMenu" class="dropdown-menu" role="menu">
        <div class="menu-label">Export Filtered Notes</div>
        <button class="menu-item" data-dl-format="md_table" role="menuitem"><span>Markdown (Table)</span><span class="ext">.md</span></button>
        <button class="menu-item" data-dl-format="md_list" role="menuitem"><span>Markdown (List)</span><span class="ext">.md</span></button>
        <button class="menu-item" data-dl-format="json" role="menuitem"><span>JSON</span><span class="ext">.json</span></button>
        <button class="menu-item" data-dl-format="txt" role="menuitem"><span>Plain Text</span><span class="ext">.txt</span></button>
        <button class="menu-item" data-dl-format="csv" role="menuitem"><span>CSV</span><span class="ext">.csv</span></button>
      </div>
    </div>

    <button id="shortcutsBtn" class="icon-btn" title="Keyboard Shortcuts (?)" aria-label="Keyboard Shortcuts">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
    </button>
  </div>
</header>

<div class="progress-wrap"><div id="progressBar" class="progress-bar"></div></div>

<div id="offlineBanner" class="offline-banner" role="alert">
  <span>You are offline — cached views still work, while on-demand fetches require an internet connection.</span>
</div>

<div id="shortcutsBackdrop" class="work-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="shortcutsTitle">
  <div class="work-notice" style="max-width:480px;">
    <div id="shortcutsTitle" class="work-notice-title">Shortcuts &amp; Quick Guide</div>

    <div class="field-label" style="width:100%;text-align:left;margin:2px 0 0;">Keyboard Shortcuts</div>
    <div class="shortcuts-grid">
      <div class="shortcut-row"><span>Focus search</span><kbd>/</kbd></div>
      <div class="shortcut-row"><span>Cycle theme</span><kbd>T</kbd></div>
      <div class="shortcut-row"><span>Toggle panel</span><kbd>S</kbd></div>
      <div class="shortcut-row"><span>Refresh view</span><kbd>R</kbd></div>
      <div class="shortcut-row"><span>Shortcuts help</span><kbd>?</kbd></div>
      <div class="shortcut-row"><span>Close popup</span><kbd>Esc</kbd></div>
    </div>

    <div class="field-label" style="width:100%;text-align:left;margin:6px 0 0;">Mouse &amp; Filter Interactions</div>
    <div class="shortcuts-grid" style="grid-template-columns:1fr;">
      <div class="shortcut-row"><span>Exclude a Group pill or Tag</span><span><kbd>Right-Click</kbd> / <kbd>Alt+Click</kbd></span></div>
      <div class="shortcut-row"><span>View a note's assigned tags</span><span>Hover <kbd>Tag icon</kbd></span></div>
      <div class="shortcut-row"><span>Open note directly in Amplenote</span><span>Click title or <kbd>Link icon</kbd></span></div>
      <div class="shortcut-row"><span>Scroll note grid horizontally</span><span>Mouse <kbd>Wheel</kbd></span></div>
      <div class="shortcut-row"><span>Filter modes (Groups &amp; Tags)</span><span><kbd>FREE</kbd> single · <kbd>OR</kbd> any · <kbd>AND</kbd> all</span></div>
      <div class="shortcut-row"><span>Match exact parent tag only</span><span>Check <kbd>Exclude child subtags</kbd></span></div>
      <div class="shortcut-row"><span>Keyword boolean search</span><span><kbd>"phrase"</kbd> <kbd>AND</kbd> <kbd>OR</kbd> <kbd>NOT</kbd></span></div>
      <div class="shortcut-row"><span>On-demand caching (↻)</span><span>Cached after 1st click · <kbd>Saving/Stale/Indexing</kbd> live</span></div>
    </div>

    <div class="work-notice-actions visible">
      <button type="button" id="shortcutsCloseBtn" class="work-ok-btn">Close</button>
    </div>
  </div>
</div>

<div id="workModalBackdrop" class="work-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="workNoticeTitle">
  <div id="workNotice" class="work-notice" role="status" aria-live="polite">
    <div id="workNoticeIconWrap" class="work-notice-icon-wrap">
      <div id="workNoticeSpinner" class="work-notice-spinner"></div>
      <span id="workNoticeStatusIcon" style="display:none;">✓</span>
    </div>
    <div>
      <div id="workNoticeTitle" class="work-notice-title">Working in background…</div>
      <div id="workNoticeMsg" class="work-notice-msg">This may take a moment depending on your number of notes and your computer's speed.</div>
    </div>
    <div id="workStats" class="work-stats"></div>
    <div id="workNoticeActions" class="work-notice-actions">
      <button type="button" id="workNoticeOk" class="work-ok-btn">OK</button>
    </div>
  </div>
</div>

<div class="workspace">
  <div id="sidebarBackdrop" class="sidebar-backdrop"></div>

  <aside id="sidebar" class="sidebar scroll-thin" aria-label="Filters Panel">
    <!-- Section 1: Notes Filter (Search bar only) -->
    <section id="notesFilterSection" class="side-section">
      <div class="side-head" data-toggle-section="notesFilterSection">
        <span class="side-title"><span>▾</span> Notes Filter</span>
        <span id="notesFilterBadge" class="side-badge">0 active</span>
      </div>
      <div class="side-body">
        <div>
          <label class="field-label" for="keywordInput">Keyword &amp; Operators</label>
          <input id="keywordInput" class="side-input" type="text" placeholder='Keyword, "exact phrase", AND / OR / NOT' />
          <div class="side-row" style="margin-top:6px;">
            <label class="toggle-inline">
              <input id="exactMatchChk" type="checkbox" />
              <span>Exact Match</span>
            </label>
            <div class="op-row">
              <button type="button" class="op-btn" data-insert='""'>" "</button>
              <button type="button" class="op-btn" data-insert=" AND ">AND</button>
              <button type="button" class="op-btn" data-insert=" OR ">OR</button>
              <button type="button" class="op-btn" data-insert=" NOT ">NOT</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 2: Group Filter (Quick Views + All Groups with OR / AND) -->
    <section id="groupFilterSection" class="side-section">
      <div class="side-head" data-toggle-section="groupFilterSection">
        <span class="side-title"><span>▾</span> Group Filter</span>
        <span id="groupFilterBadge" class="side-badge">All</span>
      </div>
      <div class="side-body">
        <div class="side-row">
          <div class="btn-group" role="group" aria-label="Group filter mode">
            <button type="button" id="btnGroupFree" class="mini-btn active" title="Single select">FREE</button>
            <button type="button" id="btnGroupOr" class="mini-btn" title="Match notes in ANY selected filter">OR</button>
            <button type="button" id="btnGroupAnd" class="mini-btn" title="Match notes in ALL selected filters">AND</button>
          </div>
          <button type="button" id="btnClearGroups" class="mini-btn" title="Clear selected groups">Clear</button>
        </div>

        <div>
          <span class="field-label">Quick Views</span>
          <div id="quickViewChips" class="chip-wrap">
            <button type="button" id="btnAllCached" class="filter-chip active" data-view="cached_all">All Cached</button>
            <button type="button" class="filter-chip" data-group="untitled" title="Local filter: Untitled notes">Untitled</button>
            <button type="button" class="filter-chip" data-group="untagged_local" title="Local filter: Untagged notes">Untagged</button>
            <button type="button" class="filter-chip ondemand" data-group="empty_content_only" title="On-demand: scans note contents">Undocumented</button>
            <button type="button" class="filter-chip ondemand" data-group="published_only" title="On-demand: checks public URLs">Published</button>
          </div>
        </div>

        <div>
          <span class="field-label">Groups (On-Demand)</span>
          <div id="groupCats"></div>
        </div>
      </div>
    </section>

    <!-- Section 3: Hierarchical Tag Tree Filter (from anp-08-gallery) -->
    <section id="tagFilterSection" class="side-section tag-section">
      <div class="side-head" data-toggle-section="tagFilterSection">
        <span class="side-title"><span>▾</span> Tag Tree</span>
        <span id="tagFilterBadge" class="side-badge">All</span>
      </div>
      <div class="side-body" style="flex:1;min-height:0;padding-bottom:6px;">
        <div class="side-row">
          <div class="btn-group" role="group" aria-label="Tag filter mode">
            <button type="button" id="btnTagFree" class="mini-btn active" title="Single select">FREE</button>
            <button type="button" id="btnTagOr" class="mini-btn" title="Match any selected tag">OR</button>
            <button type="button" id="btnTagAnd" class="mini-btn" title="Match all selected tags">AND</button>
          </div>
          <div class="btn-group" aria-label="Tag tree actions">
            <button type="button" id="btnExpandTags" class="mini-btn" title="Expand all tag folders">+</button>
            <button type="button" id="btnCollapseTags" class="mini-btn" title="Collapse all tag folders">−</button>
          </div>
          <button type="button" id="btnClearTags" class="mini-btn" title="Clear selected & excluded tags">Clear</button>
        </div>
        <label class="toggle-inline">
          <input id="excludeSubtagsChk" type="checkbox" />
          <span>Exclude child subtags (^tag/)</span>
        </label>
        <input id="tagSearchInput" class="side-input" type="search" placeholder="Filter tags (right-click to exclude)..." />
        <div id="tagTree" class="tag-tree scroll-thin" role="tree" aria-label="Tag filter tree"></div>
      </div>
    </section>
  </aside>

  <main class="main-pane">
    <div class="active-strip">
      <div id="activeChips" class="active-chips"></div>
      <span id="resultCountLabel" style="font-size:11.5px;color:var(--text-muted);white-space:nowrap;">0 notes</span>
    </div>

    <div id="pillGridWrap" class="pill-grid-wrap scroll-thin" aria-label="Horizontally scrollable notes pill grid">
      <div id="pillGrid" class="pill-grid"></div>
      <div id="emptyState" class="empty-state">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" style="opacity:0.55;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <div id="emptyStateText">No notes match your current filters.</div>
        <button type="button" id="emptyResetBtn" class="btn">Reset Filters</button>
      </div>
    </div>
  </main>
</div>

<footer class="footer">
  <div class="footer-group">
    <span id="footerRefreshedWrap"><span id="footerRefreshedLabel">Last refreshed:</span> <strong id="footerRefreshed">Never</strong></span>
    <span>Showing <strong id="footerShowing">0</strong> of <strong id="footerTotal">0</strong></span>
  </div>
  <div class="footer-group">
    <span id="footerSource">Source: <strong>Cached Vault</strong></span>
    <span id="footerTheme">Theme: <strong>Midnight Slate</strong></span>
  </div>
</footer>

<div id="tagPopover" class="tag-popover" role="tooltip">
  <div class="tag-popover-title">Tags</div>
  <div id="tagPopoverList" class="tag-popover-list"></div>
</div>
`;
