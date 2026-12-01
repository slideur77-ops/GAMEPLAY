import Link from "next/link";
import GameImage from "@/components/GameImage";
import { ArrowRightIcon, ExternalLinkIcon, PlusIcon } from "@/components/icons";
import { buttonClassName } from "@/components/ui/Button";
import { DEFAULT_THEME, STEAM_STORE_APP_URL } from "@/lib/constants";
import { catalogAddHref } from "@/lib/games";
import type { SteamAppDetails } from "@/lib/types";

// Bandeau de la page d'un jeu du catalogue Steam (R9 ; DESIGN.md, Page d'un jeu du catalogue).
// Même construction que le bandeau de la fiche, mais en lecture : bannière du jeu aux bords fondus
// (image-fade de R7) sur la couleur sombre du thème détecté (accent-tint), genres Steam, nom en grand
// (2 lignes au plus puis « … »), date de sortie et développeur.
// Action principale (bouton au thème de la page) : « Ajouter à ma bibliothèque » (ajout pré-rempli de
// R8, rien n'est enregistré tout seul) ou « Voir ma fiche » si je l'ai déjà. À côté, « Voir sur Steam »
// (nouvel onglet). Pas de prix, pas de lien d'achat.

const GLASS_CLASSES = "border border-glass-border bg-glass backdrop-blur-md";

export default function CatalogGameBanner({
  game,
  ownedEntryId,
}: {
  game: SteamAppDetails;
  ownedEntryId: string | null;
}) {
  const subtitle = [game.releaseDate, game.developers.join(", ")].filter(Boolean).join(" · ");

  return (
    <section
      aria-labelledby="catalog-game-title"
      className="relative -mx-4 flex min-h-80 flex-col justify-end overflow-hidden md:-mx-7 lg:min-h-96 3xl:-mx-10"
    >
      <div aria-hidden="true" className="image-fade absolute inset-0 bg-accent-tint" />
      <GameImage
        game={{ name: game.name, theme: DEFAULT_THEME, steamAppId: game.steamAppId, imageUrl: null }}
        variant="banner"
        decorative
        fade
        fallbackUrl={game.headerImageUrl}
        align="right"
        sizes="100vw"
        className="absolute inset-0"
      />
      {/* Fondus de la couleur du thème sous le texte : en bas et à gauche. Plus couvrants que sur la fiche :
          un nom long (« Red Dead Redemption 2 ») arrive sur la partie claire de l'image, et il doit garder
          un contraste d'au moins 4,5:1 */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-accent-tint via-accent-tint/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-accent-tint from-25% via-accent-tint/85 via-60% to-transparent"
      />

      <div className="relative flex flex-col gap-4 p-4 md:px-7 lg:py-6 3xl:px-10">
        {game.genres.length > 0 && (
          <ul aria-label="Genres sur Steam" className="flex flex-wrap gap-2">
            {game.genres.map((genre) => (
              <li key={genre} className={`rounded-sm px-2.5 py-1 text-label font-medium text-foreground ${GLASS_CLASSES}`}>
                {genre}
              </li>
            ))}
          </ul>
        )}
        <div className="min-w-0">
          <h1
            id="catalog-game-title"
            title={game.name}
            className="line-clamp-2 text-hero-sm leading-12 font-extrabold wrap-break-word text-foreground lg:text-hero lg:leading-22"
          >
            {game.name}
          </h1>
          {subtitle !== "" && <p className="mt-2 text-sm text-foreground/75">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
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
            className={buttonClassName("ghost", `text-foreground ${GLASS_CLASSES}`)}
          >
            Voir sur Steam
            <ExternalLinkIcon className="size-4" />
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
