import { useQuery } from "@tanstack/react-query";
import { getMarketplaceGame } from "src/lib/api/games";
import type { GameDomainEntity } from "src/types/game";

export const MARKETPLACE_GAMES_QUERY_KEY = ["games", "marketplace"] as const;

export const GAME_QUERY_KEY = (gameId: string) => ["games", gameId] as const;

export const useGame = (gameId: string) =>
    useQuery<GameDomainEntity, Error>({
        queryKey: GAME_QUERY_KEY(gameId),
        queryFn: () => getMarketplaceGame(gameId),
        enabled: !!gameId, // Spustí se pouze pokud gameId existuje
        staleTime: 1000 * 60 * 5, // 5 minutes
    });