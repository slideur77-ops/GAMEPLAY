import GameImage from "@/components/GameImage";
import { SHOWCASE_GAMES } from "@/lib/constants";
import type { GameImageSource } from "@/lib/types";

// Mur de jaquettes inclinées des pages de connexion et d'inscription (DESIGN.md, Connexion et
// inscription ; R4 pour les vraies jaquettes, R5 pour le mur).
// Illustration fixe : les jaquettes officielles de jeux connus (SHOWCASE_GAMES), aucune donnée lue
// dans Supabase. Si une image ne charge pas, le dégradé de son thème reste. Décorative.
// - "panel" (desktop) : trois colonnes de grandes jaquettes, décalées, qui remplissent le panneau de droite ;
// - "strip" (mobile) : petite bande en haut du formulaire, deux rangées de petites jaquettes.
// Le mur déborde de son conteneur pour que l'inclinaison ne laisse aucun coin vide :
// le parent doit avoir les classes « relative overflow-hidden » et une hauteur.

type CoverMosaicProps = {
  variant: "panel" | "strip";
};

const SHOWCASE: GameImageSource[] = SHOWCASE_GAMES.map((game) => ({
  name: game.name,
  theme: game.theme,
  steamAppId: game.steamAppId,
  imageUrl: null,
}));

// Trois colonnes de quatre jaquettes, sans la même jaquette côte à côte
const PANEL_COLUMNS: GameImageSource[][] = [0, 1, 2].map((column) =>
  [0, 1, 2, 3].map((row) => SHOWCASE[(column * 3 + row * 2) % SHOWCASE.length]),
);

const STRIP_GAMES: GameImageSource[] = [...SHOWCASE, ...SHOWCASE.slice(0, 4)];

export default function CoverMosaic({ variant }: CoverMosaicProps) {
  if (variant === "strip") {
    return (
      <div aria-hidden="true" className="absolute -inset-x-10 -top-16 grid -rotate-8 grid-cols-6 gap-2">
        {STRIP_GAMES.map((game, index) => (
          <GameImage
            key={index}
            game={game}
            decorative
            sizes="80px"
            className="aspect-3/4 rounded-md border border-border"
          />
        ))}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="absolute -inset-x-24 -inset-y-40 grid -rotate-8 grid-cols-3 gap-4">
      {PANEL_COLUMNS.map((column, columnIndex) => (
        // La colonne du milieu est décalée vers le bas, comme sur les maquettes
        <div key={columnIndex} className={`flex flex-col gap-4 ${columnIndex === 1 ? "mt-32" : ""}`}>
          {column.map((game, index) => (
            <GameImage
              key={`${game.name}-${index}`}
              game={game}
              decorative
              sizes="240px"
              className="aspect-3/4 w-full shrink-0 rounded-lg border border-border shadow-card"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
