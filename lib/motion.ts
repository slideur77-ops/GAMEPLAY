import type { CSSProperties } from "react";

// Apparition dans l'ordre de lecture (DESIGN.md, Animations) : grille de jaquettes et résultats
// de la recherche d'image. 40 ms entre deux cartes, pour les 8 premières seulement :
// les suivantes apparaissent sans délai, la grille reste rapide.
// À poser avec la classe animate-reveal (app/globals.css), coupée par prefers-reduced-motion.
const REVEAL_STEP_MS = 40;
const REVEAL_MAX_STAGGERED = 8;

export function revealDelay(index: number): CSSProperties {
  return {
    animationDelay: index < REVEAL_MAX_STAGGERED ? `${index * REVEAL_STEP_MS}ms` : "0ms",
  };
}
