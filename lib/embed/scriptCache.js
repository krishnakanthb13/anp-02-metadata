/**
 * Client-side IndexedDB caching, base/on-demand fetching, and group combination logic.
 */
export const EMBED_SCRIPT_CACHE = `    // ── IndexedDB Cache (Base Vault Only) ──
    function openCacheDB() {
      return new Promise(resolve => {
        try {
          if (!window.indexedDB) {
            console.warn("[Metadata] IndexedDB unavailable; caching disabled.");
            resolve(null);
            return;
          }
          const req = window.indexedDB.open(DB_NAME, DB_VERSION);
          let settled = false;
          const finish = value => {
            if (settled) return;
            settled = true;
            resolve(value);
          };
          req.onupgradeneeded = e => {
            const database = e.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
              database.createObjectStore(STORE_NAME, { keyPath: "key" });
            }
          };
          req.onsuccess = e => {
            if (settled) return;
            db = e.target.result;
            if (db) {
              db.onversionchange = () => {
                try { db.close(); } catch (err) { console.warn("[Metadata] Failed to close cache DB:", err); }
                db = null;
              };
              purgeStaleCacheEntries();
            }
            finish(db);
          };
          req.onerror = () => finish(null);
          req.onblocked = () => {
            console.warn("[Metadata] IndexedDB open blocked; caching disabled for this session.");
            finish(null);
          };
        } catch (err) {
          console.warn("[Metadata] IndexedDB open error:", err);
          resolve(null);
        }
      });
    }

    function purgeStaleCacheEntries() {
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.openCursor();
        req.onsuccess = e => {
          const cursor = e.target.result;
          if (!cursor) return;
          const value = cursor.value;
          const key = cursor.key;
          const knownKey = typeof key === "string" && (key === BASE_CACHE_KEY || key.startsWith(ONDEMAND_CACHE_PREFIX));
          if (!value || value.version !== CACHE_VERSION || !knownKey) {
            try { cursor.delete(); } catch (err) { console.warn("[Metadata] Cache cleanup delete error:", err); }
          }
          cursor.continue();
        };
        req.onerror = () => console.warn("[Metadata] Cache cleanup read error");
        tx.onerror = () => console.warn("[Metadata] Cache cleanup transaction error");
        tx.onabort = () => console.warn("[Metadata] Cache cleanup transaction aborted");
      } catch (err) {
        console.warn("[Metadata] Cache cleanup error:", err);
      }
    }

    function clearOnDemandCachePersistence() {
      if (!db || !db.objectStoreNames.contains(STORE_NAME)) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAllKeys();
        req.onsuccess = () => {
          const keys = Array.isArray(req.result) ? req.result : [];
          keys.forEach(key => {
            if (typeof key === "string" && key.startsWith(ONDEMAND_CACHE_PREFIX)) {
              try { store.delete(key); } catch (err) { console.warn("[Metadata] On-demand cache delete error:", err); }
            }
          });
        };
        req.onerror = () => console.warn("[Metadata] On-demand cache key read error");
        tx.onerror = () => console.warn("[Metadata] On-demand cache clear transaction error");
        tx.onabort = () => console.warn("[Metadata] On-demand cache clear transaction aborted");
      } catch (err) {
        console.warn("[Metadata] On-demand cache clear error:", err);
      }
    }

    function readBaseCache() {
      return new Promise(resolve => {
        if (!db || !db.objectStoreNames.contains(STORE_NAME)) return resolve(null);
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          tx.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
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
        tx.onerror = () => console.warn("[Metadata] Base cache write transaction error");
        tx.onabort = () => console.warn("[Metadata] Base cache write transaction aborted");
        const req = tx.objectStore(STORE_NAME).put({
          key: BASE_CACHE_KEY,
          notes,
          timestamp,
          version: CACHE_VERSION
        });
        req.onerror = () => console.warn("[Metadata] Base cache put error");
      } catch (err) {
        console.warn("[Metadata] Cache write error:", err);
      }
    }

    function readOnDemandCache(formatKey) {
      return new Promise(resolve => {
        if (!db || !db.objectStoreNames.contains(STORE_NAME)) return resolve(null);
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          tx.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
          const req = tx.objectStore(STORE_NAME).get(ONDEMAND_CACHE_PREFIX + formatKey);
          req.onsuccess = () => {
            const res = req.result;
            if (!res || res.version !== CACHE_VERSION || !Array.isArray(res.notes)) {
              resolve(null);
              return;
            }
            if (res.timestamp) {
              const age = Date.now() - Number(res.timestamp);
              if (!Number.isFinite(age) || age > ONDEMAND_CACHE_TTL_MS) {
                resolve(null);
                return;
              }
            }
            if (res.baseRefreshedAt != null && state.lastRefreshedAt != null && Number(res.baseRefreshedAt) !== Number(state.lastRefreshedAt)) {
              resolve(null);
              return;
            }
            resolve(res);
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
        tx.onerror = () => console.warn("[Metadata] On-demand cache write transaction error");
        tx.onabort = () => console.warn("[Metadata] On-demand cache write transaction aborted");
        const req = tx.objectStore(STORE_NAME).put({
          key: ONDEMAND_CACHE_PREFIX + formatKey,
          notes,
          timestamp,
          baseRefreshedAt: state.lastRefreshedAt || 0,
          version: CACHE_VERSION
        });
        req.onerror = () => console.warn("[Metadata] On-demand cache put error");
      } catch (err) {
        console.warn("[Metadata] On-demand cache write error:", err);
      }
    }

    // ── Fetch Base Cache & On-Demand Data ──
    function setLoadingState(loading) {
      state.isLoading = loading;
      const btn = document.getElementById("refreshBtn");
      if (btn) {
        btn.classList.toggle("is-loading", loading);
        btn.disabled = loading;
      }
    }

    function clearLoadingUI() {
      if (progressResetTimer) {
        clearTimeout(progressResetTimer);
        progressResetTimer = null;
      }
      setProgress(0);
      setLoadingState(false);
    }

    function beginSyncRequest(preserveNotice = false) {
      state.requestSeq += 1;
      clearLoadingUI();
      if (!preserveNotice) hideNotice();
      return state.requestSeq;
    }

    function scheduleProgressReset() {
      if (progressResetTimer) clearTimeout(progressResetTimer);
      progressResetTimer = setTimeout(() => {
        progressResetTimer = null;
        setProgress(0);
      }, 350);
    }

    async function fetchBaseVault(forceNoticeTitle) {
      if (!window.callAmplenotePlugin) {
        showNotice("Host API unavailable", "Run this dashboard inside Amplenote to fetch notes.", { state: "error", showOk: true });
        return null;
      }
      const requestId = ++state.requestSeq;
      if (progressResetTimer) {
        clearTimeout(progressResetTimer);
        progressResetTimer = null;
      }
      const startedAt = performance.now();
      setLoadingState(true);
      setProgress(20);
      showNotice(
        forceNoticeTitle || "Refreshing metadata cache…",
        "Working in the background. Duration depends on your number of notes and your computer's speed."
      );
      try {
        const res = await window.callAmplenotePlugin("refreshNotes", { insertFormat: "both_table" });
        if (requestId !== state.requestSeq) return null;
        if (res && res.error) throw new Error(String(res.error));
        setProgress(75);
        const notes = normalizeNotes(res && res.notes ? res.notes : []);
        const ts = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
        const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
        const skipped = (res && res.skippedCount) ? res.skippedCount : 0;
        state.baseNotes = notes;
        state.activeNotes = notes;
        state.activeSource = "both_table";
        state.lastRefreshedAt = ts;
        state.activeRefreshedAt = ts;
        state.ondemandCache.clear();
        writeBaseCache(notes, ts);
        clearOnDemandCachePersistence();
        rebuildTagTreeCache();
        renderTagTree();
        applyFiltersAndRender();
        setProgress(100);
        scheduleProgressReset();
        setLoadingState(false);
        const stats = [
          { label: "Notes Cached", value: notes.length },
          { label: "Unique Tags", value: countUniqueTags(notes) },
          { label: "Duration", value: elapsed },
          { label: "Refreshed At", value: formatTimestamp(ts) }
        ];
        if (skipped > 0) stats.push({ label: "Skipped / Failed", value: skipped });
        showNotice("Refresh Complete", "Base vault metadata cache has been updated.", {
          state: "done",
          showOk: true,
          stats
        });
        return notes;
      } catch (err) {
        if (requestId !== state.requestSeq) return null;
        console.error("[Metadata] Base refresh failed:", err);
        clearLoadingUI();
        showNotice("Refresh Failed", String(err && err.message ? err.message : err), {
          state: "error",
          showOk: true
        });
        return null;
      }
    }

    async function fetchOnDemand(formatKey, forceRefresh = false) {
      const isVolatile = VOLATILE_GROUPS.has(formatKey);
      const requestId = ++state.requestSeq;
      if (state.isLoading) {
        clearLoadingUI();
        hideNotice();
      }

      if (!forceRefresh && !isVolatile) {
        if (state.ondemandCache.has(formatKey)) {
          const mem = state.ondemandCache.get(formatKey);
          state.activeNotes = mem.notes;
          state.activeSource = formatKey;
          state.activeRefreshedAt = mem.timestamp;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return true;
        }
        const persisted = await readOnDemandCache(formatKey);
        if (requestId !== state.requestSeq) return false;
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
          return true;
        }
      }
      if (!window.callAmplenotePlugin) {
        showNotice("Host API unavailable", "Run this dashboard inside Amplenote to fetch notes.", { state: "error", showOk: true });
        return false;
      }

      const label = ONDEMAND_LABELS[formatKey] || formatKey;
      const startedAt = performance.now();
      setLoadingState(true);
      setProgress(25);
      showNotice(
        (isVolatile ? "Fetching live status: " : "Fetching on-demand: ") + label,
        "May take a couple of minutes as this is an on-demand feature — duration depends on your number of notes and your computer's speed."
      );

      try {
        const res = await window.callAmplenotePlugin("refreshNotes", { insertFormat: formatKey });
        if (requestId !== state.requestSeq) return false;
        if (res && res.error) throw new Error(String(res.error));
        setProgress(80);
        const notes = normalizeNotes(res && res.notes ? res.notes : []);
        const ts = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
        const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
        const skipped = (res && res.skippedCount) ? res.skippedCount : 0;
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
        scheduleProgressReset();
        setLoadingState(false);
        const stats = [
          { label: "Notes Found", value: notes.length },
          { label: "Unique Tags", value: countUniqueTags(notes) },
          { label: "Duration", value: elapsed },
          { label: "Source", value: label }
        ];
        if (skipped > 0) stats.push({ label: "Skipped / Failed", value: skipped });
        showNotice(
          isVolatile ? "Live Fetch Complete" : "On-Demand Scan Complete",
          isVolatile
            ? ("Fetched live results for " + label + " (not cached).")
            : ("Saved " + label + " to local cache for faster future loads."),
          { state: "done", showOk: true, stats }
        );
        return true;
      } catch (err) {
        if (requestId !== state.requestSeq) return false;
        console.error("[Metadata] On-demand fetch failed:", err);
        clearLoadingUI();
        showNotice("On-Demand Fetch Failed", String(err && err.message ? err.message : err), {
          state: "error",
          showOk: true
        });
        return false;
      }
    }

    function combineGroupNoteSets(groupResults, mode) {
      if (!groupResults.length) return [];
      if (groupResults.length === 1) return groupResults[0].notes;

      if (mode === "AND") {
        const uuidSets = groupResults.map(gr => new Set(gr.notes.map(n => n && n.uuid).filter(Boolean)));
        return groupResults[0].notes.filter(n => n && n.uuid && uuidSets.every(set => set.has(n.uuid)));
      }

      const merged = new Map();
      groupResults.forEach((gr, gi) => {
        gr.notes.forEach((n, ni) => {
          const key = (n && n.uuid) ? ("u:" + n.uuid) : ("a:" + gi + ":" + ni);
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
        const local = resolveLocalQuickGroup(single);
        if (local) {
          beginSyncRequest();
          state.activeSource = single;
          state.activeNotes = local.notes;
          state.activeRefreshedAt = local.timestamp;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          return;
        }
        return fetchOnDemand(single, forceRefresh);
      }

      const requestId = ++state.requestSeq;
      if (state.isLoading) {
        clearLoadingUI();
        hideNotice();
      }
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
          if (requestId !== state.requestSeq) return;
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

      if (requestId !== state.requestSeq) return;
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
                if (res && res.error) throw new Error(String(res.error));
                const notes = normalizeNotes(res && res.notes ? res.notes : []);
                const timestamp = (res && res.lastRefreshedAt) ? res.lastRefreshedAt : Date.now();
                const skipped = (res && res.skippedCount) ? res.skippedCount : 0;
                if (!VOLATILE_GROUPS.has(grp)) {
                  state.ondemandCache.set(grp, { notes, timestamp });
                  writeOnDemandCache(grp, notes, timestamp);
                }
                return { grp, notes, timestamp, skippedCount: skipped };
              })
            )
          );
          if (requestId !== state.requestSeq) return;
          resolved.push(...fetched);
          const combined = combineGroupNoteSets(resolved, state.groupMode);
          const maxTs = Math.max(...resolved.map(r => r.timestamp || 0), Date.now());
          const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2) + "s";
          const skippedTotal = resolved.reduce((sum, r) => sum + (r.skippedCount || 0), 0);

          state.activeNotes = combined;
          state.activeSource = "multi_group";
          state.activeRefreshedAt = maxTs;
          rebuildTagTreeCache();
          renderTagTree();
          applyFiltersAndRender();
          setProgress(100);
          scheduleProgressReset();
          setLoadingState(false);
          const stats = [
            { label: "Notes Matched", value: combined.length },
            { label: "Unique Tags", value: countUniqueTags(combined) },
            { label: "Duration", value: elapsed },
            { label: "Combine Mode", value: state.groupMode }
          ];
          if (skippedTotal > 0) stats.push({ label: "Skipped / Failed", value: skippedTotal });
          showNotice("Multi-Group Scan Complete", "Combined " + groups.length + " groups using " + state.groupMode + " mode.", {
            state: "done",
            showOk: true,
            stats
          });
          return;
        } catch (err) {
          if (requestId !== state.requestSeq) return;
          console.error("[Metadata] Multi-group fetch failed:", err);
          clearLoadingUI();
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

    function switchToBaseCache(preserveNotice = false) {
      beginSyncRequest(preserveNotice);
      state.selectedGroups.clear();
      state.activeSource = "both_table";
      state.activeNotes = state.baseNotes;
      state.activeRefreshedAt = state.lastRefreshedAt;
      rebuildTagTreeCache();
      renderTagTree();
      applyFiltersAndRender();
    }
`;
