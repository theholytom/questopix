import { useParams } from "@tanstack/react-router";
import Editor from "src/components/ui/pages/editor/Editor";
import { useGame } from "src/hooks/useGame";
import { editGameRoute } from "src/routes/router";
import type { GameDomainEntity } from "src/types/game";

const EditGamePage = () => {
  const { gameId }: { gameId: string } = useParams({ from: editGameRoute.id });

  const checkLocalStorage = (): GameDomainEntity | null | undefined => {
    const raw = localStorage.getItem(gameId);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (error) {
        console.error("Chyba při JSON parsingu", error);
        return null;
      }
    }
  }

  const localDraft = checkLocalStorage()

  if (localDraft !== null && localDraft !== undefined) {
    // console.debug("Loaded game from local storage")
    return (
      <div>
        <Editor gameEntity={localDraft}/>
      </div>
    );
  } else {
    const { data: fetchedGame, isLoading, isError, error } = useGame(gameId);

    // console.debug("fetching game")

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
              <p className="text-text-primary text-lg mb-2">
                Chyba při načítání hry
              </p>
              <p className="text-text-secondary">
                {error?.message ?? "Neznámá chyba"}
              </p>
            </div>
          </div>
        );
      }
    
      if (!fetchedGame) {
        return (
          <div className="flex items-center justify-center min-h-screen">
            <p className="text-text-primary">Hra nebyla nalezena</p>
          </div>
        );
      }
    
      return (
        <div>
          <Editor gameEntity={fetchedGame} />
        </div>
      );
    };


  }

  

export default EditGamePage;
