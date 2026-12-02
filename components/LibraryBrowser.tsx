"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import EmptyState from "@/components/EmptyState";
import GameCard from "@/components/GameCard";
import { MinusIcon, PlusIcon, SearchIcon } from "@/components/icons";
import PlatformMenu from "@/components/PlatformMenu";
import Button from "@/components/ui/Button";
import SearchInput from "@/components/ui/SearchInput";
import {
  PLATFORM_LABELS,
  STATUS_COLOR_CLASSES,
  STATUS_DISPLAY_ORDER,
  STATUS_LABELS,
} from "@/lib/constants";
import {
  countByPlatform,
  countByStatus,
  filterLibraryGames,
  NO_FILTERS,
  readLibraryFilters,
  serializeLibraryFilters,
  writeLibraryFilters,
} from "@/lib/library-filters";
import { revealDelay } from "@/lib/motion";
import type { LibraryFilters, LibraryGame, Platform, Status } from "@/lib/types";

// Recherche et filtres de la bibliothèque (T7, US-05 et US-06 ; DESIGN.md, Bibliothèque ;
// maquettes desktop-02, mobile-02 et etat-03 ; retouches R5). Une jaquette par jeu, même sur plusieurs
// plateformes.
// Une seule barre de filtres (R5) :
// - « Filtrer par nom… » (sans majuscules ni accents) ;
// - pastilles de statut compactes : « Tous » et seulement les statuts qui ont des jeux, chacune avec son
//   nombre de jeux de toute la bibliothèque (ces nombres ne changent pas avec la recherche ni la plateforme).
//   Le statut choisi reste affiché même s'il passe à 0. Le statut d'un jeu est celui de sa plateforme
//   principale. Loi de Hick : moins de choix affichés à la fois que les 7 anciennes tuiles.
// - menu des plateformes fait maison (PlatformMenu) : un jeu s'affiche si une de ses plateformes est
//   celle choisie.
// Règle 60-30-10 : seule la pastille choisie est bleue ; recherche et menu actifs ont un contour neutre.
// Grille de jaquettes filtrée, avec une carte « Ajouter un jeu » en pointillés à la fin ;
// ou « Aucun jeu trouvé » / « Aucun jeu pour ce filtre ».
// Les jaquettes apparaissent dans l'ordre de lecture à l'arrivée sur la page seulement (40 ms d'écart,
// 8 au plus) : quand on change de filtre, la grille change tout de suite.
//
// Le filtrage se fait dans le navigateur : la page a déjà chargé toute la liste, donc le résultat
// est immédiat et Supabase n'est pas rappelé. Les critères sont recopiés dans l'adresse
// (/library?q=geo&status=to_play&platform=pc_steam) avec history.replaceState, que Next prend en charge :
// un rechargement garde les filtres, sans ajouter d'étape au bouton retour.
// La recherche n'est recopiée qu'après 300 ms sans frappe (les navigateurs limitent le nombre de
// replaceState). Si l'adresse change sans nous (ex. « Bibliothèque » dans la navigation, qui ouvre
// /library sans critère), les filtres affichés reprennent ceux de l'adresse.
// "use client" : la saisie, les clics et l'adresse sont gérés dans le navigateur.

const QUERY_DELAY_MS = 300;

const SEARCH_INPUT_ID = "library-search";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

// Une pastille de statut compacte : « En rotation 3 ». aria-pressed dit si le filtre est appliqué.
// Visuel de 36 px, zone à toucher de 44 px (le bouton dépasse la pastille de 4 px en haut et en bas).
function StatusChip({
  label,
  count,
  status,
  isActive,
  onSelect,
}: {
  label: string;
  count: number;
  status: Status | null;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onSelect}
      className={`group flex min-h-11 shrink-0 items-center rounded-md ${FOCUS_RING}`}
    >
      <span
        className={`flex h-9 items-center gap-1.5 rounded-md border px-2 text-sm whitespace-nowrap transition-[color,background-color,border-color,scale] motion-safe:group-active:scale-97 ${
          isActive
            ? "border-accent-text bg-accent/20 font-semibold text-foreground"
            : "border-border bg-surface text-muted-foreground group-hover:border-border-input group-hover:text-foreground"
        }`}
      >
        {status && (
          <span
            aria-hidden="true"
            className={`size-1.5 shrink-0 rounded-full ${STATUS_COLOR_CLASSES[status].dot}`}
          />
        )}
        {label}
        <span className={`font-mono text-xs ${count === 0 ? "text-subtle-foreground" : "text-foreground"}`}>
          {count}
        </span>
      </span>
    </button>
  );
}

// Carte « Ajouter un jeu » en pointillés neutres, à la fin de la grille : même hauteur que les cartes
// de sa rangée (h-full), sinon au format d'une jaquette
function AddGameCard({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className={`group flex aspect-3/4 h-full w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-input text-muted-foreground transition-colors hover:border-foreground hover:text-foreground ${FOCUS_RING}`}
    >
      <span className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-2 transition-transform group-hover:scale-105">
        <PlusIcon className="size-5" />
      </span>
      <span className="text-sm font-semibold">Ajouter un jeu</span>
    </Link>
  );
}

// Phrase de « Aucun jeu pour ce filtre » : la recherche et les filtres rappelés (maquette etat-03)
function describeNoResults(filters: LibraryFilters, query: string): string {
  const parts: string[] = [];
  if (query !== "") parts.push(`pour « ${query} »`);
  if (filters.platform) parts.push(`sur ${PLATFORM_LABELS[filters.platform]}`);
  if (filters.status) parts.push(`avec le statut « ${STATUS_LABELS[filters.status]} »`);
  return `Aucun résultat ${parts.join(" ")}.`;
}

export default function LibraryBrowser({ games }: { games: LibraryGame[] }) {
  const searchParams = useSearchParams();
  const urlFilters = readLibraryFilters(searchParams);
  const urlKey = serializeLibraryFilters(urlFilters);

  // Critères affichés (la saisie reste fluide) ; l'adresse en est la copie
  const [filters, setFilters] = useState<LibraryFilters>(urlFilters);
  // Derniers critères écrits dans l'adresse par cette page, et dernière adresse vue
  const [writtenKey, setWrittenKey] = useState(urlKey);
  const [seenUrlKey, setSeenUrlKey] = useState(urlKey);
  // Apparition des jaquettes dans l'ordre : seulement à l'arrivée sur la page
  const [revealGrid, setRevealGrid] = useState(true);
  const queryTimer = useRef<number | undefined>(undefined);
  const searchRef = useRef<HTMLInputElement>(null);

  // L'adresse a changé sans nous (ex. lien « Bibliothèque » de la navigation) : on reprend ses critères.
  // Quand c'est notre propre écriture qui arrive, rien ne change.
  // (Mise à jour pendant l'affichage, comme le recommande React, plutôt que dans un useEffect.)
  if (urlKey !== seenUrlKey) {
    setSeenUrlKey(urlKey);
    if (urlKey !== writtenKey) {
      setFilters(urlFilters);
      setWrittenKey(urlKey);
    }
  }

  // En quittant la page, une recherche pas encore recopiée n'est pas écrite dans l'adresse d'une autre page
  useEffect(() => {
    const timer = queryTimer;
    return () => window.clearTimeout(timer.current);
  }, []);

  // Recopie les critères dans l'adresse, sans toucher aux autres paramètres (ex. ?saved=)
  function writeUrl(next: LibraryFilters) {
    window.clearTimeout(queryTimer.current);
    const url = new URL(window.location.href);
    writeLibraryFilters(url.searchParams, next);
    setWrittenKey(serializeLibraryFilters(next));
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function changeFilters(patch: Partial<LibraryFilters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    setRevealGrid(false);
    writeUrl(next);
  }

  function changeQuery(query: string) {
    const next = { ...filters, query };
    setFilters(next);
    setRevealGrid(false);
    window.clearTimeout(queryTimer.current);
    queryTimer.current = window.setTimeout(() => writeUrl(next), QUERY_DELAY_MS);
  }

  // Le curseur revient dans la recherche : le bouton cliqué peut disparaître (état « aucun jeu »)
  function clearQuery() {
    changeFilters({ query: "" });
    searchRef.current?.focus();
  }

  function clearFilters() {
    setFilters(NO_FILTERS);
    setRevealGrid(false);
    writeUrl(NO_FILTERS);
    searchRef.current?.focus();
  }

  // Un clic sur le statut déjà choisi revient à « Tous »
  function selectStatus(status: Status | null) {
    changeFilters({ status: status === filters.status ? null : status });
  }

  function selectPlatform(platform: Platform | null) {
    changeFilters({ platform });
  }

  const statusCounts = countByStatus(games);
  const platformCounts = countByPlatform(games);
  // Seulement les statuts qui ont des jeux, plus le statut choisi (même s'il passe à 0)
  const visibleStatuses = STATUS_DISPLAY_ORDER.filter(
    (status) => statusCounts[status] > 0 || status === filters.status,
  );
  const visibleGames = filterLibraryGames(games, filters);
  const query = filters.query.trim();
  const isFiltered = query !== "" || filters.status !== null || filters.platform !== null;
  const isSearchOnly = query !== "" && filters.status === null && filters.platform === null;

  // Ajouter le jeu cherché : son nom est prérempli (T6)
  const addHref =
    query !== "" ? `/library/new?${new URLSearchParams({ name: query }).toString()}` : "/library/new";

  return (
    <>
      {/* Une seule barre de filtres : recherche, pastilles de statut, menu des plateformes.
          Mobile : les unes sous les autres (les pastilles défilent de côté).
          De 1024 à 1599 px (R7) : deux lignes, pour que « Filtrer par nom… » ne soit jamais coupé :
          la recherche (384 px au plus), puis les pastilles et le menu des plateformes.
          À partir de 1600 px : une seule ligne, recherche de 288 px.
          L'ordre à l'écran reste celui du clavier (recherche, pastilles, plateformes). */}
      <div
        role="search"
        className="mb-6 flex flex-col gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_--spacing(44)] lg:items-center lg:gap-3 3xl:grid-cols-[--spacing(72)_minmax(0,1fr)_--spacing(44)]"
      >
        <SearchInput
          id={SEARCH_INPUT_ID}
          shortcut
          inputRef={searchRef}
          label="Filtrer par nom"
          placeholder="Filtrer par nom…"
          value={filters.query}
          onChange={(event) => changeQuery(event.target.value)}
          onClear={clearQuery}
          active={query !== ""}
          className="lg:col-span-2 lg:max-w-sm 3xl:col-span-1 3xl:max-w-none"
        />

        {/* Les pastilles défilent de côté si elles ne tiennent pas ; un fondu à droite le montre
            (jusqu'à 1280 px : au-delà, les 7 pastilles tiennent sur la ligne) */}
        <div className="relative -mx-4 md:-mx-7 lg:mx-0 lg:min-w-0">
        <div
          role="group"
          aria-label="Filtrer par statut"
          className="flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:px-7 lg:px-1"
        >
          <StatusChip
            label="Tous"
            count={games.length}
            status={null}
            isActive={filters.status === null}
            onSelect={() => selectStatus(null)}
          />
          {visibleStatuses.map((status) => (
            <StatusChip
              key={status}
              label={STATUS_LABELS[status]}
              count={statusCounts[status]}
              status={status}
              isActive={filters.status === status}
              onSelect={() => selectStatus(status)}
            />
          ))}
        </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-background to-transparent xl:hidden"
          />
        </div>

        <div className="min-w-0">
          <PlatformMenu
            value={filters.platform}
            counts={platformCounts}
            total={games.length}
            onChange={selectPlatform}
          />
        </div>
      </div>

      {/* Nombre de jeux affichés, annoncé aux lecteurs d'écran quand un filtre change */}
      <p role="status" className="sr-only">
        {isFiltered && visibleGames.length > 0
          ? `${visibleGames.length} ${visibleGames.length > 1 ? "jeux affichés" : "jeu affiché"}`
          : ""}
      </p>

      {visibleGames.length === 0 ? (
        // US-06 : recherche seule sans résultat → « Aucun jeu trouvé » et « Ajouter ce jeu » (nom prérempli).
        // US-05 : avec un statut ou une plateforme → « Aucun jeu pour ce filtre ».
        <EmptyState
          icon={<SearchIcon className="size-7" />}
          title={isSearchOnly ? "Aucun jeu trouvé" : "Aucun jeu pour ce filtre"}
          description={
            isSearchOnly
              ? `« ${query} » n'est pas dans ta bibliothèque. Tu peux l'ajouter maintenant.`
              : describeNoResults(filters, query)
          }
          action={{
            href: addHref,
            label: isSearchOnly ? "Ajouter ce jeu" : "Ajouter un jeu",
            icon: <PlusIcon className="size-4" />,
          }}
          secondaryAction={
            <Button variant="secondary" onClick={clearFilters}>
              <MinusIcon className="size-4" />
              Effacer les filtres
            </Button>
          }
        />
      ) : (
        // Mes jeux en jaquettes, celui qui a reçu une plateforme le plus récemment en premier.
        // 2 colonnes, 3 à partir de 768 px, 4 à partir de 1024 px, 6 à partir de 1280 px (DESIGN.md).
        // Écart de 16 px dans les deux sens (R14) : chaque carte a son cadre, plus besoin d'air en dessous.
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 3xl:grid-cols-7 4xl:grid-cols-8">
          {visibleGames.map((game, index) => (
            <li
              key={game.id}
              className={revealGrid ? "animate-reveal" : undefined}
              style={revealGrid ? revealDelay(index) : undefined}
            >
              <GameCard game={game} />
            </li>
          ))}
          <li>
            <AddGameCard href={addHref} />
          </li>
        </ul>
      )}
    </>
  );
}
