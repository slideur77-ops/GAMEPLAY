import Link from "next/link";
import GameImage from "@/components/GameImage";
import { HeartIcon } from "@/components/icons";
import PlatformLogos from "@/components/PlatformLogos";
import StarRating from "@/components/StarRating";
import StatusPill from "@/components/ui/StatusPill";
import { formatHours } from "@/lib/format";
import { toImageSource } from "@/lib/game-images";
import type { LibraryGame } from "@/lib/types";

// Jaquette de la bibliothèque (DESIGN.md, Jaquette ; maquettes desktop-02, mobile-02 et sans-image-02).
// Une jaquette par jeu, même s'il est sur plusieurs plateformes (groupEntriesByGame, lib/games.ts).
// - Visuel vertical (GameImage : vraie jaquette du jeu, sinon le dégradé de son thème), pastille du statut de la plateforme principale en verre
//   en bas à gauche, cœur plein en haut à droite si le jeu est en favori sur une de ses plateformes
//   (simple marque, pas un bouton).
// - Dessous : nom et heures de toutes ses plateformes, puis les logos de ses plateformes (PlatformLogos)
//   et les étoiles de la plateforme principale.
// - Toute la jaquette mène à la fiche de la plateforme principale ; elle monte de 3 px au survol (card-hover).
// Texte trop long (DESIGN.md) : le nom tient sur une ligne et se coupe avec « … » ;
// le nom complet est dans l'infobulle (title) et reste lu en entier par les lecteurs d'écran.
// Heures avec une espace fine entre les milliers (« 12 345 h »).

export default function GameCard({ game }: { game: LibraryGame }) {
  return (
    <Link
      href={`/library/${game.mainEntryId}`}
      className="group block rounded-lg card-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text"
    >
      <article>
        <div className="relative overflow-hidden rounded-lg border border-border shadow-card">
          <GameImage
            game={toImageSource(game)}
            sizes="(min-width: 1280px) 220px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="aspect-3/4 w-full"
          />
          <StatusPill status={game.status} variant="glass" className="absolute bottom-3 left-3" />
          {game.isFavorite && (
            // Le mot « Favori » est lu par les lecteurs d'écran : l'information ne passe pas par l'icône seule
            <span className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full border border-glass-border bg-glass text-foreground backdrop-blur-md">
              <HeartIcon filled className="size-4" />
              <span className="sr-only">Favori</span>
            </span>
          )}
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <h2 title={game.name} className="min-w-0 truncate text-base font-semibold text-foreground">
            {game.name}
          </h2>
          <span className="shrink-0 font-mono text-sm text-foreground">{formatHours(game.totalHours)}</span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <PlatformLogos platforms={game.platforms} />
          <StarRating rating={game.rating} size="sm" />
        </div>
      </article>
    </Link>
  );
}
