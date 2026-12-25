/**
 * Client-side DOM helpers, notices, themes, pill grid rendering, popover, chips, exports, prefs, shortcuts, and boot.
 */
export const EMBED_SCRIPT_UI = `    // ── Helpers ──
    function formatTimestamp(ts) {
      if (!ts) return "Never";
      try {
        return new Date(ts).toLocaleString(undefined, {
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
      } catch {
        return String(ts);
      }
    }

    function normalizeNotes(arr) {
      if (!Array.isArray(arr)) return [];
      return arr.map(n => ({
        uuid: n.uuid || "",
        name: (n.name && String(n.name).trim()) ? String(n.name).trim() : "Untitled Note",
        tags: Array.isArray(n.tags) ? n.tags.filter(Boolean) : [],
        publicURL: n.publicURL || ""
      }));
    }

    function setProgress(pct) {
      const el = document.getElementById("progressBar");
      if (el) el.style.width = Math.max(0, Math.min(100, pct)) + "%";
    }

    function debounce(fn, waitMs) {
      let timer = null;
      return function(...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), waitMs);
      };
    }

    function countUniqueTags(notes) {
      const s = new Set();
      (notes || []).forEach(n => (n.tags || []).forEach(t => s.add(t)));
      return s.size;
    }

    function showNotice(title, message, options = {}) {
      const backdrop = document.getElementById("workModalBackdrop");
      const box = document.getElementById("workNotice");
      const spinner = document.getElementById("workNoticeSpinner");
      const statusIcon = document.getElementById("workNoticeStatusIcon");
      const tEl = document.getElementById("workNoticeTitle");
      const mEl = document.getElementById("workNoticeMsg");
      const statsEl = document.getElementById("workStats");
      const actionsEl = document.getElementById("workNoticeActions");
      const okBtn = document.getElementById("workNoticeOk");
      if (noticeTimer) { clearTimeout(noticeTimer); noticeTimer = null; }

      tEl.textContent = title;
      mEl.textContent = message;

      const isDone = options.state === "done";
      const isError = options.state === "error";
      box.classList.toggle("is-done", isDone);
      box.classList.toggle("is-error", isError);

      if (isDone || isError || options.spinner === false) {
        spinner.style.display = "none";
        statusIcon.style.display = "inline";
        statusIcon.textContent = isError ? "!" : "✓";
      } else {
        spinner.style.display = "block";
        statusIcon.style.display = "none";
      }

      if (Array.isArray(options.stats) && options.stats.length) {
        statsEl.replaceChildren();
        options.stats.forEach(st => {
          const card = document.createElement("div");
          card.className = "work-stat-card";
          const lbl = document.createElement("div");
          lbl.className = "work-stat-label";
          lbl.textContent = st.label;
          const val = document.createElement("div");
          val.className = "work-stat-value";
          val.textContent = String(st.value);
          val.title = String(st.value);
          card.append(lbl, val);
          statsEl.appendChild(card);
        });
        statsEl.classList.add("visible");
      } else {
        statsEl.classList.remove("visible");
      }

      const showOk = Boolean(options.showOk || isDone || isError);
      actionsEl.classList.toggle("visible", showOk);
      backdrop.classList.add("visible");
      if (showOk && okBtn) {
        setTimeout(() => okBtn.focus(), 20);
      }
    }

    function hideNotice() {
      const backdrop = document.getElementById("workModalBackdrop");
      if (backdrop) backdrop.classList.remove("visible");
    }

    document.getElementById("workNoticeOk").addEventListener("click", hideNotice);
    document.addEventListener("keydown", e => {
      const backdrop = document.getElementById("workModalBackdrop");
      const actionsEl = document.getElementById("workNoticeActions");
      if (backdrop.classList.contains("visible") && actionsEl.classList.contains("visible") && (e.key === "Escape" || e.key === "Enter")) {
        e.preventDefault();
        hideNotice();
      }
    });

    // ── Theme (4 Light + 4 Dark) — instant switch via theme-switching class ──
    function applyTheme(idx, spin = false) {
      state.themeIdx = ((idx % THEMES.length) + THEMES.length) % THEMES.length;
      const theme = THEMES[state.themeIdx];
      const root = document.documentElement;
      root.classList.add("theme-switching");
      root.setAttribute("data-theme", theme.id);
      const btn = document.getElementById("themeBtn");
      if (btn) {
        btn.title = "Theme: " + theme.icon + " " + theme.name + " (" + theme.type + ") — Click to cycle";
        if (spin) {
          btn.classList.remove("spinning");
          void btn.offsetWidth;
          btn.classList.add("spinning");
        }
      }
      const ft = document.getElementById("footerTheme");
      if (ft) {
        ft.textContent = "Theme: ";
        const strong = document.createElement("strong");
        strong.textContent = theme.icon + " " + theme.name;
        ft.appendChild(strong);
      }
      try { localStorage.setItem(CACHE_KEY_THEME, theme.id); } catch (err) { console.warn("[Metadata] Failed to persist theme preference:", err); }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => root.classList.remove("theme-switching"));
      });
    }

    (function initTheme() {
      try {
        const saved = localStorage.getItem(CACHE_KEY_THEME);
        const found = THEMES.findIndex(t => t.id === saved);
        applyTheme(found >= 0 ? found : 4, false);
      } catch (err) {
        console.warn("[Metadata] Failed to load theme preference:", err);
        applyTheme(4, false);
      }
    })();

    document.getElementById("themeBtn").addEventListener("click", () => {
      applyTheme(state.themeIdx + 1, true);
    });

    // ── Sidebar Toggle & Collapsible Sections ──
    function syncSidebar() {
      const sb = document.getElementById("sidebar");
      const bd = document.getElementById("sidebarBackdrop");
      sb.classList.toggle("hidden", !state.sidebarOpen);
      bd.classList.toggle("visible", state.sidebarOpen && window.innerWidth <= 760);
    }
    syncSidebar();

    document.getElementById("sidebarToggleBtn").addEventListener("click", () => {
      state.sidebarOpen = !state.sidebarOpen;
      syncSidebar();
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", () => {
      state.sidebarOpen = false;
      syncSidebar();
    });

    document.querySelectorAll("[data-toggle-section]").forEach(head => {
      head.addEventListener("click", () => {
        const id = head.getAttribute("data-toggle-section");
        const sec = document.getElementById(id);
        if (!sec) return;
        const collapsed = sec.classList.toggle("is-collapsed");
        const arrow = head.querySelector(".side-title span");
        if (arrow) arrow.textContent = collapsed ? "▸" : "▾";
      });
    });

    // ── Build Group Chips (anp-04-url-search-gui style) ──
    (function renderGroupCategories() {
      const root = document.getElementById("groupCats");
      const frag = document.createDocumentFragment();
      GROUP_CATEGORIES.forEach(cat => {
        const lbl = document.createElement("div");
        lbl.className = "group-cat-label";
        lbl.textContent = cat.label;
        frag.appendChild(lbl);

        const wrap = document.createElement("div");
        wrap.className = "chip-wrap";
        cat.items.forEach(item => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "filter-chip ondemand";
          btn.setAttribute("data-group", item.value);
          btn.title = "On-demand group: " + item.label;
          btn.textContent = item.label;
          wrap.appendChild(btn);
        });
        frag.appendChild(wrap);
      });
      root.appendChild(frag);
    })();


    // ── Filtering, Sorting & Rendering ──
    function applyFiltersAndRender() {
      let list = state.activeNotes.filter(note => {
        if (state.quickView === "untitled" && note.name !== "Untitled Note") return false;
        if (state.quickView === "untagged_local" && note.tags.length > 0) return false;
        if (state.excludedGroupUUIDs && state.excludedGroupUUIDs.size > 0 && state.excludedGroupUUIDs.has(note.uuid)) return false;
        if (!noteMatchesSelectedTags(note)) return false;
        if (!matchesKeyword(note, state.keyword, state.exactMatch)) return false;
        return true;
      });

      list = [...list];
      switch (state.sortBy) {
        case "name_desc":
          list.sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: "base" }));
          break;
        case "tags_asc":
          list.sort((a, b) => a.tags.join(", ").localeCompare(b.tags.join(", "), undefined, { numeric: true, sensitivity: "base" }));
          break;
        case "tags_desc":
          list.sort((a, b) => b.tags.join(", ").localeCompare(a.tags.join(", "), undefined, { numeric: true, sensitivity: "base" }));
          break;
        case "tagcount_desc":
          list.sort((a, b) => (b.tags.length - a.tags.length) || a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
          break;
        default:
          list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
      }

      state.filteredNotes = list;
      renderPills(list);
      renderActiveChips();
      syncBadgesAndFooter();
    }

    function renderPills(list) {
      const grid = document.getElementById("pillGrid");
      const empty = document.getElementById("emptyState");
      if (!list.length) {
        grid.replaceChildren();
        empty.classList.add("visible");
        document.getElementById("emptyStateText").textContent = state.isLoading
          ? "Loading notes…"
          : "No notes match your current filters.";
        return;
      }
      empty.classList.remove("visible");

      const frag = document.createDocumentFragment();
      list.forEach(note => {
        const pill = document.createElement("div");
        pill.className = "note-pill";

        const title = document.createElement("span");
        title.className = "pill-title";
        title.textContent = note.name;
        title.title = note.name;
        if (note.uuid) {
          title.addEventListener("click", () => openNote(note.uuid));
        }

        const actions = document.createElement("div");
        actions.className = "pill-actions";

        // Tag icon (hover shows tag list popover)
        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = "pill-icon-btn" + (note.tags.length ? " has-tags" : "");
        tagBtn.setAttribute("aria-label", "View tags for " + note.name);
        tagBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>';
        tagBtn.addEventListener("mouseenter", e => showTagPopover(e.currentTarget, note));
        tagBtn.addEventListener("focus", e => showTagPopover(e.currentTarget, note));
        tagBtn.addEventListener("mouseleave", hideTagPopover);
        tagBtn.addEventListener("blur", hideTagPopover);

        // Open link icon (side by side with tag icon)
        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "pill-icon-btn";
        openBtn.title = "Open note in Amplenote";
        openBtn.setAttribute("aria-label", "Open " + note.name);
        openBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
        openBtn.addEventListener("click", e => {
          e.stopPropagation();
          if (note.uuid) openNote(note.uuid);
        });

        actions.append(tagBtn, openBtn);
        pill.append(title, actions);
        frag.appendChild(pill);
      });

      grid.replaceChildren(frag);
    }

    function openNote(uuid) {
      if (window.callAmplenotePlugin) {
        window.callAmplenotePlugin("navigateNote", { uuid }).catch(console.error);
      }
    }

    // ── Tag Hover Popover ──
    const tagPopover = document.getElementById("tagPopover");
    const tagPopoverList = document.getElementById("tagPopoverList");

    function showTagPopover(anchor, note) {
      tagPopoverList.replaceChildren();
      const titleEl = tagPopover.querySelector(".tag-popover-title");
      titleEl.textContent = note.tags.length ? ("Tags (" + note.tags.length + ")") : "Tags";

      if (!note.tags.length) {
        const span = document.createElement("span");
        span.style.color = "var(--text-muted)";
        span.textContent = "No tags assigned";
        tagPopoverList.appendChild(span);
      } else {
        note.tags.forEach(t => {
          const b = document.createElement("span");
          b.className = "tag-badge";
          b.textContent = "#" + t;
          tagPopoverList.appendChild(b);
        });
      }

      tagPopover.classList.add("visible");
      const rect = anchor.getBoundingClientRect();
      const popRect = tagPopover.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - popRect.width / 2;
      left = Math.max(8, Math.min(window.innerWidth - popRect.width - 8, left));
      let top = rect.top - popRect.height - 8;
      if (top < 8) top = rect.bottom + 8;
      tagPopover.style.left = left + "px";
      tagPopover.style.top = top + "px";
    }

    function hideTagPopover() {
      tagPopover.classList.remove("visible");
    }

    // ── Active Filter Chips & Footer ──
    function renderActiveChips() {
      const wrap = document.getElementById("activeChips");
      wrap.replaceChildren();

      function addChip(label, onRemove, isExcluded = false) {
        const chip = document.createElement("span");
        chip.className = "active-pill" + (isExcluded ? " is-excluded" : "");
        chip.textContent = label;
        if (onRemove) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = "×";
          btn.setAttribute("aria-label", "Remove " + label);
          btn.addEventListener("click", onRemove);
          chip.appendChild(btn);
        }
        wrap.appendChild(chip);
      }

      state.excludedGroups.forEach(grp => {
        addChip("− Group: " + (ONDEMAND_LABELS[grp] || grp), () => {
          state.excludedGroups.delete(grp);
          applySelectedGroups(false);
        }, true);
      });

      if (state.selectedGroups.size > 0) {
        state.selectedGroups.forEach(grp => {
          addChip("Group: " + (ONDEMAND_LABELS[grp] || grp), () => {
            state.selectedGroups.delete(grp);
            if (state.selectedGroups.size === 0) {
              switchToBaseCache();
            } else {
              applySelectedGroups(false);
            }
          });
        });
        if (state.selectedGroups.size > 1) {
          addChip("Mode: " + state.groupMode, null);
        }
      } else if (state.quickView !== "cached_all") {
        addChip("View: " + (ONDEMAND_LABELS[state.quickView] || state.quickView), () => {
          state.quickView = "cached_all";
          switchToBaseCache();
        });
      }

      if (state.keyword.trim()) {
        addChip('Keyword: ' + state.keyword.trim(), () => {
          state.keyword = "";
          document.getElementById("keywordInput").value = "";
          applyFiltersAndRender();
        });
      }

      state.selectedTags.forEach(t => {
        const label = t === "__untagged__" ? "Untagged" : ("#" + t);
        addChip(label, () => {
          state.selectedTags.delete(t);
          renderTagTree();
          applyFiltersAndRender();
        });
      });
      state.excludedTags.forEach(t => {
        const label = "− " + (t === "__untagged__" ? "Untagged" : ("#" + t));
        addChip(label, () => {
          state.excludedTags.delete(t);
          renderTagTree();
          applyFiltersAndRender();
        }, true);
      });
    }

    function syncBadgesAndFooter() {
      const notesFilterCount = state.keyword.trim() ? 1 : 0;
      const nBadge = document.getElementById("notesFilterBadge");
      if (nBadge) {
        nBadge.textContent = notesFilterCount + " active";
        nBadge.classList.toggle("has-active", notesFilterCount > 0);
      }

      const gBadge = document.getElementById("groupFilterBadge");
      if (gBadge) {
        const gCount = state.selectedGroups.size + state.excludedGroups.size;
        gBadge.textContent = gCount ? (gCount + " active") : "All";
        gBadge.classList.toggle("has-active", gCount > 0);
      }

      const isMultiGroup = state.activeSource === "multi_group" && state.selectedGroups.size > 1;
      const isLocalQuick = state.activeSource === "untitled" || state.activeSource === "untagged_local";
      const isOnDemand = state.activeSource !== "both_table" && !isLocalQuick;
      const isVolatile = isMultiGroup
        ? Array.from(state.selectedGroups).some(g => VOLATILE_GROUPS.has(g))
        : VOLATILE_GROUPS.has(state.activeSource);
      const sourceText = isMultiGroup
        ? ("Groups (" + state.selectedGroups.size + " · " + state.groupMode + ")")
        : (isLocalQuick
            ? ("Cached: " + (ONDEMAND_LABELS[state.activeSource] || state.activeSource))
            : (isOnDemand
                ? ((isVolatile ? "Live: " : "On-demand: ") + (ONDEMAND_LABELS[state.activeSource] || state.activeSource))
                : "Cached Vault"));

      const modePill = document.getElementById("modePill");
      modePill.textContent = sourceText;
      modePill.classList.toggle("is-ondemand", isOnDemand);
      modePill.title = isOnDemand
        ? (isVolatile
            ? "Includes volatile live-status group(s) — fetched fresh on click"
            : "Cached in IndexedDB after first visit — click Refresh to update")
        : "Base vault metadata cached in IndexedDB";

      const refreshedLabel = document.getElementById("footerRefreshedLabel");
      if (refreshedLabel) {
        refreshedLabel.textContent = isOnDemand
          ? (isVolatile ? "Live fetched:" : "View refreshed:")
          : "Last refreshed:";
      }
      document.getElementById("resultCountLabel").textContent = state.filteredNotes.length + " note" + (state.filteredNotes.length === 1 ? "" : "s");
      document.getElementById("footerShowing").textContent = String(state.filteredNotes.length);
      document.getElementById("footerTotal").textContent = String(state.activeNotes.length);
      document.getElementById("footerRefreshed").textContent = formatTimestamp(state.activeRefreshedAt || state.lastRefreshedAt);
      const footerSource = document.getElementById("footerSource");
      if (footerSource) {
        footerSource.textContent = "Source: ";
        const strong = document.createElement("strong");
        strong.textContent = sourceText;
        footerSource.appendChild(strong);
      }

      // Sync active button highlights
      document.querySelectorAll("[data-view]").forEach(btn => {
        btn.classList.toggle("active", state.selectedGroups.size === 0 && state.excludedGroups.size === 0 && btn.getAttribute("data-view") === "cached_all");
      });
      document.querySelectorAll("[data-group]").forEach(btn => {
        const grp = btn.getAttribute("data-group");
        btn.classList.toggle("active", state.selectedGroups.has(grp));
        btn.classList.toggle("is-excluded", state.excludedGroups.has(grp));
      });
    }

    // ── Horizontal Mouse Wheel Scrolling ──
    document.getElementById("pillGridWrap").addEventListener("wheel", e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.currentTarget.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });


    // ── Event Wiring ──
    document.getElementById("refreshBtn").addEventListener("click", () => {
      if (state.activeSource === "both_table") {
        fetchBaseVault("Refreshing metadata cache…");
      } else if (state.activeSource === "multi_group") {
        applySelectedGroups(true);
      } else {
        fetchOnDemand(state.activeSource, true);
      }
    });

    document.getElementById("sortSelect").addEventListener("change", e => {
      state.sortBy = e.target.value;
      applyFiltersAndRender();
    });

    const debouncedApplyFilters = debounce(() => applyFiltersAndRender(), 120);
    document.getElementById("keywordInput").addEventListener("input", e => {
      state.keyword = e.target.value;
      debouncedApplyFilters();
    });

    document.getElementById("exactMatchChk").addEventListener("change", e => {
      state.exactMatch = e.target.checked;
      applyFiltersAndRender();
    });

    document.querySelectorAll(".op-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = document.getElementById("keywordInput");
        const ins = btn.getAttribute("data-insert");
        const start = input.selectionStart || input.value.length;
        const end = input.selectionEnd || input.value.length;
        input.value = input.value.slice(0, start) + ins + input.value.slice(end);
        state.keyword = input.value;
        input.focus();
        applyFiltersAndRender();
      });
    });

    document.querySelectorAll("[data-view]").forEach(btn => {
      btn.addEventListener("click", () => {
        const view = btn.getAttribute("data-view");
        state.activeGroup = "";
        state.selectedGroups.clear();
        state.quickView = view;
        if (view === "empty_content_only" || view === "published_only") {
          fetchOnDemand(view, false);
        } else {
          switchToBaseCache();
        }
      });
    });


    const emptyResetBtn = document.getElementById("emptyResetBtn");
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

    // ── Dropdown Menus (Save & Download) ──
    function closeAllMenus() {
      document.querySelectorAll(".dropdown-menu.open").forEach(m => m.classList.remove("open"));
      document.getElementById("saveBtn").setAttribute("aria-expanded", "false");
      document.getElementById("downloadBtn").setAttribute("aria-expanded", "false");
    }

    function toggleMenu(btnId, menuId) {
      const btn = document.getElementById(btnId);
      const menu = document.getElementById(menuId);
      const willOpen = !menu.classList.contains("open");
      closeAllMenus();
      if (willOpen) {
        menu.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    }

    document.getElementById("saveBtn").addEventListener("click", e => {
      e.stopPropagation();
      toggleMenu("saveBtn", "saveMenu");
    });
    document.getElementById("downloadBtn").addEventListener("click", e => {
      e.stopPropagation();
      toggleMenu("downloadBtn", "downloadMenu");
    });
    document.addEventListener("click", closeAllMenus);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeAllMenus(); });

    // Save to Note (Table / List)
    document.getElementById("saveMenu").addEventListener("click", e => {
      const item = e.target.closest("[data-save-format]");
      if (!item) return;
      const format = item.getAttribute("data-save-format");
      const target = item.getAttribute("data-save-target");
      closeAllMenus();
      if (window.callAmplenotePlugin) {
        window.callAmplenotePlugin("saveToNote", {
          notes: state.filteredNotes,
          format,
          target
        });
      }
    });

    // Download (MD, JSON, TXT, CSV)
    function makeFilename(ext) {
      const now = new Date();
      const stamp = now.toISOString().slice(0, 19).replace(/[:T]/g, "-");
      return "metadata-export-" + stamp + "." + ext;
    }

    function triggerDownload(content, filename, mime) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    document.getElementById("downloadMenu").addEventListener("click", e => {
      const item = e.target.closest("[data-dl-format]");
      if (!item) return;
      const fmt = item.getAttribute("data-dl-format");
      const notes = state.filteredNotes;
      closeAllMenus();

      if (fmt === "md_table") {
        const hasPub = notes.some(n => Boolean(n.publicURL));
        const header = hasPub ? "| Note Name | Tags | Public URL |\\n|---|---|---|\\n" : "| Note Name | Tags |\\n|---|---|\\n";
        const rows = notes.map(n => {
          const link = n.uuid ? "[" + n.name + "](https://www.amplenote.com/notes/" + n.uuid + ")" : n.name;
          const tags = n.tags.join(", ");
          return hasPub ? "| " + link + " | " + tags + " | " + (n.publicURL || "") + " |" : "| " + link + " | " + tags + " |";
        }).join("\\n");
        triggerDownload(header + rows, makeFilename("md"), "text/markdown;charset=utf-8");
      } else if (fmt === "md_list") {
        const rows = notes.map(n => {
          const link = n.uuid ? "[" + n.name + "](https://www.amplenote.com/notes/" + n.uuid + ")" : n.name;
          const tags = n.tags.length ? " [" + n.tags.join(", ") + "]" : "";
          const pub = n.publicURL ? " — " + n.publicURL : "";
          return "- " + link + tags + pub;
        }).join("\\n");
        triggerDownload(rows, makeFilename("md"), "text/markdown;charset=utf-8");
      } else if (fmt === "json") {
        const payload = {
          exportedAt: new Date().toISOString(),
          lastRefreshedAt: state.lastRefreshedAt ? new Date(state.lastRefreshedAt).toISOString() : null,
          source: state.activeSource,
          count: notes.length,
          notes: notes.map(n => ({
            name: n.name,
            uuid: n.uuid,
            url: n.uuid ? "https://www.amplenote.com/notes/" + n.uuid : "",
            tags: n.tags,
            ...(n.publicURL ? { publicURL: n.publicURL } : {})
          }))
        };
        triggerDownload(JSON.stringify(payload, null, 2), makeFilename("json"), "application/json;charset=utf-8");
      } else if (fmt === "txt") {
        const rows = notes.map(n => {
          const tags = n.tags.length ? " | Tags: " + n.tags.join(", ") : "";
          const url = n.uuid ? " | https://www.amplenote.com/notes/" + n.uuid : "";
          const pub = n.publicURL ? " | Public: " + n.publicURL : "";
          return n.name + tags + url + pub;
        }).join("\\n");
        triggerDownload(rows, makeFilename("txt"), "text/plain;charset=utf-8");
      } else if (fmt === "csv") {
        const esc = v => '"' + String(v || "").replace(/"/g, '""') + '"';
        const lines = ["Note Name,UUID,Tags,URL,Public URL"];
        notes.forEach(n => {
          lines.push([
            esc(n.name),
            esc(n.uuid),
            esc(n.tags.join(", ")),
            esc(n.uuid ? "https://www.amplenote.com/notes/" + n.uuid : ""),
            esc(n.publicURL || "")
          ].join(","));
        });
        triggerDownload(lines.join("\\n"), makeFilename("csv"), "text/csv;charset=utf-8");
      }
    });

    // ── Persisted UI Preferences (#2) ──
    function savePrefs() {
      try {
        const collapsed = [];
        document.querySelectorAll(".side-section.is-collapsed").forEach(sec => {
          if (sec.id) collapsed.push(sec.id);
        });
        localStorage.setItem(CACHE_KEY_PREFS, JSON.stringify({
          sidebarOpen: state.sidebarOpen,
          collapsed,
          sortBy: state.sortBy,
          groupMode: state.groupMode,
          tagMode: state.tagMode,
          excludeSubtags: state.excludeSubtags
        }));
      } catch (err) {
        console.warn("[Metadata] Failed to save preferences:", err);
      }
    }

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(CACHE_KEY_PREFS);
        if (!raw) return;
        const p = JSON.parse(raw);
        if (typeof p.sidebarOpen === "boolean") {
          state.sidebarOpen = p.sidebarOpen;
          syncSidebar();
        }
        if (Array.isArray(p.collapsed)) {
          p.collapsed.forEach(id => {
            const sec = document.getElementById(id);
            if (!sec) return;
            sec.classList.add("is-collapsed");
            const arrow = sec.querySelector(".side-title span");
            if (arrow) arrow.textContent = "▸";
          });
        }
        if (p.sortBy) {
          state.sortBy = p.sortBy;
          const sel = document.getElementById("sortSelect");
          if (sel) sel.value = p.sortBy;
        }
        if (p.groupMode === "FREE" || p.groupMode === "OR" || p.groupMode === "AND") {
          state.groupMode = p.groupMode;
          document.getElementById("btnGroupFree").classList.toggle("active", p.groupMode === "FREE");
          document.getElementById("btnGroupOr").classList.toggle("active", p.groupMode === "OR");
          document.getElementById("btnGroupAnd").classList.toggle("active", p.groupMode === "AND");
        }
        if (p.tagMode === "FREE" || p.tagMode === "OR" || p.tagMode === "AND") {
          state.tagMode = p.tagMode;
          document.getElementById("btnTagFree").classList.toggle("active", p.tagMode === "FREE");
          document.getElementById("btnTagOr").classList.toggle("active", p.tagMode === "OR");
          document.getElementById("btnTagAnd").classList.toggle("active", p.tagMode === "AND");
        }
        if (typeof p.excludeSubtags === "boolean") {
          state.excludeSubtags = p.excludeSubtags;
          const chk = document.getElementById("excludeSubtagsChk");
          if (chk) chk.checked = p.excludeSubtags;
        }
      } catch (err) {
        console.warn("[Metadata] Failed to load preferences:", err);
      }
    }

    document.getElementById("sidebarToggleBtn").addEventListener("click", savePrefs);
    document.getElementById("sortSelect").addEventListener("change", savePrefs);
    document.querySelectorAll("[data-toggle-section]").forEach(head => {
      head.addEventListener("click", savePrefs);
    });

    // ── Offline Banner (#4) ──
    function syncOfflineBanner() {
      const banner = document.getElementById("offlineBanner");
      if (banner) banner.classList.toggle("visible", !navigator.onLine);
    }
    window.addEventListener("online", syncOfflineBanner);
    window.addEventListener("offline", syncOfflineBanner);
    syncOfflineBanner();

    // ── Keyboard Shortcuts Modal & Bindings (#1) ──
    const shortcutsBackdrop = document.getElementById("shortcutsBackdrop");
    function toggleShortcutsModal(show) {
      if (!shortcutsBackdrop) return;
      const open = typeof show === "boolean" ? show : !shortcutsBackdrop.classList.contains("visible");
      shortcutsBackdrop.classList.toggle("visible", open);
    }
    document.getElementById("shortcutsBtn").addEventListener("click", () => toggleShortcutsModal(true));
    document.getElementById("shortcutsCloseBtn").addEventListener("click", () => toggleShortcutsModal(false));
    shortcutsBackdrop.addEventListener("click", e => {
      if (e.target === shortcutsBackdrop) toggleShortcutsModal(false);
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && shortcutsBackdrop.classList.contains("visible")) {
        toggleShortcutsModal(false);
        return;
      }
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "/") {
        e.preventDefault();
        const kw = document.getElementById("keywordInput");
        if (!state.sidebarOpen) { state.sidebarOpen = true; syncSidebar(); savePrefs(); }
        if (kw) kw.focus();
      } else if (e.key === "t" || e.key === "T") {
        applyTheme(state.themeIdx + 1, true);
      } else if (e.key === "s" || e.key === "S") {
        state.sidebarOpen = !state.sidebarOpen;
        syncSidebar();
        savePrefs();
      } else if (e.key === "r" || e.key === "R") {
        document.getElementById("refreshBtn").click();
      } else if (e.key === "?") {
        e.preventDefault();
        toggleShortcutsModal();
      }
    });

    // ── Boot ──
    loadPrefs();
    openCacheDB().then(async () => {
      try {
        const savedTs = localStorage.getItem(CACHE_KEY_LAST_REFRESH);
        if (savedTs) state.lastRefreshedAt = Number(savedTs);
      } catch (err) {
        console.warn("[Metadata] Failed to read last refresh timestamp:", err);
      }

      const cached = await readBaseCache();
      if (cached && cached.notes.length) {
        state.baseNotes = normalizeNotes(cached.notes);
        state.activeNotes = state.baseNotes;
        state.lastRefreshedAt = cached.timestamp || state.lastRefreshedAt;
        state.activeRefreshedAt = state.lastRefreshedAt;
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
      } else {
        applyFiltersAndRender();
        fetchBaseVault("First-time setup: building metadata cache…");
      }
    });`;
