import {
  GAME_NAME_MAX_LENGTH,
  LIBRARY_SEARCH_PARAMS,
  PLATFORM_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";
import type { LibraryFilters, LibraryGame, Platform, Status } from "@/lib/types";
import { isPlatform, isStatus } from "@/lib/validation";

// Recherche et filtres de la bibliothèque (T7, US-05 et US-06).
// Les critères vivent dans l'adresse de /library : /library?q=geo&status=to_play&platform=pc_steam.
// Ces fonctions sont utilisées dans le navigateur (LibraryBrowser) ; elles ne lisent rien dans Supabase :
// la liste complète est déjà chargée par la page.

export const NO_FILTERS: LibraryFilters = { query: "", status: null, platform: null };

// Ce qu'il faut pour lire l'adresse : URLSearchParams, ou ce que renvoie useSearchParams()
type SearchParamsReader = {
  get(name: string): string | null;
};

// Lit les critères dans l'adresse. Une valeur inconnue (?status=abc) est ignorée : « tous ».
// La recherche est coupée à 100 caractères (longueur maximale d'un nom de jeu).
export function readLibraryFilters(params: SearchParamsReader): LibraryFilters {
  const query = params.get(LIBRARY_SEARCH_PARAMS.query) ?? "";
  const status = params.get(LIBRARY_SEARCH_PARAMS.status);
  const platform = params.get(LIBRARY_SEARCH_PARAMS.platform);

  return {
    query: Array.from(query).slice(0, GAME_NAME_MAX_LENGTH).join(""),
    status: isStatus(status) ? status : null,
    platform: isPlatform(platform) ? platform : null,
  };
}

// Écrit les critères dans des paramètres d'adresse, sans toucher aux autres (ex. ?saved=).
// Un critère vide est retiré de l'adresse : /library tout court = aucun filtre.
export function writeLibraryFilters(params: URLSearchParams, filters: LibraryFilters): void {
  params.delete(LIBRARY_SEARCH_PARAMS.query);
  params.delete(LIBRARY_SEARCH_PARAMS.status);
  params.delete(LIBRARY_SEARCH_PARAMS.platform);

  if (filters.query.trim() !== "") params.set(LIBRARY_SEARCH_PARAMS.query, filters.query);
  if (filters.status) params.set(LIBRARY_SEARCH_PARAMS.status, filters.status);
  if (filters.platform) params.set(LIBRARY_SEARCH_PARAMS.platform, filters.platform);
}

// Les critères en texte (« q=geo&status=to_play »), pour comparer deux états facilement
export function serializeLibraryFilters(filters: LibraryFilters): string {
  const params = new URLSearchParams();
  writeLibraryFilters(params, filters);
  return params.toString();
}

export function hasActiveFilters(filters: LibraryFilters): boolean {
  return serializeLibraryFilters(filters) !== "";
}

// Texte comparé sans majuscules ni accents : « pokemon » trouve « Pokémon », « GEO » trouve « GeoGuessr ».
// NFD sépare chaque lettre de son accent ; les accents (U+0300 à U+036F) sont ensuite retirés.
function normalizeForSearch(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("fr").trim();
}

// Les jeux (une carte par jeu) qui correspondent à tous les critères :
// statut du jeu (celui de sa plateforme principale) ET une de ses plateformes ET nom qui contient la recherche.
// Minecraft sur PC (autre) et Switch s'affiche avec le filtre « Switch » comme avec « PC (autre) ».
export function filterLibraryGames(games: LibraryGame[], filters: LibraryFilters): LibraryGame[] {
  const query = normalizeForSearch(filters.query);

  return games.filter(
    (game) =>
      (filters.status === null || game.status === filters.status) &&
      (filters.platform === null || game.platforms.includes(filters.platform)) &&
      (query === "" || normalizeForSearch(game.name).includes(query)),
  );
}

// Nombre de jeux par statut (tuiles de la bibliothèque et carte « Statuts » du tableau de bord) :
// chaque jeu compte une fois, avec le statut de sa plateforme principale.
// Calculé une seule fois ici, pour que les chiffres concordent partout (DESIGN.md).
// Nombre de jeux par plateforme, pour le menu des plateformes de la bibliothèque (R5).
// Un jeu sur 2 plateformes compte dans les 2, comme le filtre (une de ses plateformes suffit).
export function countByPlatform(games: { platforms: Platform[] }[]): Record<Platform, number> {
  const counts = Object.fromEntries(
    Object.keys(PLATFORM_LABELS).map((platform) => [platform, 0]),
  ) as Record<Platform, number>;

  for (const game of games) {
    for (const platform of game.platforms) {
      counts[platform] += 1;
    }
  }
  return counts;
}

export function countByStatus(entries: { status: Status }[]): Record<Status, number> {
  const counts = Object.fromEntries(
    Object.keys(STATUS_LABELS).map((status) => [status, 0]),
  ) as Record<Status, number>;

  for (const entry of entries) {
    counts[entry.status] += 1;
  }
  return counts;
}
