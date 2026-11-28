import GameCover from "@/components/GameCover";
import type { Theme } from "@/lib/types";

// Mosaïque de visuels de jeux, inclinée (DESIGN.md, Connexion et inscription).
// Illustration fixe : des GameCover dans plusieurs thèmes, aucune donnée lue dans Supabase.
// Décorative : cachée aux lecteurs d'écran.
// - "panel" (desktop) : deux colonnes de grands visuels, décalées, qui remplissent le panneau de droite ;
// - "strip" (mobile) : petit bandeau en haut du formulaire, trois rangées de petits visuels.
// La mosaïque déborde de son conteneur pour que l'inclinaison ne laisse aucun coin vide :
// le parent doit avoir les classes « relative overflow-hidden » et une hauteur.

type CoverMosaicProps = {
  variant: "panel" | "strip";
};

const PANEL_COLUMNS: Theme[][] = [
  ["orange", "violet", "jaune", "bleu"],
  ["vert", "cyan", "rose", "orange"],
];

const STRIP_THEMES: Theme[] = [
  "cyan", "orange", "vert", "violet",
  "bleu", "jaune", "rose", "cyan",
  "orange", "violet", "vert", "jaune",
];

export default function CoverMosaic({ variant }: CoverMosaicProps) {
  if (variant === "strip") {
    return (
      <div
        aria-hidden="true"
        className="absolute -inset-x-8 -top-10 grid -rotate-6 grid-cols-4 gap-2"
      >
        {STRIP_THEMES.map((theme, index) => (
          <GameCover key={index} theme={theme} className="aspect-4/3 rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute -inset-x-16 -inset-y-20 flex -rotate-6 gap-4"
    >
      {PANEL_COLUMNS.map((column, columnIndex) => (
        // La deuxième colonne est décalée vers le bas, comme sur les maquettes
        <div
          key={columnIndex}
          className={`flex flex-1 flex-col gap-4 ${columnIndex === 1 ? "mt-24" : ""}`}
        >
          {column.map((theme, index) => (
            <GameCover key={index} theme={theme} className="aspect-square w-full shrink-0 rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  );
}
