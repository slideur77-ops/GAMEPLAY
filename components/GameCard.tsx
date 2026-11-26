import { PLATFORM_LABELS, STATUS_LABELS } from "@/lib/constants";
import type { LibraryEntry, Rating } from "@/lib/types";

const numberFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 1,
});

const STAR_PATH =
  "M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z";

type StarFill = "full" | "half" | "empty";

function getStarFill(stars: number, position: number): StarFill {
  if (stars >= position) return "full";
  if (stars >= position - 0.5) return "half";
  return "empty";
}

function StarIcon({ fill }: { fill: StarFill }) {
  return (
    <span className="relative block size-4">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="absolute inset-0 size-4">
        <path
          d={STAR_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      {fill !== "empty" && (
        <span
          className={`absolute inset-y-0 left-0 overflow-hidden ${
            fill === "half" ? "w-1/2" : "w-full"
          }`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
            <path d={STAR_PATH} fill="currentColor" />
          </svg>
        </span>
      )}
    </span>
  );
}

// Affiche une note stockée de 1 à 10 en étoiles de 0,5 à 5 (lecture seule).
function Stars({ rating }: { rating: Rating | null }) {
  if (rating === null) {
    return <span className="text-sm text-muted-foreground">Pas noté</span>;
  }

  const stars = rating / 2;
  const label = `${numberFormatter.format(stars)} ${
    stars >= 2 ? "étoiles" : "étoile"
  } sur 5`;

  return (
    <span
      role="img"
      aria-label={label}
      className="flex shrink-0 items-center gap-0.5 text-star"
    >
      {[1, 2, 3, 4, 5].map((position) => (
        <StarIcon key={position} fill={getStarFill(stars, position)} />
      ))}
    </span>
  );
}

// Mobile : une ligne de liste. À partir de md : une carte avec un dégradé du thème en haut.
export default function GameCard({ game }: { game: LibraryEntry }) {
  const platform = PLATFORM_LABELS[game.platform];
  const status = STATUS_LABELS[game.status];
  const hours = `${numberFormatter.format(game.hoursPlayed)} h`;

  return (
    <article className="md:flex md:h-full md:flex-col md:overflow-hidden md:rounded-lg md:border md:border-border md:bg-surface">
      <div className="flex items-center gap-3 p-4 md:h-24 md:items-end md:bg-linear-to-br md:from-accent-tint md:to-surface md:pb-3">
        <span
          aria-hidden="true"
          className="size-3 shrink-0 rounded-full bg-accent-text md:hidden"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-foreground md:text-xl">
            {game.name}
          </h2>
          <p className="text-sm text-muted-foreground md:hidden">
            <span className="whitespace-nowrap">{platform}</span> ·{" "}
            <span className="whitespace-nowrap">{status}</span> ·{" "}
            <span className="whitespace-nowrap">{hours}</span>
          </p>
        </div>
        <div className="md:hidden">
          <Stars rating={game.rating} />
        </div>
      </div>

      <div className="hidden md:flex md:flex-col md:gap-2 md:px-4 md:pt-3 md:pb-4">
        <p className="text-sm text-muted-foreground">
          {platform} · {hours}
        </p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-accent-text">{status}</span>
          <Stars rating={game.rating} />
        </div>
      </div>
    </article>
  );
}
