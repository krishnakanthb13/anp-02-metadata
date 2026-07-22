/**
 * HTML/CSS/JS Web Embed interface for the Metadata Plugin.
 * Features:
 * - Report Type dropdown matching all 25 report options from insertText
 * - On-demand data fetching (pulls data only when user selects a report option or clicks refresh)
 * - Icon-only toolbar with clean SVG icons, hover tooltips, and no text labels
 * - Heart button redirects to sponsor page
 * - Interactive column sorting on headers
 * - 6 cycling color themes (persisted to localStorage)
 * - IndexedDB cache with TTL expiration, versioning, and cleanup of expired entries
 * - DocumentFragment DOM rendering with precomputed search strings
 */
export function renderMetadataEmbed(app) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Metadata Embed Interface</title>
<style>
  :root {
    --bg-color: #1a1b26;
    --card-bg: #24283b;
    --text-color: #c0caf5;
    --accent-color: #7aa2f7;
    --border-color: #414868;
    --heart-color: #f7768e;
  }

  body.theme-cyber {
    --bg-color: #0d0f18;
    --card-bg: #151928;
    --text-color: #00f0ff;
    --accent-color: #ff007f;
    --border-color: #263354;
    --heart-color: #ff0055;
  }

  body.theme-solarized {
    --bg-color: #fdf6e3;
    --card-bg: #eee8d5;
    --text-color: #657b83;
    --accent-color: #268bd2;
    --border-color: #cbd2c0;
    --heart-color: #dc322f;
  }

  body.theme-emerald {
    --bg-color: #062c24;
    --card-bg: #0b3c32;
    --text-color: #a7f3d0;
    --accent-color: #10b981;
    --border-color: #155e75;
    --heart-color: #f43f5e;
  }

  body.theme-midnight {
    --bg-color: #000000;
    --card-bg: #111111;
    --text-color: #ffffff;
    --accent-color: #3b82f6;
    --border-color: #333333;
    --heart-color: #ef4444;
  }

  body.theme-pastel {
    --bg-color: #fcf4f6;
    --card-bg: #fff0f5;
    --text-color: #4a4e69;
    --accent-color: #9a8c98;
    --border-color: #f2e9e1;
    --heart-color: #e29578;
  }

  html, body {
    height: 100%;
    margin: 0;
    padding: 8px 12px;
    box-sizing: border-box;
    background-color: var(--bg-color);
    color: var(--text-color);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.3s ease;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
    gap: 6px;
    flex-shrink: 0;
  }

  .title-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-grow: 1;
    flex-wrap: wrap;
  }

  .title {
    font-size: 0.95rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }

  select.report-select {
    background: var(--card-bg);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    padding: 5px 8px;
    border-radius: 5px;
    font-size: 0.78rem;
    outline: none;
    cursor: pointer;
    flex-grow: 1;
    max-width: 240px;
    transition: border-color 0.2s ease;
  }

  input.filter-input {
    background: var(--card-bg);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    padding: 5px 8px;
    border-radius: 5px;
    font-size: 0.78rem;
    outline: none;
    width: 120px;
    transition: border-color 0.2s ease;
  }

  select.report-select:hover, select.report-select:focus,
  input.filter-input:hover, input.filter-input:focus {
    border-color: var(--accent-color);
  }

  .controls {
    display: flex;
    gap: 5px;
    align-items: center;
  }

  .icon-btn {
    background: var(--card-bg);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    width: 30px;
    height: 30px;
    padding: 0;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.15s ease, background-color 0.2s ease, border-color 0.2s ease;
  }

  .icon-btn:hover {
    transform: translateY(-1px);
    border-color: var(--accent-color);
    background: rgba(255, 255, 255, 0.05);
  }

  .icon-btn.heart-btn {
    color: var(--heart-color);
  }

  .icon-btn svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .progress-container {
    width: 100%;
    height: 3px;
    background: var(--border-color);
    border-radius: 2px;
    overflow: hidden;
    margin-bottom: 8px;
    flex-shrink: 0;
  }

  .progress-bar {
    height: 100%;
    width: 0%;
    background: var(--accent-color);
    transition: width 0.3s ease;
  }

  .table-container {
    flex-grow: 1;
    overflow-y: auto;
    overflow-x: auto;
    background: var(--card-bg);
    border-radius: 6px;
    border: 1px solid var(--border-color);
  }

  .table-container::-webkit-scrollbar {
    width: 7px;
    height: 7px;
  }
  .table-container::-webkit-scrollbar-track {
    background: var(--card-bg);
  }
  .table-container::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 4px;
  }
  .table-container::-webkit-scrollbar-thumb:hover {
    background: var(--accent-color);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 0.78rem;
  }

  th, td {
    padding: 7px 10px;
    border-bottom: 1px solid var(--border-color);
    word-break: break-word;
  }

  th {
    position: sticky;
    top: 0;
    z-index: 2;
    cursor: pointer;
    user-select: none;
    background: var(--card-bg);
    border-bottom: 2px solid var(--border-color);
    font-size: 0.8rem;
  }

  th:hover {
    color: var(--accent-color);
  }

  .badge {
    display: inline-block;
    padding: 2px 6px;
    font-size: 0.75rem;
    border-radius: 4px;
    background: var(--border-color);
    margin-right: 4px;
  }

  .note-link:focus-visible {
    outline: 2px solid var(--accent-color);
    outline-offset: 2px;
    border-radius: 2px;
  }

  @media (max-width: 480px) {
    select.report-select {
      max-width: 100%;
      width: 100%;
    }
    input.filter-input {
      width: 100%;
    }
    .title {
      font-size: 0.88rem;
    }
  }
</style>
</head>
<body class="theme-dark">

<div class="header">
  <div class="title-group">
    <div class="title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
      Metadata
    </div>
    <select id="reportSelect" class="report-select">
      <option value="both_table">Note Name & Tags (Table)</option>
      <option value="names_only">Note Names Only</option>
      <option value="tags_only">Note Tags Only</option>
      <option value="empty_names_only">Untitled Notes (Table)</option>
      <option value="empty_tags_only">Untagged Notes (Table)</option>
      <option value="empty_content_only">Undocumented Notes (w/Hidden-task/s)</option>
      <option value="published_only">Published Notes (Table)</option>
      <option value="archived">Archived - Grouped-folders</option>
      <option value="vault">Vault Notes - Grouped-folders</option>
      <option value="deleted">Deleted Notes - Grouped-folders</option>
      <option value="plugin">Active plugin notes - Grouped-folders</option>
      <option value="taskLists">Task Lists - Notes-having-tasks</option>
      <option value="untagged">Un-tagged - Notes-untagged</option>
      <option value="created">Created by me - Shared-notes</option>
      <option value="public">Shared publicly - Shared-notes</option>
      <option value="shared">Shared notes - Shared-notes</option>
      <option value="shareReceived">Notes shared with me - Shared-notes</option>
      <option value="notCreated">Notes not created by me - Shared-notes</option>
      <option value="shareSent">Notes I shared with others - Shared-notes</option>
      <option value="thisWeek">This week - Created-date</option>
      <option value="today">Today - Created-date</option>
      <option value="saving">Notes Saving - Low-level-queries</option>
      <option value="stale">Notes Downloading - Low-level-queries</option>
      <option value="indexing">Notes Indexing - Low-level-queries</option>
      <option value="raw_data">Raw data</option>
    </select>
    <input type="text" id="filterInput" class="filter-input" placeholder="Filter items..." />
  </div>
  
  <div class="controls">
    <button id="themeBtn" class="icon-btn" title="Cycle Theme">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
    </button>
    
    <button id="heartBtn" class="icon-btn heart-btn" title="Open Sponsor Page">
      <svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
    </button>

    <button id="refreshBtn" class="icon-btn" title="Fetch / Refresh Report Data">
      <svg viewBox="0 0 24 24"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
    </button>

    <button id="saveBtn" class="icon-btn" title="Save Table to Active Note">
      <svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
    </button>
  </div>
</div>

<div class="progress-container">
  <div id="progressBar" class="progress-bar"></div>
</div>

<div class="table-container">
  <table id="metadataTable">
    <thead>
      <tr>
        <th id="thName">Note / Item ⇕</th>
        <th id="thTags">Tags / Detail ⇕</th>
      </tr>
    </thead>
    <tbody id="tableBody">
      <tr><td colspan="2" style="text-align:center; padding: 24px;">Select a Report Option or click Refresh to fetch data on-demand.</td></tr>
    </tbody>
  </table>
</div>

<script>
  const themes = ['theme-dark', 'theme-cyber', 'theme-solarized', 'theme-emerald', 'theme-midnight', 'theme-pastel'];
  let currentThemeIdx = 0;
  let notesData = [];
  let sortDir = { name: 1, tags: 1 };

  const savedTheme = localStorage.getItem('metadata_plugin_theme') || 'theme-dark';
  currentThemeIdx = themes.indexOf(savedTheme);
  if (currentThemeIdx === -1) currentThemeIdx = 0;
  document.body.className = themes[currentThemeIdx];

  document.getElementById('themeBtn').addEventListener('click', () => {
    document.body.classList.remove(themes[currentThemeIdx]);
    currentThemeIdx = (currentThemeIdx + 1) % themes.length;
    document.body.classList.add(themes[currentThemeIdx]);
    localStorage.setItem('metadata_plugin_theme', themes[currentThemeIdx]);
  });

  document.getElementById('heartBtn').addEventListener('click', () => {
    if (window.callAmplenotePlugin) {
      window.callAmplenotePlugin('navigateNote', { url: 'https://krishnakanthb13.github.io/S/' }).catch(() => {
        window.open('https://krishnakanthb13.github.io/S/', '_blank');
      });
    }
  });

  document.getElementById('filterInput').addEventListener('input', () => {
    renderRows();
  });

  document.getElementById('thName').addEventListener('click', () => sortTable('name'));
  document.getElementById('thTags').addEventListener('click', () => sortTable('tags'));

  function sortTable(key) {
    sortDir[key] *= -1;
    notesData.sort((a, b) => {
      const valA = String(a[key] || '');
      const valB = String(b[key] || '');
      return valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' }) * sortDir[key];
    });
    renderRows();
  }

  function setNotesData(data) {
    notesData = (data || []).map(n => ({
      ...n,
      _searchStr: (String(n.name || '') + ' ' + (Array.isArray(n.tags) ? n.tags.join(' ') : String(n.tags || ''))).toLowerCase()
    }));
  }

  function updateProgressBar(percentage) {
    const pb = document.getElementById('progressBar');
    if (pb) pb.style.width = percentage + '%';
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('.note-link');
    if (link) {
      e.preventDefault();
      const uuid = link.getAttribute('data-note-uuid');
      if (uuid && window.callAmplenotePlugin) {
        window.callAmplenotePlugin('navigateNote', { uuid }).catch(console.error);
      } else {
        const url = link.getAttribute('data-note-url');
        if (url && window.callAmplenotePlugin) {
          window.callAmplenotePlugin('navigateNote', { url }).catch(console.error);
        }
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    const link = e.target.closest('.note-link');
    if (link && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      link.click();
    }
  });

  function renderRows() {
    const tbody = document.getElementById('tableBody');
    const query = (document.getElementById('filterInput').value || '').toLowerCase().trim();
    
    let filtered = notesData;
    if (query) {
      filtered = notesData.filter(n => n._searchStr ? n._searchStr.includes(query) : true);
    }

    if (!filtered.length) {
      tbody.replaceChildren();
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 2;
      td.style.textAlign = 'center';
      td.style.padding = '20px';
      td.textContent = 'No entries match your search.';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach(n => {
      const tr = document.createElement('tr');
      const tdName = document.createElement('td');
      const tdTags = document.createElement('td');
      
      const displayName = n.name || 'Untitled Note';
      if (n.uuid) {
        const span = document.createElement('span');
        span.className = 'note-link';
        span.setAttribute('data-note-uuid', n.uuid);
        span.setAttribute('role', 'button');
        span.setAttribute('tabindex', '0');
        span.style.cssText = 'color:var(--accent-color);cursor:pointer;font-weight:600;text-decoration:none;';
        span.textContent = displayName;
        tdName.appendChild(span);
      } else {
        const strong = document.createElement('strong');
        strong.textContent = displayName;
        tdName.appendChild(strong);
      }

      if (Array.isArray(n.tags)) {
        n.tags.forEach(t => {
          const badge = document.createElement('span');
          badge.className = 'badge';
          badge.textContent = '#' + t;
          tdTags.appendChild(badge);
        });
      } else if (n.tags) {
        tdTags.textContent = String(n.tags);
      }

      tr.appendChild(tdName);
      tr.appendChild(tdTags);
      fragment.appendChild(tr);
    });

    tbody.replaceChildren(fragment);
  }

  // IndexedDB Cache with Expiration & Automatic Cleanup
  let db;
  const dbReq = indexedDB.open('localindex_db', 2);
  dbReq.onupgradeneeded = (e) => {
    db = e.target.result;
    if (!db.objectStoreNames.contains('reports')) {
      db.createObjectStore('reports', { keyPath: 'format' });
    }
  };
  dbReq.onsuccess = (e) => {
    db = e.target.result;
    loadCacheForCurrentFormat();
  };

  function loadCacheForCurrentFormat() {
    if (!db || !db.objectStoreNames.contains('reports')) {
      triggerRefresh();
      return;
    }
    const selectedFormat = document.getElementById('reportSelect').value;
    try {
      const tx = db.transaction('reports', 'readonly');
      const store = tx.objectStore('reports');
      const req = store.get(selectedFormat);
      req.onsuccess = () => {
        if (req.result && req.result.data && req.result.data.length) {
          const age = Date.now() - (req.result.timestamp || 0);
          const isExpired = age > 86400000; // 24h TTL
          const isWrongVersion = req.result.version !== 1;
          
          if (!isExpired && !isWrongVersion) {
            updateProgressBar(40);
            setNotesData(req.result.data);
            updateProgressBar(80);
            renderRows();
            updateProgressBar(100);
          } else {
            // Delete expired entry from storage
            deleteCacheEntry(selectedFormat);
            triggerRefresh();
          }
        } else {
          triggerRefresh();
        }
      };
      req.onerror = () => triggerRefresh();
    } catch (err) {
      console.warn('IDB Load Error:', err);
      triggerRefresh();
    }
  }

  function deleteCacheEntry(format) {
    if (!db || !db.objectStoreNames.contains('reports')) return;
    try {
      const tx = db.transaction('reports', 'readwrite');
      const store = tx.objectStore('reports');
      store.delete(format);
    } catch (err) {
      console.warn('IDB Delete Error:', err);
    }
  }

  function saveCache(format, data) {
    if (!db || !db.objectStoreNames.contains('reports')) return;
    try {
      const tx = db.transaction('reports', 'readwrite');
      const store = tx.objectStore('reports');
      store.put({ 
        format, 
        data,
        timestamp: Date.now(),
        version: 1
      });
    } catch (err) {
      console.warn('IDB Save Error:', err);
    }
  }

  function triggerRefresh() {
    const selectedFormat = document.getElementById('reportSelect').value;
    updateProgressBar(20);
    if (window.callAmplenotePlugin) {
      updateProgressBar(50);
      window.callAmplenotePlugin('refreshNotes', { insertFormat: selectedFormat }).then((res) => {
        if (res && res.notes) {
          updateProgressBar(75);
          setNotesData(res.notes);
          saveCache(selectedFormat, res.notes);
          updateProgressBar(90);
          renderRows();
          updateProgressBar(100);
        }
      }).catch((err) => {
        console.error(err);
        updateProgressBar(0);
      });
    }
  }

  document.getElementById('reportSelect').addEventListener('change', loadCacheForCurrentFormat);
  document.getElementById('refreshBtn').addEventListener('click', triggerRefresh);

  setTimeout(() => {
    if (!notesData.length) {
      triggerRefresh();
    }
  }, 300);

  document.getElementById('saveBtn').addEventListener('click', () => {
    if (window.callAmplenotePlugin) {
      window.callAmplenotePlugin('saveToNote', notesData);
    }
  });
</script>
</body>
</html>
`;
}
