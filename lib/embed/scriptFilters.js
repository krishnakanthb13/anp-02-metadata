/* eslint-disable no-useless-escape */
/**
 * Client-side keyword boolean evaluation, hierarchical tag tree, group/tag mode toggles, and filter reset.
 */
export const EMBED_SCRIPT_FILTERS = `    // ── Keyword Boolean Evaluator ──
    function matchesKeyword(note, rawQuery, exactMatch) {
      const q = (rawQuery || "").trim();
      if (!q) return true;
      const haystack = (note.name + " " + (note.tags || []).join(" ")).toLowerCase();

      if (exactMatch) {
        return haystack.includes(q.replace(/^"+|"+$/g, "").toLowerCase());
      }

      // Split by OR first (lower precedence)
      const orClauses = q.split(/\s+OR\s+/i).map(s => s.trim()).filter(Boolean);
      return orClauses.some(clause => {
        // Tokenize phrases, NOT terms, AND keywords
        const tokens = [];
        const re = /"([^"]+)"|\S+/g;
        let m;
        while ((m = re.exec(clause)) !== null) {
          tokens.push(m[1] !== undefined ? m[1] : m[0]);
        }
        let negateNext = false;
        for (const tok of tokens) {
          if (/^AND$/i.test(tok)) continue;
          if (/^NOT$/i.test(tok)) { negateNext = true; continue; }
          const term = tok.toLowerCase();
          const hit = haystack.includes(term);
          if (negateNext ? hit : !hit) return false;
          negateNext = false;
        }
        return true;
      });
    }

    // ── Tag Tree (from anp-08-gallery) ──
    function rebuildTagTreeCache() {
      const root = { name: "", full: "", count: 0, children: new Map() };
      let untaggedCount = 0;

      state.activeNotes.forEach(note => {
        if (!note.tags || !note.tags.length) {
          untaggedCount++;
          return;
        }
        const seen = new Set();
        note.tags.forEach(tag => {
          const parts = String(tag).split("/").filter(Boolean);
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
      container.replaceChildren();
      if (!state.tagTreeRoot) rebuildTagTreeCache();
      const q = state.tagSearch.trim().toLowerCase();

      function addRow(label, count, depth, isSelected, isExcluded, onClick, onExclude, caretText, onCaret) {
        const row = document.createElement("div");
        row.className = "tree-row" + (isSelected ? " selected" : "") + (isExcluded ? " is-excluded" : "");
        row.style.paddingLeft = (6 + depth * 12) + "px";
        row.setAttribute("role", "treeitem");
        row.setAttribute("aria-selected", isSelected ? "true" : "false");
        row.tabIndex = 0;

        const caret = document.createElement("span");
        caret.className = "caret";
        caret.textContent = caretText || "";
        if (onCaret) {
          caret.setAttribute("role", "button");
          caret.addEventListener("click", e => { e.stopPropagation(); onCaret(); });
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
        addRow("Untagged", state.untaggedCount, 0, state.selectedTags.has("__untagged__"), state.excludedTags.has("__untagged__"), () => {
          toggleSelectedTag("__untagged__", false);
        }, () => {
          toggleSelectedTag("__untagged__", true);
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
      if (sel === "__untagged__") return tags.length === 0;
      if (state.excludeSubtags) return tags.some(t => t === sel);
      return tags.some(t => t === sel || t.startsWith(sel + "/"));
    }

    function noteMatchesSelectedTags(note) {
      const tags = note.tags || [];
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


    // Helper to resolve excluded group UUIDs into state.excludedGroupUUIDs
    async function refreshExcludedGroupUUIDs() {
      const exGroups = Array.from(state.excludedGroups);
      const out = new Set();
      if (!exGroups.length) {
        state.excludedGroupUUIDs = out;
        return;
      }
      for (const grp of exGroups) {
        const local = resolveLocalQuickGroup(grp);
        if (local) {
          local.notes.forEach(n => { if (n.uuid) out.add(n.uuid); });
          continue;
        }
        const isVolatile = VOLATILE_GROUPS.has(grp);
        if (!isVolatile && state.ondemandCache.has(grp)) {
          state.ondemandCache.get(grp).notes.forEach(n => { if (n.uuid) out.add(n.uuid); });
          continue;
        }
        if (!isVolatile) {
          const persisted = await readOnDemandCache(grp);
          if (persisted) {
            const notes = normalizeNotes(persisted.notes);
            const timestamp = persisted.timestamp || Date.now();
            state.ondemandCache.set(grp, { notes, timestamp });
            notes.forEach(n => { if (n.uuid) out.add(n.uuid); });
            continue;
          }
        }
        if (window.callAmplenotePlugin) {
          try {
            const res = await window.callAmplenotePlugin("refreshNotes", { insertFormat: grp });
            const notes = normalizeNotes(res && res.notes ? res.notes : []);
            const timestamp = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
            if (!isVolatile) {
              state.ondemandCache.set(grp, { notes, timestamp });
              writeOnDemandCache(grp, notes, timestamp);
            }
            notes.forEach(n => { if (n.uuid) out.add(n.uuid); });
          } catch (err) {
            console.warn("[Metadata] Failed to fetch excluded group:", grp, err);
          }
        }
      }
      state.excludedGroupUUIDs = out;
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
      state.excludedGroupUUIDs = new Set();
      switchToBaseCache();
    });

    async function toggleGroupPill(grp, isExclude) {
      state.quickView = "cached_all";
      if (isExclude) {
        state.selectedGroups.delete(grp);
        if (state.excludedGroups.has(grp)) state.excludedGroups.delete(grp);
        else state.excludedGroups.add(grp);
        await refreshExcludedGroupUUIDs();
        if (state.selectedGroups.size === 0) {
          applyFiltersAndRender();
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
      await refreshExcludedGroupUUIDs();
      if (state.selectedGroups.size === 0) {
        switchToBaseCache();
      } else {
        applySelectedGroups(false);
      }
    }

    // Listen to ALL [data-group] buttons inside Group Filter (Quick Views + Groups)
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
      state.excludedGroupUUIDs = new Set();
      state.tagSearch = "";
      state.quickView = "cached_all";
      state.activeGroup = "";
      document.getElementById("keywordInput").value = "";
      document.getElementById("exactMatchChk").checked = false;
      document.getElementById("tagSearchInput").value = "";
      switchToBaseCache();
    }`;
