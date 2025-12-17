import { Edit, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "src/components/ui/dialog";
import { Input } from "src/components/ui/input";
import { Label } from "src/components/ui/label";
import { Textarea } from "src/components/ui/textarea";
import type { GameDomainEntity } from "src/types/game";
import { base64ToFile } from "src/lib/utils/editorUtils";

interface EditorHeaderProps {
  name?: string;
  description?: string;
  image?: string;
  expectedDuration?: string;
  mentalDifficulty?: number | null;
  physicalDifficulty?: number | null;
  onSave: (patch: Partial<GameDomainEntity>) => void;
  onSubmit: () => void;
  onClear: () => void;
}

export const EditorHeader = ({
  name,
  description,
  image,
  expectedDuration,
  mentalDifficulty,
  physicalDifficulty,
  onSave,
  onSubmit,
  onClear,
}: EditorHeaderProps) => {
  const [draftName, setDraftName] = useState(name);
  const [draftDesc, setDraftDesc] = useState(description);
  const [imageFile, setImageFile] = useState<File>();
  const [draftDuration, setDraftDuration] = useState<string>(
    expectedDuration ?? ""
  );
  const [draftMentalDifficulty, setDraftMentalDifficulty] = useState<string>(
    mentalDifficulty != null ? String(mentalDifficulty) : ""
  );
  const [draftPhysicalDifficulty, setDraftPhysicalDifficulty] = useState<string>(
    physicalDifficulty != null ? String(physicalDifficulty) : ""
  );
  const [fileModified, setFileModified] = useState<boolean>(false);

  const parseDifficultyValue = (value: string): number | null => {
    const normalized = value?.trim();
    if (!normalized) return null;

    const parsed = Number(normalized);
    if (Number.isNaN(parsed)) return null;

    const clamped = Math.min(10, Math.max(1, Math.round(parsed)));
    return clamped;
  };

  useEffect(() => {
    if (image && image.trim() !== "") {
      const file = base64ToFile(image, "cover-image");
      if (file) {
        setImageFile(file);
        setFileModified(false); // Obrázek z BE je už uložený
        // console.log(
        //   "Base64 převeden na File:",
        //   file.name,
        //   file.type,
        //   file.size
        // );
        // console.log("změna image");
      }
    }
  }, [image]);

  const fileUrl = useMemo(() => {
    if (!imageFile) return null;
    return URL.createObjectURL(imageFile);
  }, [imageFile]);

  // Uvolníme URL při unmountu nebo změně souboru
  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  const handleConfirm = async () => {
    const base64 = await fileToBase64Convertor(imageFile);
    // console.log("délka stringu: " + base64?.length)
    onSave({
      name: draftName,
      description: draftDesc,
      coverImage: base64,
      expectedDuration: draftDuration === "" ? null : draftDuration,
      mentalDifficulty: parseDifficultyValue(draftMentalDifficulty),
      physicalDifficulty: parseDifficultyValue(draftPhysicalDifficulty),
    });
    setFileModified(false);
  };

  const handleImageFileUpdate = (files: FileList | null) => {
    if (!files || files.length === 0) {
      // console.log("returning from image handler")
      return;
    }

    const file = files[0];
    // console.log("FileName: " + file.name)
    setImageFile(file);
    setFileModified(true);
  };

  const fileToBase64Convertor = async (file: File | undefined): Promise<string | undefined> => {
    if (!file) return undefined;
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
  
      reader.onload = (e) => {
        const base64String = e.target?.result as string;
        resolve(base64String);
      };
  
      reader.onerror = (error) => {
        console.error("Chyba při čtení souboru:", error);
        reject(error);
      };
  
      reader.readAsDataURL(file);
    });
  };

  return (
    <div>
      <div className="flex justify-between m-6">
        <div className="text-text-primary">
          <h1 className=" text-3xl mb-2">{name}</h1>
          <Dialog>
            <form>
              <DialogTrigger asChild>
                <button className="flex gap-2 hover:text-text-secondary">
                  <Edit />
                  <p className="underline">Upravit informace o hře</p>
                </button>
              </DialogTrigger>
              <DialogContent className="bg-background-secondary border-0 text-text-primary z-[1000]">
                <DialogHeader>
                  <DialogTitle>Informace o hře</DialogTitle>
                  <DialogDescription>
                    Upravte základní informace o hře, jako je název, popis,
                    obrázek a očekávané trvání.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                  <div className="grid gap-3">
                    <Label htmlFor="name-1">Název hry</Label>
                    <Input
                      id="name-1"
                      defaultValue={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="border-0 bg-background-tertiary"
                    />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="username-1">Popis</Label>
                    <Textarea
                      id="username-1"
                      placeholder="Popis hry"
                      className="border-0 bg-background-tertiary"
                      defaultValue={draftDesc}
                      onChange={(e) => setDraftDesc(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="file-1">Fotka</Label>
                    <Label
                      htmlFor="file-1"
                      className="flex h-9 w-1/3 rounded-md border-0 border-input bg-teal-500 hover:bg-teal-600 px-3 py-2 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm cursor-pointer justify-center"
                    >
                      Vybrat soubor
                    </Label>
                    <Input
                      type="file"
                      accept="image/png, image/jpeg"
                      id="file-1"
                      className="hidden"
                      // defaultValue={imageFile?.name ?? ""}
                      onChange={(e) => handleImageFileUpdate(e.target.files)}
                    />
                    {imageFile && (
                      <div className="flex justify justify-between">
                        <p className="text-sm text-text-secondary">
                          Vložený soubor:{" "}
                          {imageFile?.name && imageFile.name.length > 15
                            ? `${imageFile.name.substring(0, 15)}...`
                            : imageFile.name}{" "}
                          -{" "}
                          <strong>
                            {fileModified ? "NEULOŽENO" : "ULOŽENO"}
                          </strong>
                        </p>
                        <a
                          href={fileUrl ?? ""}
                          download={imageFile.name}
                          className="text-teal-500 hover:text-teal-600 underline text-sm"
                        >
                          Stáhnout
                        </a>
                      </div>
                    )}
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="minutes-1">
                      Očekávané trvání v minutách
                    </Label>
                    <Input
                      type="number"
                      id="minutes-1"
                      placeholder="1"
                      className="border-0 bg-background-tertiary"
                      defaultValue={draftDuration ?? ""}
                      onChange={(e) => setDraftDuration(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="mental-difficulty">Mentalni obtiznost (1-10)</Label>
                    <Input
                      type="number"
                      id="mental-difficulty"
                      placeholder="1-10"
                      className="border-0 bg-background-tertiary"
                      min={1}
                      max={10}
                      step={1}
                      defaultValue={draftMentalDifficulty}
                      onChange={(e) => setDraftMentalDifficulty(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="physical-difficulty">Fyzicka obtiznost (1-10)</Label>
                    <Input
                      type="number"
                      id="physical-difficulty"
                      placeholder="1-10"
                      className="border-0 bg-background-tertiary"
                      min={1}
                      max={10}
                      step={1}
                      defaultValue={draftPhysicalDifficulty}
                      onChange={(e) => setDraftPhysicalDifficulty(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <button className="inline-flex items-center justify-center gap-3 bg-transparent hover:bg-[#334155]/30 text-white px-6 md:px-8 py-3 md:py-4 rounded-lg font-medium border border-[#334155] transition-colors">
                      Zrušit
                    </button>
                  </DialogClose>
                  <DialogClose asChild>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-3 bg-teal-500 hover:bg-teal-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-lg font-medium transition-colors"
                      onClick={handleConfirm}
                    >
                      Uložit změny
                    </button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </form>
          </Dialog>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClear}
            className="inline-flex items-center justify-center gap-3 bg-red-500 hover:bg-red-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-lg font-medium transition-colors"
          >
            <Trash2 />
            Vymazat
          </button>

          <button
            onClick={onSubmit}
            className="inline-flex items-center justify-center gap-3 bg-teal-500 hover:bg-teal-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-lg font-medium transition-colors"
          >
            <Save />
            Uložit hru
          </button>
        </div>
      </div>
      <hr className="border-t border-background-tertiary" />
    </div>
  );
};
