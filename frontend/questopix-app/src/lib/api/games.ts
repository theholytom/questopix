import config from "src/lib/config";
import type { GameDomainEntity } from "src/types/game";
import { getKeycloak } from "src/utils/keycloak";

type MarketplaceGameApiEntry = {
    creator?: { username?: string | null } | null;
    game?: GameDomainEntity | null;
};

type MarketplaceGamesApiResponse =
    | GameDomainEntity[]
    | {
          games?: MarketplaceGameApiEntry[] | GameDomainEntity[] | null;
      };

type GameApiResponse =
    | GameDomainEntity
    | {
          games?: MarketplaceGameApiEntry | GameDomainEntity | null;
          game?: MarketplaceGameApiEntry | GameDomainEntity | null;
      };


export const getToken = async (): Promise<string> => {
    // Získáme Keycloak instanci a token
    const keycloak = getKeycloak();
    
    if (keycloak.isTokenExpired(30)) {
        try {
            await keycloak.updateToken(30);
        } catch (error) {
            console.error("Failed to refresh token:", error);
            throw new Error("Authentication token expired and could not be refreshed");
        }
    }
    
    const token = keycloak.token;
    if (!token) {
        throw new Error("No authentication token available");
    }
    return token
}

const normalizeGame = (entry: MarketplaceGameApiEntry | GameDomainEntity | null | undefined): GameDomainEntity | null => {
    if (!entry) {
        return null;
    }

    // API may already return the flattened domain entity
    if ("gameId" in entry) {
        return entry;
    }

    const game = entry.game;
    if (!game) {
        return null;
    }

    const coverImage = game.coverImage;
    const normalizedCoverImage =
        typeof coverImage === "string" && coverImage.length > 0 && !coverImage.startsWith("http") && !coverImage.startsWith("data:")
            ? `data:image/png;base64,${coverImage}`
            : coverImage ?? null;

    return {
        ...game,
        coverImage: normalizedCoverImage,
        creatorUsername: entry.creator?.username ?? game.creatorUsername ?? null,
    };
};

const parseGamesResponse = (data: MarketplaceGamesApiResponse): GameDomainEntity[] => {
    const maybeGamesArray: (MarketplaceGameApiEntry | GameDomainEntity | null)[] = Array.isArray(data) ? data : data.games ?? [];

    return maybeGamesArray
        .map((item) => normalizeGame(item))
        .filter((game): game is GameDomainEntity => Boolean(game));
};

const fetchGames = async (init?: RequestInit): Promise<GameDomainEntity[]> => {
    const response = await fetch(`${config.apiBaseUrl}/games`, init);

    if (!response.ok) {
        throw new Error("Failed to fetch games.");
    }

    const data: MarketplaceGamesApiResponse = await response.json();

    return parseGamesResponse(data);
};

export const getMarketplaceGames = async (): Promise<GameDomainEntity[]> => fetchGames();

export const getMyGames = async (): Promise<GameDomainEntity[]> => {
    const token = await getToken();

    return fetchGames({
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const getMarketplaceGame = async (uuid: string): Promise<GameDomainEntity> => {
    const token = await getToken().catch(() => null);
    const headers: HeadersInit | undefined = token ? { Authorization: `Bearer ${token}` } : undefined;

    const response = await fetch(`${config.apiBaseUrl}/games/${uuid}`, {
        method: "GET",
        headers,
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`Game with id ${uuid} not found.`);
        }
        throw new Error(`Failed to fetch game: ${response.status} ${response.statusText}`);
    }

    const data: GameApiResponse = await response.json();
    console.debug("[getMarketplaceGame] raw response", data);

    // Extrahujeme game data z GameApiResponse
    // Může být buď GameDomainEntity přímo, nebo wrapped v { games: ... }
    const gameData: MarketplaceGameApiEntry | GameDomainEntity | null | undefined = 
        "gameId" in data 
            ? data  // Je to přímo GameDomainEntity
            : data.game ?? data.games ?? null;  // Preferujeme single game, fallback na games wrapper

    // Normalizujeme data
    const normalized =
        normalizeGame(gameData) ??
        // fallback: try direct game key if previous parse failed
        normalizeGame("gameId" in data ? data : (data as any)?.game ?? (data as any)?.games ?? null);

    if (!normalized) {
        throw new Error(`Failed to normalize game data for id ${uuid}`);
    }

    return normalized;
};

export const changeGameState = async (params: { gameId: string; isPublished: boolean; isPublic: boolean }): Promise<GameDomainEntity> => {
    const token = await getToken();
    const query = new URLSearchParams({
        isPublished: String(params.isPublished),
        isPublic: String(params.isPublic),
    }).toString();

    const response = await fetch(`${config.apiBaseUrl}/games/${params.gameId}?${query}`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new Error(`Failed to change game state: ${response.status} ${response.statusText}. ${errorText}`.trim());
    }

    const data: GameApiResponse = await response.json();
    console.debug("[changeGameState] raw response", data);
    const normalized = normalizeGame("gameId" in data ? data : data.game ?? data.games ?? null);

    if (!normalized) {
        throw new Error(`Failed to normalize game data for id ${params.gameId}`);
    }

    return normalized;
};

function prepareNewGameForApi(game: GameDomainEntity): Omit<GameDomainEntity, 'gameId'> {
    // Deep clone game (aby se neměnil originál)
    const { gameId, ...gameWithoutId } = game;
  
    return {
      ...gameWithoutId,
      stages: game.stages?.map(({ clientId, ...stageRest }) => ({
        ...stageRest,
      }))
    };
  }

/**
 * Vytvoří nebo aktualizuje hru na backendu
 * @param game - GameDomainEntity k odeslání
 * @returns Promise<GameDomainEntity> - Vytvořená/aktualizovaná hra
 */
export const saveGame = async (game: GameDomainEntity): Promise<GameDomainEntity> => {
    const isNewGame = !game.gameId || game.gameId.trim() === "";
    const url = isNewGame 
        ? `${config.apiBaseUrl}/games`
        : `${config.apiBaseUrl}/games/${game.gameId}`;
    
    const method = isNewGame ? "POST" : "PUT";

    const token =  await getToken()

    const preparedGame = isNewGame ? prepareNewGameForApi(game) : game

    const response = await fetch(url, {
        method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            authorization: `Bearer ${token}`,
            game: preparedGame 
        }),
    });


    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
            `Failed to ${isNewGame ? "create" : "update"} game: ${response.status} ${response.statusText}. ${errorText}`
        );
    }

    const returnedObject: MarketplaceGameApiEntry = await response.json();
    const savedGame: GameDomainEntity | null | undefined = returnedObject.game
    if (!savedGame) {
        throw new Error("No game returned from API");
      }  
    return savedGame;
};
