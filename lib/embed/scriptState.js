/**
 * Client-side constants, theme/group configuration, cache keys, and initial state.
 */
export const EMBED_SCRIPT_STATE = `    const THEMES = [
      { id: "light", name: "Clean Daylight", icon: "☀️", type: "light" },
      { id: "sepia", name: "Sepia Parchment", icon: "📜", type: "light" },
      { id: "matcha", name: "Matcha Latte", icon: "🍵", type: "light" },
      { id: "nord-light", name: "Nord Frost", icon: "🧊", type: "light" },
      { id: "midnight", name: "Midnight Slate", icon: "🌌", type: "dark" },
      { id: "nord", name: "Nord Arctic", icon: "❄️", type: "dark" },
      { id: "dracula", name: "Dracula Neo", icon: "🧛", type: "dark" },
      { id: "emerald", name: "Emerald Forest", icon: "🌲", type: "dark" }
    ];

    const GROUP_CATEGORIES = [
      { label: "Folders", items: [
        { value: "archived", label: "Archived" },
        { value: "deleted", label: "Deleted" },
        { value: "vault", label: "Vault" },
        { value: "plugin", label: "Plugins" }
      ]},
      { label: "Tags & People", items: [
        { value: "untagged", label: "Untagged" },
        { value: "person", label: "People" }
      ]},
      { label: "Shared", items: [
        { value: "created", label: "Created by Me" },
        { value: "public", label: "Public" },
        { value: "shared", label: "Shared" },
        { value: "shareReceived", label: "Shared w/ Me" },
        { value: "notCreated", label: "Not by Me" },
        { value: "shareSent", label: "Shared by Me" }
      ]},
      { label: "Date & Tasks", items: [
        { value: "today", label: "Today" },
        { value: "thisWeek", label: "This Week" },
        { value: "taskLists", label: "Task Lists" }
      ]},
      { label: "Low-Level", items: [
        { value: "saving", label: "Saving" },
        { value: "stale", label: "Stale" },
        { value: "indexing", label: "Indexing" }
      ]}
    ];

    const ONDEMAND_LABELS = {
      untitled: "Untitled Notes",
      untagged_local: "Untagged Notes",
      empty_content_only: "Undocumented Notes",
      published_only: "Published Notes",
      archived: "Archived",
      deleted: "Deleted",
      vault: "Vault",
      plugin: "Active Plugins",
      untagged: "Untagged",
      person: "People",
      created: "Created by Me",
      public: "Public URL",
      shared: "Shared Notes",
      shareReceived: "Shared with Me",
      notCreated: "Not Created by Me",
      shareSent: "Shared by Me",
      today: "Today",
      thisWeek: "This Week",
      taskLists: "Task Lists",
      saving: "Saving",
      stale: "Stale",
      indexing: "Indexing"
    };

    const CACHE_KEY_THEME = "metadata_plugin_theme_v2";
    const CACHE_KEY_LAST_REFRESH = "metadata_plugin_last_refreshed_v2";
    const CACHE_KEY_PREFS = "metadata_plugin_prefs_v2";
    const DB_NAME = "localindex_db";
    const DB_VERSION = 3;
    const STORE_NAME = "metadata_cache";
    const BASE_CACHE_KEY = "base_vault_v2";
    const ONDEMAND_CACHE_PREFIX = "ondemand_v2:";
    const VOLATILE_GROUPS = new Set(["saving", "stale", "indexing"]);
    const CACHE_VERSION = 2;

    const state = {
      themeIdx: 4, // midnight
      sidebarOpen: window.innerWidth > 760,
      baseNotes: [],
      activeNotes: [],
      filteredNotes: [],
      lastRefreshedAt: null,
      activeRefreshedAt: null,
      activeSource: "both_table", // "both_table" (cached) or on-demand format/group
      quickView: "cached_all", // cached_all | untitled | untagged_local | empty_content_only | published_only
      activeGroup: "",
      selectedGroups: new Set(),
      excludedGroups: new Set(),
      groupMode: "FREE", // FREE (single) | OR (union) | AND (intersection)
      tagMode: "FREE", // FREE | OR | AND
      selectedTags: new Set(),
      excludedTags: new Set(),
      excludeSubtags: false,
      expandedNodes: new Set(),
      tagSearch: "",
      tagTreeRoot: null,
      untaggedCount: 0,
      keyword: "",
      exactMatch: false,
      sortBy: "name_asc",
      ondemandCache: new Map(), // in-memory mirror of persisted on-demand views
      isLoading: false
    };

    let db = null;
    let noticeTimer = null;
`;
