// This was vibe coded. The quality may suffer.
// However, it's an isolated module, so it should be fine.

import JSZip from "jszip";
import type { GameDomainEntity, ActionDomainEntity } from "src/types/game";

type InfoJsonLocation = {
    text: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
};

type InfoJson = {
    id: string;
    name: string;
    description: string;
    coverPhoto?: string;
    startLocation?: InfoJsonLocation;
    finishLocation?: InfoJsonLocation;
    attributes?: Record<string, string>;
};

/**
 * Converts a GameDomainEntity to info.json format
 */
export const gameToInfoJson = (game: GameDomainEntity): InfoJson => {
    const infoJson: InfoJson = {
        id: game.gameId,
        name: game.name,
        description: game.description,
    };

    // Map start location from the first stage with location
    if (game.stages && game.stages.length > 0) {
        const firstStageWithLocation = game.stages.find((stage) => stage.location && stage.location.coordinates.length > 0);
        if (firstStageWithLocation?.location) {
            const firstCoord = firstStageWithLocation.location.coordinates[0];
            infoJson.startLocation = {
                text: firstStageWithLocation.location.description || "Start location",
                coordinates: {
                    lat: firstCoord.latitude,
                    lng: firstCoord.longitude,
                },
            };
        }
    }

    // Map finish location from the last stage with location
    if (game.stages && game.stages.length > 0) {
        const lastStageWithLocation = [...game.stages].reverse().find((stage) => stage.location && stage.location.coordinates.length > 0);
        if (lastStageWithLocation?.location) {
            const firstCoord = lastStageWithLocation.location.coordinates[0];
            infoJson.finishLocation = {
                text: lastStageWithLocation.location.description || "Finish location",
                coordinates: {
                    lat: firstCoord.latitude,
                    lng: firstCoord.longitude,
                },
            };
        }
    }

    // Map attributes
    const attributes: Record<string, string> = {};
    if (game.expectedDuration) {
        attributes["Expected duration"] = game.expectedDuration;
    }
    if (game.mentalDifficulty !== null && game.mentalDifficulty !== undefined) {
        attributes["Mental difficulty"] = `${game.mentalDifficulty}/5`;
    }
    if (game.physicalDifficulty !== null && game.physicalDifficulty !== undefined) {
        attributes["Physical difficulty"] = `${game.physicalDifficulty}/5`;
    }

    if (Object.keys(attributes).length > 0) {
        infoJson.attributes = attributes;
    }

    return infoJson;
};

/**
 * Converts a GameDomainEntity stages to game.js JavaScript code
 */
export const gameToGameJs = (game: GameDomainEntity): string => {
    let js = "// Game variables\n";
    js += "var _score = 0;\n";
    js += "var _timerStart = Date.now();\n";
    js += "var _timeElapsed = 0;\n\n";

    if (!game.stages || game.stages.length === 0) {
        // Minimal fallback with a single start task
        js += "const start = {\n";
        js += "    onStart: () => {\n";
        js += `        heading("${escapeJs(game.name)}");\n`;
        js += `        text("${escapeJs(game.description)}");\n`;
        js += "    }\n";
        js += "};\n";
        return js;
    }

    // Sort stages by order
    const sortedStages = [...game.stages].sort((a, b) => (a.order || 0) - (b.order || 0));

    sortedStages.forEach((stage, index) => {
        const taskName = index === 0 ? "start" : sanitizeTaskName(stage.name || `task${index}`);
        const nextTaskName = index < sortedStages.length - 1
            ? (index === 0 ? sanitizeTaskName(sortedStages[index + 1].name || `task${index + 1}`) : null)
            : null;

        js += `// Stage ${index + 1}: ${stage.name}\n`;
        js += `const ${taskName} = {\n`;

        // Add location if present
        if (stage.location && stage.location.coordinates && stage.location.coordinates.length >= 3) {
            js += "    loc: [\n";
            stage.location.coordinates.forEach(coord => {
                js += `        [${coord.latitude}, ${coord.longitude}],\n`;
            });
            js += "    ],\n\n";
        }

        // Add onStartFirst if this is the first stage or if we need to track scoring
        const hasScoreChanges = stage.actions?.some(action => action.scoreChange && action.scoreChange !== 0);
        if (index === 0 || hasScoreChanges) {
            js += "    onStartFirst: () => {\n";
            if (index === 0) {
                js += "        _timerStart = Date.now();\n";
            }
            js += "    },\n\n";
        }

        // Add onStart
        js += "    onStart: () => {\n";

        // Add stage heading
        if (stage.name) {
            js += `        heading("${escapeJs(stage.name)}");\n`;
        }

        // Add stage description
        if (stage.description) {
            js += `        text("${escapeJs(stage.description)}");\n`;
        }

        // Add stage image
        if (stage.image) {
            js += `        image("${escapeJs(stage.image)}");\n`;
        }

        // Process actions
        if (stage.actions && stage.actions.length > 0) {
            const sortedActions = [...stage.actions].sort((a, b) => (a.order || 0) - (b.order || 0));

            sortedActions.forEach(action => {
                js += generateActionCode(action, index, sortedStages.length, nextTaskName);
            });
        } else {
            // If no actions and not last stage, add a continue button
            if (nextTaskName) {
                js += `        button("Continue", () => showTask("${nextTaskName}"));\n`;
            }
        }

        // Add finish for the last stage
        if (index === sortedStages.length - 1) {
            js += "        board(\"Results\", \"Score\", _score, \"Time\", Math.floor((Date.now() - _timerStart) / 60000) + \" min\");\n";
            js += "        finishGameButton(\"Return to Library\");\n";
        }

        js += "    }\n";
        js += "};\n\n";
    });

    return js;
};

/**
 * Generates JavaScript code for a specific action
 */
const generateActionCode = (action: ActionDomainEntity, _stageIndex: number, _totalStages: number, nextTaskName: string | null): string => {
    const content = action.content || "";
    const scoreChange = action.scoreChange || 0;
    let code = "";

    switch (action.actionType as string) {
        case "TEXT":
            code += `        text("${escapeJs(content)}");\n`;
            break;

        case "IMAGE":
            code += `        image("${escapeJs(content)}");\n`;
            break;

        case "BUTTON":
            if (nextTaskName) {
                code += `        button("${escapeJs(content || "Continue")}", () => {\n`;
                if (scoreChange !== 0) {
                    code += `            _score += ${scoreChange};\n`;
                }
                code += `            showTask("${nextTaskName}");\n`;
                code += `        });\n`;
            } else {
                code += `        button("${escapeJs(content || "Continue")}", () => {\n`;
                if (scoreChange !== 0) {
                    code += `            _score += ${scoreChange};\n`;
                }
                code += `        });\n`;
            }
            break;

        case "QUESTION":
            code += `        question("${escapeJs(content)}", (answer) => {\n`;
            code += `            // TODO: Add answer validation logic\n`;
            if (scoreChange !== 0) {
                code += `            _score += ${scoreChange};\n`;
            }
            if (nextTaskName) {
                code += `            popUp("Answer recorded", "${nextTaskName}");\n`;
            }
            code += `        });\n`;
            break;

        case "MULTICHOICE":
            // Parse options from content (assuming comma-separated)
            const options = content.split(",").map((opt: string) => opt.trim());
            const optionsStr = options.map((opt: string) => `"${escapeJs(opt)}"`).join(", ");
            code += `        multichoice("Choose an option:", (choice) => {\n`;
            code += `            // TODO: Add choice validation logic\n`;
            if (scoreChange !== 0) {
                code += `            _score += ${scoreChange};\n`;
            }
            if (nextTaskName) {
                code += `            showTask("${nextTaskName}");\n`;
            }
            code += `        }, ${optionsStr});\n`;
            break;

        case "TAKE_PICTURE":
            code += `        takePicture("${escapeJs(content || "Take a picture")}");\n`;
            if (nextTaskName) {
                code += `        button("Continue", () => showTask("${nextTaskName}"));\n`;
            }
            break;

        case "DISTANCE":
            // Parse coordinates from content (assuming "lat,lng" format)
            const coords = content.split(",").map((c: string) => parseFloat(c.trim()));
            if (coords.length >= 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
                code += `        distance(${coords[0]}, ${coords[1]});\n`;
            }
            break;

        default:
            code += `        text("${escapeJs(content)}");\n`;
            break;
    }

    return code;
};

/**
 * Escapes JavaScript string content
 */
const escapeJs = (str: string): string => {
    return str
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r")
        .replace(/\t/g, "\\t");
};

/**
 * Sanitizes a task name to be a valid JavaScript identifier
 */
const sanitizeTaskName = (name: string): string => {
    return name
        .replace(/[^a-zA-Z0-9_]/g, "_")
        .replace(/^[0-9]/, "_$&") // Prefix with _ if starts with number
        .toLowerCase();
};

/**
 * Generates a .zip file containing the game export with info.json and game.js
 */
export const generateGameZip = async (game: GameDomainEntity, coverImage: string): Promise<Blob> => {
    const zip = new JSZip();

    // Generate info.json
    const infoJson = gameToInfoJson(game);

    // Add cover image if provided
    let coverFilename: string | undefined;
    if (coverImage && coverImage.trim()) {
        try {
            // Extract the data URL (format: "data:image/png;base64,...")
            const dataUrlMatch = coverImage.match(/data:image\/(\w+);base64,(.+)/);
            if (dataUrlMatch) {
                const imageFormat = dataUrlMatch[1]; // e.g., "png", "jpeg", "jpg"
                const base64Data = dataUrlMatch[2];

                // Determine filename based on format
                coverFilename = `cover.${imageFormat}`;

                // Add the image to the zip
                zip.file(coverFilename, base64Data, { base64: true });

                // Update info.json to reference the cover image
                infoJson.coverPhoto = coverFilename;
            }
        } catch (error) {
            console.error("Error processing cover image:", error);
        }
    }

    zip.file("info.json", JSON.stringify(infoJson, null, 2));

    // Generate game.js
    const gameJs = gameToGameJs(game);
    zip.file("game.js", gameJs);

    // Generate the zip file
    const blob = await zip.generateAsync({ type: "blob" });
    return blob;
};

/**
 * Sanitizes a filename by removing invalid characters
 */
const sanitizeFilename = (filename: string): string => {
    return filename
        .replace(/[/\\?%*:|"<>]/g, "-") // Replace invalid characters with dash
        .replace(/\s+/g, "_") // Replace spaces with underscore
        .replace(/-+/g, "-") // Replace multiple dashes with single dash
        .trim();
};

/**
 * Triggers a download of the game as a .zip file
 */
export const downloadGameZip = async (game: GameDomainEntity, coverImage: string): Promise<void> => {
    const blob = await generateGameZip(game, coverImage);

    // Create a download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sanitizeFilename(game.name)}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
