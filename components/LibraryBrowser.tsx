"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import EmptyState from "@/components/EmptyState";
import GameCard from "@/components/GameCard";
import { MinusIcon, MonitorIcon, PlatformIcon, PlusIcon, SearchIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import SearchInput from "@/components/ui/SearchInput";
import Select from "@/components/ui/Select";
import {
  PLATFORM_LABELS,
  STATUS_COLOR_CLASSES,
  STATUS_DISPLAY_ORDER,
  STATUS_LABELS,
} from "@/lib/constants";
import {
  countByStatus,
  filterLibraryGames,
  NO_FILTERS,
  readLibraryFilters,
  serializeLibraryFilters,
  writeLibraryFilters,
} from "@/lib/library-filters";
import type { LibraryFilters, LibraryGame, Status } from "@/lib/types";
import { isPlatform } from "@/lib/validation";

// Recherche et filtres de la bibliothèque (T7, US-05 et US-06 ; DESIGN.md, Bibliothèque ;
// maquettes desktop-02, mobile-02 et etat-03). Une jaquette par jeu, même sur plusieurs plateformes.
// - Tuiles de statut : « Tous » et les 6 statuts, avec le nombre de jeux de toute la bibliothèque
//   (ces nombres ne changent pas avec la recherche ni la plateforme). Ce sont aussi des filtres.
//   Le statut d'un jeu est celui de sa plateforme principale.
// - « Filtrer par nom… » (sans majuscules ni accents) et menu « Plateforme » : un jeu s'affiche
//   si une de ses plateformes est celle choisie.
// - Grille de jaquettes filtrée, ou « Aucun jeu trouvé » / « Aucun jeu pour ce filtre ».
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

const PLATFORM_OPTIONS = [
  { value: "", label: "Toutes les plateformes" },
  ...Object.entries(PLATFORM_LABELS).map(([value, label]) => ({ value, label })),
];

const SEARCH_INPUT_ID = "library-search";

// Une tuile de statut. Mobile : pastille « En rotation 3 » (la rangée défile) ;
// desktop : grande tuile avec le nombre en haut. aria-pressed dit si le filtre est appliqué.
function StatusTile({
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
      className={`flex min-h-11 shrink-0 items-center gap-2 rounded-md border px-3.5 text-sm transition-[color,background-color,border-color,scale] duration-150 motion-safe:active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text lg:flex-col-reverse lg:items-start lg:gap-1 lg:rounded-lg lg:px-4 lg:py-3.5 ${
        isActive
          ? "border-accent-text bg-accent/25 text-foreground shadow-nav-active"
          : "border-border bg-surface text-muted-foreground hover:bg-surface-2 hover:text-foreground"
      }`}
    >
      <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
        {status && (
          <span
            aria-hidden="true"
            className={`size-1.5 shrink-0 rounded-full ${STATUS_COLOR_CLASSES[status].dot}`}
          />
        )}
        {label}
      </span>
      <span
        className={`font-mono font-semibold lg:text-figure ${
          count === 0 ? "text-subtle-foreground" : "text-foreground"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

// Phrase de « Aucun jeu pour ce filtre » : la recherche et les filtres rappelés (maquette etat-03)
function describeNoResults(filters: LibraryFilters, query: string): string {
  const parts: string[] = [];
  if (query !== "") parts.push(`pour « ${query} »`);
  if (filters.platform) parts.push(`sur ${PLATFORM_LABELS[filters.platform]}`);
  if (filters.status) parts.push(`avec le statut « ${STATUS_LABELS[filters.status]} »`);
  return `Aucun résultat ${parts.join(" ")}. Les filtres sont gardés dans l'adresse de la page.`;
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
    writeUrl(next);
  }

  function changeQuery(query: string) {
    const next = { ...filters, query };
    setFilters(next);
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
    writeUrl(NO_FILTERS);
    searchRef.current?.focus();
  }

  // Un clic sur le statut déjà choisi revient à « Tous »
  function selectStatus(status: Status | null) {
    changeFilters({ status: status === filters.status ? null : status });
  }

  const counts = countByStatus(games);
  const visibleGames = filterLibraryGames(games, filters);
  const query = filters.query.trim();
  const isFiltered = query !== "" || filters.status !== null || filters.platform !== null;
  const isSearchOnly = query !== "" && filters.status === null && filters.platform === null;

  // Ajouter le jeu cherché : son nom est prérempli (T6)
  const addHref =
    query !== "" ? `/library/new?${new URLSearchParams({ name: query }).toString()}` : "/library/new";

  return (
    <>
      {/* Tuiles de statut : rangée qui défile sur mobile, 7 tuiles sur une ligne à partir de 1024 px */}
      <div
        role="group"
        aria-label="Filtrer par statut"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:-mx-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-7 lg:gap-3 lg:overflow-visible lg:px-0"
      >
        <StatusTile
          label="Tous"
          count={games.length}
          status={null}
          isActive={filters.status === null}
          onSelect={() => selectStatus(null)}
        />
        {STATUS_DISPLAY_ORDER.map((status) => (
          <StatusTile
            key={status}
            label={STATUS_LABELS[status]}
            count={counts[status]}
            status={status}
            isActive={filters.status === status}
            onSelect={() => selectStatus(status)}
          />
        ))}
      </div>

      {/* Recherche et plateforme : l'une sous l'autre sur mobile, côte à côte à partir de 768 px */}
      <div role="search" className="mt-3 mb-6 flex flex-col gap-3 md:flex-row">
        <SearchInput
          id={SEARCH_INPUT_ID}
          inputRef={searchRef}
          label="Filtrer par nom"
          placeholder="Filtrer par nom…"
          value={filters.query}
          onChange={(event) => changeQuery(event.target.value)}
          onClear={clearQuery}
          active={query !== ""}
          className="md:flex-1"
        />
        <div className="md:w-64">
          <Select
            id="library-platform"
            name="platform"
            label="Plateforme"
            labelHidden
            options={PLATFORM_OPTIONS}
            value={filters.platform ?? ""}
            onChange={(event) =>
              changeFilters({ platform: isPlatform(event.target.value) ? event.target.value : null })
            }
            icon={
              filters.platform ? (
                <PlatformIcon platform={filters.platform} className="size-4" />
              ) : (
                <MonitorIcon className="size-4" />
              )
            }
            active={filters.platform !== null}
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
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {visibleGames.map((game) => (
            <li key={game.id}>
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
