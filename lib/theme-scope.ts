import type { CSSProperties } from "react";
import type { Theme } from "@/lib/types";

// Attributs qui donnent à un élément la couleur d'un jeu (R12 ; DESIGN.md, « Teinte exacte (R12) »).
// - Toujours data-theme (le thème nommé, une des 8 palettes de app/globals.css).
// - Si le jeu a une teinte exacte : data-hue et la variable --game-hue (un nombre de 0 à 359, jamais une
//   couleur). Les 4 couleurs du thème sont alors calculées dans app/globals.css (sélecteur [data-hue]),
//   avec des contrastes vérifiés sur les 360 teintes. [data-hue] l'emporte sur data-theme.
// - R16 : avec la teinte, l'intensité (25 à 100) devient la variable --game-intensity (0,25 à 1) : la
//   saturation de chaque couleur est multipliée par elle, la clarté ne change pas (scripts/check-theme-contrast.mjs).
//   Vide : 1 (la couleur entière). Sans teinte exacte, l'intensité ne sert pas (les 8 thèmes nommés restent).
export type ThemeScopeProps = {
  "data-theme": Theme;
  "data-hue"?: "";
  style?: CSSProperties;
};

export function themeScopeProps(
  theme: Theme,
  hue: number | null | undefined,
  intensity?: number | null,
): ThemeScopeProps {
  if (hue === null || hue === undefined) return { "data-theme": theme };
  // Variables CSS : React les écrit telles quelles (sans « px »)
  const style = {
    "--game-hue": hue,
    ...(intensity === null || intensity === undefined ? {} : { "--game-intensity": intensityFactor(intensity) }),
  } as CSSProperties;
  return { "data-theme": theme, "data-hue": "", style };
}

// Intensité enregistrée (25 à 100) → facteur de la variable --game-intensity (0,25 à 1)
export function intensityFactor(intensity: number): number {
  return Math.min(100, Math.max(25, intensity)) / 100;
}
