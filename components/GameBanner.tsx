import Link from "next/link";
import FigureBlock, { hoursFigure, ratingFigure, statusFigure } from "@/components/FigureBlock";
import GameCover from "@/components/GameCover";
import { ArrowLeftIcon, HeartIcon, PlatformIcon } from "@/components/icons";
import { GENRE_LABELS, PLATFORM_LABELS } from "@/lib/constants";
import type { LibraryEntryDetail } from "@/lib/types";

// Bandeau de la fiche d'un jeu (DESIGN.md, Fiche ; maquettes desktop-03, mobile-03 et sans-image-03).
// - Fond : le visuel du jeu (GameCover, thème du jeu), avec un fondu en bas pour lire le nom.
// - Puces genre et plateforme ; cœur Favori en haut à droite.
// - Nom du jeu en grand (80 px sur desktop, 44 px sur mobile), sur 2 lignes au maximum puis « … ».
// - Date d'ajout de la ligne dans Ma bibliothèque (library_entries.created_at), à l'heure de Paris.
// - Bloc de chiffres (FigureBlock) : temps de jeu, note, statut. En verre sur le bandeau (desktop),
//   dans une carte sous le bandeau (mobile). Il montre les valeurs enregistrées.
// Mobile : le bandeau touche les bords de l'écran et porte le bouton retour (pas d'en-tête de page).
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
        className="relative -mx-4 -mt-6 flex min-h-80 flex-col overflow-hidden border-b border-border shadow-cover md:-mx-8 md:-mt-8 lg:mx-0 lg:mt-0 lg:min-h-72 lg:rounded-lg lg:border"
      >
        <GameCover theme={entry.theme} className="absolute inset-0" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-background/85 to-transparent"
        />

        <div className="relative flex flex-1 flex-col justify-between gap-6 p-4 lg:p-6">
          <div className="flex items-start justify-between gap-3">
            {/* Mobile : retour rond sur le bandeau (sur desktop, il est dans l'en-tête de page) */}
            <Link
              href="/library"
              aria-label="Revenir à la bibliothèque"
              className={`flex size-11 shrink-0 items-center justify-center rounded-full text-foreground lg:hidden ${GLASS_CLASSES} ${FOCUS_RING}`}
            >
              <ArrowLeftIcon className="size-5" />
            </Link>

            <label
              className={`group ml-auto flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface/70 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent-text ${GLASS_CLASSES}`}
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
              <HeartIcon className="size-5 group-has-[:checked]:hidden" />
              <HeartIcon filled className="hidden size-5 group-has-[:checked]:block" />
            </label>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="min-w-0">
              {/* Puces : au-dessus du nom sur mobile, en haut à gauche du bandeau sur desktop */}
              <ul className="mb-3 flex flex-wrap gap-2 lg:absolute lg:top-6 lg:left-6 lg:mb-0">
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

      <div className="mt-4 lg:hidden">
        <FigureBlock figures={figures} variant="card" />
      </div>
    </>
  );
}
