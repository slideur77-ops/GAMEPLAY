"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import {
  formatStars,
  getRatingLabel,
  getStarFill,
  STAR_POSITIONS,
  StarIcon,
} from "@/components/StarRating";
import Button from "@/components/ui/Button";
import { FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";
import type { Rating } from "@/lib/types";

// StarRating de DESIGN.md, en saisie (fiche d'un jeu).
// - Souris ou doigt : la moitié gauche d'une étoile donne une demi-étoile, la moitié droite
//   une étoile entière. Au survol (souris), les étoiles montrent la note avant le clic.
// - Clavier : un seul arrêt avec Tab ; flèches gauche et droite (ou bas et haut) par pas de 0,5 ;
//   Début = pas de note, Fin = 5 étoiles.
// - Lecteurs d'écran : c'est un curseur (role="slider") annoncé « Ma note, 2,5 étoiles sur 5 ».
// - La note est facultative : « Effacer » la retire.
// La valeur part avec le formulaire dans un champ caché : de 1 à 10, vide s'il n'y a pas de note.
// Chaque moitié d'étoile fait 24 × 48 px : la taille minimale à toucher (WCAG).
// Style (R3) : les étoiles sont dans un cadre de champ (fond surface-2, contour border-input,
// rouge en cas d'erreur), la note « 4,5 / 5 » et « Effacer » sont à droite du libellé.
// R15 : value (0 à 10, 0 = pas de note) et onValueChange en option (fiche d'un jeu, brouillon
// GameEditDraft : le bandeau suit la note). Sans eux, les étoiles gardent elles-mêmes leur note.

// Valeurs internes : 0 = pas de note, 1 à 10 = la note stockée (1 = une demi-étoile)
const NO_RATING = 0;
const MAX_RATING = 10;

type StarRatingInputProps = {
  // Nom du champ envoyé avec le formulaire. Les étoiles reçoivent le même id,
  // pour y placer le curseur en cas d'erreur.
  name: string;
  label: string;
  defaultValue: Rating | null;
  error?: string;
  value?: number;
  onValueChange?: (value: number) => void;
};

// La note (1 à 10) sous la souris ou le doigt : les 5 étoiles font 10 moitiés de même largeur
function getValueAt(element: HTMLElement, clientX: number): number {
  const box = element.getBoundingClientRect();
  const half = Math.floor(((clientX - box.left) / box.width) * MAX_RATING) + 1;
  return Math.min(MAX_RATING, Math.max(1, half));
}

export default function StarRatingInput({
  name,
  label,
  defaultValue,
  error,
  value: controlledValue,
  onValueChange,
}: StarRatingInputProps) {
  const [ownValue, setOwnValue] = useState<number>(defaultValue ?? NO_RATING);
  const value = controlledValue ?? ownValue;
  function setValue(next: number) {
    if (controlledValue === undefined) setOwnValue(next);
    onValueChange?.(next);
  }
  // Note montrée pendant le survol de la souris, avant le clic
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const labelId = `${name}-label`;
  const messageId = `${name}-message`;
  const shownValue = hoverValue ?? value;
  const shownStars = shownValue / 2;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = Math.min(MAX_RATING, value + 1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = Math.max(NO_RATING, value - 1);
        break;
      case "Home":
        next = NO_RATING;
        break;
      case "End":
        next = MAX_RATING;
        break;
      default:
        return;
    }
    // Les flèches ne font pas défiler la page
    event.preventDefault();
    setValue(next);
  }

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    setValue(getValueAt(event.currentTarget, event.clientX));
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    // Seulement à la souris : sur un écran tactile, l'aperçu resterait affiché après le doigt
    if (event.pointerType !== "mouse") return;
    setHoverValue(getValueAt(event.currentTarget, event.clientX));
  }

  function clearRating() {
    setValue(NO_RATING);
    // Le bouton « Effacer » disparaît : le curseur revient sur les étoiles
    sliderRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <span id={labelId} className={LABEL_CLASSES}>
          {label}
        </span>
        <div className="flex items-center gap-1">
          {/* Déjà annoncée par le curseur : cachée aux lecteurs d'écran */}
          {shownValue !== NO_RATING && (
            <span aria-hidden="true" className="font-mono text-label text-star">
              {formatStars(shownStars)} / 5
            </span>
          )}
          {value !== NO_RATING && (
            // -my-3 : le bouton garde ses 44 px de haut sans pousser le reste du formulaire
            <Button variant="ghost" onClick={clearRating} className="-my-3 px-3 text-sm">
              Effacer<span className="sr-only"> la note</span>
            </Button>
          )}
        </div>
      </div>

      <div
        className={`flex h-14 items-center justify-between gap-2 rounded-md border bg-surface-2 pr-3 pl-1 ${
          error ? "border-danger-text" : "border-border-input"
        }`}
      >
        <div
          ref={sliderRef}
          id={name}
          role="slider"
          tabIndex={0}
          aria-labelledby={labelId}
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={value / 2}
          aria-valuetext={value === NO_RATING ? "Pas de note" : getRatingLabel(value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? messageId : undefined}
          onKeyDown={handleKeyDown}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverValue(null)}
          className="flex cursor-pointer rounded-nest-in [--radius-outer:var(--radius-md)] [--pad:calc(--spacing(1)_+_1px)] text-star focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          {STAR_POSITIONS.map((position) => (
            <span key={position} className="flex size-12 items-center justify-center">
              <StarIcon fill={getStarFill(shownStars, position)} sizeClassName="size-6" />
            </span>
          ))}
        </div>
        {/* Déjà annoncé par le curseur : caché aux lecteurs d'écran. Masqué sur petit écran, faute de place. */}
        {shownValue === NO_RATING && (
          <span aria-hidden="true" className="hidden text-xs text-subtle-foreground sm:inline">
            Pas de note
          </span>
        )}
      </div>

      <input type="hidden" name={name} value={value === NO_RATING ? "" : String(value)} />

      {/* Même message d'erreur que les autres champs (icône et danger-text), seulement s'il y a une erreur */}
      <FieldMessage id={messageId} error={error} />
    </div>
  );
}
