import type { CSSProperties } from "react";
import type { Theme } from "@/lib/types";

// Attributs qui donnent à un élément la couleur d'un jeu (R12 ; DESIGN.md, « Teinte exacte (R12) »).
// - Toujours data-theme (le thème nommé, une des 8 palettes de app/globals.css).
// - Si le jeu a une teinte exacte : data-hue et la variable --game-hue (un nombre de 0 à 359, jamais une
//   couleur). Les 4 couleurs du thème sont alors calculées dans app/globals.css (sélecteur [data-hue]),
//   avec des contrastes vérifiés sur les 360 teintes. [data-hue] l'emporte sur data-theme.
export type ThemeScopeProps = {
  "data-theme": Theme;
  "data-hue"?: "";
  style?: CSSProperties;
};

export function themeScopeProps(theme: Theme, hue: number | null | undefined): ThemeScopeProps {
  if (hue === null || hue === undefined) return { "data-theme": theme };
  // Variable CSS : React l'écrit telle quelle (sans « px »)
  const style = { "--game-hue": hue } as CSSProperties;
  return { "data-theme": theme, "data-hue": "", style };
}
