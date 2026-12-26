/**
 * Client-side keyword boolean evaluation, hierarchical tag tree, group/tag mode toggles, and filter reset.
 */
export const EMBED_SCRIPT_FILTERS = `    // ── Keyword Boolean Evaluator ──
    function tokenizeKeywordQuery(raw) {
      const q = String(raw || "").trim();
      const tokens = [];
      let i = 0;
      while (i < q.length) {
        const ch = q[i];
        if (/\\s/.test(ch)) { i++; continue; }
        if (ch === '"') {
          let j = i + 1;
          let value = "";
          while (j < q.length && q[j] !== '"') { value += q[j]; j++; }
          tokens.push({ type: "term", value: value.toLowerCase() });
          i = j < q.length ? j + 1 : q.length;
          continue;
        }
        if (ch === "(" || ch === ")") {
          tokens.push({ type: ch });
          i++;
          continue;
        }
        let j = i;
        while (j < q.length && !/\\s/.test(q[j]) && q[j] !== "(" && q[j] !== ")") j++;
        const word = q.slice(i, j);
        if (/^AND$/i.test(word)) tokens.push({ type: "and" });
        else if (/^OR$/i.test(word)) tokens.push({ type: "or" });
        else if (/^NOT$/i.test(word)) tokens.push({ type: "not" });
        else tokens.push({ type: "term", value: word.toLowerCase() });
        i = j;
      }
      return tokens;
    }

    function compileKeywordQuery(rawQuery, exactMatch) {
      const q = String(rawQuery || "").trim();
      if (!q) return function() { return true; };
      if (exactMatch) {
        const needle = q.replace(/^"+|"+$/g, "").toLowerCase();
        if (!needle) return function() { return true; };
        return function(note) {
          const haystack = ((note.name || "") + " " + (note.tags || []).join(" ")).toLowerCase();
          return haystack.includes(needle);
        };
      }
      const tokens = tokenizeKeywordQuery(q);
      if (!tokens.length) return function() { return true; };
      let pos = 0;
      function parseOr() {
        let left = parseAnd();
        while (pos < tokens.length && tokens[pos].type === "or") {
          pos++;
          const right = parseAnd();
          const l = left, r = right;
          left = function(h) { return l(h) || r(h); };
        }
        return left;
      }
      function parseAnd() {
        let left = parseUnary();
        while (pos < tokens.length) {
          const type = tokens[pos].type;
          if (type === "and") {
            pos++;
            const right = parseUnary();
            const l = left, r = right;
            left = function(h) { return l(h) && r(h); };
          } else if (type === "term" || type === "not" || type === "(") {
            const right = parseUnary();
            const l = left, r = right;
            left = function(h) { return l(h) && r(h); };
          } else {
            break;
          }
        }
        return left;
      }
      function parseUnary() {
        if (pos >= tokens.length) return function() { return true; };
        const token = tokens[pos];
        if (token.type === "not") {
          pos++;
          const inner = parseUnary();
          return function(h) { return !inner(h); };
        }
        if (token.type === "(") {
          pos++;
          const inner = parseOr();
          if (pos < tokens.length && tokens[pos].type === ")") pos++;
          return inner;
        }
        if (token.type === "term") {
          pos++;
          const value = token.value;
          return function(h) { return h.includes(value); };
        }
        return function() { return true; };
      }
      const predicate = parseOr();
      return function(note) {
        const haystack = ((note.name || "") + " " + (note.tags || []).join(" ")).toLowerCase();
        return predicate(haystack);
      };
    }

    function matchesKeyword(note, rawQuery, exactMatch) {
      return compileKeywordQuery(rawQuery, exactMatch)(note);
    }

    // ── Tag Tree (from anp-08-gallery) ──
    function normalizeTagPath(tag) {
      return String(tag || "").split("/").filter(Boolean).join("/");
    }

    function rebuildTagTreeCache() {
      const root = { name: "", full: "", count: 0, children: new Map() };
      let untaggedCount = 0;

      state.activeNotes.forEach(note => {
        const tags = Array.isArray(note.tags) ? note.tags.map(normalizeTagPath).filter(Boolean) : [];
        if (!tags.length) {
          untaggedCount++;
          return;
        }
        const seen = new Set();
        tags.forEach(tag => {
          const parts = tag.split("/").filter(Boolean);
          let node = root;
          let path = "";
          parts.forEach(part => {
            path = path ? path + "/" + part : part;
            if (!node.children.has(part)) {
              node.children.set(part, { name: part, full: path, count: 0, children: new Map() });
            }
            node = node.children.get(part);
            if (!seen.has(path)) {
              node.count++;
              seen.add(path);
            }
          });
        });
      });

      state.tagTreeRoot = root;
      state.untaggedCount = untaggedCount;
    }

    function hasDescendantMatch(node, query) {
      for (const c of node.children.values()) {
        if (c.full.toLowerCase().includes(query) || hasDescendantMatch(c, query)) return true;
      }
      return false;
    }

    function toggleSelectedTag(tagPath, isExclude = false) {
      if (isExclude) {
        state.selectedTags.delete(tagPath);
        if (state.excludedTags.has(tagPath)) state.excludedTags.delete(tagPath);
        else state.excludedTags.add(tagPath);
      } else {
        state.excludedTags.delete(tagPath);
        if (state.tagMode === "FREE") {
          if (state.selectedTags.has(tagPath) && state.selectedTags.size === 1) {
            state.selectedTags.clear();
          } else {
            state.selectedTags.clear();
            state.selectedTags.add(tagPath);
          }
        } else {
          if (state.selectedTags.has(tagPath)) state.selectedTags.delete(tagPath);
          else state.selectedTags.add(tagPath);
        }
      }
      renderTagTree();
      applyFiltersAndRender();
    }

    function collectFolderPaths(node, out) {
      node.children.forEach(child => {
        if (child.children.size > 0) {
          out.add(child.full);
          collectFolderPaths(child, out);
        }
      });
    }

    function renderTagTree() {
      const container = document.getElementById("tagTree");
      if (!container) return;
      container.replaceChildren();
      if (!state.tagTreeRoot) rebuildTagTreeCache();
      const q = state.tagSearch.trim().toLowerCase();

      function addRow(label, count, depth, isSelected, isExcluded, onClick, onExclude, caretText, onCaret) {
        const row = document.createElement("div");
        row.className = "tree-row" + (isSelected ? " selected" : "") + (isExcluded ? " is-excluded" : "");
        row.style.paddingLeft = (6 + depth * 12) + "px";
        row.setAttribute("role", "treeitem");
        row.setAttribute("aria-selected", isSelected ? "true" : "false");
        row.setAttribute("aria-level", String(depth + 1));
        if (onCaret) row.setAttribute("aria-expanded", caretText === "▾" ? "true" : "false");
        row.tabIndex = 0;

        const caret = document.createElement("span");
        caret.className = "caret";
        caret.textContent = caretText || "";
        if (onCaret) {
          caret.setAttribute("role", "button");
          caret.setAttribute("aria-label", (caretText === "▾" ? "Collapse " : "Expand ") + label);
          caret.tabIndex = 0;
          caret.addEventListener("click", e => { e.stopPropagation(); onCaret(); });
          caret.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              onCaret();
            }
          });
        }

        const text = document.createElement("span");
        text.className = "label";
        text.textContent = (isExcluded ? "− " : "") + label;
        text.title = label + " (" + count + " notes)" + (onExclude ? " · Right-click to exclude" : "");

        const cnt = document.createElement("span");
        cnt.className = "count";
        cnt.textContent = String(count);

        row.append(caret, text, cnt);
        row.addEventListener("click", e => {
          if (onExclude && e.altKey) { e.preventDefault(); onExclude(); return; }
          onClick();
        });
        if (onExclude) {
          row.addEventListener("contextmenu", e => { e.preventDefault(); onExclude(); });
        }
        row.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); }
        });
        container.appendChild(row);
      }

      addRow("All Notes", state.activeNotes.length, 0, state.selectedTags.size === 0 && state.excludedTags.size === 0, false, () => {
        state.selectedTags.clear();
        state.excludedTags.clear();
        renderTagTree();
        applyFiltersAndRender();
      }, null);

      if (state.untaggedCount > 0) {
        addRow("Untagged", state.untaggedCount, 0, state.selectedTags.has(UNTAGGED_SENTINEL), state.excludedTags.has(UNTAGGED_SENTINEL), () => {
          toggleSelectedTag(UNTAGGED_SENTINEL, false);
        }, () => {
          toggleSelectedTag(UNTAGGED_SENTINEL, true);
        });
      }

      function walk(node, depth) {
        const sorted = [...node.children.values()].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
        sorted.forEach(child => {
          const hasChildren = child.children.size > 0;
          const matchesSelf = !q || child.full.toLowerCase().includes(q);
          const isExpanded = Boolean(q) || state.expandedNodes.has(child.full);
          const anyChildMatch = q && hasDescendantMatch(child, q);
          if (q && !matchesSelf && !anyChildMatch) return;

          addRow(
            child.name,
            child.count,
            depth,
            state.selectedTags.has(child.full),
            state.excludedTags.has(child.full),
            () => toggleSelectedTag(child.full, false),
            () => toggleSelectedTag(child.full, true),
            hasChildren ? (isExpanded ? "▾" : "▸") : "",
            hasChildren ? () => {
              if (state.expandedNodes.has(child.full)) state.expandedNodes.delete(child.full);
              else state.expandedNodes.add(child.full);
              renderTagTree();
            } : null
          );
          if (hasChildren && isExpanded) walk(child, depth + 1);
        });
      }

      walk(state.tagTreeRoot, 1);

      const totalTagFilters = state.selectedTags.size + state.excludedTags.size;
      const badge = document.getElementById("tagFilterBadge");
      if (badge) {
        badge.textContent = totalTagFilters ? totalTagFilters + " active" : "All";
        badge.classList.toggle("has-active", totalTagFilters > 0);
      }
    }

    function noteMatchesSingleTag(tags, sel) {
      if (sel === UNTAGGED_SENTINEL) return tags.length === 0;
      if (state.excludeSubtags) return tags.includes(sel);
      return tags.some(t => t === sel || t.startsWith(sel + "/"));
    }

    function noteMatchesSelectedTags(note) {
      const tags = Array.isArray(note.tags) ? note.tags.map(normalizeTagPath).filter(Boolean) : [];
      if (state.excludedTags.size > 0) {
        for (const ex of state.excludedTags) {
          if (noteMatchesSingleTag(tags, ex)) return false;
        }
      }
      if (!state.selectedTags.size) return true;
      const selected = Array.from(state.selectedTags);
      if (state.tagMode === "AND") return selected.every(sel => noteMatchesSingleTag(tags, sel));
      return selected.some(sel => noteMatchesSingleTag(tags, sel));
    }

    async function loadGroupNotesForExclusion(grp) {
      const local = resolveLocalQuickGroup(grp);
      if (local) return local.notes;
      const isVolatile = VOLATILE_GROUPS.has(grp);
      if (!isVolatile && state.ondemandCache.has(grp)) {
        return state.ondemandCache.get(grp).notes;
      }
      if (!isVolatile) {
        const persisted = await readOnDemandCache(grp);
        if (persisted) {
          const notes = normalizeNotes(persisted.notes);
          const timestamp = persisted.timestamp || Date.now();
          state.ondemandCache.set(grp, { notes, timestamp });
          return notes;
        }
      }
      if (!window.callAmplenotePlugin) return [];
      const res = await window.callAmplenotePlugin("refreshNotes", { insertFormat: grp });
      if (res && res.error) throw new Error(String(res.error));
      const notes = normalizeNotes(res && res.notes ? res.notes : []);
      const timestamp = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
      if (!isVolatile) {
        state.ondemandCache.set(grp, { notes, timestamp });
        writeOnDemandCache(grp, notes, timestamp);
      }
      return notes;
    }

    async function refreshExcludedGroupUUIDs() {
      const exGroups = Array.from(state.excludedGroups);
      const seq = ++state.excludedSeq;
      if (!exGroups.length) {
        state.excludedGroupUUIDs = new Set();
        return [];
      }
      const needsRemote = exGroups.some(grp => {
        if (resolveLocalQuickGroup(grp)) return false;
        if (!VOLATILE_GROUPS.has(grp) && state.ondemandCache.has(grp)) return false;
        return true;
      });
      const showNoticeForLoad = needsRemote && Boolean(window.callAmplenotePlugin);
      if (showNoticeForLoad) {
        setLoadingState(true);
        showNotice("Preparing excluded groups…", "Loading data for excluded group filters — duration depends on your number of notes and your computer's speed.");
      }
      const failed = [];
      try {
        const results = await Promise.all(exGroups.map(async grp => {
          try {
            const notes = await loadGroupNotesForExclusion(grp);
            return { grp, notes };
          } catch (err) {
            console.warn("[Metadata] Failed to fetch excluded group:", grp, err);
            failed.push(grp);
            return { grp, notes: [] };
          }
        }));
        if (seq !== state.excludedSeq) return [];
        const out = new Set();
        results.forEach(entry => {
          (entry.notes || []).forEach(n => { if (n && n.uuid) out.add(n.uuid); });
        });
        state.excludedGroupUUIDs = out;
        if (failed.length > 0) {
          showNotice("Excluded Group Load Failed", "Could not load: " + failed.join(", "), { state: "error", showOk: true });
        }
        return failed;
      } finally {
        if (showNoticeForLoad && seq === state.excludedSeq) {
          clearLoadingUI();
          if (failed.length === 0) hideNotice();
        }
      }
    }

    function setGroupMode(mode) {
      state.groupMode = mode;
      document.getElementById("btnGroupFree").classList.toggle("active", mode === "FREE");
      document.getElementById("btnGroupOr").classList.toggle("active", mode === "OR");
      document.getElementById("btnGroupAnd").classList.toggle("active", mode === "AND");
      if (mode === "FREE" && state.selectedGroups.size > 1) {
        const first = state.selectedGroups.values().next().value;
        state.selectedGroups.clear();
        state.selectedGroups.add(first);
        savePrefs();
        applySelectedGroups(false);
        return;
      }
      savePrefs();
      if (state.selectedGroups.size > 1) {
        applySelectedGroups(false);
      }
    }
    document.getElementById("btnGroupFree").addEventListener("click", () => setGroupMode("FREE"));
    document.getElementById("btnGroupOr").addEventListener("click", () => setGroupMode("OR"));
    document.getElementById("btnGroupAnd").addEventListener("click", () => setGroupMode("AND"));
    document.getElementById("btnClearGroups").addEventListener("click", () => {
      state.selectedGroups.clear();
      state.excludedGroups.clear();
      state.excludedSeq += 1;
      state.excludedGroupUUIDs = new Set();
      switchToBaseCache();
    });

    async function toggleGroupPill(grp, isExclude) {
      if (isExclude) {
        state.selectedGroups.delete(grp);
        if (state.excludedGroups.has(grp)) state.excludedGroups.delete(grp);
        else state.excludedGroups.add(grp);
        const failedExcluded = await refreshExcludedGroupUUIDs();
        if (state.selectedGroups.size === 0) {
          switchToBaseCache(failedExcluded.length > 0);
        } else {
          applySelectedGroups(false);
        }
        return;
      }

      state.excludedGroups.delete(grp);
      if (state.groupMode === "FREE") {
        if (state.selectedGroups.has(grp) && state.selectedGroups.size === 1) {
          state.selectedGroups.clear();
        } else {
          state.selectedGroups.clear();
          state.selectedGroups.add(grp);
        }
      } else {
        if (state.selectedGroups.has(grp)) state.selectedGroups.delete(grp);
        else state.selectedGroups.add(grp);
      }
      const failedExcluded = await refreshExcludedGroupUUIDs();
      if (state.selectedGroups.size === 0) {
        switchToBaseCache(failedExcluded.length > 0);
      } else {
        applySelectedGroups(false);
      }
    }

    document.getElementById("groupFilterSection").addEventListener("click", e => {
      const btn = e.target.closest("[data-group]");
      if (!btn) return;
      toggleGroupPill(btn.getAttribute("data-group"), e.altKey);
    });
    document.getElementById("groupFilterSection").addEventListener("contextmenu", e => {
      const btn = e.target.closest("[data-group]");
      if (!btn) return;
      e.preventDefault();
      toggleGroupPill(btn.getAttribute("data-group"), true);
    });

    function setTagMode(mode) {
      state.tagMode = mode;
      document.getElementById("btnTagFree").classList.toggle("active", mode === "FREE");
      document.getElementById("btnTagOr").classList.toggle("active", mode === "OR");
      document.getElementById("btnTagAnd").classList.toggle("active", mode === "AND");
      if (mode === "FREE" && state.selectedTags.size > 1) {
        const first = state.selectedTags.values().next().value;
        state.selectedTags.clear();
        state.selectedTags.add(first);
        renderTagTree();
      }
      savePrefs();
      applyFiltersAndRender();
    }
    document.getElementById("btnTagFree").addEventListener("click", () => setTagMode("FREE"));
    document.getElementById("btnTagOr").addEventListener("click", () => setTagMode("OR"));
    document.getElementById("btnTagAnd").addEventListener("click", () => setTagMode("AND"));

    document.getElementById("btnExpandTags").addEventListener("click", () => {
      if (!state.tagTreeRoot) rebuildTagTreeCache();
      collectFolderPaths(state.tagTreeRoot, state.expandedNodes);
      renderTagTree();
    });
    document.getElementById("btnCollapseTags").addEventListener("click", () => {
      state.expandedNodes.clear();
      renderTagTree();
    });
    document.getElementById("excludeSubtagsChk").addEventListener("change", e => {
      state.excludeSubtags = e.target.checked;
      savePrefs();
      applyFiltersAndRender();
    });

    document.getElementById("btnClearTags").addEventListener("click", () => {
      state.selectedTags.clear();
      state.excludedTags.clear();
      renderTagTree();
      applyFiltersAndRender();
    });

    const debouncedRenderTagTree = debounce(() => renderTagTree(), 120);
    document.getElementById("tagSearchInput").addEventListener("input", e => {
      state.tagSearch = e.target.value;
      debouncedRenderTagTree();
    });

    function resetAllFilters() {
      state.keyword = "";
      state.exactMatch = false;
      state.selectedTags.clear();
      state.excludedTags.clear();
      state.selectedGroups.clear();
      state.excludedGroups.clear();
      state.excludedSeq += 1;
      state.excludedGroupUUIDs = new Set();
      state.tagSearch = "";
      document.getElementById("keywordInput").value = "";
      document.getElementById("exactMatchChk").checked = false;
      document.getElementById("tagSearchInput").value = "";
      switchToBaseCache();
    }`;
