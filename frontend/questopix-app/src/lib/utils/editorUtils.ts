import type { ActionDomainEntity, ActionType, CoordinateDomainEntity, LocationDomainEntity } from "src/types/game";

export const base64ToFile = (base64String: string, fileName: string = "image"): File | null => {
    try {

      // Zjistíme typ obrázku z base64 stringu
      let mimeType = "image/png"; // default
      let base64Data = base64String;

      // Pokud base64 obsahuje data URL prefix (data:image/...;base64,...)
      if (base64String.includes("data:")) {
        const matches = base64String.match(/data:([^;]+);base64,(.+)/);
        if (matches) {
          mimeType = matches[1];
          base64Data = matches[2];
        }
      }

      // Převedeme base64 na binární data
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });

      // Vytvoříme File objekt z Blob
      // Zjistíme příponu z mime type
      const extension = mimeType.split("/")[1] || "png";
      const finalFileName = fileName.includes(".") ? fileName : `${fileName}.${extension}`;

      return new File([blob], finalFileName, { type: mimeType });
    } catch (error) {
      console.error("Chyba při převodu base64 na File:", error);
      return null;
    }
  };

  export const stageTypeOptions = [
    { value: "FIND_PLACE", label: "Najdi místo" },
    { value: "MISSION", label: "Splň úkol" },
    { value: "QUIZ", label: "Odpověz na otázku" },
  ];
  
  export const missionTypeOptions = [
    { value: "TAKE_PICTURE", label: "Fotka" },
    { value: "TEXT", label: "Text" },
  ];
  
  export const createEmptyAction = (
    actionType: ActionType,
    order?: number
  ): ActionDomainEntity => ({
    actionId: null,
    content: "",
    scoreChange: null,
    actionType,
    order: order ?? 0,
  });
  
  export const createEmptyLocation = (): LocationDomainEntity => ({
    locationId: null,
    description: "",
    coordinates: [],
  });
  
  export const createCoords = (
    latitude: number,
    longitude: number
  ): CoordinateDomainEntity => ({
    coordId: null,
    latitude: latitude,
    longitude: longitude,
  });