"use client";

import { useEffect, useId, useRef, useState } from "react";
import CatalogCard from "@/components/CatalogCard";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { findOwnedEntryId } from "@/lib/games";
import { revealDelay } from "@/lib/motion";
import type { DiscoverRow as DiscoverRowData, OwnedGames } from "@/lib/types";

// Une rangée horizontale de Découvrir (R8 ; DESIGN.md, Découvrir et Accessibilité) :
// - une liste avec un libellé (le titre de la rangée) ;
// - sur desktop, flèches « précédent » et « suivant » (désactivées au bout de la rangée) qui font
//   défiler d'environ une largeur ; sur mobile, défilement au doigt, calé sur les jaquettes ;
// - au clavier, chaque jaquette et chaque bouton sont atteignables au Tab (la rangée défile toute seule
//   jusqu'à l'élément qui a le focus) ;
// - apparition dans l'ordre à l'arrivée (40 ms d'écart, 8 au plus, règle de R5) ;
// - défilement doux, sauf si le système demande moins d'animations.
// "use client" : la position de défilement est suivie pour activer ou non les flèches.

const ARROW_CLASSES =
  "flex size-11 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-[background-color,opacity] hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// La rangée est-elle au début, ou au bout ? (1 px de marge pour les arrondis du navigateur)
function isAtStart(list: HTMLElement): boolean {
  return list.scrollLeft <= 1;
}
function isAtEnd(list: HTMLElement): boolean {
  return list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
}

export default function DiscoverRow({ row, owned }: { row: DiscoverRowData; owned: OwnedGames }) {
  const titleId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  // Bouts de la rangée atteints : la flèche de ce côté est désactivée
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  function updateEdges() {
    const list = listRef.current;
    if (!list) return;
    setAtStart(isAtStart(list));
    setAtEnd(isAtEnd(list));
  }

  // La largeur change (fenêtre, images) : les flèches se remettent à jour.
  // ResizeObserver prévient aussi une première fois dès qu'il observe la liste.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      setAtStart(isAtStart(list));
      setAtEnd(isAtEnd(list));
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  function scrollByPage(direction: 1 | -1) {
    const list = listRef.current;
    if (!list) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * list.clientWidth * 0.85, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg font-semibold text-foreground">
          {row.title}
        </h2>
        {row.games.length > 0 && (
          <div className="hidden gap-2 lg:flex">
            <button
              type="button"
              aria-label={`${row.title} : jeux précédents`}
              disabled={atStart}
              onClick={() => scrollByPage(-1)}
              className={ARROW_CLASSES}
            >
              <ChevronLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              aria-label={`${row.title} : jeux suivants`}
              disabled={atEnd}
              onClick={() => scrollByPage(1)}
              className={ARROW_CLASSES}
            >
              <ChevronRightIcon className="size-5" />
            </button>
          </div>
        )}
      </div>

      {row.games.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface px-4 py-6 text-sm text-muted-foreground">
          Aucun jeu dans cette rangée pour le moment.
        </p>
      ) : (
        // La liste touche les bords de l'écran sur mobile (on voit qu'elle continue) ; ses jaquettes
        // s'alignent sur la marge de la page. pt et pb : place pour la montée au survol et le focus.
        <ul
          ref={listRef}
          aria-labelledby={titleId}
          onScroll={updateEdges}
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:none] md:-mx-7 md:scroll-px-7 md:px-7 lg:mx-0 lg:scroll-px-1 lg:px-1"
        >
          {row.games.map((game, index) => (
            <li
              key={game.steamAppId}
              className="w-36 shrink-0 animate-reveal snap-start lg:w-44 3xl:w-48"
              style={revealDelay(index)}
            >
              <CatalogCard game={game} ownedEntryId={findOwnedEntryId(game, owned)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
