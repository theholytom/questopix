import { useQuery } from "@tanstack/react-query";
import { getMyGames } from "src/lib/api/games";
import type { GameDomainEntity } from "src/types/game";

export const MY_GAMES_QUERY_KEY = ["games", "mine"] as const;

export const useMyGames = () =>
    useQuery<GameDomainEntity[], Error>({
        queryKey: MY_GAMES_QUERY_KEY,
        queryFn: getMyGames,
        staleTime: 1000 * 5, // 5 seconds
    });
