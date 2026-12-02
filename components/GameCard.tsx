import Link from "next/link";
import GameImage from "@/components/GameImage";
import { HeartIcon } from "@/components/icons";
import PlatformLogos from "@/components/PlatformLogos";
import StarRating from "@/components/StarRating";
import StatusPill from "@/components/ui/StatusPill";
import { formatHours } from "@/lib/format";
import { toImageSource } from "@/lib/game-images";
import { themeScopeProps } from "@/lib/theme-scope";
import type { LibraryGame } from "@/lib/types";

// Carte d'un jeu dans la bibliothèque (DESIGN.md, Carte de jeu ; R14, « carte de collection »).
// Une carte par jeu, même s'il est sur plusieurs plateformes (groupEntriesByGame, lib/games.ts).
// - Le cadre prend la couleur du jeu (themeScopeProps : sa teinte exacte, sinon son thème) : contour
//   discret, plein au survol et au focus, fond teinté, puis l'image en retrait (card-frame, globals.css).
//   Abandonné : la carte reste à sa place, cadre neutre et image désaturée (card-frame-dropped).
// - Sur l'image (GameImage : vraie jaquette, sinon le dégradé de son thème) : la pastille pleine du statut
//   de la plateforme principale, en bas à gauche.
// - Ligne de stats, toujours au même endroit : nom en Archivo élargi et heures de toutes ses plateformes
//   (Geist Mono, chiffres alignés), puis les logos de ses plateformes et les étoiles de la plateforme
//   principale. Favori : un petit cœur devant les heures (simple marque, pas un bouton : R14, F14).
// - Toute la carte mène à la fiche de la plateforme principale ; au survol, un reflet traverse l'image.
// Texte trop long (DESIGN.md) : le nom tient sur une ligne et se coupe avec « … » ;
// le nom complet est dans l'infobulle (title) et reste lu en entier par les lecteurs d'écran.
// Heures avec une espace fine entre les milliers (« 12 345 h »).

export default function GameCard({ game }: { game: LibraryGame }) {
  return (
    <Link
      href={`/library/${game.mainEntryId}`}
      {...themeScopeProps(game.theme, game.themeHue, game.themeIntensity)}
      className={`card-frame h-full focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text ${
        game.status === "dropped" ? "card-frame-dropped" : ""
      }`}
    >
      <article className="flex flex-1 flex-col">
        <div className="card-frame-art">
          <GameImage
            game={toImageSource(game)}
            sizes="(min-width: 1280px) 220px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="aspect-3/4 w-full"
          />
          <StatusPill status={game.status} variant="frame" className="absolute bottom-2 left-2" />
        </div>

        {/* Ligne de stats. Moins de 768 px (cartes étroites) : le nom seul sur sa ligne, puis heures et
            étoiles, puis les plateformes. À partir de 768 px : nom et heures, puis plateformes et étoiles. */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2 gap-y-1 px-1.5 pt-2.5 pb-1.5">
            <h2 title={game.name} className="col-span-2 min-w-0 truncate text-card-name font-bold stretch-card text-foreground md:col-span-1">
              {game.name}
            </h2>
            <span className="flex shrink-0 items-center gap-1.5 font-mono text-sm text-foreground tabular-nums md:justify-self-end">
              {game.isFavorite && (
                // Le mot « Favori » est lu par les lecteurs d'écran : l'information ne passe pas par l'icône seule
                <>
                  <HeartIcon filled className="size-3.5 shrink-0 self-center" />
                  <span className="sr-only">Favori,</span>
                </>
              )}
              {formatHours(game.totalHours)}
            </span>
            <PlatformLogos platforms={game.platforms} className="col-span-2 text-xs card-frame-muted md:col-span-1" />
            {/* Hauteur fixe : « Pas noté » et les étoiles partagent la même ligne sur toutes les cartes */}
            <span className="col-start-2 row-start-2 flex h-4 items-center justify-self-end self-center leading-4">
              <StarRating rating={game.rating} size="sm" />
            </span>
        </div>
      </article>
    </Link>
  );
}
