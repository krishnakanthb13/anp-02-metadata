/**
 * CSS styles for the Metadata Dashboard embed (8 themes, layout, sidebar, pill grid, modals, responsive).
 */
export const EMBED_STYLES = `
  /* 8 curated themes: 4 Light + 4 Dark */
  :root, [data-theme="midnight"] {
    --bg-primary: #0f172a;
    --bg-secondary: #1e293b;
    --bg-elevated: #273549;
    --bg-pill: #1a2538;
    --bg-pill-hover: #24334d;
    --text-primary: #e2e8f0;
    --text-muted: #94a3b8;
    --accent: #60a5fa;
    --accent-soft: rgba(96, 165, 250, 0.16);
    --accent-contrast: #0f172a;
    --border: #334155;
    --warn-bg: rgba(251, 191, 36, 0.14);
    --warn-text: #fde68a;
    --warn-border: rgba(251, 191, 36, 0.4);
    --shadow: rgba(0, 0, 0, 0.45);
  }
  [data-theme="nord"] {
    --bg-primary: #2e3440;
    --bg-secondary: #3b4252;
    --bg-elevated: #434c5e;
    --bg-pill: #353c4a;
    --bg-pill-hover: #434c5e;
    --text-primary: #eceff4;
    --text-muted: #a3b1c6;
    --accent: #88c0d0;
    --accent-soft: rgba(136, 192, 208, 0.18);
    --accent-contrast: #2e3440;
    --border: #4c566a;
    --warn-bg: rgba(235, 203, 139, 0.15);
    --warn-text: #ebcb8b;
    --warn-border: rgba(235, 203, 139, 0.42);
    --shadow: rgba(0, 0, 0, 0.4);
  }
  [data-theme="dracula"] {
    --bg-primary: #1e1f29;
    --bg-secondary: #282a36;
    --bg-elevated: #343746;
    --bg-pill: #242632;
    --bg-pill-hover: #343746;
    --text-primary: #f8f8f2;
    --text-muted: #a2a9c4;
    --accent: #bd93f9;
    --accent-soft: rgba(189, 147, 249, 0.18);
    --accent-contrast: #1e1f29;
    --border: #44475a;
    --warn-bg: rgba(241, 250, 140, 0.12);
    --warn-text: #f1fa8c;
    --warn-border: rgba(241, 250, 140, 0.38);
    --shadow: rgba(0, 0, 0, 0.5);
  }
  [data-theme="emerald"] {
    --bg-primary: #06211b;
    --bg-secondary: #0b2f27;
    --bg-elevated: #124237;
    --bg-pill: #0a2922;
    --bg-pill-hover: #134035;
    --text-primary: #d1fae5;
    --text-muted: #6ee7b7;
    --accent: #10b981;
    --accent-soft: rgba(16, 185, 129, 0.2);
    --accent-contrast: #04211a;
    --border: #175245;
    --warn-bg: rgba(251, 191, 36, 0.14);
    --warn-text: #fde68a;
    --warn-border: rgba(251, 191, 36, 0.4);
    --shadow: rgba(0, 0, 0, 0.48);
  }
  [data-theme="light"] {
    --bg-primary: #f8fafc;
    --bg-secondary: #ffffff;
    --bg-elevated: #f1f5f9;
    --bg-pill: #ffffff;
    --bg-pill-hover: #eef2f6;
    --text-primary: #0f172a;
    --text-muted: #64748b;
    --accent: #2563eb;
    --accent-soft: rgba(37, 99, 235, 0.1);
    --accent-contrast: #ffffff;
    --border: #e2e8f0;
    --warn-bg: #fffbeb;
    --warn-text: #92400e;
    --warn-border: #fcd34d;
    --shadow: rgba(15, 23, 42, 0.12);
  }
  [data-theme="sepia"] {
    --bg-primary: #f4ecd8;
    --bg-secondary: #fbf5e6;
    --bg-elevated: #ebe0c6;
    --bg-pill: #fcf8ee;
    --bg-pill-hover: #efe4ca;
    --text-primary: #3b2f20;
    --text-muted: #78664e;
    --accent: #a16207;
    --accent-soft: rgba(161, 98, 7, 0.12);
    --accent-contrast: #fffdf7;
    --border: #d9cbb0;
    --warn-bg: #fef3c7;
    --warn-text: #78350f;
    --warn-border: #d97706;
    --shadow: rgba(59, 47, 32, 0.14);
  }
  [data-theme="matcha"] {
    --bg-primary: #eff5ee;
    --bg-secondary: #f9fcf8;
    --bg-elevated: #e0ecde;
    --bg-pill: #ffffff;
    --bg-pill-hover: #e5f0e3;
    --text-primary: #1f3322;
    --text-muted: #527057;
    --accent: #3d7a47;
    --accent-soft: rgba(61, 122, 71, 0.12);
    --accent-contrast: #ffffff;
    --border: #c9dcc6;
    --warn-bg: #fefce8;
    --warn-text: #713f12;
    --warn-border: #ca8a04;
    --shadow: rgba(31, 51, 34, 0.12);
  }
  [data-theme="nord-light"] {
    --bg-primary: #eceff4;
    --bg-secondary: #f7f9fc;
    --bg-elevated: #e5e9f0;
    --bg-pill: #ffffff;
    --bg-pill-hover: #e5e9f0;
    --text-primary: #2e3440;
    --text-muted: #5c677d;
    --accent: #5e81ac;
    --accent-soft: rgba(94, 129, 172, 0.14);
    --accent-contrast: #ffffff;
    --border: #d8dee9;
    --warn-bg: #fef9c3;
    --warn-text: #854d0e;
    --warn-border: #eab308;
    --shadow: rgba(46, 52, 64, 0.14);
  }

  :root {
    --ctrl-h: 30px;
    --chip-h: 24px;
    --mini-h: 22px;
    --pill-h: 30px;
    --topbar-h: 44px;
    --footer-h: 30px;
    --sidebar-w: 268px;
    --radius-sm: 5px;
    --radius-md: 7px;
    --radius-lg: 10px;
    --radius-pill: 999px;
  }

  * { box-sizing: border-box; }

  html, body {
    height: 100%;
    margin: 0;
    padding: 0;
    background: var(--bg-primary);
    color: var(--text-primary);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    line-height: 1.35;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* Custom scrollbars */
  .scroll-thin::-webkit-scrollbar { width: 7px; height: 8px; }
  .scroll-thin::-webkit-scrollbar-track { background: transparent; }
  .scroll-thin::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }
  .scroll-thin::-webkit-scrollbar-thumb:hover { background: var(--accent); }

  /* Header Toolbar — precision chrome */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: var(--topbar-h);
    padding: 6px 14px;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border);
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.03) inset;
    flex-shrink: 0;
    z-index: 20;
  }
  .topbar-left, .topbar-right {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .topbar-divider {
    width: 1px;
    height: 18px;
    background: var(--border);
    margin: 0 2px;
    flex-shrink: 0;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: var(--ctrl-h);
    font-weight: 700;
    font-size: 13.5px;
    letter-spacing: -0.015em;
    white-space: nowrap;
    padding: 0 2px;
  }
  .mode-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 22px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.01em;
    padding: 0 8px;
    border-radius: 6px;
    background: var(--accent-soft);
    color: var(--accent);
    border: 1px solid transparent;
    white-space: nowrap;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .mode-pill::before {
    content: "";
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.9;
  }
  .mode-pill.is-ondemand {
    background: var(--warn-bg);
    color: var(--warn-text);
    border-color: var(--warn-border);
  }

  .btn, .icon-btn {
    background: var(--bg-elevated);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    font-family: inherit;
    line-height: 1;
    transition: background-color 0.14s ease, border-color 0.14s ease;
  }
  .btn { padding: 0 10px; height: var(--ctrl-h); }
  .icon-btn { width: var(--ctrl-h); height: var(--ctrl-h); padding: 0; flex-shrink: 0; }
  .btn:hover, .icon-btn:hover {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .btn:disabled, .icon-btn:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .btn:focus-visible, .icon-btn:focus-visible, .pill-icon-btn:focus-visible,
  .filter-chip:focus-visible, .mini-btn:focus-visible, .op-btn:focus-visible,
  .pill-title:focus-visible, .side-head:focus-visible, .tree-row:focus-visible,
  .tree-row .caret:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .btn.active {
    background: var(--accent);
    color: var(--accent-contrast);
    border-color: var(--accent);
    font-weight: 600;
  }
  .btn svg, .icon-btn svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex-shrink: 0;
  }

  @keyframes themeSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .icon-btn.spinning svg {
    animation: themeSpin 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes spinLoop {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .is-loading svg {
    animation: spinLoop 0.9s linear infinite;
  }

  select.compact-select {
    background: var(--bg-elevated);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    height: var(--ctrl-h);
    padding: 0 8px;
    font-size: 12px;
    font-family: inherit;
    outline: none;
    cursor: pointer;
    flex-shrink: 0;
  }
  select.compact-select:hover, select.compact-select:focus {
    border-color: var(--accent);
  }

  /* Dropdown Menus (Save & Download) */
  .menu-wrap { position: relative; display: inline-flex; }
  .dropdown-menu {
    display: none;
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    min-width: 195px;
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: 9px;
    box-shadow: 0 10px 28px var(--shadow);
    padding: 5px;
    z-index: 60;
    flex-direction: column;
    gap: 2px;
  }
  .dropdown-menu.open { display: flex; }
  .menu-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    padding: 4px 8px 2px;
  }
  .menu-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    text-align: left;
    background: transparent;
    color: var(--text-primary);
    border: none;
    border-radius: 6px;
    padding: 7px 9px;
    font-size: 12px;
    font-family: inherit;
    cursor: pointer;
  }
  .menu-item:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .menu-item .ext {
    font-size: 10px;
    color: var(--text-muted);
    font-weight: 600;
  }
  .menu-sep {
    height: 1px;
    background: var(--border);
    margin: 3px 4px;
  }

  /* Progress bar */
  .progress-wrap {
    height: 3px;
    width: 100%;
    background: var(--border);
    flex-shrink: 0;
    overflow: hidden;
  }
  .progress-bar {
    height: 100%;
    width: 0%;
    background: var(--accent);
    transition: width 0.25s ease;
  }

  /* Workspace */
  .workspace {
    display: flex;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    position: relative;
  }

  /* Left Filter Sidebar */
  .sidebar-backdrop {
    display: none;
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 25;
  }
  .sidebar-backdrop.visible { display: block; }

  .sidebar {
    width: var(--sidebar-w);
    min-width: var(--sidebar-w);
    max-width: var(--sidebar-w);
    background: var(--bg-secondary);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    overflow-x: hidden;
    flex-shrink: 0;
    z-index: 30;
  }
  .sidebar.hidden { display: none; }

  .side-section {
    border-bottom: 1px solid var(--border);
    display: flex;
    flex-direction: column;
  }
  .side-section.is-collapsed .side-body { display: none; }
  .side-section.tag-section {
    flex: 1;
    min-height: 180px;
    border-bottom: none;
  }
  .side-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    height: 36px;
    padding: 0 12px;
    background: var(--bg-secondary);
    color: inherit;
    border: 0;
    border-bottom: 1px solid transparent;
    font: inherit;
    text-align: left;
    cursor: pointer;
    user-select: none;
    position: sticky;
    top: 0;
    z-index: 2;
  }
  .side-section:not(.is-collapsed) .side-head {
    border-bottom-color: var(--border);
  }
  .side-head:hover { background: var(--bg-elevated); }
  .side-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    line-height: 1;
  }
  .side-badge {
    display: inline-flex;
    align-items: center;
    height: 20px;
    font-size: 10px;
    font-weight: 600;
    padding: 0 7px;
    border-radius: var(--radius-pill);
    background: var(--bg-elevated);
    color: var(--text-muted);
    line-height: 1;
    white-space: nowrap;
  }
  .side-badge.has-active {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .side-body {
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .field-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    margin-bottom: 4px;
    display: block;
    line-height: 1.2;
  }
  .side-input {
    width: 100%;
    height: var(--ctrl-h);
    background: var(--bg-primary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 0 9px;
    font-size: 12px;
    font-family: inherit;
    outline: none;
  }
  .side-input:focus { border-color: var(--accent); }

  .side-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  /* Precision Segmented Control (FREE / OR / AND) */
  .btn-group {
    display: inline-flex;
    align-items: center;
    gap: 1px;
    padding: 2px;
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: 6px;
  }
  .btn-group .mini-btn {
    border: none;
    background: transparent;
    color: var(--text-muted);
    height: 18px;
    padding: 0 7px;
    border-radius: 4px;
    letter-spacing: 0.03em;
  }
  .btn-group .mini-btn:hover {
    color: var(--text-primary);
    background: var(--bg-elevated);
  }
  .btn-group .mini-btn.active {
    background: var(--accent);
    color: var(--accent-contrast);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  }
  .mini-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--mini-h);
    padding: 0 8px;
    font-size: 10px;
    font-weight: 600;
    line-height: 1;
    border-radius: 5px;
    background: var(--bg-elevated);
    color: var(--text-muted);
    border: 1px solid var(--border);
    cursor: pointer;
    font-family: inherit;
    white-space: nowrap;
  }
  .mini-btn:hover { border-color: var(--accent); color: var(--text-primary); }
  .mini-btn.active {
    background: var(--accent);
    color: var(--accent-contrast);
    border-color: var(--accent);
    font-weight: 700;
  }

  .chip-wrap {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5px;
  }
  .filter-chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    width: 100%;
    min-width: 0;
    height: var(--chip-h);
    padding: 0 8px;
    border-radius: 6px;
    background: var(--bg-primary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    font-size: 11px;
    font-weight: 500;
    line-height: 1;
    font-family: inherit;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: border-color 0.12s ease, background-color 0.12s ease;
  }
  .filter-chip:hover {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
  }
  .filter-chip.active {
    background: var(--accent);
    color: var(--accent-contrast);
    border-color: var(--accent);
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16);
  }
  .filter-chip.ondemand::after {
    content: "↻";
    font-size: 10px;
    opacity: 0.75;
  }

  .group-cat-label {
    font-size: 10px;
    font-weight: 600;
    color: var(--text-muted);
    margin-top: 6px;
    margin-bottom: 3px;
    line-height: 1.2;
  }
  .group-cat-label:first-child { margin-top: 0; }
  .toggle-inline {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: var(--mini-h);
    font-size: 11px;
    color: var(--text-muted);
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
  }
  .toggle-inline input { margin: 0; }
  .op-row {
    display: flex;
    flex-wrap: nowrap;
    gap: 3px;
  }
  .op-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--mini-h);
    padding: 0 6px;
    background: var(--bg-elevated);
    color: var(--text-muted);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    font-size: 10px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    white-space: nowrap;
  }
  .op-btn:hover { border-color: var(--accent); color: var(--accent); }

  /* Tag Tree (from anp-08-gallery) */
  .tag-tree {
    flex: 1;
    min-height: 120px;
    overflow-y: auto;
    padding: 2px 2px 6px;
  }
  .tree-row {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 7px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    user-select: none;
    color: var(--text-primary);
    font-size: 12px;
  }
  .tree-row:hover { background: var(--bg-elevated); }
  .tree-row:focus-visible { outline-offset: -2px; }
  .tree-row.selected {
    background: var(--accent);
    color: var(--accent-contrast);
    font-weight: 600;
  }
  .tree-row.selected .count {
    background: rgba(255, 255, 255, 0.22);
    color: inherit;
    opacity: 1;
  }
  .tree-row .caret {
    width: 14px;
    text-align: center;
    font-size: 10px;
    opacity: 0.75;
    flex-shrink: 0;
  }
  .tree-row .label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tree-row .count {
    display: inline-flex;
    align-items: center;
    height: 18px;
    font-size: 10px;
    opacity: 0.85;
    padding: 0 6px;
    border-radius: var(--radius-pill);
    background: rgba(128, 128, 128, 0.18);
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }

  /* Main Workspace & Horizontally Scrollable Multi-Row, Multi-Column Pill Grid */
  .main-pane {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 8px 10px;
    gap: 6px;
  }
  .active-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 26px;
    padding: 0 2px;
    flex-shrink: 0;
  }
  .active-chips {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .active-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: var(--chip-h);
    padding: 0 8px;
    font-size: 11px;
    line-height: 1;
    border-radius: var(--radius-pill);
    background: var(--accent-soft);
    color: var(--accent);
    border: 1px solid transparent;
    white-space: nowrap;
  }
  .active-pill button {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    padding: 0;
    font-size: 12px;
    line-height: 1;
    opacity: 0.8;
  }
  .active-pill button:hover { opacity: 1; }

  .pill-grid-wrap {
    flex: 1;
    min-height: 0;
    overflow-x: auto;
    overflow-y: hidden;
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px;
    position: relative;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06) inset;
  }
  .pill-grid {
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: repeat(auto-fill, 30px);
    grid-auto-columns: minmax(205px, 255px);
    gap: 5px;
    height: 100%;
    align-content: start;
    width: max-content;
    min-width: 100%;
  }

  /* Disable transitions briefly during theme switch for instant repaint */
  html.theme-switching,
  html.theme-switching *,
  html.theme-switching *::before,
  html.theme-switching *::after {
    transition: none !important;
  }

  /* Reduced motion accessibility (#6) */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  /* Offline banner (#4) */
  .offline-banner {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 14px;
    background: var(--warn-bg);
    color: var(--warn-text);
    border-bottom: 1px solid var(--warn-border);
    font-size: 11.5px;
    font-weight: 500;
    flex-shrink: 0;
  }
  .offline-banner.visible { display: flex; }

  /* Exclude states for Groups & Tags (#8) */
  .filter-chip.is-excluded {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.45);
    border-style: dashed;
    text-decoration: line-through;
  }
  .tree-row.is-excluded {
    background: rgba(239, 68, 68, 0.12);
    color: #f87171;
    text-decoration: line-through;
  }
  .active-pill.is-excluded {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.35);
  }

  /* Shortcuts Help Modal (#1) */
  .shortcuts-grid {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px 14px;
    text-align: left;
    margin-top: 4px;
  }
  .shortcut-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11.5px;
    color: var(--text-muted);
    padding: 3px 0;
    border-bottom: 1px solid var(--border);
  }
  kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 20px;
    padding: 0 5px;
    border-radius: 4px;
    background: var(--bg-primary);
    border: 1px solid var(--border);
    color: var(--text-primary);
    font-size: 10px;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .note-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
    height: 30px;
    padding: 0 4px 0 9px;
    border-radius: 6px;
    background: var(--bg-pill);
    border: 1px solid var(--border);
    color: var(--text-primary);
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
    contain: layout style paint;
    content-visibility: auto;
    contain-intrinsic-size: 225px 30px;
    min-width: 0;
  }
  .note-pill:hover {
    border-color: var(--accent);
    background: var(--bg-pill-hover);
  }
  .pill-title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 11.5px;
    font-weight: 500;
    letter-spacing: -0.005em;
    cursor: pointer;
    background: transparent;
    border: none;
    padding: 0;
    color: inherit;
    font-family: inherit;
    text-align: left;
  }
  .pill-actions {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
    opacity: 0.72;
  }
  .note-pill:hover .pill-actions,
  .note-pill:focus-within .pill-actions {
    opacity: 1;
  }
  .pill-icon-btn {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: all 0.14s ease;
  }
  .pill-icon-btn:hover {
    color: var(--accent);
    background: var(--accent-soft);
    border-color: var(--accent);
  }
  .pill-icon-btn.has-tags { color: var(--accent); }
  .pill-icon-btn svg {
    width: 13px;
    height: 13px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .empty-state {
    position: absolute;
    inset: 0;
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--text-muted);
    text-align: center;
    padding: 24px;
  }
  .empty-state.visible { display: flex; }

  /* Floating Tag Hover Popover */
  .tag-popover {
    position: fixed;
    z-index: 90;
    pointer-events: none;
    display: none;
    max-width: 260px;
    background: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 7px 9px;
    box-shadow: 0 8px 24px var(--shadow);
    font-size: 11px;
  }
  .tag-popover.visible { display: block; }
  .tag-popover-title {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    margin-bottom: 4px;
  }
  .tag-popover-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .tag-badge {
    display: inline-block;
    padding: 2px 6px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 10.5px;
    font-weight: 500;
  }

  /* Centered Blurred Modal Notice for Refresh / On-Demand Scans */
  .work-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 120;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .work-modal-backdrop.visible { display: flex; }

  .work-notice {
    width: 100%;
    max-width: 410px;
    background: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px 22px 18px;
    box-shadow: 0 20px 50px var(--shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 12px;
  }
  .work-notice-icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 20px;
    font-weight: 700;
  }
  .work-notice.is-error .work-notice-icon-wrap {
    background: rgba(239, 68, 68, 0.16);
    color: #ef4444;
  }
  .work-notice.is-done .work-notice-icon-wrap {
    background: rgba(16, 185, 129, 0.16);
    color: #10b981;
  }
  .work-notice-spinner {
    width: 22px;
    height: 22px;
    border: 2.5px solid var(--border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spinLoop 0.8s linear infinite;
  }
  .work-notice-title {
    font-size: 15px;
    font-weight: 700;
    color: var(--text-primary);
  }
  .work-notice-msg {
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.45;
  }
  .work-stats {
    width: 100%;
    display: none;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    margin-top: 2px;
  }
  .work-stats.visible { display: grid; }
  .work-stat-card {
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px 10px;
    text-align: left;
  }
  .work-stat-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    font-weight: 600;
  }
  .work-stat-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--text-primary);
    margin-top: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .work-notice-actions {
    width: 100%;
    display: none;
    justify-content: center;
    margin-top: 4px;
  }
  .work-notice-actions.visible { display: flex; }
  .work-ok-btn {
    min-width: 112px;
    height: 34px;
    padding: 0 20px;
    border-radius: 8px;
    border: 1px solid var(--accent);
    background: var(--accent);
    color: var(--accent-contrast);
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
  }
  .work-ok-btn:hover { opacity: 0.92; }

  /* Footer */
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--footer-h);
    padding: 4px 14px;
    background: var(--bg-secondary);
    border-top: 1px solid var(--border);
    font-size: 11px;
    line-height: 1;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .footer-group {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .footer strong { color: var(--text-primary); font-weight: 600; }

  @media (max-width: 760px) {
    .topbar { flex-wrap: wrap; padding: 6px 8px; }
    .sidebar {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      box-shadow: 4px 0 20px var(--shadow);
    }
    .pill-grid {
      grid-auto-columns: minmax(195px, 240px);
    }
  }
`;
