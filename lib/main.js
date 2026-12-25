import { FILTER_OPTIONS } from './constants.js';
import { getNotes } from './filters.js';
import { generateOutput, appendSummary } from './formatter.js';
import { handleAction } from './actions.js';
import { generateFilename } from './utils.js';

/**
 * Set of generic insertFormat values that require at least one optional filter or sort criterion.
 * Standalone group/special reports (e.g. "archived", "untagged", "published_only") can run without them.
 */
const FILTER_REQUIRED_FORMATS = new Set(["both_table", "names_only", "tags_only", "raw_data"]);

/**
 * Main entry point for the Metadata plugin.
 * Prompts the user for filter/sort/export options, fetches matching notes,
 * generates the report, and dispatches to the chosen output destination.
 *
 * @param {object} app - The Amplenote app object injected by the plugin runtime.
 * @returns {Promise<void>}
 */
export async function runMetadataPlugin(app) {
    try {
        // Step 1: Ensure persistent settings exist; prompt user on first run if missing.
        const settings = app.settings || {};
        let outputMode = settings["Output Mode"];

        if (!outputMode) {
            const prefResult = await app.prompt("Welcome to Metadata Plugin! Choose your default preferences:", {
                inputs: [
                    {
                        label: "Default List Layout",
                        type: "select",
                        options: [
                            { label: "Bullet Points", value: "bullet" },
                            { label: "Sentences with / Comments", value: "sentence" }
                        ]
                    }
                ]
            });

            if (prefResult && prefResult[0]) {
                outputMode = prefResult[0];
                if (typeof app.setSetting === 'function') {
                    await app.setSetting("Output Mode", outputMode);
                }
            } else {
                outputMode = "bullet";
            }
        }

        const result = await app.prompt("Enter your filter criteria (Anyone or Both [Name_Tag]!)", {
            inputs: FILTER_OPTIONS
        });

        if (!result) {
            app.alert("Operation has been cancelled. Tata! Bye Bye! Cya!");
            return;
        }

        const [tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertOption, insertFormat] = result;

        // insertOption and insertFormat are the only truly mandatory fields
        if (!insertOption || !insertFormat) {
            app.alert("Note: Both insertOption and insertFormat (Mandatory Fields) must be selected");
            return;
        }

        // At least one filter or sort criterion is required for generic vault-wide formats
        const hasFilter = tagNames || nameFilter || sortOption || sortTagOption || sortTags;
        if (FILTER_REQUIRED_FORMATS.has(insertFormat) && !hasFilter) {
            app.alert("Note: At least one of the Optional Items (tagNames, nameFilter, sortOption, sortTagOption, or sortTags) must be selected");
            return;
        }

        app.alert("Working on it... This may take a few minutes for large notebooks. The app might seem unresponsive but we're working on it.");

        const inputs = { tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertOption, insertFormat, outputMode };
        const { results, publicResults } = await getNotes(app, inputs);

        const { resultText, resultCSV } = generateOutput(results, publicResults, insertFormat);
        const filename = generateFilename();

        // Count actual result items directly to avoid empty-string / table-header off-by-one errors
        const lineCount = insertFormat === "published_only" ? publicResults.length : results.size;

        const summaryObject = {
            lineCount,
            tagNames,
            nameFilter,
            sortOption,
            sortTagOption,
            sortTags,
            insertOption,
            insertFormat,
            filename,
            outputMode
        };

        const { finalText, finalCSV } = appendSummary(resultText, resultCSV, summaryObject);

        await handleAction(app, finalText, finalCSV, insertOption, filename, outputMode);

        app.alert("Results Generated and Pasted/Downloaded Successfully!");

    } catch (error) {
        console.error("[Metadata] runMetadataPlugin failed:", error);
        app.alert(String(error));
    }
}
