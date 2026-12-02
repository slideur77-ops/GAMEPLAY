import GameFavoriteToggle from "@/components/GameFavoriteToggle";
import GameImageDialog from "@/components/GameImageDialog";
import HeroBanner, { HERO_GLASS_CLASSES, HeroChip } from "@/components/HeroBanner";
import { PlatformIcon } from "@/components/icons";
import LiveFigureBlock from "@/components/LiveFigureBlock";
import { GENRE_LABELS, PLATFORM_LABELS } from "@/lib/constants";
import { toImageSource } from "@/lib/game-images";
import type { LibraryEntryDetail } from "@/lib/types";

// Bandeau de la fiche d'un jeu (DESIGN.md, Fiche ; maquettes desktop-03, mobile-03 et sans-image-03).
// R11 : construit avec le bandeau commun (HeroBanner), le même que la page d'un jeu du catalogue :
// bannière du jeu (ou le dégradé de son thème), fondus accent-tint, long dégradé en bas vers la grille.
// - « Trouver l'image » / « Changer l'image » (GameImageDialog) et cœur Favori en haut à droite.
// - Puces genre et plateforme ; nom du jeu en grand ; date d'ajout de la ligne (library_entries.created_at),
//   à l'heure de Paris.
// - Bloc de chiffres (LiveFigureBlock) : temps de jeu, note, statut. En verre sur le bandeau (desktop),
//   dans une carte sous le bandeau (mobile). R15 (F28) : il suit ce qui est tapé, avant « Enregistrer ».
// - Cœur Favori (GameFavoriteToggle) : relié au formulaire « Mon avancement », dans le brouillon de la
//   fiche (R15, F23). GameBanner doit donc être dans GameEditDraftProvider (page de la fiche).

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

export default function GameBanner({ entry }: { entry: LibraryEntryDetail }) {
  const addedOn = dateFormatter.format(new Date(entry.addedAt));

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
            <GameFavoriteToggle className={HERO_GLASS_CLASSES} />
          </>
        }
        aside={<LiveFigureBlock variant="glass" />}
      />

      <div className="relative mt-4 lg:hidden">
        <LiveFigureBlock variant="card" />
      </div>
    </>
  );
}
