import FigureBlock, { hoursFigure, ratingFigure, statusFigure } from "@/components/FigureBlock";
import GameImageDialog from "@/components/GameImageDialog";
import HeroBanner, { HERO_GLASS_CLASSES, HeroChip } from "@/components/HeroBanner";
import { HeartIcon, PlatformIcon } from "@/components/icons";
import { GENRE_LABELS, PLATFORM_LABELS } from "@/lib/constants";
import { toImageSource } from "@/lib/game-images";
import type { LibraryEntryDetail } from "@/lib/types";

// Bandeau de la fiche d'un jeu (DESIGN.md, Fiche ; maquettes desktop-03, mobile-03 et sans-image-03).
// R11 : construit avec le bandeau commun (HeroBanner), le même que la page d'un jeu du catalogue :
// bannière du jeu (ou le dégradé de son thème), fondus accent-tint, long dégradé en bas vers la grille.
// - « Trouver l'image » / « Changer l'image » (GameImageDialog) et cœur Favori en haut à droite.
// - Puces genre et plateforme ; nom du jeu en grand ; date d'ajout de la ligne (library_entries.created_at),
//   à l'heure de Paris.
// - Bloc de chiffres (FigureBlock) : temps de jeu, note, statut. En verre sur le bandeau (desktop),
//   dans une carte sous le bandeau (mobile). Il montre les valeurs enregistrées.

// Cœur Favori : une case à cocher reliée au formulaire de la fiche par l'attribut form.
// Même nom et même valeur qu'avant (« favorite » = « true ») : « Enregistrer » le garde toujours,
// comme le reste du formulaire. Décochée, la case n'est pas envoyée : le jeu n'est plus en favori.

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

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
      <HeroBanner
        titleId="game-title"
        title={entry.name}
        image={toImageSource(entry)}
        backLink={{ href: "/library", label: "Revenir à la bibliothèque" }}
        chips={
          <>
            <HeroChip>{GENRE_LABELS[entry.genre]}</HeroChip>
            <HeroChip>
              {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
              <PlatformIcon platform={entry.platform} className="size-3.5 shrink-0" />
              {PLATFORM_LABELS[entry.platform]}
            </HeroChip>
          </>
        }
        subtitle={`Ajouté le ${addedOn}`}
        actions={
          <>
            <GameImageDialog
              gameId={entry.gameId}
              gameName={entry.name}
              theme={entry.theme}
              image={{ steamAppId: entry.steamAppId, imageUrl: entry.imageUrl }}
            />
            <label
              className={`group flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface/70 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent-text ${HERO_GLASS_CLASSES}`}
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
          </>
        }
        aside={<FigureBlock figures={figures} variant="glass" />}
      />

      <div className="relative mt-4 lg:hidden">
        <FigureBlock figures={figures} variant="card" />
      </div>
    </>
  );
}
