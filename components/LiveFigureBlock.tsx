"use client";

import FigureBlock, { hoursFigure, ratingFigure, statusFigure } from "@/components/FigureBlock";
import { useGameEditDraft } from "@/components/GameEditDraft";
import { isRating } from "@/lib/validation";

// Bloc de chiffres du bandeau de la fiche (GameBanner) : temps de jeu, note, statut.
// R15 (F28) : il suit ce qui est tapé dans « Mon avancement » (GameEditDraft), avant « Enregistrer » :
// on ne voit plus « En cours » en haut et « Terminé » coché en dessous. Des heures mal tapées (vide,
// lettres) laissent le chiffre enregistré, jusqu'à une saisie valide.
// En verre sur le bandeau (desktop), dans une carte sous le bandeau (mobile).

const WHOLE_NUMBER_PATTERN = /^\d+$/;

export default function LiveFigureBlock({ variant }: { variant: "glass" | "card" }) {
  const { draft, initial } = useGameEditDraft();
  const typedHours = draft.hours.trim();
  const hours = Number(WHOLE_NUMBER_PATTERN.test(typedHours) ? typedHours : initial.hours);
  const rating = isRating(draft.rating) ? draft.rating : null;

  return (
    <FigureBlock
      figures={[hoursFigure(hours), ratingFigure(rating), statusFigure(draft.status)]}
      variant={variant}
    />
  );
}
