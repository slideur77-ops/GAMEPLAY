import Link from "next/link";
import { PlatformIcon, PlusIcon } from "@/components/icons";
import StarRating from "@/components/StarRating";
import { PLATFORM_LABELS, STATUS_LABELS } from "@/lib/constants";
import type { GamePlatformEntry, Genre } from "@/lib/types";

// Carte « Mes plateformes » de la fiche d'un jeu (T6 ; DESIGN.md, Fiche ; maquette desktop-03).
// - Une ligne par plateforme où j'ai ce jeu : logo, nom, « statut · heures », étoiles.
// - La plateforme de la fiche ouverte est encadrée (couleur du thème du jeu) ; les autres mènent à leur fiche.
// - « Ajouter une plateforme » ouvre l'ajout avec le nom et le genre préremplis (/library/new?name=…&genre=…) :
//   la base réutilise le jeu, seule la plateforme est ajoutée. Le bouton disparaît si les 7 plateformes sont prises.
// Composant serveur : rien ne bouge dans le navigateur.

const hoursFormatter = new Intl.NumberFormat("fr-FR");

const PLATFORM_COUNT = Object.keys(PLATFORM_LABELS).length;

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

type GamePlatformsProps = {
  // La ligne de la fiche ouverte
  currentEntryId: string;
  gameName: string;
  genre: Genre;
  platforms: GamePlatformEntry[];
};

// Contenu d'une ligne : logo, nom, statut et heures, étoiles
function PlatformRow({ entry, isCurrent }: { entry: GamePlatformEntry; isCurrent: boolean }) {
  return (
    <>
      {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
      <PlatformIcon
        platform={entry.platform}
        className={`size-5 shrink-0 ${isCurrent ? "text-accent-text" : "text-muted-foreground"}`}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-foreground">
          {PLATFORM_LABELS[entry.platform]}
          {isCurrent && <span className="sr-only"> (cette fiche)</span>}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {STATUS_LABELS[entry.status]} ·{" "}
          <span className="font-mono">{hoursFormatter.format(entry.hoursPlayed)} h</span>
        </span>
      </span>
      <StarRating rating={entry.rating} size="sm" />
    </>
  );
}

export default function GamePlatforms({
  currentEntryId,
  gameName,
  genre,
  platforms,
}: GamePlatformsProps) {
  const addPlatformHref = `/library/new?${new URLSearchParams({ name: gameName, genre }).toString()}`;
  const canAddPlatform = platforms.length < PLATFORM_COUNT;

  return (
    <section
      aria-labelledby="game-platforms-title"
      className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-card"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="game-platforms-title" className="text-base font-semibold text-foreground">
          Mes plateformes
        </h2>
        {/* R14 (F33) : le compteur a son unité, écrite */}
        <span className="text-xs text-subtle-foreground">
          <span className="font-mono">{platforms.length}</span> {platforms.length > 1 ? "plateformes" : "plateforme"}
        </span>
      </div>

      <ul className="flex flex-col gap-2">
        {platforms.map((entry) => {
          const isCurrent = entry.id === currentEntryId;
          const rowClasses = "flex min-h-14 items-center gap-3 rounded-md border px-3 py-2";

          return (
            <li key={entry.id}>
              {isCurrent ? (
                <div aria-current="page" className={`${rowClasses} border-accent-text bg-accent/10`}>
                  <PlatformRow entry={entry} isCurrent />
                </div>
              ) : (
                <Link
                  href={`/library/${entry.id}`}
                  className={`${rowClasses} border-border transition-colors hover:bg-surface-2 ${FOCUS_RING}`}
                >
                  <PlatformRow entry={entry} isCurrent={false} />
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      {canAddPlatform && (
        <Link
          href={addPlatformHref}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-md border border-dashed 3xl:flex-1 border-border-input px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground ${FOCUS_RING}`}
        >
          <PlusIcon className="size-4" />
          Ajouter une plateforme
        </Link>
      )}
    </section>
  );
}
