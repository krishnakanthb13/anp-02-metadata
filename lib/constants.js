export const FILTER_OPTIONS = [
    // Tag selection input
    {
        label: "Select Tags to filter (Max 10)", type: "tags", limit: 10, placeholder: "Enter tag/'s' (Max 10)"
    },
    // Name filter input
    {
        label: "Type Partial or Full name of the Note", type: "string", placeholder: "Enter Partial or Full name"
    },
    // Sort by note name option
    {
        label: "Sort by Note Name", type: "select", options: [
            { label: "None (Default)", value: "" },
            { label: "Ascending (ASC)", value: "asc" },
            { label: "Descending (DESC)", value: "desc" }
        ]
    },
    // Sort by tags option
    {
        label: "Sort by Tags", type: "select", options: [
            { label: "None (Default)", value: "" },
            { label: "Ascending (ASC)", value: "asc" },
            { label: "Descending (DESC)", value: "desc" }
        ]
    },
    // Alphabetically sort tags within a note
    {
        label: "Sort tags alphabetically (within a Note!)", type: "checkbox"
    },
    // Insert / Export options
    {
        label: "Insert / Export Options (Mandatory)", type: "select", options: [
            { label: "Insert into current note", value: "current_note" },
            { label: "Insert into new note", value: "new_note" },
            { label: "Download as markdown", value: "download_md" },
            { label: "Download as CSV", value: "download_csv" },
            { label: "Download as TXT", value: "download_txt" }
        ]
    },
    // Format selection option
    {
        label: "Select Report Type (Mandatory)", type: "select", options: [
            { label: "Note Name & Tags (Table)", value: "both_table" }, // Method 1
            { label: "Note Names Only", value: "names_only" }, // Method 1
            { label: "Note Tags Only", value: "tags_only" }, // Method 1
            { label: "Untitled Notes (Table)", value: "empty_names_only" }, // Method 1
            { label: "Untagged Notes (Table)", value: "empty_tags_only" }, // Method 1
            { label: "Undocumented Notes (w/Hidden-task/s)", value: "empty_content_only" }, // Method 2
            { label: "Published Notes (Table)", value: "published_only" }, // Method 1
            { label: "Archived - Grouped-folders", value: "archived" }, // Method 3
            { label: "Vault Notes - Grouped-folders", value: "vault" }, // Method 3
            { label: "Deleted Notes - Grouped-folders", value: "deleted" }, // Method 3
            { label: "Active plugin notes - Grouped-folders", value: "plugin" }, // Method 3
            { label: "Task Lists - Notes-having-tasks", value: "taskLists" }, // Method 3
            { label: "Un-tagged - Notes-untagged", value: "untagged" }, // Method 3
            { label: "Created by me - Shared-notes", value: "created" }, // Method 3
            { label: "Shared publicly - Shared-notes", value: "public" }, // Method 3
            { label: "Shared notes - Shared-notes", value: "shared" }, // Method 3
            { label: "Notes shared with me  - Shared-notes", value: "shareReceived" }, // Method 3
            { label: "Notes not created by me - Shared-notes", value: "notCreated" }, // Method 3
            { label: "Notes I shared with others - Shared-notes", value: "shareSent" }, // Method 3
            { label: "This week - Created-date", value: "thisWeek" }, // Method 3
            { label: "Today - Created-date", value: "today" }, // Method 3
            { label: "Notes Saving - Low-level-queries", value: "saving" }, // Method 3
            { label: "Notes Downloading - Low-level-queries", value: "stale" }, // Method 3
            { label: "Notes Indexing - Low-level-queries", value: "indexing" }, // Method 3
            { label: "Raw data", value: "raw_data" } // Method 1
        ]
    }
];
