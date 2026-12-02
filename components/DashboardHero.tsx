import Link from "next/link";
import type { ReactNode } from "react";
import FigureBlock, {
  hoursFigure,
  percentFigure,
  ratingFigure,
  statusFigure,
} from "@/components/FigureBlock";
import GameImage from "@/components/GameImage";
import GameLogo from "@/components/GameLogo";
import { ArrowRightIcon, ClockIcon, HeartIcon, LibraryIcon, PlusIcon } from "@/components/icons";
import { LogoSymbol } from "@/components/Logo";
import PlatformLogos from "@/components/PlatformLogos";
import { buttonClassName } from "@/components/ui/Button";
import { GENRE_LABELS } from "@/lib/constants";
import { themeScopeProps } from "@/lib/theme-scope";
import { toImageSource } from "@/lib/game-images";
import type { DashboardData, LibraryGame } from "@/lib/types";

// Grand bandeau du tableau de bord (T8 ; DESIGN.md, Tableau de bord ; maquettes desktop-01, mobile-01,
// sans-image-01 et etat-01). Trois versions :
// - bibliothèque vide : « Ta bibliothèque est vide. » et « Ajouter mon premier jeu » (US-07) ;
// - des jeux, mais aucune heure : pas de faux « jeu le plus joué » à 0 h, un message à la place ;
// - le jeu le plus joué (un jeu, toutes ses plateformes additionnées) : visuel du jeu, puces (genre et
//   logos de ses plateformes), nom en grand (2 lignes au maximum puis « … »), « Ouvrir la fiche »
//   (celle de la plateforme principale) et bloc de chiffres (heures de toutes ses plateformes, part de
//   ton temps, note et statut de la plateforme principale ; le statut seulement à partir de 1024 px).
// La part de ton temps vient de buildDashboard (lib/dashboard.ts) : la même que dans la carte
// « Temps de jeu » et dans « Récemment modifiés ».

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// Pastilles posées sur le visuel : verre flouté (DESIGN.md, glass)
const GLASS_CLASSES = "border border-glass-border bg-glass backdrop-blur-md";

const TITLE_ID = "dashboard-hero-title";

type DashboardHeroProps = {
  gameCount: number;
  mostPlayed: DashboardData["mostPlayed"];
  className?: string;
};

export default function DashboardHero({ gameCount, mostPlayed, className = "" }: DashboardHeroProps) {
  if (mostPlayed) {
    return <MostPlayedHero game={mostPlayed.game} percent={mostPlayed.percent} className={className} />;
  }

  if (gameCount === 0) {
    return (
      <HeroMessage
        className={className}
        title="Ta bibliothèque est vide."
        description="Ajoute ton premier jeu : il apparaîtra ici avec tes heures, ta note et son statut."
        action={
          <Link href="/library/new" className={buttonClassName("primary")}>
            <PlusIcon className="size-4" />
            Ajouter mon premier jeu
          </Link>
        }
        note="Nom, genre et plateforme suffisent."
        visual={<LogoSymbol className="size-20 lg:size-24" />}
      />
    );
  }

  // Des jeux, mais 0 h partout : un bouton secondaire (le bouton bleu de l'écran reste « Ajouter un jeu »)
  return (
    <HeroMessage
      className={className}
      title="Pas encore d'heures."
      description="Ajoute tes heures sur la fiche d'un jeu : ton jeu le plus joué s'affichera ici."
      action={
        <Link href="/library" className={buttonClassName("secondary")}>
          <LibraryIcon className="size-4" />
          Ouvrir ma bibliothèque
        </Link>
      }
      visual={<ClockIcon className="size-16 lg:size-20" />}
    />
  );
}

// Bandeau sans jeu à montrer : carte pleine neutre (R5 : ni halo ni carré bleu, le seul bleu est le bouton),
// un texte à gauche (R15 : sans petit titre au-dessus) et,
// à partir de 768 px, un grand visuel décoratif à droite (le symbole GAMEPLAY ou une horloge)
function HeroMessage({
  className,
  title,
  description,
  action,
  note,
  visual,
}: {
  className: string;
  title: string;
  description: string;
  action: ReactNode;
  note?: string;
  visual: ReactNode;
}) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className={`relative isolate flex min-h-72 items-center overflow-hidden rounded-lg border border-border bg-surface shadow-card ${className}`}
    >
      <div className="flex flex-1 items-center justify-between gap-8 p-6 lg:px-10">
        <div className="max-w-xl">
          <h2 id={TITLE_ID} className="text-display font-extrabold text-foreground">
            {title}
          </h2>
          <p className="mt-3 text-sm text-muted-foreground lg:text-base">{description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            {action}
            {note && <p className="text-xs text-subtle-foreground">{note}</p>}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mr-2 hidden size-44 shrink-0 rotate-6 items-center justify-center rounded-lg border border-border bg-surface-2 text-foreground md:flex lg:size-52"
        >
          {visual}
        </div>
      </div>
    </section>
  );
}

// Bandeau du jeu le plus joué. Il prend le thème du jeu (data-theme), avec son intensité (R16).
// R16 (DESIGN.md, « Bandeau d'un jeu (R16) ») : même construction que la fiche, dans une carte aux coins
// arrondis posée dans la grille du tableau de bord.
// - Image entière et nette (library_hero.jpg), calée à droite, jamais agrandie : bande de 200 px sur
//   mobile, largeur ÷ 3,1 sur desktop (288 à 560 px). Pas de fondu des bords (plus d'image-fade), pas de
//   voile : un dégradé accent-tint à gauche (desktop, 45 %) et un court en bas (96 px) vers le fond de la
//   carte, à la couleur sombre du jeu.
// - Titre : le logo officiel du jeu (GameLogo, h2), ou son nom en texte sans logo lisible.
// - Mobile : puces et cœur sur l'image ; le logo, la flèche et les chiffres dessous, sur la couleur du jeu.
// Sans image, le dégradé du thème (GameCover) remplit la place de l'image.
function MostPlayedHero({
  game,
  percent,
  className,
}: {
  game: LibraryGame;
  percent: number;
  className: string;
}) {
  const href = `/library/${game.mainEntryId}`;
  const figures = [
    // R14 (F11) : « sur ce jeu », pour ne pas confondre avec le temps de jeu total de la carte dessous
    hoursFigure(game.totalHours, "sur ce jeu"),
    percentFigure(percent, "de ton temps"),
    ratingFigure(game.rating),
    statusFigure(game.status, { desktopOnly: true }),
  ];

  return (
    <section
      {...themeScopeProps(game.theme, game.themeHue, game.themeIntensity)}
      aria-labelledby={TITLE_ID}
      className={`relative isolate grid grid-cols-1 overflow-hidden rounded-lg bg-accent-tint shadow-card ${className}`}
    >
      <div
        aria-hidden="true"
        className="relative col-start-1 row-start-1 h-50 self-start overflow-hidden lg:aspect-[3.1] lg:h-auto lg:max-h-140 lg:min-h-72"
      >
        <GameImage
          game={toImageSource(game)}
          variant="banner"
          decorative
          align="right"
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="absolute inset-0"
        />
        <div className="absolute inset-y-0 left-0 hidden w-[45%] bg-linear-to-r from-accent-tint via-accent-tint/70 to-transparent lg:block" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-accent-tint to-transparent" />
      </div>

      <div className="relative col-start-1 row-start-1 flex min-w-0 flex-col justify-between gap-6 p-4 lg:p-6">
        <div className="flex items-start justify-between gap-3">
          {/* R14 : pas de badge « Ton jeu le plus joué » au-dessus du nom ; « N % de ton temps » dit pourquoi ce jeu est là */}
          <ul className="flex flex-wrap gap-2">
            <li className={`rounded-sm px-2.5 py-1 text-label font-medium text-foreground ${GLASS_CLASSES}`}>
              {GENRE_LABELS[game.genre]}
            </li>
            <li
              className={`flex min-w-0 items-center rounded-sm px-2.5 py-1 text-label font-medium text-foreground ${GLASS_CLASSES}`}
            >
              <PlatformLogos platforms={game.platforms} />
            </li>
          </ul>

          {game.isFavorite && (
            // Simple marque, comme sur la jaquette : le mot « Favori » est lu par les lecteurs d'écran
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-full text-foreground ${GLASS_CLASSES}`}
            >
              <HeartIcon filled className="size-5" />
              <span className="sr-only">Favori</span>
            </span>
          )}
        </div>

        {/* Mobile : sous la bande d'image (200 px - 16 px de marge - 40 px de puces - 24 px d'écart) */}
        <div className="mt-30 flex flex-col gap-4 lg:mt-0">
          <div className="flex items-end justify-between gap-3">
            <GameLogo
              id={TITLE_ID}
              name={game.name}
              steamAppId={game.steamAppId}
              as="h2"
              size="card"
              textClassName="line-clamp-2 min-w-0 text-hero-sm leading-12 font-extrabold wrap-break-word text-foreground lg:text-hero lg:leading-22"
            />
            {/* Mobile : bouton rond blanc avec la flèche */}
            <Link
              href={href}
              aria-label={`Ouvrir la fiche de ${game.name}`}
              className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform motion-safe:active:scale-97 lg:hidden ${FOCUS_RING}`}
            >
              <ArrowRightIcon className="size-5" />
            </Link>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            {/* Desktop : grand bouton blanc « Ouvrir la fiche » avec la flèche ronde (DESIGN.md, Button) */}
            <Link
              href={href}
              className={`hidden shrink-0 items-center gap-4 rounded-md bg-foreground py-2 pr-2 pl-5 text-base font-semibold text-background transition-[background-color,transform] hover:bg-foreground/90 motion-safe:active:scale-97 lg:inline-flex ${FOCUS_RING}`}
            >
              Ouvrir la fiche
              <span className="sr-only"> de {game.name}</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-background text-foreground">
                <ArrowRightIcon className="size-4" />
              </span>
            </Link>

            <FigureBlock figures={figures} variant="glass" compact />
          </div>
        </div>
      </div>
    </section>
  );
}
