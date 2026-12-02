import Link from "next/link";
import HeroBanner, { HERO_GLASS_CLASSES, HeroChip } from "@/components/HeroBanner";
import { ArrowRightIcon, ExternalLinkIcon, PlusIcon } from "@/components/icons";
import { buttonClassName } from "@/components/ui/Button";
import { DEFAULT_THEME, STEAM_STORE_APP_URL } from "@/lib/constants";
import { catalogAddHref } from "@/lib/games";
import type { SteamAppDetails } from "@/lib/types";

// Bandeau de la page d'un jeu du catalogue Steam (R9 ; DESIGN.md, Page d'un jeu du catalogue).
// R11 : construit avec le bandeau commun de la fiche (HeroBanner) : même hauteur, mêmes fondus, même
// long dégradé vers la grille, nom en bas du bandeau (plus de grand vide au-dessus). Bannière nette :
// library_hero.jpg, sinon header.jpg puis l'image d'en-tête de appdetails, posées à droite à leur
// taille si elles sont plus petites que le bandeau (GameImage).
// Genres Steam, nom, date de sortie et développeur. Action principale (bouton au thème de la page) :
// « Ajouter à ma bibliothèque » (ajout pré-rempli de R8, rien n'est enregistré tout seul) ou « Voir ma
// fiche » si je l'ai déjà. À côté, « Voir sur Steam » (nouvel onglet). Pas de prix, pas de lien d'achat.

export default function CatalogGameBanner({
  game,
  ownedEntryId,
}: {
  game: SteamAppDetails;
  ownedEntryId: string | null;
}) {
  const subtitle = [game.releaseDate, game.developers.join(", ")].filter(Boolean).join(" · ");

  return (
    <HeroBanner
      titleId="catalog-game-title"
      title={game.name}
      image={{ name: game.name, theme: DEFAULT_THEME, steamAppId: game.steamAppId, imageUrl: null }}
      fallbackUrl={game.headerImageUrl}
      backLink={{ href: "/discover", label: "Revenir à Découvrir" }}
      chipsLabel="Genres sur Steam"
      chips={
        game.genres.length > 0 ? game.genres.map((genre) => <HeroChip key={genre}>{genre}</HeroChip>) : undefined
      }
      subtitle={subtitle === "" ? undefined : subtitle}
      footer={
        <>
          {ownedEntryId ? (
            <Link href={`/library/${ownedEntryId}`} className={buttonClassName("primary")}>
              Voir ma fiche
              <ArrowRightIcon className="size-4" />
            </Link>
          ) : (
            <Link href={catalogAddHref(game)} className={buttonClassName("primary")}>
              <PlusIcon className="size-4" />
              Ajouter à ma bibliothèque
            </Link>
          )}
          <a
            href={`${STEAM_STORE_APP_URL}/${game.steamAppId}/`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClassName("ghost", `text-foreground ${HERO_GLASS_CLASSES}`)}
          >
            Voir sur Steam
            <ExternalLinkIcon className="size-4" />
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </>
      }
    />
  );
}
