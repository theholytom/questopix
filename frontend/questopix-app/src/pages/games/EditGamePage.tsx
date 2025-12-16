import { useParams } from "@tanstack/react-router";

import Editor from "src/components/ui/pages/editor/Editor";
import { useGame } from "src/hooks/useGame";
import { editGameRoute } from "src/routes/router";

const EditGamePage = () => {
    const { gameId } : { gameId: string } = useParams({ from: editGameRoute.id });
    const { data: game, isLoading, isError, error } = useGame(gameId);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-text-primary">Načítání hry...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <p className="text-text-primary text-lg mb-2">Chyba při načítání hry</p>
                    <p className="text-text-secondary">{error?.message ?? "Neznámá chyba"}</p>
                </div>
            </div>
        );
    }

    if (!game) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-text-primary">Hra nebyla nalezena</p>
            </div>
        );
    }

    return (
        <div>
            <Editor gameEntity={game} />
        </div>
    );
};

export default EditGamePage;
