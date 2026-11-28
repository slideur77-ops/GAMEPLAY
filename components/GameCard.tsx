import Link from "next/link";
import GameCover from "@/components/GameCover";
import { HeartIcon, PlatformIcon } from "@/components/icons";
import StarRating from "@/components/StarRating";
import StatusPill from "@/components/ui/StatusPill";
import { DEFAULT_THEME, PLATFORM_LABELS, STATUS_LABELS } from "@/lib/constants";
import type { LibraryEntry } from "@/lib/types";

const numberFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 1,
});

// Cœur plein des jeux en favori. Le mot « Favori » est lu par les lecteurs d'écran :
// l'information ne passe pas par la couleur seule.
function FavoriteMark() {
  return (
    <span className="shrink-0 text-accent-text">
      <HeartIcon filled className="size-4 md:size-5" />
      <span className="sr-only">Favori</span>
    </span>
  );
}

// Logo et nom de la plateforme. Le logo est décoratif : le nom est écrit à côté.
function PlatformName({ game }: { game: LibraryEntry }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <PlatformIcon platform={game.platform} className="size-4 shrink-0" />
      {PLATFORM_LABELS[game.platform]}
    </span>
  );
}

// Mobile : une ligne de liste. À partir de md : une carte avec le visuel du jeu en haut (GameCover),
// qui monte un peu au survol (card-hover).
// Toute la carte est un lien vers la fiche du jeu (DESIGN.md, GameCard), en surface-2 au survol.
// Thème : tous les jeux sont en bleu tant que la couleur par jeu (Should) n'existe pas ;
// R3 lira la colonne games.theme.
export default function GameCard({ game }: { game: LibraryEntry }) {
  const status = STATUS_LABELS[game.status];
  const hours = `${numberFormatter.format(game.hoursPlayed)} h`;

  return (
    <Link
      href={`/library/${game.id}`}
      className="group block h-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-text md:rounded-lg md:card-hover"
    >
      <article className="transition-colors max-md:group-hover:bg-surface-2 md:flex md:h-full md:flex-col md:overflow-hidden md:rounded-lg md:border md:border-border md:bg-surface md:shadow-card md:group-hover:bg-surface-2">
        <div className="relative flex items-center gap-3 p-4 md:h-24 md:items-end md:pb-3">
          <GameCover theme={DEFAULT_THEME} className="absolute inset-0 hidden md:block" />
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-full bg-accent-text md:hidden"
          />
          {/* relative : le nom passe au-dessus du visuel */}
          <div className="relative min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="min-w-0 text-base font-semibold text-foreground md:text-xl">
                {game.name}
              </h2>
              {game.isFavorite && <FavoriteMark />}
            </div>
            <p className="text-sm text-muted-foreground md:hidden">
              <PlatformName game={game} /> ·{" "}
              <span className="whitespace-nowrap">{status}</span> ·{" "}
              <span className="font-mono whitespace-nowrap">{hours}</span>
            </p>
          </div>
          <div className="md:hidden">
            <StarRating rating={game.rating} />
          </div>
        </div>

        <div className="hidden md:flex md:flex-col md:gap-2 md:px-4 md:pt-3 md:pb-4">
          <p className="text-sm text-muted-foreground">
            <PlatformName game={game} /> · <span className="font-mono">{hours}</span>
          </p>
          <div className="flex items-center justify-between gap-3">
            <StatusPill status={game.status} />
            <StarRating rating={game.rating} />
          </div>
        </div>
      </article>
    </Link>
  );
}
