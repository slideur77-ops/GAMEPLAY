import Link from "next/link";
import GameImage from "@/components/GameImage";
import { toImageSource } from "@/lib/game-images";
import { ChevronLeftIcon, ClockIcon } from "@/components/icons";
import PlatformLogos from "@/components/PlatformLogos";
import StarRating from "@/components/StarRating";
import StatusPill from "@/components/ui/StatusPill";
import { STATUS_COLOR_CLASSES, STATUS_LABELS } from "@/lib/constants";
import { getPercent } from "@/lib/dashboard";
import { formatHours, formatPercent, formatTimeAgo } from "@/lib/format";
import { themeScopeProps } from "@/lib/theme-scope";
import type { LibraryGame } from "@/lib/types";

// « Récemment modifiés » du tableau de bord (T8, US-07 ; maquettes desktop-01 et etat-01) :
// les 5 derniers jeux ajoutés ou modifiés, choisis par buildDashboard. Un jeu n'apparaît qu'une fois,
// même sur plusieurs plateformes : sa date est celle de sa plateforme modifiée le plus récemment
// (library_entries.updated_at), ses chiffres sont ceux de sa carte (heures de toutes ses plateformes,
// statut et note de la plateforme principale), et il mène à la fiche de sa plateforme principale.
// - À partir de 1024 px : un tableau (jeu, statut, heures et part de mon temps avec une barre,
//   note, « il y a 2 h »). Le nom du jeu mène à sa fiche.
// - En dessous : une liste, une ligne par jeu, toute la ligne mène à la fiche.
// « Tout voir » ouvre la bibliothèque. Aucun jeu : « Rien de modifié pour l'instant ».
// La part de mon temps est calculée par getPercent, comme partout sur le tableau de bord.
// R6 : miniatures en jaquette verticale 3:4. 5 jeux, et jusqu'à 8 à partir de 1600 px, où la carte va
// jusqu'en bas de sa colonne : les lignes du tableau se répartissent sur sa hauteur.

// Jeux montrés en dessous de 1600 px (buildDashboard en donne jusqu'à 8)
const COMPACT_COUNT = 5;

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

type DashboardRecentProps = {
  games: LibraryGame[];
  totalHours: number;
  // L'heure de la visite, la même pour toutes les lignes (« il y a 2 h »)
  now: Date;
  className?: string;
};

export default function DashboardRecent({ games, totalHours, now, className = "" }: DashboardRecentProps) {
  return (
    <section
      aria-labelledby="dashboard-recent-title"
      className={`flex min-w-0 flex-col self-start rounded-lg border border-border bg-surface p-4 shadow-card lg:p-5 ${className}`}
    >
      <div className="mb-2 flex min-h-11 items-center justify-between gap-3">
        <h2 id="dashboard-recent-title" className="text-lg font-semibold text-foreground">
          Récemment modifiés
        </h2>
        {games.length > 0 && (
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

      {games.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-lg border border-border bg-surface-2 text-foreground">
            <ClockIcon className="size-6" />
          </span>
          <p className="mt-4 text-base font-semibold text-foreground">Rien de modifié pour l&apos;instant</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Tes derniers jeux ajoutés ou modifiés s&apos;afficheront ici.
          </p>
        </div>
      ) : (
        <>
          <RecentList games={games} now={now} />
          <RecentTable games={games} totalHours={totalHours} now={now} />
        </>
      )}
    </section>
  );
}

// Miniature encadrée de la couleur du jeu (R14, carte de collection en petit) : contour plein frame,
// fond frame-tint, image en retrait de 2 px (arrondi md − 2). Abandonné : cadre neutre, image désaturée.
function FramedThumbnail({ game, sizes, className }: { game: LibraryGame; sizes: string; className: string }) {
  const dropped = game.status === "dropped";
  return (
    <span
      {...themeScopeProps(game.theme, game.themeHue, game.themeIntensity)}
      className={`block shrink-0 rounded-md border p-px ${dropped ? "border-border-input bg-surface" : "border-frame bg-frame-tint"} ${className}`}
    >
      <GameImage
        game={toImageSource(game)}
        decorative
        sizes={sizes}
        className={`aspect-3/4 w-full rounded-nest-in [--radius-outer:var(--radius-md)] [--pad:2px] ${dropped ? "saturate-30" : ""}`}
      />
    </span>
  );
}

// Moins de 1024 px : une ligne par jeu (miniature, nom et heures, statut et plateformes, « il y a 2 h »)
function RecentList({ games, now }: { games: LibraryGame[]; now: Date }) {
  return (
    <ul className="divide-y divide-border lg:hidden">
      {games.slice(0, COMPACT_COUNT).map((game) => {
        const colors = STATUS_COLOR_CLASSES[game.status];
        return (
          <li key={game.id}>
            <Link href={`/library/${game.mainEntryId}`} className={`flex items-center gap-3 rounded-md py-3 ${FOCUS_RING}`}>
              <FramedThumbnail game={game} sizes="40px" className="w-10" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 title={game.name} className="min-w-0 truncate text-sm font-semibold text-foreground">
                    {game.name}
                  </h3>
                  <span className="shrink-0 font-mono text-sm text-foreground">
                    {formatHours(game.totalHours)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                  <p className="flex min-w-0 items-center gap-1.5">
                    <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${colors.dot}`} />
                    <span className={`shrink-0 ${colors.text}`}>{STATUS_LABELS[game.status]}</span>
                    <span aria-hidden="true" className="text-subtle-foreground">
                      ·
                    </span>
                    <PlatformLogos platforms={game.platforms} className="text-muted-foreground" />
                  </p>
                  <time dateTime={game.updatedAt} className="shrink-0 text-subtle-foreground">
                    {formatTimeAgo(game.updatedAt, now)}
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
  games,
  totalHours,
  now,
}: {
  games: LibraryGame[];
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
        {games.map((game, index) => {
          const percent = getPercent(game.totalHours, totalHours);
          const cell = `px-2 py-2.5 align-middle transition-colors group-hover:bg-surface-2 ${
            index % 2 === 0 ? "bg-surface-2/50" : ""
          }`;

          return (
            <tr key={game.id} className={`group ${index >= COMPACT_COUNT ? "hidden 3xl:table-row" : ""}`}>
              <td className={`${cell} rounded-l-md`}>
                <Link href={`/library/${game.mainEntryId}`} className={`flex items-center gap-3 rounded-md ${FOCUS_RING}`}>
                  <FramedThumbnail game={game} sizes="36px" className="w-9" />
                  <span className="min-w-0">
                    <span title={game.name} className="block truncate text-sm font-semibold text-foreground">
                      {game.name}
                    </span>
                    <PlatformLogos platforms={game.platforms} className="mt-0.5 text-xs text-muted-foreground" />
                  </span>
                </Link>
              </td>
              <td className={cell}>
                <StatusPill status={game.status} />
              </td>
              <td className={cell}>
                <p className="truncate font-mono text-label text-foreground">
                  {formatHours(game.totalHours)}
                  <span className="text-subtle-foreground"> · {formatPercent(percent)}</span>
                  <span className="sr-only"> de ton temps</span>
                </p>
                <div aria-hidden="true" className="mt-1.5 h-1 max-w-36 overflow-hidden rounded-full bg-border">
                  {/* Petite barre neutre (R5) : la barre bleue est celle du temps de jeu */}
                  <div className="h-full rounded-full bg-muted-foreground" style={{ width: `${percent}%` }} />
                </div>
              </td>
              <td className={cell}>
                <StarRating rating={game.rating} size="sm" />
              </td>
              <td className={`${cell} rounded-r-md text-right`}>
                <time
                  dateTime={game.updatedAt}
                  className="text-xs whitespace-nowrap text-subtle-foreground"
                >
                  {formatTimeAgo(game.updatedAt, now)}
                </time>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
