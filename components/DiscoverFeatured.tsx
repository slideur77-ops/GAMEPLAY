import Link from "next/link";
import GameImage from "@/components/GameImage";
import { PlusIcon } from "@/components/icons";
import { buttonClassName } from "@/components/ui/Button";
import { DEFAULT_THEME } from "@/lib/constants";
import { catalogAddHref } from "@/lib/games";
import { steamImageUrl } from "@/lib/game-images";
import type { CatalogGame } from "@/lib/types";

// « À la une » de Découvrir (R16 ; DESIGN.md, Découvrir) : la première rangée, 3 jeux populaires que je
// n'ai pas encore (lib/discover.ts), en grandes images larges : 3 colonnes sur desktop, 2 sur tablette,
// 1 sur mobile.
// - Image paysage de Steam (capsule_616x353.jpg, puis header.jpg si elle manque), nette : la carte ne
//   dépasse jamais 616 px de large, et une image plus petite est posée à sa taille (GameImage, banner).
// - Nom, date de sortie et « Ajouter » (ajout pré-rempli, rien n'est enregistré tout seul).
// - L'image mène à la page du jeu dans le catalogue (/discover/[steamAppId]).
// Carte de collection au cadre neutre (card-frame-neutral), comme les jeux du catalogue que je n'ai pas.

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

export default function DiscoverFeatured({ games }: { games: CatalogGame[] }) {
  if (games.length === 0) return null;

  return (
    <section aria-labelledby="discover-featured-title">
      <h2 id="discover-featured-title" className="mb-3 text-xl font-bold text-foreground">
        À la une
      </h2>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {games.map((game, index) => (
          // Tablette : 2 colonnes, le 3e jeu est masqué (pas de trou dans la grille)
          <li key={game.steamAppId} className={`max-w-154 ${index === 2 ? "md:hidden lg:block" : ""}`}>
            <article data-theme={DEFAULT_THEME} className="card-frame card-frame-neutral h-full gap-3">
              <Link
                href={`/discover/${game.steamAppId}`}
                aria-label={`Voir ${game.name} dans le catalogue`}
                className={`card-frame-art block ${FOCUS_RING}`}
              >
                <GameImage
                  game={{
                    name: game.name,
                    theme: DEFAULT_THEME,
                    steamAppId: null,
                    imageUrl: steamImageUrl(game.steamAppId, "capsule_616x353.jpg"),
                  }}
                  variant="banner"
                  decorative
                  fallbackUrl={game.fallbackImageUrl ?? steamImageUrl(game.steamAppId, "header.jpg")}
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="aspect-616/353 w-full"
                />
              </Link>
              <div className="flex items-center justify-between gap-3 px-1.5 pb-1">
                <div className="min-w-0">
                  <p title={game.name} className="truncate text-card-name font-bold stretch-card text-foreground">
                    {game.name}
                  </p>
                  {game.releaseDate && <p className="truncate text-xs card-frame-muted">{game.releaseDate}</p>}
                </div>
                <Link
                  href={catalogAddHref(game)}
                  aria-label={`Ajouter ${game.name} à ma bibliothèque`}
                  className={buttonClassName("secondary", "shrink-0")}
                >
                  <PlusIcon className="size-4" />
                  Ajouter
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
