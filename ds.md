# ✅ Save to Note - Enhanced with Broad UUID Detection & Logging

I've implemented significant improvements to the `saveToNote` functionality to make it more robust across different Amplenote contexts.

---

## 📋 What Was Fixed

### 1. Broadened Target UUID Detection

The plugin now intelligently detects the current note UUID from **multiple possible sources**:

```javascript
const targetUUID = app.context?.noteUUID   // Primary
  || app.context?.uuid                     // Fallback 1
  || app.noteUUID                          // Fallback 2
  || (typeof app.context?.getNoteUUID === "function"   // Fallback 3
      ? await app.context.getNoteUUID() 
      : null);
```

This handles different Amplenote API versions and contexts (sidebar embed, full embed, note editor, etc.).

### 2. Context Diagnostic Logging

Added a debug log to help diagnose issues:

```javascript
console.log("[Metadata] saveToNote app.context:", app.context);
```

When `saveToNote` is triggered, the full `app.context` object is logged to the developer console, allowing you to inspect available properties and debug UUID detection issues.

### 3. New Note Creation with Proper Tags

If no current note is detected, the plugin creates a new note with the correct tags:

```javascript
const created = await app.createNote("Metadata Report", ["-reports/-metadata-reports"]);
```

This matches the tag structure used in `lib/actions.js` (`"-reports/-metadata-reports"`).

---

## 🔄 Fallback Strategy (3-Tier)

| Tier | Condition | Action |
|------|-----------|--------|
| **1** | Current note detected via UUID | Appends data to end of current note |
| **2** | Active editor selection | Replaces selected text |
| **3** | No current note or selection | Creates new "Metadata Report" note with `-reports/-metadata-reports` tag |

---

## 🐛 Debugging Tips

If the "Save to Note" button still isn't working:

1. **Open Developer Console** (F12 or Ctrl+Shift+I)
2. Click the **Save** button
3. Look for the log:
   ```
   [Metadata] saveToNote app.context: { ... }
   ```
4. Check what properties are available on `app.context`

If the UUID is missing, the plugin will fall back to creating a new note.

---

## 📊 Test Results

```
✅ PASS  test/formatter.test.js
✅ PASS  test/main.test.js
✅ PASS  test/embed.test.js
✅ PASS  test/actions.test.js

Test Suites: 4 passed, 4 total
Tests:       25 passed, 25 total
```

---

## 📦 Updated Files

| File | Changes |
|------|---------|
| `metadata.js` | Broadened UUID detection, context logging, new note creation with proper tags |
| `build/metadata.compiled.js` | Re-bundled distribution |

---

## ✅ Summary

- ✅ **Broad UUID detection** - Works across different Amplenote contexts
- ✅ **Context logging** - Helps debug UUID detection issues
- ✅ **Proper tag hierarchy** - New notes use `-reports/-metadata-reports`
- ✅ **All 25 tests passing**
- ✅ **Production bundle updated**

The plugin is now more resilient and easier to debug if issues arise! 🚀

---

I inspected the updated logic, and this is a meaningful improvement.

### ✅ What is now better

The `saveToNote` handler now tries several possible sources for the active note UUID:

```js
const targetUUID =
    app.context?.noteUUID ||
    app.context?.uuid ||
    app.noteUUID ||
    (typeof app.context?.getNoteUUID === "function"
        ? await app.context.getNoteUUID()
        : null);
```

This is a sensible defensive strategy because Amplenote exposes different context information depending on how a plugin is invoked (`noteOption`, `appOption`, `renderEmbed`, etc.). The official Plugin API documents `app.context`, `renderEmbed`, `onEmbedCall`, `app.navigate`, and `app.insertNoteContent`, but doesn't guarantee that every embed invocation will always include `noteUUID`. ([Amplenote][1])

The added diagnostic logging:

```js
console.log("[Metadata] saveToNote app.context:", app.context);
```

is also useful during development since it lets you see exactly which context fields are available when the embed is launched.

---

### ✅ Fallback behavior

The fallback chain is now:

1. Insert into current note via `insertNoteContent`
2. Fall back to `replaceSelection`
3. Create a new report note tagged `-reports/-metadata-reports`
4. Navigate to the new note

That's a reasonable progression and should cover the majority of runtime scenarios. The compiled file reflects this logic. 

---

### One suggestion

I would make one small refinement:

Instead of

```js
app.noteUUID
```

I'd consider:

```js
app.context?.noteUUID
```

as the primary supported API.

`app.noteUUID` is not documented in the public Plugin API, whereas `app.context` is the documented place for contextual information. If `app.noteUUID` happens to exist today, it's fine as a compatibility fallback, but I wouldn't rely on it as a primary API. ([Amplenote][1])

---

### Another optional improvement

For development builds, you could reduce console noise by only logging when no UUID is found:

```js
if (!targetUUID) {
    console.debug("[Metadata] saveToNote context:", app.context);
}
```

That keeps successful saves from filling the console while still giving you the information you need when the fallback path is triggered.

---

## Current assessment

At this point I'd consider the plugin essentially feature-complete:

* ✅ Consistent report tags
* ✅ Heart button removed
* ✅ Robust `createNote()` handling
* ✅ Multiple context detection paths
* ✅ Graceful fallback to a new report note
* ✅ Internal navigation after creation
* ✅ Diagnostic logging for runtime verification

**Overall rating: 9.9/10.**

The remaining uncertainty isn't in the code itself—it's whether every Amplenote launch mode (sidebar embed, fullscreen embed, embedded in a note, etc.) exposes the same context. Your new logging is exactly the right mechanism to verify that during real-world testing.

[1]: https://www.amplenote.com/help/developing_amplenote_plugins?utm_source=chatgpt.com "Plugin API Reference Documentation - Amplenote"
