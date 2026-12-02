import { SYMBOL_PATH } from "@/components/Logo";
import { themeScopeProps } from "@/lib/theme-scope";
import type { Theme } from "@/lib/types";

// Visuel d'un jeu sans image (DESIGN.md) : jaquette, miniature ou bandeau.
// Le composant pose data-theme : le visuel prend les couleurs du thème du jeu, où qu'il soit affiché.
// - Dégradé flou, reflet en haut et grain : classe game-cover de app/globals.css.
// - Contour du cristal GAMEPLAY en filigrane dans le coin en haut à droite (token cover-crystal).
// Aucune lettre ni texte : le nom du jeu est écrit à côté. Décoratif, caché aux lecteurs d'écran.
// La taille vient du parent (className), par exemple « absolute inset-0 » ou « aspect-3/4 w-full ».

type GameCoverProps = {
  theme: Theme;
  // Teinte exacte du jeu (R12) : calcule les couleurs à partir de la teinte
  hue?: number | null;
  // Intensité de la teinte (R16 : 25 à 100), ou null (100)
  intensity?: number | null;
  className?: string;
};

export default function GameCover({ theme, hue = null, intensity = null, className = "" }: GameCoverProps) {
  return (
    <div {...themeScopeProps(theme, hue, intensity)} aria-hidden="true" className={`game-cover ${className}`}>
      {/* Le trait garde 1,5 px quelle que soit la taille du visuel (non-scaling-stroke) */}
      <svg
        viewBox="0 0 256 256"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        className="absolute top-0 right-0 aspect-square h-4/5 w-auto translate-x-1/5 -translate-y-1/6 text-cover-crystal"
      >
        <path d={SYMBOL_PATH} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
