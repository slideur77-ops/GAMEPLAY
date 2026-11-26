import Link from "next/link";
import { HeartIcon } from "@/components/icons";
import StarRating from "@/components/StarRating";
import { PLATFORM_LABELS, STATUS_LABELS } from "@/lib/constants";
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

// Mobile : une ligne de liste. À partir de md : une carte avec un dégradé du thème en haut.
// Toute la carte est un lien vers la fiche du jeu (DESIGN.md, GameCard), en surface-2 au survol.
export default function GameCard({ game }: { game: LibraryEntry }) {
  const platform = PLATFORM_LABELS[game.platform];
  const status = STATUS_LABELS[game.status];
  const hours = `${numberFormatter.format(game.hoursPlayed)} h`;

  return (
    <Link
      href={`/library/${game.id}`}
      className="group block h-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-text md:rounded-lg"
    >
      <article className="transition-colors max-md:group-hover:bg-surface-2 md:flex md:h-full md:flex-col md:overflow-hidden md:rounded-lg md:border md:border-border md:bg-surface md:group-hover:bg-surface-2">
        <div className="flex items-center gap-3 p-4 md:h-24 md:items-end md:bg-linear-to-br md:from-accent-tint md:to-surface md:pb-3 md:group-hover:to-surface-2">
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-full bg-accent-text md:hidden"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="min-w-0 text-base font-semibold text-foreground md:text-xl">
                {game.name}
              </h2>
              {game.isFavorite && <FavoriteMark />}
            </div>
            <p className="text-sm text-muted-foreground md:hidden">
              <span className="whitespace-nowrap">{platform}</span> ·{" "}
              <span className="whitespace-nowrap">{status}</span> ·{" "}
              <span className="whitespace-nowrap">{hours}</span>
            </p>
          </div>
          <div className="md:hidden">
            <StarRating rating={game.rating} />
          </div>
        </div>

        <div className="hidden md:flex md:flex-col md:gap-2 md:px-4 md:pt-3 md:pb-4">
          <p className="text-sm text-muted-foreground">
            {platform} · {hours}
          </p>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-accent-text">{status}</span>
            <StarRating rating={game.rating} />
          </div>
        </div>
      </article>
    </Link>
  );
}
