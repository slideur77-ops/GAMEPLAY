import type { ComponentType } from "react";
import GameImage from "@/components/GameImage";
import { toImageSource } from "@/lib/game-images";
import {
  BookmarkIcon,
  CheckIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
} from "@/components/icons";
import { STATUS_COLOR_CLASSES, STATUS_LABELS } from "@/lib/constants";
import { formatNumber, formatPercent } from "@/lib/format";
import type { DashboardStatusRow, Status } from "@/lib/types";

// Carte « Statuts » du tableau de bord (T8, US-07 ; maquettes desktop-01, mobile-01 et etat-01) :
// nombre de jeux par statut. Un jeu compte une fois, avec le statut de sa plateforme principale.
// En haut, une barre de répartition (une part par statut, de sa couleur) ;
// puis une ligne par statut, dans l'ordre de STATUS_DISPLAY_ORDER : icône, libellé, « 3 jeux · 50 % »
// et jusqu'à 3 miniatures (les plus récemment modifiées), ou « Aucun jeu ».
// Compteurs et pourcentages calculés par buildDashboard (countByStatus, comme les tuiles de la bibliothèque).
// R6 : miniatures en jaquette verticale 3:4 ; quand la carte s'étire (colonne de droite), ses lignes
// se répartissent sur toute sa hauteur, sans bloc vide en bas.
// La barre et les miniatures sont décoratives : chaque ligne écrit son libellé et ses nombres.

type IconComponent = ComponentType<{ className?: string }>;

const STATUS_ICONS: Record<Status, IconComponent> = {
  rotation: RefreshIcon,
  playing: PlayIcon,
  paused: PauseIcon,
  to_play: BookmarkIcon,
  completed: CheckIcon,
  dropped: MinusIcon,
};

// Carré de l'icône : contour, fond léger et icône de la couleur du statut.
// Classes écrites en entier : Tailwind ne crée que les classes qu'il trouve telles quelles.
const STATUS_ICON_CLASSES: Record<Status, string> = {
  rotation: "border-status-rotation/40 bg-status-rotation/10 text-status-rotation",
  playing: "border-status-progress/40 bg-status-progress/10 text-status-progress",
  paused: "border-status-paused/40 bg-status-paused/10 text-status-paused",
  to_play: "border-status-backlog/40 bg-status-backlog/10 text-status-backlog",
  completed: "border-status-done/40 bg-status-done/10 text-status-done",
  dropped: "border-status-dropped/40 bg-status-dropped/10 text-status-dropped",
};

type DashboardStatusesProps = {
  statuses: DashboardStatusRow[];
  gameCount: number;
  className?: string;
};

// « 7 jeux » : le nombre en Geist Mono, le mot en Archivo (R16 : Geist Mono seulement pour les nombres)
function GameCount({ count }: { count: number }) {
  return (
    <>
      <span className="font-mono">{formatNumber(count)}</span>
      {" "}
      {count > 1 ? "jeux" : "jeu"}
    </>
  );
}

export default function DashboardStatuses({ statuses, gameCount, className = "" }: DashboardStatusesProps) {
  const filled = statuses.filter((row) => row.count > 0);

  return (
    <section
      aria-labelledby="dashboard-statuses-title"
      className={`flex min-w-0 flex-col rounded-lg border border-border bg-surface p-4 shadow-card lg:p-5 ${className}`}
    >
      <div className="mb-4 flex min-h-7 items-baseline justify-between gap-3">
        <h2 id="dashboard-statuses-title" className="text-lg font-semibold text-foreground">
          Statuts
        </h2>
        <p className="shrink-0 text-xs text-subtle-foreground">
          <GameCount count={gameCount} />
        </p>
      </div>

      {/* Barre de répartition ; grise et vide si la bibliothèque est vide */}
      <div aria-hidden="true" className="mb-4 flex h-2 gap-1">
        {filled.length === 0 ? (
          <span className="flex-1 rounded-full bg-surface-2" />
        ) : (
          filled.map((row) => (
            <span
              key={row.status}
              className={`min-w-1 rounded-full ${STATUS_COLOR_CLASSES[row.status].dot}`}
              style={{ flex: `${row.count} 1 0%` }}
            />
          ))
        )}
      </div>

      {/* R14 (F15) : les lignes restent groupées en haut, sans trous quand la carte s’étire */}
      <ul className="flex flex-1 flex-col gap-2">
        {statuses.map((row) => (
          <StatusRow key={row.status} row={row} />
        ))}
      </ul>
    </section>
  );
}

function StatusRow({ row }: { row: DashboardStatusRow }) {
  const Icon = STATUS_ICONS[row.status];
  const hasGames = row.count > 0;

  return (
    <li
      className={`flex items-center gap-3 rounded-lg border p-3 ${
        hasGames ? "border-border bg-surface-2/50" : "border-transparent"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex size-9 shrink-0 items-center justify-center rounded-nest-in [--radius-outer:var(--radius-lg)] [--pad:calc(--spacing(3)_+_1px)] border ${STATUS_ICON_CLASSES[row.status]}`}
      >
        <Icon className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-semibold ${hasGames ? "text-foreground" : "text-muted-foreground"}`}>
          {STATUS_LABELS[row.status]}
        </p>
        <p className="mt-0.5 text-xs text-subtle-foreground">
          <GameCount count={row.count} /> · <span className="font-mono">{formatPercent(row.percent)}</span>
        </p>
      </div>

      {hasGames ? (
        <div aria-hidden="true" className="flex shrink-0 -space-x-2">
          {row.thumbnails.map((game) => (
            <GameImage
              key={game.id}
              game={toImageSource(game)}
              decorative
              sizes="28px"
              className="aspect-3/4 w-7 rounded-nest-in [--radius-outer:var(--radius-lg)] [--pad:calc(--spacing(3)_+_1px)] border-2 border-surface"
            />
          ))}
        </div>
      ) : (
        <p className="shrink-0 text-xs text-subtle-foreground">Aucun jeu</p>
      )}
    </li>
  );
}
