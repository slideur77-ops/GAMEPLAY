import Link from "next/link";
import GameCover from "@/components/GameCover";
import { PlatformIcon, RefreshIcon } from "@/components/icons";
import StarRating from "@/components/StarRating";
import { PLATFORM_LABELS, STATUS_COLOR_CLASSES, STATUS_LABELS } from "@/lib/constants";
import { formatHours } from "@/lib/format";
import type { DashboardEntry } from "@/lib/types";

// « À reprendre » du tableau de bord (T8 ; maquettes desktop-01, mobile-01 et etat-01) :
// mes jeux en rotation ou en cours, sans celui du bandeau, les plus récemment modifiés (3 au plus,
// choisis par buildDashboard). Chaque jeu mène à sa fiche.
// - Mobile (moins de 768 px) : pas de carte autour ; visuels côte à côte qui défilent de côté,
//   avec le nom et les heures dessous.
// - À partir de 768 px : dans une carte, une ligne par jeu (miniature, nom, statut, plateforme,
//   heures et étoiles). 2 puis 3 colonnes sur une seule colonne de page, 1 colonne à partir de 1280 px
//   (colonne de droite du tableau de bord).
// Aucun jeu : un message dans un cadre en pointillés.

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

type DashboardResumeProps = {
  entries: DashboardEntry[];
  className?: string;
};

export default function DashboardResume({ entries, className = "" }: DashboardResumeProps) {
  return (
    <section
      aria-labelledby="dashboard-resume-title"
      className={`flex min-w-0 flex-col md:rounded-lg md:border md:border-border md:bg-surface md:p-5 md:shadow-card ${className}`}
    >
      <div className="mb-3 flex min-h-7 items-baseline gap-2 md:mb-4">
        <h2 id="dashboard-resume-title" className="shrink-0 text-lg font-semibold text-foreground">
          À reprendre
        </h2>
        <p className="truncate text-xs text-subtle-foreground">en rotation ou en cours</p>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-subtle-foreground/40 px-6 py-10 text-center">
          <RefreshIcon className="size-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-semibold text-foreground">Aucun jeu à reprendre</p>
          <p className="mt-1 max-w-56 text-xs text-muted-foreground">
            Les jeux en rotation ou en cours s&apos;afficheront ici.
          </p>
        </div>
      ) : (
        // Mobile : la liste déborde jusqu'aux bords de l'écran et défile de côté (un visuel coupé
        // à droite montre qu'il y a une suite). Le py évite de couper le contour du focus.
        <ul className="-mx-4 -my-1.5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:mx-0 md:my-0 md:grid md:snap-none md:grid-cols-2 md:overflow-visible md:p-0 lg:grid-cols-3 xl:grid-cols-1">
          {entries.map((entry) => (
            <li key={entry.id} className="w-40 shrink-0 snap-start md:w-auto">
              <ResumeItem entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ResumeItem({ entry }: { entry: DashboardEntry }) {
  const colors = STATUS_COLOR_CLASSES[entry.status];

  return (
    <Link
      href={`/library/${entry.id}`}
      className={`flex flex-col gap-2 rounded-lg transition-colors md:flex-row md:items-center md:gap-3 md:border md:border-border md:bg-surface-2/50 md:p-3 md:hover:bg-surface-2 ${FOCUS_RING}`}
    >
      <GameCover
        theme={entry.theme}
        className="aspect-3/2 w-full rounded-lg border border-border md:size-12 md:shrink-0 md:rounded-md"
      />

      <div className="min-w-0 flex-1">
        {/* Texte trop long : le nom se coupe avec « … », nom complet dans l'infobulle */}
        <div className="flex items-baseline justify-between gap-2">
          <h3 title={entry.name} className="min-w-0 truncate text-base font-semibold text-foreground">
            {entry.name}
          </h3>
          <span className="shrink-0 font-mono text-sm text-foreground">
            {formatHours(entry.hoursPlayed)}
          </span>
        </div>

        <div className="mt-1 hidden items-center justify-between gap-2 md:flex">
          <p className="flex min-w-0 items-center gap-1.5 text-xs">
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${colors.dot}`} />
            <span className={`shrink-0 ${colors.text}`}>{STATUS_LABELS[entry.status]}</span>
            <span aria-hidden="true" className="text-subtle-foreground">
              ·
            </span>
            {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
            <PlatformIcon platform={entry.platform} className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate text-muted-foreground">{PLATFORM_LABELS[entry.platform]}</span>
          </p>
          <StarRating rating={entry.rating} size="sm" />
        </div>
      </div>
    </Link>
  );
}
