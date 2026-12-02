import Link from "next/link";
import GameImage from "@/components/GameImage";
import { RefreshIcon } from "@/components/icons";
import PlatformLogos from "@/components/PlatformLogos";
import StarRating from "@/components/StarRating";
import { STATUS_COLOR_CLASSES, STATUS_LABELS } from "@/lib/constants";
import { formatHours } from "@/lib/format";
import { toImageSource } from "@/lib/game-images";
import { themeScopeProps } from "@/lib/theme-scope";
import type { LibraryGame } from "@/lib/types";

// « À reprendre » du tableau de bord (T8 ; maquettes desktop-01, mobile-01 et etat-01) :
// mes jeux en rotation ou en cours (statut de leur plateforme principale), sans celui du bandeau,
// les plus récemment modifiés (3 au plus, choisis par buildDashboard). Un jeu n'apparaît qu'une fois,
// même sur plusieurs plateformes, et mène à la fiche de sa plateforme principale.
// - Mobile (moins de 768 px) : pas de carte autour ; visuels côte à côte qui défilent de côté,
//   avec le nom et les heures dessous.
// - À partir de 768 px : dans une carte, une ligne par jeu (miniature, nom, statut, logos des
//   plateformes, heures de toutes ses plateformes et étoiles). 2 puis 3 colonnes sur une seule colonne
//   de page, 1 colonne à partir de 1280 px (colonne de droite du tableau de bord).
// Aucun jeu : un message dans un cadre en pointillés.
// R6 : miniatures en jaquette verticale 3:4 (toute la jaquette, plus un carré découpé dans la bannière) ;
// la carte prend la hauteur de son contenu.

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

type DashboardResumeProps = {
  games: LibraryGame[];
  className?: string;
};

export default function DashboardResume({ games, className = "" }: DashboardResumeProps) {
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

      {games.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-subtle-foreground/40 px-6 py-10 text-center">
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
          {games.map((game) => (
            <li key={game.id} className="w-28 shrink-0 snap-start md:w-auto">
              <ResumeItem game={game} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ResumeItem({ game }: { game: LibraryGame }) {
  const colors = STATUS_COLOR_CLASSES[game.status];

  return (
    // R14 : mini-carte de collection, encadrée de la couleur du jeu (card-frame). Sur mobile, l'image puis
    // le nom ; à partir de 768 px, une ligne (miniature à gauche, arrondi concentrique : lg − 4 − 8 px).
    <Link
      href={`/library/${game.mainEntryId}`}
      {...themeScopeProps(game.theme, game.themeHue, game.themeIntensity)}
      className={`card-frame ${game.status === "dropped" ? "card-frame-dropped" : ""} ${FOCUS_RING}`}
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3 md:p-2">
      <div className="card-frame-art md:w-12 md:shrink-0 md:rounded-nest-in [--radius-outer:var(--radius-lg)] [--pad:calc(var(--frame-pad)_+_1px_+_--spacing(2))]">
        <GameImage
          game={toImageSource(game)}
          decorative
          sizes="(min-width: 768px) 48px, 112px"
          className="aspect-3/4 w-full"
        />
      </div>

      <div className="min-w-0 flex-1 px-1 pb-1 md:p-0">
        {/* Texte trop long : le nom se coupe avec « … », nom complet dans l'infobulle */}
        <div className="flex items-baseline justify-between gap-2">
          <h3 title={game.name} className="min-w-0 truncate text-card-name font-bold stretch-card text-foreground">
            {game.name}
          </h3>
          <span className="shrink-0 font-mono text-sm text-foreground tabular-nums">
            {formatHours(game.totalHours)}
          </span>
        </div>

        <div className="mt-1 hidden items-center justify-between gap-2 md:flex">
          <p className="flex min-w-0 items-center gap-1.5 text-xs">
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${colors.dot}`} />
            <span className={`shrink-0 ${colors.text}`}>{STATUS_LABELS[game.status]}</span>
            <span aria-hidden="true" className="card-frame-muted">
              ·
            </span>
            <PlatformLogos platforms={game.platforms} className="card-frame-muted" />
          </p>
          <StarRating rating={game.rating} size="sm" />
        </div>
      </div>
      </div>
    </Link>
  );
}
