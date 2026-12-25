/**
 * Client-side IndexedDB caching, base/on-demand fetching, and group combination logic.
 */
export const EMBED_SCRIPT_CACHE = `    // ── IndexedDB Cache (Base Vault Only) ──
    function openCacheDB() {
      return new Promise(resolve => {
        try {
          const req = indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = e => {
            const database = e.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
              database.createObjectStore(STORE_NAME, { keyPath: "key" });
            }
          };
          req.onsuccess = e => { db = e.target.result; resolve(db); };
          req.onerror = () => resolve(null);
        } catch (err) {
          console.warn("[Metadata] IndexedDB open error:", err);
          resolve(null);
        }
      });
    }

    function readBaseCache() {
      return new Promise(resolve => {
        if (!db || !db.objectStoreNames.contains(STORE_NAME)) return resolve(null);
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).get(BASE_CACHE_KEY);
          req.onsuccess = () => {
            const res = req.result;
            if (res && res.version === CACHE_VERSION && Array.isArray(res.notes)) {
              resolve(res);
            } else {
              resolve(null);
            }
          };
          req.onerror = () => resolve(null);
        } catch (err) {
          console.warn("[Metadata] Base cache read error:", err);
          resolve(null);
        }
      });
    }

    function writeBaseCache(notes, timestamp) {
      try { localStorage.setItem(CACHE_KEY_LAST_REFRESH, String(timestamp)); } catch (err) { console.warn("[Metadata] Failed to persist last refresh timestamp:", err); }
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put({
          key: BASE_CACHE_KEY,
          notes,
          timestamp,
          version: CACHE_VERSION
        });
      } catch (err) {
        console.warn("[Metadata] Cache write error:", err);
      }
    }

    function readOnDemandCache(formatKey) {
      return new Promise(resolve => {
        if (!db || !db.objectStoreNames.contains(STORE_NAME)) return resolve(null);
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).get(ONDEMAND_CACHE_PREFIX + formatKey);
          req.onsuccess = () => {
            const res = req.result;
            if (res && res.version === CACHE_VERSION && Array.isArray(res.notes)) {
              resolve(res);
            } else {
              resolve(null);
            }
          };
          req.onerror = () => resolve(null);
        } catch (err) {
          console.warn("[Metadata] On-demand cache read error:", err);
          resolve(null);
        }
      });
    }

    function writeOnDemandCache(formatKey, notes, timestamp) {
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put({
          key: ONDEMAND_CACHE_PREFIX + formatKey,
          notes,
          timestamp,
          version: CACHE_VERSION
        });
      } catch (err) {
        console.warn("[Metadata] On-demand cache write error:", err);
      }
    }

    // ── Fetch Base Cache & On-Demand Data ──
    function setLoadingState(loading) {
      state.isLoading = loading;
      const btn = document.getElementById("refreshBtn");
      if (btn) btn.classList.toggle("is-loading", loading);
    }

    function fetchBaseVault(forceNoticeTitle) {
      if (!window.callAmplenotePlugin) return;
      const startedAt = performance.now();
      setLoadingState(true);
      setProgress(20);
      showNotice(
        forceNoticeTitle || "Refreshing metadata cache…",
        "Working in the background. Duration depends on your number of notes and your computer's speed."
      );
      window.callAmplenotePlugin("refreshNotes", { insertFormat: "both_table" }).then(res => {
        setProgress(75);
        const notes = normalizeNotes(res && res.notes ? res.notes : []);
        const ts = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
        const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
        state.baseNotes = notes;
        state.activeNotes = notes;
        state.activeSource = "both_table";
        state.lastRefreshedAt = ts;
        state.activeRefreshedAt = ts;
        writeBaseCache(notes, ts);
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
        setProgress(100);
        setTimeout(() => setProgress(0), 350);
        setLoadingState(false);
        showNotice("Refresh Complete", "Base vault metadata cache has been updated.", {
          state: "done",
          showOk: true,
          stats: [
            { label: "Notes Cached", value: notes.length },
            { label: "Unique Tags", value: countUniqueTags(notes) },
            { label: "Duration", value: elapsed },
            { label: "Refreshed At", value: formatTimestamp(ts) }
          ]
        });
      }).catch(err => {
        console.error("[Metadata] Base refresh failed:", err);
        setProgress(0);
        setLoadingState(false);
        showNotice("Refresh Failed", String(err && err.message ? err.message : err), {
          state: "error",
          showOk: true
        });
      });
    }

    async function fetchOnDemand(formatKey, forceRefresh = false) {
      const isVolatile = VOLATILE_GROUPS.has(formatKey);

      if (!forceRefresh && !isVolatile) {
        // 1. Check in-memory cache first
        if (state.ondemandCache.has(formatKey)) {
          const mem = state.ondemandCache.get(formatKey);
          state.activeNotes = mem.notes;
          state.activeSource = formatKey;
          state.activeRefreshedAt = mem.timestamp;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return;
        }
        // 2. Fall back to lazy persistent IndexedDB cache
        const persisted = await readOnDemandCache(formatKey);
        if (persisted) {
          const notes = normalizeNotes(persisted.notes);
          const ts = persisted.timestamp || Date.now();
          state.ondemandCache.set(formatKey, { notes, timestamp: ts });
          state.activeNotes = notes;
          state.activeSource = formatKey;
          state.activeRefreshedAt = ts;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return;
        }
      }
      if (!window.callAmplenotePlugin) return;

      const label = ONDEMAND_LABELS[formatKey] || formatKey;
      const startedAt = performance.now();
      setLoadingState(true);
      setProgress(25);
      showNotice(
        (isVolatile ? "Fetching live status: " : "Fetching on-demand: ") + label,
        "May take a couple of minutes as this is an on-demand feature — duration depends on your number of notes and your computer's speed."
      );

      window.callAmplenotePlugin("refreshNotes", { insertFormat: formatKey }).then(res => {
        setProgress(80);
        const notes = normalizeNotes(res && res.notes ? res.notes : []);
        const ts = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
        const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
        if (!isVolatile) {
          state.ondemandCache.set(formatKey, { notes, timestamp: ts });
          writeOnDemandCache(formatKey, notes, ts);
        }
        state.activeNotes = notes;
        state.activeSource = formatKey;
        state.activeRefreshedAt = ts;
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
        setProgress(100);
        setTimeout(() => setProgress(0), 350);
        setLoadingState(false);
        showNotice(
          isVolatile ? "Live Fetch Complete" : "On-Demand Scan Complete",
          isVolatile
            ? ("Fetched live results for " + label + " (not cached).")
            : ("Saved " + label + " to local cache for faster future loads."),
          {
            state: "done",
            showOk: true,
            stats: [
              { label: "Notes Found", value: notes.length },
              { label: "Unique Tags", value: countUniqueTags(notes) },
              { label: "Duration", value: elapsed },
              { label: "Source", value: label }
            ]
          }
        );
      }).catch(err => {
        console.error("[Metadata] On-demand fetch failed:", err);
        setProgress(0);
        setLoadingState(false);
        showNotice("On-Demand Fetch Failed", String(err && err.message ? err.message : err), {
          state: "error",
          showOk: true
        });
      });
    }

    function combineGroupNoteSets(groupResults, mode) {
      if (!groupResults.length) return [];
      if (groupResults.length === 1) return groupResults[0].notes;

      if (mode === "AND") {
        const sets = groupResults.map(gr => new Set(gr.notes.map(n => n.uuid)));
        const firstMap = new Map(groupResults[0].notes.map(n => [n.uuid, n]));
        const out = [];
        for (const [uuid, note] of firstMap.entries()) {
          if (sets.every(s => s.has(uuid))) out.push(note);
        }
        return out;
      }

      // OR (union) deduplicated by uuid
      const merged = new Map();
      groupResults.forEach(gr => {
        gr.notes.forEach(n => {
          const key = n.uuid || ("name:" + n.name);
          if (!merged.has(key)) merged.set(key, n);
        });
      });
      return Array.from(merged.values());
    }

    function resolveLocalQuickGroup(grp) {
      if (grp === "untitled") {
        return { grp, notes: state.baseNotes.filter(n => n.name === "Untitled Note"), timestamp: state.lastRefreshedAt };
      }
      if (grp === "untagged_local") {
        return { grp, notes: state.baseNotes.filter(n => !n.tags || !n.tags.length), timestamp: state.lastRefreshedAt };
      }
      return null;
    }

    async function applySelectedGroups(forceRefresh = false) {
      const groups = Array.from(state.selectedGroups);
      if (!groups.length) {
        switchToBaseCache();
        return;
      }
      if (groups.length === 1) {
        const single = groups[0];
        state.activeGroup = single;
        const local = resolveLocalQuickGroup(single);
        if (local) {
          state.activeNotes = local.notes;
          state.activeSource = single;
          state.activeRefreshedAt = local.timestamp;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return;
        }
        return fetchOnDemand(single, forceRefresh);
      }

      state.activeGroup = "";
      const toFetch = [];
      const resolved = [];

      for (const grp of groups) {
        const local = resolveLocalQuickGroup(grp);
        if (local) {
          resolved.push(local);
          continue;
        }
        const isVolatile = VOLATILE_GROUPS.has(grp);
        if (!forceRefresh && !isVolatile) {
          if (state.ondemandCache.has(grp)) {
            resolved.push({ grp, ...state.ondemandCache.get(grp) });
            continue;
          }
          const persisted = await readOnDemandCache(grp);
          if (persisted) {
            const notes = normalizeNotes(persisted.notes);
            const timestamp = persisted.timestamp || Date.now();
            state.ondemandCache.set(grp, { notes, timestamp });
            resolved.push({ grp, notes, timestamp });
            continue;
          }
        }
        toFetch.push(grp);
      }

      if (toFetch.length > 0 && window.callAmplenotePlugin) {
        const startedAt = performance.now();
        const labels = toFetch.map(g => ONDEMAND_LABELS[g] || g).join(", ");
        setLoadingState(true);
        setProgress(25);
        showNotice(
          "Fetching groups: " + labels,
          "May take a couple of minutes as these are on-demand features — duration depends on your number of notes and your computer's speed."
        );
        try {
          const fetched = await Promise.all(
            toFetch.map(grp =>
              window.callAmplenotePlugin("refreshNotes", { insertFormat: grp }).then(res => {
                const notes = normalizeNotes(res && res.notes ? res.notes : []);
                const timestamp = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
                if (!VOLATILE_GROUPS.has(grp)) {
                  state.ondemandCache.set(grp, { notes, timestamp });
                  writeOnDemandCache(grp, notes, timestamp);
                }
                return { grp, notes, timestamp };
              })
            )
          );
          resolved.push(...fetched);
          const combined = combineGroupNoteSets(resolved, state.groupMode);
          const maxTs = Math.max(...resolved.map(r => r.timestamp || 0), Date.now());
          const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";

          state.activeNotes = combined;
          state.activeSource = "multi_group";
          state.activeRefreshedAt = maxTs;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          setProgress(100);
          setTimeout(() => setProgress(0), 350);
          setLoadingState(false);
          showNotice("Multi-Group Scan Complete", "Combined " + groups.length + " groups using " + state.groupMode + " mode.", {
            state: "done",
            showOk: true,
            stats: [
              { label: "Notes Matched", value: combined.length },
              { label: "Unique Tags", value: countUniqueTags(combined) },
              { label: "Duration", value: elapsed },
              { label: "Combine Mode", value: state.groupMode }
            ]
          });
          return;
        } catch (err) {
          console.error("[Metadata] Multi-group fetch failed:", err);
          setProgress(0);
          setLoadingState(false);
          showNotice("Group Fetch Failed", String(err && err.message ? err.message : err), {
            state: "error",
            showOk: true
          });
          return;
        }
      }

      const combined = combineGroupNoteSets(resolved, state.groupMode);
      const maxTs = resolved.length ? Math.max(...resolved.map(r => r.timestamp || 0)) : state.lastRefreshedAt;
      state.activeNotes = combined;
      state.activeSource = "multi_group";
      state.activeRefreshedAt = maxTs;
      rebuildTagTreeCache();
      renderTagTree();
      applyFiltersAndRender();
    }

    function switchToBaseCache() {
      state.activeGroup = "";
      state.selectedGroups.clear();
      state.activeSource = "both_table";
      state.activeNotes = state.baseNotes;
      state.activeRefreshedAt = state.lastRefreshedAt;
      rebuildTagTreeCache();
      renderTagTree();
      applyFiltersAndRender();
    }
`;
