"use client";

import { useId, useState, useTransition } from "react";
import { ImageIcon } from "@/components/icons";
import ImagePicker from "@/components/ImagePicker";
import Modal from "@/components/ui/Modal";
import { updateGameImage } from "@/lib/actions/images";
import { toImageFields } from "@/lib/game-images";
import { detectImageColors } from "@/lib/image-theme";
import type { GameImageFields, ImageChoice, Theme } from "@/lib/types";

// « Trouver l'image » / « Changer l'image » sur le bandeau de la fiche (R4 ; DESIGN.md, Fiche).
// Le bouton (en verre, posé sur l'image) ouvre le sélecteur dans une fenêtre (Modal).
// Un choix est enregistré tout de suite (updateGameImage : seulement l'image de ce jeu, à moi),
// avec le thème tiré de ses couleurs (R6 ; la fiche prend la couleur de l'image) ;
// la fiche, la bibliothèque et le tableau de bord se mettent à jour, et la fenêtre se ferme.
// En cas d'erreur, le message reste dans la fenêtre.

type GameImageDialogProps = {
  gameId: string;
  gameName: string;
  theme: Theme;
  image: GameImageFields;
  className?: string;
};

export default function GameImageDialog({
  gameId,
  gameName,
  theme,
  image,
  className = "",
}: GameImageDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [pending, startSaving] = useTransition();
  // Nouvelle ouverture = nouveau sélecteur (recherche relancée avec le nom du jeu)
  const [openCount, setOpenCount] = useState(0);
  const titleId = useId();

  const hasImage = image.steamAppId !== null || image.imageUrl !== null;
  const label = hasImage ? "Changer l'image" : "Trouver l'image";

  function select(choice: ImageChoice) {
    setError(undefined);
    startSaving(async () => {
      // Thème, teinte exacte et intensité tirés de l'image (R6, R12, R16) : lus dans le navigateur,
      // enregistrés avec elle.
      // « Retirer l'image » ou image illisible : null, le thème actuel reste.
      const detected = choice.kind === "none" ? null : await detectImageColors(toImageFields(choice));
      const result = await updateGameImage(
        gameId,
        choice,
        detected?.theme ?? null,
        detected?.hue ?? null,
        detected?.intensity ?? null,
      );
      if (result.formError) {
        setError(result.formError);
      } else {
        setIsOpen(false);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(undefined);
          setOpenCount((count) => count + 1);
          setIsOpen(true);
        }}
        className={`inline-flex min-h-11 items-center gap-2 rounded-md border border-glass-border bg-glass px-3.5 text-sm font-semibold text-foreground backdrop-blur-md transition-[background-color,scale] hover:bg-surface/70 motion-safe:active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text ${className}`}
      >
        <ImageIcon className="size-4" />
        {label}
      </button>

      <Modal
        open={isOpen}
        onClose={() => {
          if (!pending) setIsOpen(false);
        }}
        labelledBy={titleId}
        widthClassName="sm:max-w-xl"
      >
        <div className="p-5 sm:p-6">
          <h2 id={titleId} className="pr-10 text-xl font-bold text-foreground">
            {label}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choisis la jaquette de {gameName}. Elle s&apos;affiche sur la fiche, la bibliothèque et le
            tableau de bord.
          </p>

          {error && (
            <p role="alert" className="mt-4 text-sm text-danger-text">
              {error}
            </p>
          )}
          {pending && (
            <p role="status" className="mt-4 text-sm text-muted-foreground">
              Enregistrement…
            </p>
          )}

          <div className="mt-5">
            {isOpen && (
              <ImagePicker
                key={openCount}
                defaultQuery={gameName}
                current={image}
                theme={theme}
                onSelect={select}
                busy={pending}
              />
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
