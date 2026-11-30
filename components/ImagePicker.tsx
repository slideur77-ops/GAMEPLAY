"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import GameImage from "@/components/GameImage";
import { CheckIcon, LinkIcon, SearchIcon, TrashIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import { FIELD_CLASSES, FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";
import { searchSteamImages } from "@/lib/actions/images";
import { DEFAULT_THEME, IMAGE_URL_MAX_LENGTH, STEAM_SEARCH_MAX_LENGTH } from "@/lib/constants";
import { revealDelay } from "@/lib/motion";
import type { GameImageFields, ImageChoice, SteamSearchResult, Theme } from "@/lib/types";
import { validateImageUrl, validateSteamSearchTerm } from "@/lib/validation";

// Sélecteur d'image d'un jeu (R4 ; DESIGN.md, Trouver l'image) : à l'étape 1 de l'ajout et sur la fiche.
// - Recherche dans le catalogue Steam (faite par le serveur, searchSteamImages), avec le nom du jeu
//   déjà tapé. Pendant la requête : des blocs gris à la place des résultats (Doherty : réponse visible).
// - Résultats en grille de petites jaquettes, qui apparaissent dans l'ordre de lecture ; un clic choisit.
// - « Pas sur Steam ? Colle le lien d'une image » : lien vérifié à l'écran (https://, 500 caractères
//   au plus), puis revérifié par le serveur à l'enregistrement.
// - « Retirer l'image » : retour au dégradé.
// Pas de <form> ici : le sélecteur peut être posé dans le formulaire d'ajout. Entrée dans un champ
// lance la recherche ou valide le lien, sans envoyer le formulaire autour.
// Steam indisponible (délai dépassé, réponse bizarre) : un message en français dans la zone des
// résultats, jamais une page d'erreur.

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "results"; results: SteamSearchResult[]; term: string }
  | { kind: "error"; message: string };

type ImagePickerProps = {
  // Texte de départ de la recherche (le nom du jeu)
  defaultQuery: string;
  // Image actuelle : la jaquette choisie est cochée, « Retirer l'image » n'apparaît que s'il y en a une
  current: GameImageFields;
  theme?: Theme;
  onSelect: (choice: ImageChoice) => void;
  // Enregistrement en cours (fiche) : les choix sont désactivés
  busy?: boolean;
  // Lance la recherche dès l'ouverture si le nom fait au moins 2 caractères
  autoSearch?: boolean;
};

const SKELETON_COUNT = 6;

export default function ImagePicker({
  defaultQuery,
  current,
  theme = DEFAULT_THEME,
  onSelect,
  busy = false,
  autoSearch = true,
}: ImagePickerProps) {
  const id = useId();
  const [query, setQuery] = useState(defaultQuery);
  // Recherche lancée à l'ouverture avec le nom du jeu, s'il fait au moins 2 caractères
  const searchOnOpen = autoSearch && validateSteamSearchTerm(defaultQuery.trim()) === undefined;
  const [status, setStatus] = useState<Status>(searchOnOpen ? { kind: "loading" } : { kind: "idle" });
  const [queryError, setQueryError] = useState<string | undefined>(undefined);
  const [link, setLink] = useState(current.imageUrl ?? "");
  const [linkError, setLinkError] = useState<string | undefined>(undefined);
  // Numéro de la dernière recherche : une réponse lente d'une recherche plus ancienne est ignorée
  const searchCount = useRef(0);

  // Envoie la recherche au serveur ; le résultat (ou le message d'erreur) remplace le chargement
  async function runSearch(term: string) {
    const searchNumber = ++searchCount.current;
    let next: Status;
    try {
      const response = await searchSteamImages(term);
      next = response.ok
        ? { kind: "results", results: response.results, term }
        : { kind: "error", message: response.error };
    } catch {
      // Serveur injoignable (connexion coupée) : même message que Steam indisponible
      next = { kind: "error", message: "Recherche indisponible, colle un lien ou réessaie." };
    }
    if (searchNumber === searchCount.current) setStatus(next);
  }

  function search(text: string) {
    const term = text.trim();
    const error = validateSteamSearchTerm(term);
    setQueryError(error);
    if (error) return;
    setStatus({ kind: "loading" });
    void runSearch(term);
  }

  // À l'ouverture : la recherche avec le nom du jeu (l'état « chargement » est déjà affiché)
  const searchedOnOpen = useRef(false);
  useEffect(() => {
    if (searchedOnOpen.current || !searchOnOpen) return;
    searchedOnOpen.current = true;
    void runSearch(defaultQuery.trim());
    // Une seule fois, à l'ouverture du sélecteur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyLink() {
    const url = link.trim();
    const error = validateImageUrl(url);
    setLinkError(error);
    if (!error) onSelect({ kind: "url", imageUrl: url });
  }

  // Entrée dans un champ : l'action du champ, jamais l'envoi du formulaire autour
  function isEnter(event: KeyboardEvent<HTMLInputElement>): boolean {
    if (event.key !== "Enter") return false;
    event.preventDefault();
    return true;
  }

  const hasImage = current.steamAppId !== null || current.imageUrl !== null;
  const loading = status.kind === "loading";
  const queryId = `${id}-query`;
  const linkId = `${id}-link`;

  return (
    <div className="flex flex-col gap-5">
      {/* Recherche dans le catalogue Steam */}
      <div className="flex flex-col gap-2">
        <label htmlFor={queryId} className={LABEL_CLASSES}>
          Chercher sur Steam
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id={queryId}
              type="search"
              value={query}
              maxLength={STEAM_SEARCH_MAX_LENGTH}
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (isEnter(event)) search(query);
              }}
              aria-invalid={queryError ? true : undefined}
              aria-describedby={queryError ? `${queryId}-message` : undefined}
              className={`h-12 pr-3 pl-10 ${FIELD_CLASSES} [&::-webkit-search-cancel-button]:appearance-none`}
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => search(query)}
            disabled={loading}
            className="min-h-12 shrink-0"
          >
            {loading ? "Recherche…" : "Chercher"}
          </Button>
        </div>
        <FieldMessage id={`${queryId}-message`} error={queryError} />
      </div>

      {/* Résultats : annoncés aux lecteurs d'écran quand ils arrivent */}
      <div aria-busy={loading} aria-live="polite">
        <SearchResults
          status={status}
          current={current}
          theme={theme}
          busy={busy}
          onSelect={onSelect}
        />
      </div>

      {/* Lien collé, pour un jeu absent de Steam */}
      <div className="flex flex-col gap-2 border-t border-border pt-5">
        <label htmlFor={linkId} className={LABEL_CLASSES}>
          Pas sur Steam&nbsp;? Colle le lien d&apos;une image
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <LinkIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id={linkId}
              type="url"
              inputMode="url"
              value={link}
              placeholder="https://…"
              maxLength={IMAGE_URL_MAX_LENGTH}
              autoComplete="off"
              onChange={(event) => {
                setLink(event.target.value);
                setLinkError(undefined);
              }}
              onKeyDown={(event) => {
                if (isEnter(event)) applyLink();
              }}
              aria-invalid={linkError ? true : undefined}
              aria-describedby={`${linkId}-message`}
              className={`h-12 pr-3 pl-10 ${FIELD_CLASSES}`}
            />
          </div>
          <Button variant="secondary" onClick={applyLink} disabled={busy} className="min-h-12 shrink-0">
            Utiliser
          </Button>
        </div>
        <FieldMessage
          id={`${linkId}-message`}
          error={linkError}
          hint={`Un lien qui commence par https://, ${IMAGE_URL_MAX_LENGTH} caractères au plus.`}
        />
      </div>

      {hasImage && (
        <div>
          <Button variant="secondary" onClick={() => onSelect({ kind: "none" })} disabled={busy}>
            <TrashIcon className="size-4" />
            Retirer l&apos;image
          </Button>
        </div>
      )}
    </div>
  );
}

// Zone des résultats : chargement, erreur, aucun résultat, ou la grille de jaquettes
function SearchResults({
  status,
  current,
  theme,
  busy,
  onSelect,
}: {
  status: Status;
  current: GameImageFields;
  theme: Theme;
  busy: boolean;
  onSelect: (choice: ImageChoice) => void;
}) {
  const gridClasses = "grid grid-cols-3 gap-2 sm:grid-cols-4";

  if (status.kind === "idle") return null;

  if (status.kind === "loading") {
    return (
      <div aria-hidden="true" className={gridClasses}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <span key={index} className="skeleton aspect-2/3 rounded-md" />
        ))}
        <span className="sr-only">Recherche en cours…</span>
      </div>
    );
  }

  if (status.kind === "error") {
    return (
      <p role="alert" className="rounded-md border border-border bg-surface-2 px-4 py-3 text-sm text-muted-foreground">
        {status.message}
      </p>
    );
  }

  if (status.results.length === 0) {
    return (
      <p className="rounded-md border border-border bg-surface-2 px-4 py-3 text-sm text-muted-foreground">
        Aucun jeu trouvé sur Steam pour «&nbsp;{status.term}&nbsp;». Essaie un autre nom, ou colle un lien.
      </p>
    );
  }

  return (
    <ul className={gridClasses}>
      {status.results.map((result, index) => {
        const isSelected = current.steamAppId === result.steamAppId;
        return (
          <li key={result.steamAppId} className="animate-reveal" style={revealDelay(index)}>
            <button
              type="button"
              aria-pressed={isSelected}
              aria-label={`Choisir la jaquette de ${result.name}`}
              title={result.name}
              disabled={busy}
              onClick={() => onSelect({ kind: "steam", steamAppId: result.steamAppId })}
              className={`group relative block w-full rounded-md text-left transition-transform motion-safe:active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <GameImage
                game={{ name: result.name, theme, steamAppId: result.steamAppId, imageUrl: null }}
                decorative
                sizes="120px"
                className={`aspect-2/3 rounded-md border ${
                  isSelected ? "border-accent-text" : "border-border group-hover:border-border-input"
                }`}
              />
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-accent-text text-background"
                >
                  <CheckIcon className="size-3.5" />
                </span>
              )}
              <span className="mt-1.5 block truncate text-xs text-muted-foreground">{result.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
