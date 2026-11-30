"use client";

import { useState } from "react";
import GameImage from "@/components/GameImage";
import { ImageIcon } from "@/components/icons";
import ImagePicker from "@/components/ImagePicker";
import Button from "@/components/ui/Button";
import { FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";
import { DEFAULT_THEME } from "@/lib/constants";
import type { GameImageFields, ImageChoice } from "@/lib/types";

// Image du jeu à l'étape 1 de l'ajout (R4 ; DESIGN.md, Ajouter un jeu et Trouver l'image).
// « Trouver l'image » ouvre le sélecteur sous le bouton, avec le nom déjà tapé (getQuery).
// Le choix part avec le formulaire dans deux champs cachés : steam_app_id et image_url.
// Rien de choisi : les deux restent vides, et l'image d'un jeu déjà présent n'est pas touchée.
// Le serveur revérifie le choix (readAddGameImage) avant de l'enregistrer.
// onChange : prévient le formulaire (aperçu de la jaquette).

const NO_IMAGE: GameImageFields = { steamAppId: null, imageUrl: null };

type AddGameImageFieldProps = {
  getQuery: () => string;
  error?: string;
  onChange?: (image: GameImageFields) => void;
};

export default function AddGameImageField({ getQuery, error, onChange }: AddGameImageFieldProps) {
  const [image, setImage] = useState<GameImageFields>(NO_IMAGE);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openCount, setOpenCount] = useState(0);

  const hasImage = image.steamAppId !== null || image.imageUrl !== null;

  function select(choice: ImageChoice) {
    const next: GameImageFields =
      choice.kind === "steam"
        ? { steamAppId: choice.steamAppId, imageUrl: null }
        : choice.kind === "url"
          ? { steamAppId: null, imageUrl: choice.imageUrl }
          : NO_IMAGE;
    setImage(next);
    onChange?.(next);
    // Une image choisie ferme le sélecteur ; « Retirer l'image » le laisse ouvert
    if (choice.kind !== "none") setIsOpen(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="steam_app_id" value={image.steamAppId ?? ""} />
      <input type="hidden" name="image_url" value={image.imageUrl ?? ""} />

      <span className={LABEL_CLASSES}>Image du jeu (facultatif)</span>
      <div className="flex items-center gap-4">
        <GameImage
          game={{ name: query || "ton jeu", theme: DEFAULT_THEME, ...image }}
          decorative
          sizes="64px"
          crossfade
          className="aspect-3/4 w-16 shrink-0 rounded-md border border-border"
        />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <Button
            variant="secondary"
            aria-expanded={isOpen}
            onClick={() => {
              if (!isOpen) {
                setQuery(getQuery());
                setOpenCount((count) => count + 1);
              }
              setIsOpen(!isOpen);
            }}
          >
            <ImageIcon className="size-4" />
            {isOpen ? "Fermer la recherche" : hasImage ? "Changer l'image" : "Trouver l'image"}
          </Button>
          <p className="text-xs text-subtle-foreground">
            {hasImage ? "Image choisie." : "Sans image, la jaquette garde un dégradé."}
          </p>
        </div>
      </div>

      {isOpen && (
        <div className="rounded-lg border border-border bg-surface-2/50 p-4">
          <ImagePicker
            key={openCount}
            defaultQuery={query}
            current={image}
            onSelect={select}
          />
        </div>
      )}
      <FieldMessage id="image-message" error={error} />
    </div>
  );
}
