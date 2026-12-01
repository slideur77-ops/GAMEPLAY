import Link from "next/link";
import FigureBlock, { hoursFigure, ratingFigure, statusFigure } from "@/components/FigureBlock";
import GameImage from "@/components/GameImage";
import GameImageDialog from "@/components/GameImageDialog";
import { ArrowLeftIcon, HeartIcon, PlatformIcon } from "@/components/icons";
import { GENRE_LABELS, PLATFORM_LABELS } from "@/lib/constants";
import { toImageSource } from "@/lib/game-images";
import type { LibraryEntryDetail } from "@/lib/types";

// Bandeau de la fiche d'un jeu (DESIGN.md, Fiche ; maquettes desktop-03, mobile-03 et sans-image-03).
// - Fond : la bannière du jeu (GameImage, R4 ; sinon le dégradé de son thème), avec un fondu en bas
//   pour lire le nom. « Trouver l'image » / « Changer l'image » en haut à droite (GameImageDialog).
// - Puces genre et plateforme ; cœur Favori en haut à droite.
// - Nom du jeu en grand (80 px sur desktop, 44 px sur mobile), sur 2 lignes au maximum puis « … ».
// - Date d'ajout de la ligne dans Ma bibliothèque (library_entries.created_at), à l'heure de Paris.
// - Bloc de chiffres (FigureBlock) : temps de jeu, note, statut. En verre sur le bandeau (desktop),
//   dans une carte sous le bandeau (mobile). Il montre les valeurs enregistrées.
// Le bandeau touche les bords de la page (mobile et desktop, R5) ; sur mobile il porte le bouton retour.
// R6 : la bannière est calée à droite ; les dégradés sous le texte vont de accent-tint (la couleur sombre
// du thème) vers transparent, jamais du gris : en haut, en bas et à gauche, le bandeau se fond dans le
// fond teinté de la page (un seul bloc de couleur avec l'en-tête). Plus de bordure grise.
// R7 : fondu des bords (DESIGN.md, Images des jeux) : la bannière a ses bords fondus (GameImage fade),
// posée sur une couche accent-tint elle-même fondue : on ne voit plus le rectangle de l'image, ni aucun
// trait. Sans image, le dégradé du thème reste comme avant. Pas de halo sous le bandeau (il dessinait
// un rectangle).
// Pas de « part de ton temps » (T8) ni de puce de couleur (Should).

// Cœur Favori : une case à cocher reliée au formulaire de la fiche par l'attribut form.
// Même nom et même valeur qu'avant (« favorite » = « true ») : « Enregistrer » le garde toujours,
// comme le reste du formulaire. Décochée, la case n'est pas envoyée : le jeu n'est plus en favori.

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// Pastilles et boutons posés sur le visuel : verre flouté (DESIGN.md, glass)
const GLASS_CLASSES = "border border-glass-border bg-glass backdrop-blur-md";

type GameBannerProps = {
  entry: LibraryEntryDetail;
  // Identifiant du formulaire « Mon avancement » auquel le cœur est relié
  formId: string;
};

export default function GameBanner({ entry, formId }: GameBannerProps) {
  const addedOn = dateFormatter.format(new Date(entry.addedAt));
  const figures = [
    hoursFigure(entry.hoursPlayed),
    ratingFigure(entry.rating),
    statusFigure(entry.status),
  ];

  return (
    <>
      <section
        aria-labelledby="game-title"
        className="relative -mx-4 -mt-6 flex min-h-80 flex-col overflow-hidden md:-mx-7 md:-mt-8 lg:mt-0 lg:min-h-96 3xl:-mx-10"
      >
        {/* Fond derrière l'image : la couleur sombre du thème, aux bords fondus elle aussi */}
        <div aria-hidden="true" className="image-fade absolute inset-0 bg-accent-tint" />
        <GameImage
          game={toImageSource(entry)}
          variant="banner"
          decorative
          crossfade
          fade
          align="right"
          sizes="100vw"
          className="absolute inset-0"
        />
        {/* Fondus de la couleur du thème (accent-tint), jamais gris : en haut sur desktop (sous l'en-tête),
            en bas (vers le fond teinté de la page) et à gauche, sous le nom, pour garder le contraste */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 hidden h-1/4 bg-linear-to-b from-accent-tint to-transparent lg:block"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-accent-tint via-accent-tint/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-3/4 bg-linear-to-r from-accent-tint via-accent-tint/70 to-transparent"
        />

        {/* Le bandeau touche les bords ; son contenu s'aligne sur la marge de la page */}
        <div className="relative flex w-full flex-1 flex-col justify-between gap-6 p-4 md:px-7 lg:py-6 3xl:px-10">
          <div className="flex items-start justify-between gap-3">
            {/* Mobile : retour rond sur le bandeau (sur desktop, il est dans l'en-tête de page) */}
            <Link
              href="/library"
              aria-label="Revenir à la bibliothèque"
              className={`flex size-11 shrink-0 items-center justify-center rounded-full text-foreground lg:hidden ${GLASS_CLASSES} ${FOCUS_RING}`}
            >
              <ArrowLeftIcon className="size-5" />
            </Link>

            <div className="ml-auto flex items-center gap-2">
            <GameImageDialog
              gameId={entry.gameId}
              gameName={entry.name}
              theme={entry.theme}
              image={{ steamAppId: entry.steamAppId, imageUrl: entry.imageUrl }}
            />
            <label
              className={`group flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface/70 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent-text ${GLASS_CLASSES}`}
            >
              <input
                type="checkbox"
                name="favorite"
                value="true"
                form={formId}
                defaultChecked={entry.isFavorite}
                aria-label="Mettre en favori"
                className="sr-only"
              />
              {/* Les deux cœurs sont superposés : le changement se fait en fondu, avec un léger flou
                  et une petite échelle (DESIGN.md, Animations), jamais d'un coup. Le cœur plein arrive
                  avec ease-spring. Moins d'animations demandées : le changement reste, sans mouvement. */}
              <span className="relative size-5">
                <HeartIcon className="absolute inset-0 size-5 transition-[opacity,scale,filter] duration-(--duration-base) ease-out group-has-[:checked]:scale-80 group-has-[:checked]:opacity-0 group-has-[:checked]:blur-[3px]" />
                <HeartIcon
                  filled
                  className="absolute inset-0 size-5 scale-80 opacity-0 blur-[3px] transition-[opacity,scale,filter] duration-(--duration-base) ease-spring group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100 group-has-[:checked]:blur-none"
                />
              </span>
            </label>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="min-w-0">
              {/* Puces : au-dessus du nom sur mobile, en haut à gauche du bandeau sur desktop */}
              <ul className="mb-3 flex flex-wrap gap-2 lg:absolute lg:top-6 lg:left-7 lg:mb-0 3xl:left-10">
                <li className={`rounded-sm px-2.5 py-1 text-label font-medium text-foreground ${GLASS_CLASSES}`}>
                  {GENRE_LABELS[entry.genre]}
                </li>
                <li
                  className={`flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-label font-medium text-foreground ${GLASS_CLASSES}`}
                >
                  {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
                  <PlatformIcon platform={entry.platform} className="size-3.5 shrink-0" />
                  {PLATFORM_LABELS[entry.platform]}
                </li>
              </ul>
              <h1
                id="game-title"
                className="line-clamp-2 text-hero-sm leading-12 font-extrabold wrap-break-word text-foreground lg:text-hero lg:leading-22"
              >
                {entry.name}
              </h1>
              <p className="mt-2 text-sm text-foreground/75">Ajouté le {addedOn}</p>
            </div>

            <div className="hidden shrink-0 lg:block">
              <FigureBlock figures={figures} variant="glass" />
            </div>
          </div>
        </div>
      </section>

      <div className="relative mt-4 lg:hidden">
        <FigureBlock figures={figures} variant="card" />
      </div>
    </>
  );
}
