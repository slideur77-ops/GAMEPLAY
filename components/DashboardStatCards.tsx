import type { ReactNode } from "react";
import { ClockIcon, LibraryIcon, PlatformIcon } from "@/components/icons";
import { formatStars, getStarFill, STAR_POSITIONS, StarIcon } from "@/components/StarRating";
import { PLATFORM_LABELS } from "@/lib/constants";
import { formatGameCount, formatNumber, formatPercent } from "@/lib/format";
import type { DashboardData } from "@/lib/types";

// Les trois cartes de statistiques du tableau de bord (T8 ; DESIGN.md, Carte de statistique ;
// maquettes desktop-01, mobile-01 et etat-01) : temps de jeu, jeux, note moyenne.
// - À partir de 1024 px : icône et libellé, gros chiffre (34 px) avec son unité en petit,
//   mini-graphique à droite, phrase d'explication en bas.
// - Mobile : trois petites cartes côte à côte, libellé et chiffre seulement (22 px).
// - À partir de 1600 px (R6) : les trois cartes empilées dans la première colonne, qui s'étirent
//   ensemble jusqu'en bas de la colonne. Chiffre et graphique passent l'un sous l'autre, centrés
//   dans la hauteur ; le graphique des heures grandit, et la répartition écrit le nom des plateformes.
// Bibliothèque vide : tout à 0, « — / 5 » et « Aucun jeu noté ».
// Comptés en jeux (une carte par jeu) : la note moyenne prend la note de chaque jeu (celle de sa
// plateforme principale), le mini-graphique des heures additionne les plateformes d'un jeu.
// Tous les chiffres viennent de buildDashboard (lib/dashboard.ts). Barres et étoiles sont décoratives
// (cachées aux lecteurs d'écran) : les nombres sont écrits à côté. La liste des plateformes reste lue.

// Couleurs des parts de la barre des plateformes, de la plus fréquente à la plus rare.
// Des gris (R5, règle 60-30-10) : le bleu reste pour la barre principale du temps de jeu.
// Les 4 premiers sont tous à 3,6:1 au moins sur surface ; les suivants sont des parts plus rares.
const PLATFORM_SEGMENT_CLASSES = [
  "bg-foreground",
  "bg-muted-foreground",
  "bg-subtle-foreground",
  "bg-border-input",
  "bg-border-input/70",
  "bg-border-input/50",
  "bg-border-input/30",
];

// Nombre de barres du mini-graphique « Temps de jeu » (les 6 jeux les plus joués)
const HOURS_BARS = 6;

type DashboardStatCardsProps = {
  data: DashboardData;
  className?: string;
};

export default function DashboardStatCards({ data, className = "" }: DashboardStatCardsProps) {
  const { mostPlayed, platformCounts, averageStars, ratedCount } = data;
  const platformCount = platformCounts.length;

  return (
    <div className={`grid min-w-0 grid-cols-3 gap-2 sm:gap-4 3xl:grid-cols-1 ${className}`}>
      <StatCard
        icon={<ClockIcon className="size-4" />}
        label="Temps de jeu"
        value={
          <>
            <span className="whitespace-nowrap">{formatNumber(data.totalHours)}</span>
            <Unit>h</Unit>
          </>
        }
        chart={<HoursChart topHours={data.topHours} />}
        sentence={
          mostPlayed
            ? `${mostPlayed.game.name} représente ${formatPercent(mostPlayed.percent)} de ton temps`
            : "Ajoute des heures sur la fiche d'un jeu"
        }
      />

      <StatCard
        icon={<LibraryIcon className="size-4" />}
        label="Jeux"
        value={
          <>
            <span className="whitespace-nowrap">{formatNumber(data.gameCount)}</span>
            <Unit>{data.gameCount > 1 ? "jeux" : "jeu"}</Unit>
          </>
        }
        chart={<PlatformChart platformCounts={platformCounts} />}
        sentence={
          platformCount > 0
            ? `Sur ${formatNumber(platformCount)} ${platformCount > 1 ? "plateformes" : "plateforme"}`
            : "Aucune plateforme pour l'instant"
        }
      />

      <StatCard
        icon={
          <span className="block text-muted-foreground">
            <StarIcon fill="empty" sizeClassName="size-4" />
          </span>
        }
        label={
          <>
            {/* Libellé raccourci sur mobile, où trois cartes tiennent côte à côte */}
            <span aria-hidden="true" className="lg:hidden">
              Note moy.
            </span>
            <span className="sr-only lg:not-sr-only">Note moyenne</span>
          </>
        }
        value={<AverageRating averageStars={averageStars} />}
        chart={<RatingStars averageStars={averageStars} />}
        sentence={
          ratedCount > 0
            ? `Sur ${formatGameCount(ratedCount)} ${ratedCount > 1 ? "notés" : "noté"}`
            : "Aucun jeu noté"
        }
      />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  chart,
  sentence,
}: {
  icon: ReactNode;
  label: ReactNode;
  value: ReactNode;
  chart: ReactNode;
  sentence: string;
}) {
  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-3 shadow-card lg:p-5">
      <h2 className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground lg:text-label">
        {/* Icône à partir de 640 px : à 375 px, le libellé prend toute la place */}
        <span aria-hidden="true" className="hidden shrink-0 sm:block">
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </h2>
      <div className="mt-2 flex flex-1 items-end justify-between gap-3 lg:mt-3 3xl:flex-col 3xl:items-stretch 3xl:justify-center 3xl:gap-5">
        {/* Mobile : l'unité passe à la ligne si le nombre est très grand, la carte garde sa taille.
            À partir de 1024 px : le chiffre garde toute sa place, c'est le mini-graphique qui rétrécit. */}
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-1 font-mono text-figure font-semibold text-foreground lg:shrink-0 lg:text-display">
          {value}
        </p>
        <div className="hidden min-w-0 lg:block 3xl:w-full">{chart}</div>
      </div>
      <p title={sentence} className="mt-3 hidden truncate text-xs text-subtle-foreground lg:block">
        {sentence}
      </p>
    </section>
  );
}

function Unit({ children }: { children: ReactNode }) {
  return <span className="font-sans text-label font-normal text-muted-foreground lg:text-base">{children}</span>;
}

// Note moyenne : « 3,9 / 5 », la décimale grisée ; « — / 5 » si aucun jeu n'est noté
function AverageRating({ averageStars }: { averageStars: number | null }) {
  if (averageStars === null) {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span aria-hidden="true">
          <Unit>/ 5</Unit>
        </span>
        <span className="sr-only">Aucune note</span>
      </>
    );
  }

  // « 3,9 » → « 3 » et « ,9 » ; « 4 » reste « 4 »
  const [whole, decimal] = formatStars(averageStars).split(",");

  return (
    <>
      <span className="whitespace-nowrap">
        {whole}
        {decimal && <span className="text-muted-foreground">,{decimal}</span>}
      </span>
      <span aria-hidden="true">
        <Unit>/ 5</Unit>
      </span>
      <span className="sr-only">sur 5</span>
    </>
  );
}

// Les 5 étoiles de la note moyenne, arrondie à la demi-étoile ; vides et grises si aucun jeu n'est noté
function RatingStars({ averageStars }: { averageStars: number | null }) {
  const stars = averageStars === null ? 0 : Math.round(averageStars * 2) / 2;

  return (
    <span
      aria-hidden="true"
      className={`flex items-center gap-1 ${averageStars === null ? "text-subtle-foreground/60" : "text-star"}`}
    >
      {STAR_POSITIONS.map((position) => (
        <StarIcon key={position} fill={getStarFill(stars, position)} sizeClassName="size-4 3xl:size-6" />
      ))}
    </span>
  );
}

// Heures des 6 jeux les plus joués, de la plus petite à la plus grande ; la plus grande en blanc.
// Moins de 6 jeux (ou 0 h) : des petits traits à la place des barres manquantes.
function HoursChart({ topHours }: { topHours: number[] }) {
  const bars = [...Array<number>(Math.max(0, HOURS_BARS - topHours.length)).fill(0), ...topHours];
  const max = Math.max(0, ...bars);

  return (
    <div aria-hidden="true" className="flex h-10 w-24 max-w-full items-end gap-1.5 3xl:h-20 3xl:w-full 3xl:gap-2">
      {bars.map((hours, index) => {
        const isMax = max > 0 && index === bars.length - 1;
        return (
          <span
            key={index}
            className={`min-h-1 min-w-1 flex-1 rounded-full ${isMax ? "bg-foreground" : "bg-subtle-foreground/50"}`}
            style={{ height: max > 0 ? `${(hours / max) * 100}%` : undefined }}
          />
        );
      })}
    </div>
  );
}

// Répartition des jeux par plateforme : une barre en plusieurs parts, puis le logo et le nombre de
// chaque plateforme (le nom est lu par les lecteurs d'écran). Un jeu sur 2 plateformes compte dans les 2,
// donc la somme peut dépasser le nombre de jeux. « Aucune plateforme » si la bibliothèque est vide.
function PlatformChart({ platformCounts }: { platformCounts: DashboardData["platformCounts"] }) {
  if (platformCounts.length === 0) {
    return (
      <div className="w-36 max-w-full">
        <span aria-hidden="true" className="block h-1.5 rounded-full bg-surface-2" />
        <p aria-hidden="true" className="mt-2 text-center text-xs text-subtle-foreground">
          Aucune plateforme
        </p>
      </div>
    );
  }

  return (
    <div className="w-36 max-w-full 3xl:w-full">
      <div aria-hidden="true" className="flex h-1.5 gap-1 3xl:h-2">
        {platformCounts.map(({ platform, count }, index) => (
          <span
            key={platform}
            className={`min-w-1 rounded-full ${PLATFORM_SEGMENT_CLASSES[index]}`}
            style={{ flex: `${count} 1 0%` }}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-muted-foreground 3xl:mt-3 3xl:gap-x-4 3xl:gap-y-2">
        {platformCounts.map(({ platform, count }) => (
          <li key={platform} className="flex items-center gap-1">
            <PlatformIcon platform={platform} className="size-3.5 shrink-0" />
            <span className="sr-only 3xl:not-sr-only">{PLATFORM_LABELS[platform]}<span className="3xl:hidden"> :</span></span>
            <span className="font-mono">{formatNumber(count)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
