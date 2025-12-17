import { useEffect, useState } from "react";
import type { GameDomainEntity, StageDomainEntity } from "src/types/game";
import { Container } from "../../Container";
import { EditorHeader } from "./EditorHeader";
import { Stage } from "./Stage";
import { saveGame } from "src/lib/api/games";
import { useNavigate } from "@tanstack/react-router";
import PathConstants from "src/routes/PathConstants";

const createEmptyStage = (order: number): StageDomainEntity => ({
  stageId: null,
  clientId: crypto.randomUUID(),
  name: "",
  description: "",
  image: null,
  stageType: null,
  order,
  actions: [],
  location: null,
});

const createEmptyGame = (): GameDomainEntity => ({
  gameId: "",
  name: "Název hry",
  description: "",
  coverImage: null,
  startText: null,
  endText: null,
  expectedDuration: null,
  mentalDifficulty: null,
  physicalDifficulty: null,
  isPublic: false,
  isPublished: false,
  creatorUsername: null,
  stages: [],
});

interface EditorProps {
  gameEntity?: GameDomainEntity;
}

const Editor = ({ gameEntity }: EditorProps) => {
  const storageKey = gameEntity?.gameId ?? `gameDraft_new_v1`;

  const [gameDraft, setGameDraft] = useState<GameDomainEntity>(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (error) {
        console.error("Chyba při JSON parsingu", error);
        return null;
      }
    }
    return gameEntity ?? createEmptyGame();
  });

  const navigate = useNavigate();

  // když se změní gameEntity (např. po fetchnutí), nahradit draft
  useEffect(() => {
    if (gameEntity) setGameDraft(gameEntity);
  }, [gameEntity]);

  // persist (debounce)
  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem(storageKey, JSON.stringify(gameDraft));
    }, 300);
    return () => clearTimeout(id);
  }, [gameDraft, storageKey]);

  const handleGamePatch = (patch: Partial<GameDomainEntity>) => {
    setGameDraft((g) => ({ ...g, ...patch }));
  };

  const updateStage = (
    id: { stageId?: number | null; clientId?: string },
    patch: Partial<StageDomainEntity>
  ) => {
    setGameDraft((g) => {
      const stages = g.stages ?? [];
      const updated = stages.map((s) => {
        const matchByStageId = id.stageId != null && s.stageId === id.stageId;
        const matchByClientId = id.clientId && s.clientId === id.clientId;
        return matchByStageId || matchByClientId ? { ...s, ...patch } : s;
      });
      return { ...g, stages: updated };
    });
  };

  const deleteStage = (id: { stageId?: number | null; clientId?: string }) => {
    setGameDraft((g) => {
      const stages = g.stages ?? [];
      const filtered = stages.filter(
        (s) =>
          (id.stageId != null ? s.stageId !== id.stageId : true) &&
          (id.clientId ? s.clientId !== id.clientId : true)
      );
      // přepočítat order 0..N-1
      const reindexed = filtered.map((s, idx) => ({ ...s, order: idx }));
      return { ...g, stages: reindexed };
    });
  };

  const addStage = () => {
    setGameDraft((g) => {
      const stages = g.stages ?? [];
      const nextOrder = stages.length;
      return { ...g, stages: [...stages, createEmptyStage(nextOrder)] };
    });
  };

  const handleSubmit = async () => {
    try {
      const savedGame = await saveGame(gameDraft);
      console.log("Hra úspěšně uložena:", savedGame);

      // // Možná také aktualizovat localStorage s novým gameId
      // if (savedGame.gameId) {
      //   const newStorageKey = savedGame.gameId;
      //   localStorage.setItem(newStorageKey, JSON.stringify(savedGame));
      //   // Smazat starý draft, pokud existoval
      //   if (storageKey !== newStorageKey) {
      //     localStorage.removeItem(storageKey);
      //   }
      // }

      localStorage.removeItem(storageKey);

      navigate({
        to: PathConstants.MY_GAMES
      })

      alert("INFO: Hra byla úspěšně uložena.")

      // Zde můžete přidat toast notifikaci nebo redirect
      // např. navigate(`/games/${savedGame.gameId}`);
    } catch (error) {
      console.error("Chyba při ukládání hry:", error);
      // Zde můžete přidat error handling, např. toast notifikaci
      alert(
        `Chyba při ukládání hry: ${
          error instanceof Error ? error.message : "Neznámá chyba"
        }`
      );
    }
  };

  const handleClear = () => {
    // Smazat z localStorage
    localStorage.removeItem(storageKey);
    // Reset stavu na prázdnou hru
    setGameDraft(createEmptyGame());
    console.log("Editor byl vymazán");
  };

  return (
    <div className="w-full h-full bg-gradient-to-b from-background-secondary to-background-primary flex flex-col">
      <Container>
        <EditorHeader
          name={gameDraft.name}
          description={gameDraft.description ?? ""}
          image={gameDraft.coverImage ?? undefined}
          expectedDuration={gameDraft.expectedDuration ?? undefined}
          mentalDifficulty={gameDraft.mentalDifficulty ?? null}
          physicalDifficulty={gameDraft.physicalDifficulty ?? null}
          onSave={(patch) => handleGamePatch(patch)}
          onSubmit={handleSubmit}
          onClear={handleClear}
        />
        {(gameDraft.stages ?? []).map((stage, index) => (
          <Stage
            key={stage.clientId ?? stage.stageId ?? stage.order ?? index}
            stage={stage}
            stageNumber={index + 1}
            onChange={(id, patch) => updateStage(id, patch)}
            onDelete={(id) => deleteStage(id)}
          />
        ))}
      </Container>
      <div className="flex justify-center mt-auto mb-20 ">
        <button
          onClick={addStage}
          className="mt-10 inline-flex items-center justify-center gap-3 bg-teal-500 hover:bg-teal-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-lg font-medium transition-colors"
        >
          Přidat stanoviště
        </button>
      </div>
    </div>
  );
};

export default Editor;
