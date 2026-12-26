import {
    EMBED_STYLES,
    EMBED_TEMPLATE,
    EMBED_SCRIPT_STATE,
    EMBED_SCRIPT_CACHE,
    EMBED_SCRIPT_FILTERS,
    EMBED_SCRIPT_UI
} from './embed/index.js';

/**
 * HTML/CSS/JS Web Embed interface for the Metadata Plugin.
 * Assembles modular style, markup, and client-side script parts from `./embed/`.
 *
 * @param {object} app - The Amplenote app object (unused at render time).
 * @returns {string} Complete HTML document string for the Metadata Dashboard embed.
 */
export function renderMetadataEmbed(app) {
    return `
<!DOCTYPE html>
<html lang="en" data-theme="midnight">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Metadata Dashboard</title>
<script>
  (function() {
    try {
      var saved = localStorage.getItem("metadata_plugin_theme_v2");
      if (saved) document.documentElement.setAttribute("data-theme", saved);
    } catch (err) {}
  })();
</script>
<style>${EMBED_STYLES}</style>
</head>
<body>
${EMBED_TEMPLATE}
<script>
  (function() {
${EMBED_SCRIPT_STATE}

${EMBED_SCRIPT_CACHE}

${EMBED_SCRIPT_FILTERS}

${EMBED_SCRIPT_UI}
  })();
</script>
</body>
</html>
`;
}
