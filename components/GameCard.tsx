import Link from "next/link";
import GameCover from "@/components/GameCover";
import { HeartIcon, PlatformIcon } from "@/components/icons";
import StarRating from "@/components/StarRating";
import StatusPill from "@/components/ui/StatusPill";
import { PLATFORM_LABELS } from "@/lib/constants";
import type { LibraryEntry } from "@/lib/types";

// Jaquette de la bibliothèque (DESIGN.md, Jaquette ; maquettes desktop-02, mobile-02 et sans-image-02).
// - Visuel vertical (GameCover, thème du jeu), pastille de statut en verre en bas à gauche,
//   cœur plein en haut à droite si le jeu est en favori (simple marque, pas un bouton).
// - Dessous : nom et heures, puis logo et nom de la plateforme, et étoiles.
// - Toute la jaquette mène à la fiche ; elle monte de 3 px au survol (card-hover).
// Texte trop long (DESIGN.md) : le nom tient sur une ligne et se coupe avec « … » ;
// le nom complet est dans l'infobulle (title) et reste lu en entier par les lecteurs d'écran.
// Heures avec une espace fine entre les milliers (« 12 345 h »).

const hoursFormatter = new Intl.NumberFormat("fr-FR");

export default function GameCard({ game }: { game: LibraryEntry }) {
  const hours = `${hoursFormatter.format(game.hoursPlayed)} h`;

  return (
    <Link
      href={`/library/${game.id}`}
      className="group block rounded-lg card-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text"
    >
      <article>
        <div className="relative overflow-hidden rounded-lg border border-border shadow-card">
          <GameCover theme={game.theme} className="aspect-3/4 w-full" />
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
          <span className="shrink-0 font-mono text-sm text-foreground">{hours}</span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
          <span className="flex min-w-0 items-center gap-1">
            <PlatformIcon platform={game.platform} className="size-3.5 shrink-0" />
            <span className="truncate">{PLATFORM_LABELS[game.platform]}</span>
          </span>
          <StarRating rating={game.rating} size="sm" />
        </div>
      </article>
    </Link>
  );
}
