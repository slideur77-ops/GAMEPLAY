import type { ReactNode } from "react";
import { formatStars, StarIcon } from "@/components/StarRating";
import { STATUS_COLOR_CLASSES, STATUS_LABELS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import type { Rating, Status } from "@/lib/types";

// Bloc de chiffres de DESIGN.md (« Bloc de chiffres sur image ») : des chiffres séparés par des traits fins.
// Utilisé par le bandeau de la fiche (GameBanner) et par le bandeau du tableau de bord (DashboardHero).
// - "glass" : posé sur le visuel du jeu (verre flouté) ;
//   "card" : dans une carte pleine (sous le bandeau de la fiche, sur mobile).
// - compact : marges de 12 px au lieu de 16 sous 1024 px. Le bandeau du tableau de bord est plus étroit
//   que celui de la fiche : à 375 px, « 1 405 h », « 60 % » et la note tiennent côte à côte.
// Chaque chiffre a son libellé (dt), lu avant la valeur par les lecteurs d'écran.
// Les chiffres tout faits (heures, pourcentage, note, statut) sont plus bas : hoursFigure, etc.

// Pastilles et boutons posés sur le visuel : verre flouté (DESIGN.md, glass)
const GLASS_CLASSES = "border border-glass-border bg-glass backdrop-blur-md";

const NUMBER_CLASSES = "font-mono text-figure font-semibold whitespace-nowrap text-foreground";
const UNIT_CLASSES = "ml-1 text-label font-normal text-muted-foreground";

export type Figure = {
  label: string;
  value: ReactNode;
  valueClassName: string;
  // true : affiché seulement à partir de 1024 px (le statut du bandeau du tableau de bord)
  desktopOnly?: boolean;
};

type FigureBlockProps = {
  figures: Figure[];
  variant: "glass" | "card";
  compact?: boolean;
};

export default function FigureBlock({ figures, variant, compact = false }: FigureBlockProps) {
  const isGlass = variant === "glass";
  // Sur le verre, les libellés restent en blanc atténué : le fond change d'un jeu à l'autre
  const labelColor = isGlass ? "text-foreground/75" : "text-muted-foreground";
  const itemClasses = `min-w-0 flex-1 flex-col-reverse py-3 lg:flex-none lg:px-5 ${compact ? "px-3" : "px-4"}`;

  return (
    <dl
      className={`flex divide-x rounded-lg ${
        isGlass
          ? `divide-glass-border ${GLASS_CLASSES}`
          : "divide-border border border-border bg-surface shadow-card"
      }`}
    >
      {figures.map((figure) => (
        <div
          key={figure.label}
          className={`${itemClasses} ${figure.desktopOnly ? "hidden lg:flex" : "flex"}`}
        >
          <dt className={`mt-1 text-xs ${labelColor}`}>{figure.label}</dt>
          <dd className={figure.valueClassName}>{figure.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Heures : « 1 405 h », l'unité en petit
export function hoursFigure(hours: number, label = "temps de jeu"): Figure {
  return {
    label,
    valueClassName: NUMBER_CLASSES,
    value: (
      <>
        {formatNumber(hours)}
        <span className={UNIT_CLASSES}>h</span>
      </>
    ),
  };
}

// Pourcentage déjà arrondi (getPercent) : « 60 % », le signe en petit
export function percentFigure(percent: number, label: string): Figure {
  return {
    label,
    valueClassName: NUMBER_CLASSES,
    value: (
      <>
        {formatNumber(percent)}
        <span className={UNIT_CLASSES}>%</span>
      </>
    ),
  };
}

// Note : une étoile pleine et « 4,5 », ou « Pas noté »
export function ratingFigure(rating: Rating | null, label = "ma note"): Figure {
  return {
    label,
    valueClassName: "flex items-center gap-1.5 font-mono text-figure font-semibold text-foreground",
    value:
      rating === null ? (
        <span className="font-sans text-sm font-normal text-muted-foreground">Pas noté</span>
      ) : (
        <>
          <span className="text-star">
            <StarIcon fill="full" sizeClassName="size-4" />
          </span>
          {formatStars(rating / 2)}
        </>
      ),
  };
}

// Statut : le point de couleur et le libellé (l'information ne passe jamais par la couleur seule)
export function statusFigure(status: Status, options: { desktopOnly?: boolean } = {}): Figure {
  return {
    label: "statut",
    desktopOnly: options.desktopOnly,
    valueClassName:
      "flex items-center gap-2 text-base font-semibold whitespace-nowrap text-foreground lg:text-figure",
    value: (
      <>
        <span
          aria-hidden="true"
          className={`size-2 shrink-0 rounded-full ${STATUS_COLOR_CLASSES[status].dot}`}
        />
        {STATUS_LABELS[status]}
      </>
    ),
  };
}
