import type { Rating } from "@/lib/types";

// StarRating de DESIGN.md, en lecture seule : la note stockée de 1 à 10
// s'affiche en étoiles de 0,5 à 5, en couleur star. La saisie est dans StarRatingInput.

const starFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 1,
});

const STAR_PATH =
  "M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z";

// Les cinq étoiles, de gauche à droite
export const STAR_POSITIONS = [1, 2, 3, 4, 5] as const;

type StarFill = "full" | "half" | "empty";

// stars : la note en étoiles (0 à 5) ; position : 1 pour la première étoile, 5 pour la dernière
export function getStarFill(stars: number, position: number): StarFill {
  if (stars >= position) return "full";
  if (stars >= position - 0.5) return "half";
  return "empty";
}

// La note en étoiles, écrite à la française : « 2,5 »
export function formatStars(stars: number): string {
  return starFormatter.format(stars);
}

// Ce que lisent les lecteurs d'écran : « 2,5 étoiles sur 5 », « 1 étoile sur 5 ».
// rating : la note stockée, de 1 à 10.
export function getRatingLabel(rating: number): string {
  const stars = rating / 2;
  return `${formatStars(stars)} ${stars >= 2 ? "étoiles" : "étoile"} sur 5`;
}

// Une étoile : contour toujours visible, remplie entièrement ou à moitié.
// sizeClassName donne sa taille (ex. « size-4 » sur une carte, « size-8 » sur la fiche).
export function StarIcon({
  fill,
  sizeClassName,
}: {
  fill: StarFill;
  sizeClassName: string;
}) {
  return (
    <span className={`relative block ${sizeClassName}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`absolute inset-0 ${sizeClassName}`}>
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
          <svg viewBox="0 0 24 24" aria-hidden="true" className={sizeClassName}>
            <path d={STAR_PATH} fill="currentColor" />
          </svg>
        </span>
      )}
    </span>
  );
}

// Les cinq étoiles d'une note, ou « Pas noté » s'il n'y a pas de note.
// size "sm" : étoiles de 12 px, pour la jaquette de la bibliothèque (place étroite sur 2 colonnes).
export default function StarRating({
  rating,
  size = "md",
}: {
  rating: Rating | null;
  size?: "sm" | "md";
}) {
  if (rating === null) {
    return (
      <span className={`whitespace-nowrap text-muted-foreground ${size === "sm" ? "text-xs" : "text-sm"}`}>
        Pas noté
      </span>
    );
  }

  return <StarRow stars={rating / 2} size={size} label={getRatingLabel(rating)} />;
}

// La ligne de cinq étoiles en lecture seule, pour une note de 0 à 5 étoiles (par demi-étoile).
// Utilisée par StarRating (ma note) et par la carte « Avis Steam » (R11, note tirée de la part d'avis
// positifs). label : ce que lisent les lecteurs d'écran ; sans label, les étoiles sont décoratives
// (le texte écrit à côté dit déjà la note).
export function StarRow({
  stars,
  size = "md",
  label,
}: {
  stars: number;
  size?: "sm" | "md" | "lg";
  label?: string;
}) {
  const sizeClassName = size === "sm" ? "size-3" : size === "lg" ? "size-5" : "size-4";
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="flex shrink-0 items-center gap-0.5 text-star"
    >
      {STAR_POSITIONS.map((position) => (
        <StarIcon key={position} fill={getStarFill(stars, position)} sizeClassName={sizeClassName} />
      ))}
    </span>
  );
}
