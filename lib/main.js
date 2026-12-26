import {
    FILTER_OPTIONS,
    FILTER_REQUIRED_FORMATS,
    OUTPUT_MODES,
    VALID_INSERT_OPTIONS,
    VALID_REPORT_FORMATS,
    VALID_SORT_VALUES
} from './constants.js';
import { getNotes } from './filters.js';
import { generateOutput, appendSummary } from './formatter.js';
import { handleAction } from './actions.js';
import {
    generateFilename,
    normalizeError,
    normalizeNameFilter,
    parseTagsArray,
    resolvePromptScalar
} from './utils.js';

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
        const settings = app.settings || {};
        const storedMode = settings["Output Mode"];
        let outputMode = OUTPUT_MODES.has(storedMode) ? storedMode : null;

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

            const choice = resolvePromptScalar(prefResult);
            if (OUTPUT_MODES.has(choice)) {
                outputMode = choice;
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
            await app.alert("Operation has been cancelled. Tata! Bye Bye! Cya!");
            return;
        }

        const [tagNames, nameFilter, sortOption, sortTagOption, sortTags, insertOption, insertFormat] = result;

        if (!insertOption || !insertFormat) {
            await app.alert("Note: Both insertOption and insertFormat (Mandatory Fields) must be selected");
            return;
        }

        if (!VALID_INSERT_OPTIONS.has(insertOption) || !VALID_REPORT_FORMATS.has(insertFormat)) {
            await app.alert("Note: The selected insert option or report type is invalid.");
            return;
        }

        const tagList = parseTagsArray(tagNames);
        const normalizedTagNames = tagList.join(", ");
        const normalizedNameFilter = normalizeNameFilter(nameFilter);
        const normalizedSortOption = VALID_SORT_VALUES.has(sortOption) ? sortOption : "";
        const normalizedSortTagOption = VALID_SORT_VALUES.has(sortTagOption) ? sortTagOption : "";
        const normalizedSortTags = Boolean(sortTags);

        const hasFilter = tagList.length > 0 || normalizedNameFilter || normalizedSortOption || normalizedSortTagOption || normalizedSortTags;
        if (FILTER_REQUIRED_FORMATS.has(insertFormat) && !hasFilter) {
            await app.alert("Note: At least one of the Optional Items (tagNames, nameFilter, sortOption, sortTagOption, or sortTags) must be selected");
            return;
        }

        await app.alert("Working on it... This may take a few minutes for large notebooks. The app might seem unresponsive but we're working on it.");

        const inputs = {
            tagNames: normalizedTagNames,
            nameFilter: normalizedNameFilter,
            sortOption: normalizedSortOption,
            sortTagOption: normalizedSortTagOption,
            sortTags: normalizedSortTags,
            insertOption,
            insertFormat,
            outputMode
        };
        const { results, publicResults, skippedCount } = await getNotes(app, inputs);

        const { resultText, resultCSV } = generateOutput(results, publicResults, insertFormat);
        const filename = generateFilename();

        const lineCount = insertFormat === "published_only" ? publicResults.length : results.size;

        const summaryObject = {
            lineCount,
            tagNames: normalizedTagNames,
            nameFilter: normalizedNameFilter,
            sortOption: normalizedSortOption,
            sortTagOption: normalizedSortTagOption,
            sortTags: normalizedSortTags,
            insertOption,
            insertFormat,
            filename,
            outputMode,
            skippedCount
        };

        const { finalText, finalCSV } = appendSummary(resultText, resultCSV, summaryObject);

        await handleAction(app, finalText, finalCSV, insertOption, filename, outputMode);

        await app.alert("Results Generated and Pasted/Downloaded Successfully!");

    } catch (error) {
        console.error("[Metadata] runMetadataPlugin failed:", error);
        await app.alert(normalizeError(error));
    }
}
