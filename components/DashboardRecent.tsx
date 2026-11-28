import Link from "next/link";
import GameCover from "@/components/GameCover";
import { ChevronLeftIcon, ClockIcon, PlatformIcon } from "@/components/icons";
import StarRating from "@/components/StarRating";
import StatusPill from "@/components/ui/StatusPill";
import { PLATFORM_LABELS, STATUS_COLOR_CLASSES, STATUS_LABELS } from "@/lib/constants";
import { getPercent } from "@/lib/dashboard";
import { formatHours, formatPercent, formatTimeAgo } from "@/lib/format";
import type { DashboardEntry } from "@/lib/types";

// « Récemment modifiés » du tableau de bord (T8, US-07 ; maquettes desktop-01 et etat-01) :
// les 5 derniers jeux ajoutés ou modifiés (library_entries.updated_at), choisis par buildDashboard.
// - À partir de 1024 px : un tableau (jeu, statut, heures et part de mon temps avec une barre,
//   note, « il y a 2 h »). Le nom du jeu mène à sa fiche.
// - En dessous : une liste, une ligne par jeu, toute la ligne mène à la fiche.
// « Tout voir » ouvre la bibliothèque. Aucun jeu : « Rien de modifié pour l'instant ».
// La part de mon temps est calculée par getPercent, comme partout sur le tableau de bord.

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

type DashboardRecentProps = {
  entries: DashboardEntry[];
  totalHours: number;
  // L'heure de la visite, la même pour toutes les lignes (« il y a 2 h »)
  now: Date;
  className?: string;
};

export default function DashboardRecent({ entries, totalHours, now, className = "" }: DashboardRecentProps) {
  return (
    <section
      aria-labelledby="dashboard-recent-title"
      className={`flex min-w-0 flex-col rounded-lg border border-border bg-surface p-4 shadow-card lg:p-5 ${className}`}
    >
      <div className="mb-2 flex min-h-11 items-center justify-between gap-3">
        <h2 id="dashboard-recent-title" className="text-lg font-semibold text-foreground">
          Récemment modifiés
        </h2>
        {entries.length > 0 && (
          <Link
            href="/library"
            className={`-mr-2 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md px-2 text-label text-muted-foreground transition-colors hover:text-foreground ${FOCUS_RING}`}
          >
            Tout voir
            <span className="sr-only"> dans la bibliothèque</span>
            <ChevronLeftIcon className="size-4 rotate-180" />
          </Link>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-lg border border-accent/60 bg-accent-tint text-accent-text shadow-nav-active">
            <ClockIcon className="size-6" />
          </span>
          <p className="mt-4 text-base font-semibold text-foreground">Rien de modifié pour l&apos;instant</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Tes derniers jeux ajoutés ou modifiés s&apos;afficheront ici.
          </p>
        </div>
      ) : (
        <>
          <RecentList entries={entries} now={now} />
          <RecentTable entries={entries} totalHours={totalHours} now={now} />
        </>
      )}
    </section>
  );
}

// Moins de 1024 px : une ligne par jeu (miniature, nom et heures, statut et plateforme, « il y a 2 h »)
function RecentList({ entries, now }: { entries: DashboardEntry[]; now: Date }) {
  return (
    <ul className="divide-y divide-border lg:hidden">
      {entries.map((entry) => {
        const colors = STATUS_COLOR_CLASSES[entry.status];
        return (
          <li key={entry.id}>
            <Link href={`/library/${entry.id}`} className={`flex items-center gap-3 rounded-md py-3 ${FOCUS_RING}`}>
              <GameCover theme={entry.theme} className="size-11 shrink-0 rounded-md border border-border" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 title={entry.name} className="min-w-0 truncate text-sm font-semibold text-foreground">
                    {entry.name}
                  </h3>
                  <span className="shrink-0 font-mono text-sm text-foreground">
                    {formatHours(entry.hoursPlayed)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                  <p className="flex min-w-0 items-center gap-1.5">
                    <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${colors.dot}`} />
                    <span className={`shrink-0 ${colors.text}`}>{STATUS_LABELS[entry.status]}</span>
                    <span aria-hidden="true" className="text-subtle-foreground">
                      ·
                    </span>
                    {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
                    <PlatformIcon platform={entry.platform} className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate text-muted-foreground">{PLATFORM_LABELS[entry.platform]}</span>
                  </p>
                  <time dateTime={entry.updatedAt} className="shrink-0 font-mono text-subtle-foreground">
                    {formatTimeAgo(entry.updatedAt, now)}
                  </time>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// À partir de 1024 px : le tableau. Une ligne sur deux sur fond surface-2 (coins arrondis),
// et la ligne survolée aussi.
function RecentTable({
  entries,
  totalHours,
  now,
}: {
  entries: DashboardEntry[];
  totalHours: number;
  now: Date;
}) {
  const headerCell = "px-2 pb-2 text-xs font-normal text-subtle-foreground";

  return (
    <table className="hidden w-full table-fixed border-separate border-spacing-0 text-left lg:table">
      <thead>
        <tr>
          <th scope="col" className={`w-1/3 ${headerCell}`}>
            Jeu
          </th>
          <th scope="col" className={`w-1/6 ${headerCell}`}>
            Statut
          </th>
          <th scope="col" className={`w-1/5 ${headerCell}`}>
            Heures · part
          </th>
          <th scope="col" className={`w-1/8 ${headerCell}`}>
            Note
          </th>
          <th scope="col" className={`text-right ${headerCell}`}>
            Modifié
          </th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry, index) => {
          const percent = getPercent(entry.hoursPlayed, totalHours);
          const cell = `px-2 py-2.5 align-middle transition-colors group-hover:bg-surface-2 ${
            index % 2 === 0 ? "bg-surface-2/50" : ""
          }`;

          return (
            <tr key={entry.id} className="group">
              <td className={`${cell} rounded-l-md`}>
                <Link href={`/library/${entry.id}`} className={`flex items-center gap-3 rounded-md ${FOCUS_RING}`}>
                  <GameCover theme={entry.theme} className="size-10 shrink-0 rounded-md border border-border" />
                  <span className="min-w-0">
                    <span title={entry.name} className="block truncate text-sm font-semibold text-foreground">
                      {entry.name}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <PlatformIcon platform={entry.platform} className="size-3.5 shrink-0" />
                      <span className="truncate">{PLATFORM_LABELS[entry.platform]}</span>
                    </span>
                  </span>
                </Link>
              </td>
              <td className={cell}>
                <StatusPill status={entry.status} />
              </td>
              <td className={cell}>
                <p className="truncate font-mono text-label text-foreground">
                  {formatHours(entry.hoursPlayed)}
                  <span className="text-subtle-foreground"> · {formatPercent(percent)}</span>
                  <span className="sr-only"> de ton temps</span>
                </p>
                <div aria-hidden="true" className="mt-1.5 h-1 max-w-36 overflow-hidden rounded-full bg-border">
                  <div className="h-full rounded-full bg-accent-text" style={{ width: `${percent}%` }} />
                </div>
              </td>
              <td className={cell}>
                <StarRating rating={entry.rating} size="sm" />
              </td>
              <td className={`${cell} rounded-r-md text-right`}>
                <time
                  dateTime={entry.updatedAt}
                  className="font-mono text-xs whitespace-nowrap text-subtle-foreground"
                >
                  {formatTimeAgo(entry.updatedAt, now)}
                </time>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
