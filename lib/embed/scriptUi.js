/**
 * Client-side DOM helpers, notices, themes, pill grid rendering, popover, chips, exports, prefs, shortcuts, and boot.
 */
export const EMBED_SCRIPT_UI = `    // ── Helpers ──
    function sanitizeInlineText(value) {
      return String(value ?? "").split("\\r").join(" ").split("\\n").join(" ");
    }

    function escapeLinkLabel(value) {
      return sanitizeInlineText(value).split("[").join("&#91;").split("]").join("&#93;");
    }

    function escapeTableCell(value) {
      return sanitizeInlineText(value).split("|").join("&#124;");
    }

    function formatMarkdownUrl(url) {
      return sanitizeInlineText(url).trim().split(")").join("%29");
    }

    function buildNoteUrl(uuid) {
      return "https://www.amplenote.com/notes/" + encodeURIComponent(String(uuid));
    }

    function formatNoteLink(name, uuid) {
      return "[" + escapeLinkLabel(name) + "](" + buildNoteUrl(uuid) + ")";
    }

    function formatTimestamp(ts) {
      if (ts === null || ts === undefined || ts === "") return "Never";
      try {
        const date = ts instanceof Date ? ts : new Date(ts);
        if (Number.isNaN(date.getTime())) return "Never";
        return date.toLocaleString(undefined, {
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
      } catch {
        return "Never";
      }
    }

    function normalizeNotes(arr) {
      if (!Array.isArray(arr)) return [];
      return arr.map(n => ({
        uuid: (n && n.uuid) ? String(n.uuid) : "",
        name: (n && typeof n.name === "string" && n.name.trim()) ? n.name.trim() : "Untitled Note",
        tags: Array.isArray(n && n.tags) ? n.tags.filter(t => typeof t === "string" && t.length > 0) : [],
        publicURL: (n && n.publicURL) ? String(n.publicURL) : "",
        created: (n && n.created != null) ? n.created : "",
        updated: (n && (n.updated ?? n.changed) != null) ? (n.updated ?? n.changed) : ""
      }));
    }

    function toTimestampMs(val) {
      if (val == null || val === "") return NaN;
      if (typeof val === "number") return val < 1e11 ? val * 1000 : val;
      if (val instanceof Date) return val.getTime();
      const s = String(val).trim();
      if (/^\\d+$/.test(s)) {
        const num = Number(s);
        return num < 1e11 ? num * 1000 : num;
      }
      return Date.parse(s);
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

    let noticeReturnFocus = null;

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
      if (noticeFocusTimer) { clearTimeout(noticeFocusTimer); noticeFocusTimer = null; }
      if (backdrop && !backdrop.classList.contains("visible")) {
        noticeReturnFocus = document.activeElement;
      }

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
        noticeFocusTimer = setTimeout(() => {
          noticeFocusTimer = null;
          okBtn.focus();
        }, 20);
      }
    }

    function hideNotice() {
      const backdrop = document.getElementById("workModalBackdrop");
      if (backdrop) backdrop.classList.remove("visible");
      if (noticeFocusTimer) { clearTimeout(noticeFocusTimer); noticeFocusTimer = null; }
      if (noticeReturnFocus && typeof noticeReturnFocus.focus === "function") {
        const el = noticeReturnFocus;
        noticeReturnFocus = null;
        try { el.focus(); } catch (err) { console.warn("[Metadata] Failed to restore focus:", err); }
      }
    }

    function trapFocus(container, e) {
      if (e.key !== "Tab" || !container) return;
      const focusables = Array.from(container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.getElementById("workNoticeOk").addEventListener("click", hideNotice);
    document.addEventListener("keydown", e => {
      const backdrop = document.getElementById("workModalBackdrop");
      if (!backdrop || !backdrop.classList.contains("visible")) return;
      const actionsEl = document.getElementById("workNoticeActions");
      if (e.key === "Escape") {
        e.preventDefault();
        hideNotice();
      } else if (e.key === "Enter" && actionsEl.classList.contains("visible")) {
        e.preventDefault();
        hideNotice();
      } else if (e.key === "Tab") {
        trapFocus(backdrop.querySelector(".work-notice"), e);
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
      if (!sb || !bd) return;
      sb.classList.toggle("hidden", !state.sidebarOpen);
      bd.classList.toggle("visible", state.sidebarOpen && window.innerWidth <= 760);
    }
    syncSidebar();
    window.addEventListener("resize", syncSidebar);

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
        head.setAttribute("aria-expanded", collapsed ? "false" : "true");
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
      const keywordMatcher = compileKeywordQuery(state.keyword, state.exactMatch);
      let list = state.activeNotes.filter(note => {
        if (state.excludedGroupUUIDs && state.excludedGroupUUIDs.size > 0 && state.excludedGroupUUIDs.has(note.uuid)) return false;
        if (!noteMatchesSelectedTags(note)) return false;
        if (!keywordMatcher(note)) return false;
        return true;
      });

      const compareDate = (a, b, field, dir) => {
        const aMs = toTimestampMs(a[field]);
        const bMs = toTimestampMs(b[field]);
        const aOk = !Number.isNaN(aMs);
        const bOk = !Number.isNaN(bMs);
        if (!aOk && !bOk) return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
        if (!aOk) return 1;
        if (!bOk) return -1;
        return dir === "asc" ? aMs - bMs : bMs - aMs;
      };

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
        case "created_desc":
          list.sort((a, b) => compareDate(a, b, "created", "desc"));
          break;
        case "created_asc":
          list.sort((a, b) => compareDate(a, b, "created", "asc"));
          break;
        case "updated_desc":
          list.sort((a, b) => compareDate(a, b, "updated", "desc"));
          break;
        case "updated_asc":
          list.sort((a, b) => compareDate(a, b, "updated", "asc"));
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
      hideTagPopover();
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

        const title = document.createElement("button");
        title.type = "button";
        title.className = "pill-title";
        title.textContent = note.name;
        const metaLines = [note.name];
        if (note.created) metaLines.push("Created: " + formatTimestamp(toTimestampMs(note.created)));
        if (note.updated) metaLines.push("Modified: " + formatTimestamp(toTimestampMs(note.updated)));
        title.title = metaLines.join("\\n");
        if (note.uuid) {
          title.addEventListener("click", () => openNote(note.uuid));
        }

        const actions = document.createElement("div");
        actions.className = "pill-actions";

        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = "pill-icon-btn" + (note.tags.length ? " has-tags" : "");
        tagBtn.setAttribute("aria-label", "View tags for " + note.name);
        tagBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>';
        tagBtn.addEventListener("mouseenter", e => showTagPopover(e.currentTarget, note));
        tagBtn.addEventListener("focus", e => showTagPopover(e.currentTarget, note));
        tagBtn.addEventListener("mouseleave", hideTagPopover);
        tagBtn.addEventListener("blur", hideTagPopover);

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
      if (tagPopover) tagPopover.classList.remove("visible");
    }

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") hideTagPopover();
    });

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
        addChip("− Group: " + (ONDEMAND_LABELS[grp] || grp), async () => {
          state.excludedGroups.delete(grp);
          const failedExcluded = await refreshExcludedGroupUUIDs();
          if (state.selectedGroups.size === 0) {
            switchToBaseCache(failedExcluded.length > 0);
          } else {
            applySelectedGroups(false);
          }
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
      }

      if (state.keyword.trim()) {
        addChip('Keyword: ' + state.keyword.trim(), () => {
          state.keyword = "";
          document.getElementById("keywordInput").value = "";
          applyFiltersAndRender();
        });
      }

      state.selectedTags.forEach(t => {
        const label = t === UNTAGGED_SENTINEL ? "Untagged" : ("#" + t);
        addChip(label, () => {
          state.selectedTags.delete(t);
          renderTagTree();
          applyFiltersAndRender();
        });
      });
      state.excludedTags.forEach(t => {
        const label = "− " + (t === UNTAGGED_SENTINEL ? "Untagged" : ("#" + t));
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

    // ── Refresh Active View ──
    async function refreshCurrentView() {
      if (state.isLoading) return;
      const source = state.activeSource;
      if (source === "both_table") {
        await fetchBaseVault("Refreshing metadata cache…");
        return;
      }
      if (source === "multi_group") {
        const hasLocal = Array.from(state.selectedGroups).some(grp => grp === "untitled" || grp === "untagged_local");
        if (hasLocal) {
          const refreshed = await fetchBaseVault("Refreshing metadata cache…");
          if (!refreshed) return;
        }
        await applySelectedGroups(true);
        return;
      }
      if (source === "untitled" || source === "untagged_local") {
        const refreshed = await fetchBaseVault("Refreshing metadata cache…");
        if (!refreshed) return;
        if (state.selectedGroups.has(source)) {
          await applySelectedGroups(false);
        }
        return;
      }
      await fetchOnDemand(source, true);
    }

    // ── Event Wiring ──
    document.getElementById("refreshBtn").addEventListener("click", () => {
      refreshCurrentView();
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
        const start = typeof input.selectionStart === "number" ? input.selectionStart : input.value.length;
        const end = typeof input.selectionEnd === "number" ? input.selectionEnd : input.value.length;
        input.value = input.value.slice(0, start) + ins + input.value.slice(end);
        const nextPos = start + ins.length;
        input.focus();
        if (typeof input.setSelectionRange === "function") input.setSelectionRange(nextPos, nextPos);
        state.keyword = input.value;
        applyFiltersAndRender();
      });
    });

    document.querySelectorAll("[data-view]").forEach(btn => {
      btn.addEventListener("click", () => {
        const view = btn.getAttribute("data-view");
        if (view === "cached_all") {
          state.selectedGroups.clear();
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

    document.getElementById("saveMenu").addEventListener("click", e => {
      const item = e.target.closest("[data-save-format]");
      if (!item) return;
      const format = item.getAttribute("data-save-format");
      const target = item.getAttribute("data-save-target");
      closeAllMenus();
      if (!window.callAmplenotePlugin) {
        showNotice("Host API unavailable", "Run this dashboard inside Amplenote to save notes.", { state: "error", showOk: true });
        return;
      }
      if (!state.filteredNotes.length) {
        showNotice("Nothing to save", "No notes match the current filters.", { state: "done", showOk: true });
        return;
      }
      const sourceLabel = (document.getElementById("modePill") && document.getElementById("modePill").textContent) || state.activeSource || "Cached Vault";
      const summary = {
        source: sourceLabel,
        groupMode: state.groupMode,
        selectedGroups: Array.from(state.selectedGroups || []),
        excludedGroups: Array.from(state.excludedGroups || []),
        tagMode: state.tagMode,
        selectedTags: Array.from(state.selectedTags || []).map(t => t === UNTAGGED_SENTINEL ? "Untagged" : t),
        excludedTags: Array.from(state.excludedTags || []).map(t => t === UNTAGGED_SENTINEL ? "Untagged" : t),
        excludeSubtags: Boolean(state.excludeSubtags),
        keyword: state.keyword || "",
        exactMatch: Boolean(state.exactMatch),
        sortBy: state.sortBy || "name_asc",
        lastRefreshedAt: state.activeRefreshedAt || state.lastRefreshedAt || null
      };
      window.callAmplenotePlugin("saveToNote", {
        notes: state.filteredNotes,
        format,
        target,
        summary
      }).catch(console.error);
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

      if (!notes.length) {
        showNotice("Nothing to export", "No notes match the current filters.", { state: "done", showOk: true });
        return;
      }

      if (fmt === "md_table") {
        const hasPub = notes.some(n => Boolean(n.publicURL));
        const header = hasPub ? "| Note Name | Tags | Public URL |\\n|---|---|---|\\n" : "| Note Name | Tags |\\n|---|---|\\n";
        const rows = notes.map(n => {
          const link = n.uuid ? formatNoteLink(n.name, n.uuid) : escapeLinkLabel(n.name);
          const tags = escapeTableCell(n.tags.join(", "));
          if (hasPub) {
            const pub = n.publicURL ? "[" + formatMarkdownUrl(n.publicURL) + "](" + formatMarkdownUrl(n.publicURL) + ")" : "";
            return "| " + escapeTableCell(link) + " | " + tags + " | " + escapeTableCell(pub) + " |";
          }
          return "| " + escapeTableCell(link) + " | " + tags + " |";
        }).join("\\n");
        triggerDownload(header + rows, makeFilename("md"), "text/markdown;charset=utf-8");
      } else if (fmt === "md_list") {
        const rows = notes.map(n => {
          const link = n.uuid ? formatNoteLink(n.name, n.uuid) : escapeLinkLabel(n.name);
          const tags = n.tags.length ? " [" + sanitizeInlineText(n.tags.join(", ")) + "]" : "";
          const pub = n.publicURL ? " — " + formatMarkdownUrl(n.publicURL) : "";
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
            url: n.uuid ? buildNoteUrl(n.uuid) : "",
            tags: n.tags,
            ...(n.created ? { created: n.created } : {}),
            ...(n.updated ? { updated: n.updated } : {}),
            ...(n.publicURL ? { publicURL: n.publicURL } : {})
          }))
        };
        triggerDownload(JSON.stringify(payload, null, 2), makeFilename("json"), "application/json;charset=utf-8");
      } else if (fmt === "txt") {
        const rows = notes.map(n => {
          const tags = n.tags.length ? " | Tags: " + sanitizeInlineText(n.tags.join(", ")) : "";
          const url = n.uuid ? " | " + buildNoteUrl(n.uuid) : "";
          const pub = n.publicURL ? " | Public: " + formatMarkdownUrl(n.publicURL) : "";
          return sanitizeInlineText(n.name) + tags + url + pub;
        }).join("\\n");
        triggerDownload(rows, makeFilename("txt"), "text/plain;charset=utf-8");
      } else if (fmt === "csv") {
        const esc = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
        const lines = [String.fromCharCode(0xFEFF) + "Note Name,UUID,Tags,URL,Public URL"];
        notes.forEach(n => {
          lines.push([
            esc(n.name),
            esc(n.uuid),
            esc(n.tags.join(", ")),
            esc(n.uuid ? buildNoteUrl(n.uuid) : ""),
            esc(n.publicURL || "")
          ].join(","));
        });
        triggerDownload(lines.join("\\n"), makeFilename("csv"), "text/csv;charset=utf-8");
      }
    });

    // ── Persisted UI Preferences ──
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
            const head = sec.querySelector(".side-head");
            if (head) head.setAttribute("aria-expanded", "false");
            const arrow = sec.querySelector(".side-title span");
            if (arrow) arrow.textContent = "▸";
          });
        }
        if (typeof p.sortBy === "string" && VALID_SORT_BY.has(p.sortBy)) {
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

    // ── Offline Banner ──
    function syncOfflineBanner() {
      const banner = document.getElementById("offlineBanner");
      if (banner) banner.classList.toggle("visible", !navigator.onLine);
    }
    window.addEventListener("online", syncOfflineBanner);
    window.addEventListener("offline", syncOfflineBanner);
    syncOfflineBanner();

    // ── Keyboard Shortcuts Modal & Bindings ──
    const shortcutsBackdrop = document.getElementById("shortcutsBackdrop");
    let shortcutsReturnFocus = null;
    function toggleShortcutsModal(show) {
      if (!shortcutsBackdrop) return;
      const open = typeof show === "boolean" ? show : !shortcutsBackdrop.classList.contains("visible");
      shortcutsBackdrop.classList.toggle("visible", open);
      if (open) {
        shortcutsReturnFocus = document.activeElement;
        const closeBtn = document.getElementById("shortcutsCloseBtn");
        if (closeBtn) setTimeout(() => closeBtn.focus(), 20);
      } else if (shortcutsReturnFocus && typeof shortcutsReturnFocus.focus === "function") {
        const el = shortcutsReturnFocus;
        shortcutsReturnFocus = null;
        try { el.focus(); } catch (err) { console.warn("[Metadata] Failed to restore focus:", err); }
      }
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
      if (shortcutsBackdrop.classList.contains("visible")) {
        if (e.key === "Tab") trapFocus(shortcutsBackdrop.querySelector(".work-notice"), e);
        return;
      }
      const workBackdrop = document.getElementById("workModalBackdrop");
      if (workBackdrop && workBackdrop.classList.contains("visible")) return;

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
        if (savedTs !== null && savedTs !== "") {
          const parsed = Number(savedTs);
          if (Number.isFinite(parsed)) state.lastRefreshedAt = parsed;
        }
      } catch (err) {
        console.warn("[Metadata] Failed to read last refresh timestamp:", err);
      }

      const cached = await readBaseCache();
      if (cached && Array.isArray(cached.notes)) {
        state.baseNotes = normalizeNotes(cached.notes);
        state.activeNotes = state.baseNotes;
        if (cached.timestamp) state.lastRefreshedAt = cached.timestamp;
        state.activeRefreshedAt = state.lastRefreshedAt;
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
      } else {
        applyFiltersAndRender();
        fetchBaseVault("First-time setup: building metadata cache…");
      }
    }).catch(err => {
      console.error("[Metadata] Boot failed:", err);
      showNotice("Initialization Failed", String(err && err.message ? err.message : err), { state: "error", showOk: true });
    });`;
