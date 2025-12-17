import JSZip from "jszip";
import type { GameDomainEntity } from "src/types/game";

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
 * Generates a .zip file containing the game export with info.json
 */
export const generateGameZip = async (game: GameDomainEntity): Promise<Blob> => {
    const zip = new JSZip();

    // Generate info.json
    const infoJson = gameToInfoJson(game);
    zip.file("info.json", JSON.stringify(infoJson, null, 2));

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
export const downloadGameZip = async (game: GameDomainEntity): Promise<void> => {
    const blob = await generateGameZip(game);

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
