import { useQuery } from "@tanstack/react-query";
import { getMarketplaceGames } from "src/lib/api/games";
import type { GameDomainEntity } from "src/types/game";

export const MARKETPLACE_GAMES_QUERY_KEY = ["games", "marketplace"] as const;

export const useMarketplaceGames = () =>
    useQuery<GameDomainEntity[], Error>({
        queryKey: MARKETPLACE_GAMES_QUERY_KEY,
        queryFn: getMarketplaceGames,
        staleTime: 1000 * 5, // 5 seconds
    });
