import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changeGameState } from "src/lib/api/games";
import type { GameDomainEntity } from "src/types/game";
import { GAME_QUERY_KEY } from "./useGame";
import { MY_GAMES_QUERY_KEY } from "./useMyGames";

type ChangeGameStateVariables = {
    gameId: string;
    isPublished: boolean;
    isPublic?: boolean;
};

export const useChangeGameState = () => {
    const queryClient = useQueryClient();

    return useMutation<GameDomainEntity, Error, ChangeGameStateVariables>({
        mutationFn: ({ gameId, isPublished, isPublic }) =>
            changeGameState({
                gameId,
                isPublished,
                isPublic: isPublic ?? isPublished,
            }),
        onSuccess: (updatedGame) => {
            queryClient.setQueryData<GameDomainEntity>(GAME_QUERY_KEY(updatedGame.gameId), updatedGame);
            queryClient.invalidateQueries({ queryKey: MY_GAMES_QUERY_KEY });
        },
    });
};
