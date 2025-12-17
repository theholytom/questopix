import { X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "src/components/ui/input";
import type {
  ActionType,
  LocationDomainEntity,
  StageDomainEntity,
  StageType,
} from "src/types/game";
import { Label } from "src/components/ui/label";
import Map from "./Map";
import { createCoords, createEmptyAction, createEmptyLocation, missionTypeOptions, stageTypeOptions } from "src/lib/utils/editorUtils";

interface StageProps {
  stage: StageDomainEntity;
  stageNumber: number;
  onChange: (
    id: { stageId?: number | null; clientId?: string },
    patch: Partial<StageDomainEntity>
  ) => void;
  onDelete: (id: { stageId?: number | null; clientId?: string }) => void;
}

export const Stage = ({
  stage,
  onDelete,
  stageNumber,
  onChange,
}: StageProps) => {
  
  const handleTypeChange = (value: string) => {
    const nextType = value as StageType;

    if (nextType === stage.stageType) return;

    const isNew = !stage.stageType;
    const shouldReset = !!stage.stageType && stage.stageType !== nextType;

    const defaultActions =
      nextType === "FIND_PLACE"
        ? [createEmptyAction("DISTANCE" as ActionType)]
        : nextType === "QUIZ"
        ? [
            createEmptyAction("MULTICHOICE" as ActionType),
            createEmptyAction("MULTICHOICE" as ActionType),
            createEmptyAction("MULTICHOICE" as ActionType),
            createEmptyAction("MULTICHOICE" as ActionType),
          ]
        : nextType === "MISSION"
        ? [createEmptyAction("TEXT" as ActionType)]
        : [];

    const nextActions =
      (isNew && !stage.actions?.length) || shouldReset
        ? defaultActions
        : stage.actions;

    const location = nextType !== "FIND_PLACE" ? null : createEmptyLocation();

    const newLocation = isNew ? stage.location : location;

    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      {
        stageType: nextType,
        actions: nextActions,
        location: newLocation,
      }
    );
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      { name: e.target.value }
    );

  const handleDescChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      { description: e.target.value }
    );

  const handleActionTypeChange = (idx: number, actionType: ActionType) => {
    const nextActions = (stage.actions ?? []).map((a, i) =>
      i === idx ? { ...a, actionType } : a
    );

    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      { actions: nextActions }
    );
  };

  const handleScoreChange = (idx: number, scoreChange: number | null) => {
    const nextActions = (stage.actions ?? []).map((a, i) =>
      i === idx ? { ...a, scoreChange } : a
    );

    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      { actions: nextActions }
    );

    // console.log("SCORE ON ID " + idx + ": " + nextActions.at(idx)?.scoreChange);
  };

  const handleContentChange = (idx: number, content: string) => {
    const nextActions = (stage.actions ?? []).map((a, i) =>
      i === idx ? { ...a, content } : a
    );

    // console.log(
    //   "CONTENT CHANGE on index: " + idx + ", to be saved: " + content
    // );

    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      { actions: nextActions }
    );

    // console.log("Content ON ID " + idx + ": " + nextActions.at(idx)?.content);
  };

  const handleCheckboxChange = (idx: number, order: number) => {
    const nextActions = (stage.actions ?? []).map((a, i) =>
      i === idx ? { ...a, order } : a
    );

    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      { actions: nextActions }
    );

    // console.log("CHECKBOX ON ID " + idx + ": " + nextActions.at(idx)?.order);
  };

  const handleLocationChange = (latitude: number, longitude: number) => {
    // Vytvoříme novou CoordinateDomainEntity
    const newCoordinate = createCoords(latitude, longitude);

    // Vytvoříme novou LocationDomainEntity s novými souřadnicemi
    // Pokud location neexistuje, vytvoříme novou prázdnou location
    const currentLocation = stage.location ?? createEmptyLocation();

    const newLocation: LocationDomainEntity = {
      ...currentLocation,
      coordinates: [newCoordinate], // Nahradíme pole novou souřadnicí na indexu 0
    };

    // Zavoláme onChange s novou location (immutable update)
    onChange(
      { stageId: stage.stageId, clientId: stage.clientId },
      { location: newLocation }
    );
  };

  return (
    <div className="py-3 space-y-4">
      <div className="flex items-start justify-between w-full">
        <div className="flex flex-col space-y-4">
          <h1 className="text-text-primary text-xl">
            Stanoviště {stageNumber}
          </h1>
          <Label className="text-text-primary">Typ stanoviště</Label>
          <Select
            defaultValue={stage.stageType ?? undefined}
            onValueChange={handleTypeChange}
          >
            <SelectTrigger className="bg-background-tertiary border-0 text-text-primary text-xl p-6">
              <SelectValue placeholder="Vyberte  " />
            </SelectTrigger>
            <SelectContent>
              {stageTypeOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <button
          onClick={() =>
            onDelete({ stageId: stage.stageId, clientId: stage.clientId })
          }
        >
          <X className="text-text-secondary hover:text-text-primary transition-colors w-6 h-6 mt-2" />
        </button>
      </div>

      <div className="flex gap-4">
        <div className="space-y-4 flex-1">
          {stage.stageType && (
            <div className="space-y-4 flex-1">
              <Label htmlFor="name" className="text-text-primary">
                {stage.stageType === "QUIZ" ? "Otázka" : "Název"}
              </Label>
              <Input
                id="name"
                type="text"
                placeholder={
                  stage.stageType === "QUIZ"
                    ? "Zde napište otázku pro stanoviště"
                    : "Zde napište název stanoviště"
                }
                className="text-text-primary bg-background-tertiary border-0"
                defaultValue={stage.name}
                onChange={handleNameChange}
              />
              <Label htmlFor="description" className="text-text-primary block">
                Popis
              </Label>
              <Input
                id="description"
                type="text"
                placeholder="Zde napiště popis stanoviště"
                className="text-text-primary bg-background-tertiary border-0"
                defaultValue={stage.description}
                onChange={handleDescChange}
              />
            </div>
          )}

          {stage.stageType === "QUIZ" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 grid-rows-2 gap-4">
                <div className="flex items-end w-full gap-2">
                  <div className="flex-1">
                    <Label htmlFor="option_1" className="text-text-primary">
                      Možnost 1
                    </Label>
                    <Input
                      id="option_1"
                      type="text"
                      placeholder="Možnost 1"
                      className="text-text-primary bg-background-tertiary border-0 w-full"
                      defaultValue={stage.actions?.[0]?.content}
                      onChange={(e) => handleContentChange(0, e.target.value)}
                    />
                  </div>
                  <Input
                    type="checkbox"
                    id="option_1_checkbox"
                    className="w-8 flex-shrink-0"
                    defaultChecked={
                      stage.actions?.[0]?.order === 1 ? true : false
                    }
                    onChange={(e) =>
                      handleCheckboxChange(0, e.target.checked ? 1 : 0)
                    }
                  />
                </div>
                <div className="flex items-end w-full gap-2">
                  <div className="flex-1">
                    <Label htmlFor="option_2" className="text-text-primary">
                      Možnost 2
                    </Label>
                    <Input
                      id="option_2"
                      type="text"
                      placeholder="Možnost 2"
                      className="text-text-primary bg-background-tertiary border-0 w-full"
                      defaultValue={stage.actions?.[1]?.content}
                      onChange={(e) => handleContentChange(1, e.target.value)}
                    />
                  </div>
                  <Input
                    type="checkbox"
                    id="option_2_checkbox"
                    className="w-8 flex-shrink-0"
                    defaultChecked={
                      stage.actions?.[1]?.order === 1 ? true : false
                    }
                    onChange={(e) =>
                      handleCheckboxChange(1, e.target.checked ? 1 : 0)
                    }
                  />
                </div>
                <div className="flex items-end w-full gap-2">
                  <div className="flex-1">
                    <Label htmlFor="option_3" className="text-text-primary">
                      Možnost 3
                    </Label>
                    <Input
                      id="option_3"
                      type="text"
                      placeholder="Možnost 3"
                      className="text-text-primary bg-background-tertiary border-0 w-full"
                      defaultValue={stage.actions?.[2]?.content}
                      onChange={(e) => handleContentChange(2, e.target.value)}
                    />
                  </div>
                  <Input
                    type="checkbox"
                    id="option_3_checkbox"
                    className="w-8 flex-shrink-0"
                    defaultChecked={
                      stage.actions?.[2]?.order === 1 ? true : false
                    }
                    onChange={(e) =>
                      handleCheckboxChange(2, e.target.checked ? 1 : 0)
                    }
                  />
                </div>
                <div className="flex items-end w-full gap-2">
                  <div className="flex-1">
                    <Label htmlFor="option_4" className="text-text-primary">
                      Možnost 4
                    </Label>
                    <Input
                      id="option_4"
                      type="text"
                      placeholder="Možnost 4"
                      className="text-text-primary bg-background-tertiary border-0 w-full"
                      defaultValue={stage.actions?.[3]?.content}
                      onChange={(e) => handleContentChange(3, e.target.value)}
                    />
                  </div>
                  <Input
                    type="checkbox"
                    id="option_4_checkbox"
                    className="w-8 flex-shrink-0"
                    defaultChecked={
                      stage.actions?.[3]?.order === 1 ? true : false
                    }
                    onChange={(e) =>
                      handleCheckboxChange(3, e.target.checked ? 1 : 0)
                    }
                  />
                </div>
              </div>
            </div>
          )}
          {stage.stageType === "MISSION" && (
            <div>
              <Label className="text-text-primary block">Typ úkolu</Label>
              <Select
                defaultValue={stage.actions?.[0]?.actionType ?? undefined}
                onValueChange={(val) =>
                  handleActionTypeChange(0, val as ActionType)
                }
              >
                <SelectTrigger className="w-[180px] bg-background-tertiary border-0 text-text-primary my-4">
                  <SelectValue placeholder="Typ úkolu" />
                </SelectTrigger>
                <SelectContent>
                  {missionTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {stage.stageType && (
            <div className="space-y-4 flex-1">
              <Label
                htmlFor="completion_points"
                className="text-text-primary block"
              >
                Body za splnění
              </Label>
              <Input
                id="completion_points"
                type="number"
                min="0"
                placeholder="Body k přidání"
                className="text-text-primary bg-background-tertiary border-0"
                defaultValue={stage.actions?.[0]?.scoreChange ?? undefined}
                onChange={(e) =>
                  handleScoreChange(
                    0,
                    e.target.value === "" ? null : Number(e.target.value)
                  )
                }
              />
              {/* <Label htmlFor="skip_points" className="text-text-primary block">
                Body za přeskočení
              </Label>
              <Input
                id="skip_points"
                type="number"
                max="0"
                placeholder="Body k odečtení"
                className="text-text-primary bg-background-tertiary border-0"
              /> */}
              <p className="text-text-secondary pb-3 text-sm">
                Tyto body budou v případě přeskočení stanoviště odečteny z
                hráčova skóre.
              </p>
              {stage.stageType === "FIND_PLACE" && (
                <p className="text-text-secondary pb-3 text-sm">
                  Pro umístění špendlíku do mapy držte klávesu SHIFT a klikněte
                  na místo, které chcete vybrat.
                </p>
              )}
            </div>
          )}
        </div>

        {stage.stageType === "FIND_PLACE" && (
          <Map
            coords={stage.location?.coordinates[0] ?? undefined}
            onMarkerChange={handleLocationChange}
            className="mb-5"
          />
        )}
      </div>

      <hr className="border-t border-background-tertiary" />
    </div>
  );
};
