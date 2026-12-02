"use client";

import { useEffect, useRef, useState } from "react";
import GameImage from "@/components/GameImage";
import { ImageIcon } from "@/components/icons";
import ImagePicker from "@/components/ImagePicker";
import Button from "@/components/ui/Button";
import { FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";
import { DEFAULT_THEME } from "@/lib/constants";
import { toImageFields } from "@/lib/game-images";
import { detectImageColors } from "@/lib/image-theme";
import type { DetectedColors, GameImageFields, ImageChoice } from "@/lib/types";

// Image du jeu à l'étape 1 de l'ajout (R4 ; DESIGN.md, Ajouter un jeu et Trouver l'image).
// « Trouver l'image » ouvre le sélecteur sous le bouton, avec le nom déjà tapé (getQuery).
// Le choix part avec le formulaire dans deux champs cachés : steam_app_id et image_url.
// Rien de choisi : les deux restent vides, et l'image d'un jeu déjà présent n'est pas touchée.
// Le serveur revérifie le choix (readAddGameImage) avant de l'enregistrer.
// onChange : prévient le formulaire (aperçu de la jaquette et sa couleur).
// R6 : une image choisie est lue par le navigateur (lib/image-theme.ts) ; le thème trouvé part dans
// le champ caché theme et sera enregistré avec l'image. Rien de lu : le champ reste vide.
// R12 : la teinte exacte lue avec le thème part dans le champ caché theme_hue ; R16 : l'intensité dans theme_intensity.
// R8 : defaultImage (« Ajouter » de Découvrir) est choisie d'avance ; son thème est lu à l'arrivée sur
// la page, exactement comme pour une image choisie dans le sélecteur.

const NO_IMAGE: GameImageFields = { steamAppId: null, imageUrl: null };

type AddGameImageFieldProps = {
  defaultImage?: GameImageFields;
  getQuery: () => string;
  error?: string;
  onChange?: (image: GameImageFields, colors: DetectedColors | null) => void;
};

export default function AddGameImageField({
  defaultImage = NO_IMAGE,
  getQuery,
  error,
  onChange,
}: AddGameImageFieldProps) {
  const [image, setImage] = useState<GameImageFields>(defaultImage);
  // Couleurs tirées de l'image (R6, R12) : null tant qu'aucune couleur n'a été lue
  const [colors, setColors] = useState<DetectedColors | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openCount, setOpenCount] = useState(0);
  // Numéro du dernier choix : une lecture de couleurs plus ancienne, arrivée en retard, est ignorée
  const choiceCount = useRef(0);
  // L'image du départ et le dernier onChange, lus par l'effet d'arrivée sur la page (R8)
  const initialImage = useRef(defaultImage);
  const latestOnChange = useRef(onChange);
  useEffect(() => {
    latestOnChange.current = onChange;
  });

  // Image choisie d'avance (R8) : ses couleurs sont lues une fois, à l'arrivée. Si une autre image a
  // été choisie entre-temps (choiceCount n'est plus à 0), cette lecture est ignorée.
  useEffect(() => {
    const start = initialImage.current;
    if (start.steamAppId === null && start.imageUrl === null) return;
    void detectImageColors(start).then((detected) => {
      if (choiceCount.current !== 0 || detected === null) return;
      setColors(detected);
      latestOnChange.current?.(start, detected);
    });
  }, []);

  const hasImage = image.steamAppId !== null || image.imageUrl !== null;

  function select(choice: ImageChoice) {
    const next = toImageFields(choice);
    const choiceNumber = ++choiceCount.current;
    setImage(next);
    setColors(null);
    onChange?.(next, null);
    // Une image choisie ferme le sélecteur ; « Retirer l'image » le laisse ouvert
    if (choice.kind === "none") return;
    setIsOpen(false);

    // Les couleurs de l'image sont lues dans le navigateur ; si le site ne le permet pas, rien ne change
    void detectImageColors(next).then((detected) => {
      if (choiceNumber !== choiceCount.current || detected === null) return;
      setColors(detected);
      onChange?.(next, detected);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="steam_app_id" value={image.steamAppId ?? ""} />
      <input type="hidden" name="image_url" value={image.imageUrl ?? ""} />
      <input type="hidden" name="theme" value={colors?.theme ?? ""} />
      <input type="hidden" name="theme_hue" value={colors?.hue ?? ""} />
      <input type="hidden" name="theme_intensity" value={colors?.intensity ?? ""} />

      <span className={LABEL_CLASSES}>Image du jeu (facultatif)</span>
      <div className="flex items-center gap-4">
        <GameImage
          game={{ name: query || "ton jeu", theme: colors?.theme ?? DEFAULT_THEME, themeHue: colors?.hue ?? null, themeIntensity: colors?.intensity ?? null, ...image }}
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
