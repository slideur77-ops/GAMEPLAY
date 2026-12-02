"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import CatalogCard from "@/components/CatalogCard";
import GameImage from "@/components/GameImage";
import { MinusIcon, SearchIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import SearchInput from "@/components/ui/SearchInput";
import { searchSteamImages } from "@/lib/actions/images";
import { DEFAULT_THEME, STEAM_SEARCH_MIN_LENGTH } from "@/lib/constants";
import { findOwnedEntryId } from "@/lib/games";
import { revealDelay } from "@/lib/motion";
import type { CatalogGame, OwnedGames } from "@/lib/types";

// En-tête et recherche de Découvrir (R8 ; DESIGN.md, Découvrir).
// - En haut, un bandeau avec la bannière d'un jeu populaire, bords en fondu (image-fade, R7), et une
//   grande recherche dans le catalogue Steam (« Chercher dans le catalogue Steam… »).
// - La recherche passe par la Server Action de R4 (searchSteamImages) : réservée aux membres connectés,
//   2 à 100 caractères, revérifiée au serveur, résultats en cache. Elle part 400 ms après la dernière
//   frappe, ou tout de suite avec Entrée.
// - Pendant une recherche, les résultats remplacent les rangées (children), en grille ; « Effacer »
//   revient aux rangées et remet le curseur dans la recherche.
// - ?focus=search (ancien bouton « Rechercher » de la barre du bas, retiré en R15 ; l'adresse marche toujours) : le curseur arrive directement
//   dans la recherche.
// "use client" : la saisie et les résultats vivent dans le navigateur.

const SEARCH_INPUT_ID = "catalog-search";
const SEARCH_DELAY_MS = 400;

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; results: CatalogGame[] }
  | { status: "error"; message: string };

type DiscoverBrowserProps = {
  // Le jeu de la bannière (le premier des Populaires), ou null
  heroGame: CatalogGame | null;
  owned: OwnedGames;
  // Les rangées, préparées par le serveur
  children: ReactNode;
};

export default function DiscoverBrowser({ heroGame, owned, children }: DiscoverBrowserProps) {
  const searchParams = useSearchParams();
  const focusSearch = searchParams.get("focus") === "search";
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchState>({ status: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // Numéro de la dernière recherche : une réponse plus ancienne, arrivée en retard, est ignorée
  const requestCount = useRef(0);

  // « Rechercher » (mobile) : le curseur arrive dans la recherche
  useEffect(() => {
    if (focusSearch) inputRef.current?.focus();
  }, [focusSearch]);

  // En quittant la page, une recherche en attente ne part pas
  useEffect(() => {
    const pending = timer;
    return () => window.clearTimeout(pending.current);
  }, []);

  const term = query.trim();
  const isSearching = term.length >= STEAM_SEARCH_MIN_LENGTH;

  async function runSearch(text: string) {
    window.clearTimeout(timer.current);
    if (text.length < STEAM_SEARCH_MIN_LENGTH) return;
    const requestNumber = ++requestCount.current;
    setSearch({ status: "loading" });
    const response = await searchSteamImages(text);
    if (requestNumber !== requestCount.current) return;
    setSearch(
      response.ok
        ? {
            status: "done",
            results: response.results.map((result) => ({
              ...result,
              releaseDate: null,
              fallbackImageUrl: null,
            })),
          }
        : { status: "error", message: response.error },
    );
  }

  function changeQuery(value: string) {
    setQuery(value);
    window.clearTimeout(timer.current);
    const text = value.trim();
    if (text.length < STEAM_SEARCH_MIN_LENGTH) {
      requestCount.current++;
      setSearch({ status: "idle" });
      return;
    }
    timer.current = window.setTimeout(() => void runSearch(text), SEARCH_DELAY_MS);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch(term);
  }

  function clearSearch() {
    changeQuery("");
    inputRef.current?.focus();
  }

  return (
    <>
      {/* Bandeau : bannière en fondu (sans cadre ni rectangle visible), puis la recherche par-dessus */}
      <section
        aria-labelledby="discover-hero-title"
        className="relative isolate flex min-h-64 flex-col justify-end overflow-hidden lg:min-h-80"
      >
        <div aria-hidden="true" className="image-fade absolute inset-0 -z-10 bg-accent-tint" />
        {heroGame && (
          <GameImage
            game={{ name: heroGame.name, theme: DEFAULT_THEME, steamAppId: heroGame.steamAppId, imageUrl: null }}
            variant="banner"
            decorative
            fade
            fallbackUrl={heroGame.fallbackImageUrl}
            align="right"
            sizes="100vw"
            className="absolute inset-0 -z-10"
          />
        )}
        {/* Dégradé sombre à gauche et en bas, sous le texte, vers le fond de la page */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-background to-transparent"
        />

        <div className="flex max-w-xl flex-col gap-4 py-6 lg:py-10">
          <div>
            {heroGame && (
              <p className="text-label font-medium text-muted-foreground">
                Populaire en ce moment : <span className="text-foreground">{heroGame.name}</span>
              </p>
            )}
            <h2 id="discover-hero-title" className="mt-1 text-display font-extrabold text-foreground">
              Trouve ton prochain jeu
            </h2>
          </div>
          <form role="search" onSubmit={submit}>
            <SearchInput
              id={SEARCH_INPUT_ID}
              shortcut
              inputRef={inputRef}
              label="Chercher un jeu dans le catalogue Steam"
              placeholder="Chercher dans le catalogue Steam…"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              onClear={clearSearch}
              active={isSearching}
              maxLength={100}
              enterKeyHint="search"
            />
          </form>
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-10">
        {isSearching ? (
          <SearchResults
            term={term}
            search={search}
            owned={owned}
            onClear={clearSearch}
          />
        ) : (
          children
        )}
      </div>
    </>
  );
}

// Résultats de la recherche, en grille (mêmes colonnes que la bibliothèque), avec leurs états
function SearchResults({
  term,
  search,
  owned,
  onClear,
}: {
  term: string;
  search: SearchState;
  owned: OwnedGames;
  onClear: () => void;
}) {
  const results = search.status === "done" ? search.results : [];

  return (
    <section aria-labelledby="catalog-results-title" aria-busy={search.status === "loading"}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="catalog-results-title" className="text-lg font-semibold text-foreground">
          Résultats pour « {term} »
        </h2>
        <Button variant="secondary" onClick={onClear}>
          <MinusIcon className="size-4" />
          Effacer
        </Button>
      </div>

      {/* Annoncé aux lecteurs d'écran quand la recherche se termine */}
      <p role="status" className="sr-only">
        {search.status === "loading"
          ? "Recherche en cours…"
          : search.status === "done"
            ? `${results.length} ${results.length > 1 ? "jeux trouvés" : "jeu trouvé"}`
            : ""}
      </p>

      {search.status === "error" ? (
        <p className="rounded-lg border border-border bg-surface px-4 py-6 text-sm text-danger-text">
          {search.message}
        </p>
      ) : search.status === "done" && results.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted-foreground">
            <SearchIcon className="size-5" />
          </span>
          <p className="font-semibold text-foreground">Aucun jeu trouvé</p>
          <p className="text-sm text-muted-foreground">
            « {term} » n&apos;est pas dans le catalogue Steam. Essaie un autre nom.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 3xl:grid-cols-7 4xl:grid-cols-8">
          {search.status === "done"
            ? results.map((game, index) => (
                <li key={game.steamAppId} className="animate-reveal" style={revealDelay(index)}>
                  <CatalogCard game={game} ownedEntryId={findOwnedEntryId(game, owned)} />
                </li>
              ))
            : // Chargement (ou recherche pas encore partie) : jaquettes grises à la place des résultats
              Array.from({ length: 6 }, (_, index) => (
                <li key={index} aria-hidden="true" className="flex flex-col gap-2">
                  <span className="skeleton aspect-3/4 w-full rounded-lg" />
                  <span className="skeleton h-4 w-3/4 rounded-sm" />
                  <span className="skeleton h-11 w-full rounded-md" />
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}
