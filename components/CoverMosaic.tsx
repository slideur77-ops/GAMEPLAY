import GameImage from "@/components/GameImage";
import { SHOWCASE_GAMES } from "@/lib/constants";
import type { GameImageSource } from "@/lib/types";

// Mosaïque de visuels de jeux, inclinée (DESIGN.md, Connexion et inscription).
// Illustration fixe : les vraies jaquettes de jeux connus (SHOWCASE_GAMES, R4), aucune donnée lue
// dans Supabase. Si une image ne charge pas, le dégradé de son thème reste.
// Décorative : cachée aux lecteurs d'écran.
// - "panel" (desktop) : deux colonnes de grands visuels, décalées, qui remplissent le panneau de droite ;
// - "strip" (mobile) : petit bandeau en haut du formulaire, trois rangées de petits visuels.
// La mosaïque déborde de son conteneur pour que l'inclinaison ne laisse aucun coin vide :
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

const PANEL_COLUMNS: GameImageSource[][] = [SHOWCASE.slice(0, 4), SHOWCASE.slice(4, 8)];

const STRIP_GAMES: GameImageSource[] = [...SHOWCASE, ...SHOWCASE.slice(0, 4)];

export default function CoverMosaic({ variant }: CoverMosaicProps) {
  if (variant === "strip") {
    return (
      <div
        aria-hidden="true"
        className="absolute -inset-x-8 -top-10 grid -rotate-6 grid-cols-4 gap-2"
      >
        {STRIP_GAMES.map((game, index) => (
          <GameImage key={index} game={game} decorative sizes="100px" className="aspect-3/4 rounded-md" />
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
          {column.map((game) => (
            <GameImage
              key={game.name}
              game={game}
              decorative
              sizes="240px"
              className="aspect-3/4 w-full shrink-0 rounded-lg"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
