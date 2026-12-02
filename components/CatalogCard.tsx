import Link from "next/link";
import GameImage from "@/components/GameImage";
import { CheckIcon, PlusIcon } from "@/components/icons";
import { buttonClassName } from "@/components/ui/Button";
import { DEFAULT_THEME } from "@/lib/constants";
import { catalogAddHref } from "@/lib/games";
import type { CatalogGame } from "@/lib/types";

// Un jeu du catalogue Steam dans Découvrir (R8 ; DESIGN.md, Découvrir) : jaquette verticale, nom,
// date de sortie ; en bas, « Ajouter » (bouton secondaire, ouvre l'ajout pré-rempli) ou la pastille
// « Dans ta bibliothèque » (mène à ma fiche). Aucun prix.
// R14 : c'est une carte de collection (card-frame). Cadre neutre tant que le jeu n'est pas dans ma
// bibliothèque ; déjà dans ma bibliothèque, cadre bleu GAMEPLAY (la teinte de mon jeu n'est pas connue
// ici). Le libellé « Dans ta bibliothèque » reste écrit : la couleur n'est jamais la seule information.
// La jaquette mène à la page du jeu dans le catalogue (/discover/[steamAppId], R9).
// Le nom est sur une ligne, coupé avec « … », nom complet dans l'infobulle.
// Sans « use client » : la carte suit le composant qui l'affiche (rangée ou résultats de recherche).

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

type CatalogCardProps = {
  game: CatalogGame;
  // Ma fiche si le jeu est déjà dans ma bibliothèque, sinon null
  ownedEntryId: string | null;
};

export default function CatalogCard({ game, ownedEntryId }: CatalogCardProps) {
  const addHref = catalogAddHref(game);
  const ownedHref = ownedEntryId ? `/library/${ownedEntryId}` : null;
  const coverHref = `/discover/${game.steamAppId}`;
  const coverLabel = `Voir ${game.name} dans le catalogue`;

  return (
    <article data-theme={DEFAULT_THEME} className={`card-frame h-full gap-2 ${ownedHref ? "" : "card-frame-neutral"}`}>
      <Link href={coverHref} aria-label={coverLabel} className={`card-frame-art block ${FOCUS_RING}`}>
        <GameImage
          game={{ name: game.name, theme: DEFAULT_THEME, steamAppId: game.steamAppId, imageUrl: null }}
          decorative
          fallbackUrl={game.fallbackImageUrl}
          sizes="(min-width: 1600px) 192px, (min-width: 1024px) 176px, 144px"
          className="aspect-3/4 w-full"
        />
      </Link>

      <div className="min-w-0 px-1.5">
        <p title={game.name} className="truncate text-card-name font-bold stretch-card text-foreground">
          {game.name}
        </p>
        {game.releaseDate && <p className="truncate text-xs card-frame-muted">{game.releaseDate}</p>}
      </div>

      <div className="mt-auto">
        {ownedHref ? (
          // Pastille neutre : la coche et le texte disent que le jeu est déjà là (pas la couleur seule)
          <Link
            href={ownedHref}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-frame/45 bg-transparent px-2 py-1 text-center text-xs leading-tight font-semibold text-foreground transition-colors hover:border-border-input ${FOCUS_RING}`}
          >
            <CheckIcon className="size-3.5 shrink-0 text-success-text" />
            {/* Sur 2 lignes si la jaquette est étroite (mobile) : jamais coupé */}
            <span>Dans ta bibliothèque</span>
          </Link>
        ) : (
          <Link
            href={addHref}
            aria-label={`Ajouter ${game.name}`}
            className={buttonClassName("secondary", "w-full py-2")}
          >
            <PlusIcon className="size-4" />
            Ajouter
          </Link>
        )}
      </div>
    </article>
  );
}
