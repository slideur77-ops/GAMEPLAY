import "server-only";
import { cacheLife } from "next/cache";
import {
  STEAM_APP_DETAILS_URL,
  STEAM_DETAILS_CONCURRENCY,
  STEAM_FEATURED_URL,
  STEAM_MOST_PLAYED_URL,
  STEAM_SEARCH_MAX_RESULTS,
  STEAM_SEARCH_TIMEOUT_MS,
  STEAM_SEARCH_URL,
  STEAM_TIMEOUT_MS,
  IMAGE_URL_MAX_LENGTH,
} from "@/lib/constants";
import type { CatalogGame, SteamSearchResult } from "@/lib/types";
import { isSteamAppId } from "@/lib/validation";

// Tout ce fichier tourne sur le serveur seulement (import "server-only" : le build échoue s'il est
// importé par du code du navigateur).

// Recherche dans le catalogue public de Steam (R4 ; DESIGN.md, Trouver l'image).
// Faite par le serveur seulement, sans clé ni compte : rien de secret.
// - Adresse fixe (STEAM_SEARCH_URL) : seul le texte cherché change, encodé par URLSearchParams.
//   Le serveur n'appelle jamais une adresse choisie par l'utilisateur.
// - 5 secondes au plus, puis abandon.
// - Réponse vérifiée champ par champ, comme les lignes de Supabase ; 12 résultats au plus.
// - Résultats gardés en cache quelques heures ("use cache") : la même recherche ne rappelle pas Steam.
//   Une erreur est lancée (throw) plutôt que renvoyée : elle n'est jamais gardée en cache.
// Le texte arrive déjà vérifié (2 à 100 caractères) et réservé aux membres connectés
// (searchSteamImages, lib/actions/images.ts, utilisée aussi par la recherche de Découvrir en R8).

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Un élément de la réponse de Steam, gardé seulement si c'est un jeu (type « app ») bien formé
function toSteamSearchResult(item: unknown): SteamSearchResult | null {
  if (!isRecord(item)) return null;
  const { type, id, name } = item;
  if (type !== "app" || !isSteamAppId(id) || typeof name !== "string") return null;
  const trimmedName = name.trim();
  if (trimmedName === "") return null;
  return { steamAppId: id, name: trimmedName };
}

// term : déjà ramené en minuscules et sans espaces autour, pour partager le cache
export async function searchSteamCatalog(term: string): Promise<SteamSearchResult[]> {
  "use cache";
  cacheLife("hours");

  const params = new URLSearchParams({ term, l: "french", cc: "FR" });
  const response = await fetch(`${STEAM_SEARCH_URL}?${params.toString()}`, {
    signal: AbortSignal.timeout(STEAM_SEARCH_TIMEOUT_MS),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Steam a répondu ${response.status}`);
  }

  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.items)) {
    throw new Error("Réponse de Steam inattendue");
  }

  const results: SteamSearchResult[] = [];
  const seen = new Set<number>();
  for (const item of body.items) {
    const result = toSteamSearchResult(item);
    if (!result || seen.has(result.steamAppId)) continue;
    seen.add(result.steamAppId);
    results.push(result);
    if (results.length === STEAM_SEARCH_MAX_RESULTS) break;
  }
  return results;
}

// ---------------------------------------------------------------------------------------------
// Découvrir (R8 ; DESIGN.md, Découvrir) : rangées Nouveautés, Populaires et À venir.
// Mêmes règles que la recherche : adresses fixes (lib/constants.ts), sans clé, 5 secondes au plus,
// réponses vérifiées champ par champ (les champs inconnus sont ignorés), cache d'une heure.
// Une erreur est lancée (throw), jamais renvoyée : elle n'est jamais gardée en cache.
// Les prix des réponses de Steam ne sont jamais lus : on ne prend que l'identifiant, le type, le nom
// et la date de sortie.

async function fetchSteamJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(STEAM_TIMEOUT_MS),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Steam a répondu ${response.status}`);
  }
  return response.json();
}

// Les identifiants d'une rangée de featuredcategories : seulement les jeux (type 0 ; pas les packs
// ni les lots), sans doublon, dans l'ordre de Steam
function readFeaturedIds(category: unknown): number[] {
  if (!isRecord(category) || !Array.isArray(category.items)) return [];
  const ids: number[] = [];
  for (const item of category.items) {
    if (!isRecord(item) || item.type !== 0 || !isSteamAppId(item.id)) continue;
    if (!ids.includes(item.id)) ids.push(item.id);
  }
  return ids;
}

// Nouveautés et À venir (featuredcategories), en français pour la France
export async function getFeaturedSteamIds(): Promise<{ newReleases: number[]; comingSoon: number[] }> {
  "use cache";
  cacheLife("hours");

  const params = new URLSearchParams({ cc: "FR", l: "french" });
  const body = await fetchSteamJson(`${STEAM_FEATURED_URL}?${params.toString()}`);
  if (!isRecord(body)) throw new Error("Réponse de Steam inattendue (featuredcategories)");
  return {
    newReleases: readFeaturedIds(body.new_releases),
    comingSoon: readFeaturedIds(body.coming_soon),
  };
}

// Les jeux les plus joués sur Steam (GetMostPlayedGames), pour Populaires : seulement leurs
// identifiants, dans l'ordre. Le rang et le nombre de joueurs ne sont pas gardés.
export async function getMostPlayedSteamIds(): Promise<number[]> {
  "use cache";
  cacheLife("hours");

  const body = await fetchSteamJson(STEAM_MOST_PLAYED_URL);
  if (!isRecord(body) || !isRecord(body.response) || !Array.isArray(body.response.ranks)) {
    throw new Error("Réponse de Steam inattendue (GetMostPlayedGames)");
  }
  const ids: number[] = [];
  for (const rank of body.response.ranks) {
    if (!isRecord(rank) || !isSteamAppId(rank.appid)) continue;
    if (!ids.includes(rank.appid)) ids.push(rank.appid);
  }
  return ids;
}

// Ce qu'on garde de appdetails pour un jeu : son type (« game », « dlc », « demo », « hardware »…),
// son nom, sa date de sortie et l'adresse de son image d'en-tête (header_image)
export type SteamAppSummary = {
  type: string;
  name: string;
  releaseDate: string | null;
  headerImageUrl: string | null;
};

// Domaines du CDN public de Steam dont on accepte une image
const STEAM_IMAGE_HOSTS = [
  "shared.steamstatic.com",
  "shared.akamai.steamstatic.com",
  "shared.cloudflare.steamstatic.com",
];

// Image d'en-tête d'un jeu (header_image de appdetails), image de secours de sa jaquette (R8) :
// pour les jeux récents, Steam range les images dans un dossier à empreinte
// (…/apps/<id>/<empreinte>/header.jpg) et les adresses construites à partir de l'identifiant (R4)
// n'existent pas. Gardée seulement si c'est bien une image du CDN de Steam, en https, dans le dossier
// de ce jeu, et de 500 caractères au plus ; sinon null.
function readHeaderImageUrl(value: unknown, steamAppId: number): string | null {
  if (typeof value !== "string" || value.length > IMAGE_URL_MAX_LENGTH) return null;
  try {
    const url = new URL(value);
    const isSteamImage =
      url.protocol === "https:" &&
      STEAM_IMAGE_HOSTS.includes(url.hostname) &&
      url.pathname.startsWith(`/store_item_assets/steam/apps/${steamAppId}/`) &&
      url.pathname.endsWith(".jpg");
    return isSteamImage ? url.toString() : null;
  } catch {
    return null;
  }
}

const SOON_LABEL = "Bientôt";

// Date de sortie : le texte de Steam ; un jeu à venir sans chiffre dans sa date (« Prochainement »,
// « À confirmer ») devient « Bientôt ». Absente ou vide : null.
function readReleaseDate(value: unknown): string | null {
  if (!isRecord(value)) return null;
  const date = typeof value.date === "string" ? value.date.trim() : "";
  if (value.coming_soon === true && !/\d/.test(date)) return SOON_LABEL;
  return date === "" ? null : date;
}

// Infos d'un jeu (appdetails), en français, gardées une heure. null : Steam ne connaît pas ce jeu
// (success: false), ce qui est une vraie réponse et peut rester en cache.
// steamAppId est vérifié (entier positif) avant l'appel : l'adresse ne contient rien d'autre.
export async function getSteamAppSummary(steamAppId: number): Promise<SteamAppSummary | null> {
  "use cache";
  cacheLife("hours");

  if (!isSteamAppId(steamAppId)) return null;
  const params = new URLSearchParams({ appids: String(steamAppId), cc: "FR", l: "french" });
  const body = await fetchSteamJson(`${STEAM_APP_DETAILS_URL}?${params.toString()}`);
  if (!isRecord(body)) throw new Error("Réponse de Steam inattendue (appdetails)");
  const entry = body[String(steamAppId)];
  if (!isRecord(entry)) throw new Error("Réponse de Steam inattendue (appdetails)");
  if (entry.success !== true || !isRecord(entry.data)) return null;

  const { type, name, release_date: releaseDate, header_image: headerImage } = entry.data;
  if (typeof type !== "string" || typeof name !== "string" || name.trim() === "") return null;
  return {
    type,
    name: name.trim(),
    releaseDate: readReleaseDate(releaseDate),
    headerImageUrl: readHeaderImageUrl(headerImage, steamAppId),
  };
}

// Lance fn sur chaque élément, limit à la fois au plus, et rend les résultats dans l'ordre.
// Un élément en erreur donne null : il ne casse pas les autres.
async function mapWithLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<(R | null)[]> {
  const results: (R | null)[] = new Array(items.length).fill(null);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      try {
        results[index] = await fn(items[index]);
      } catch (error) {
        console.error("Jeu Steam ignoré :", error instanceof Error ? error.message : error);
        results[index] = null;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

// Les jeux de plusieurs rangées, à partir de leurs identifiants : seulement les vrais jeux
// (type « game » : pas de DLC, de démo, de bande-son ni de matériel), max au plus par rangée.
// Toutes les rangées passent par un seul lot : 5 appels à appdetails en même temps au plus en tout,
// et un jeu présent dans deux rangées n'est demandé qu'une fois. Un jeu en erreur est retiré de sa
// rangée sans casser la page. On demande un peu plus d'identifiants que max, pour remplacer ceux qui
// sont retirés.
export async function getCatalogRows(rows: number[][], max: number): Promise<CatalogGame[][]> {
  const candidateRows = rows.map((ids) => ids.slice(0, max + Math.ceil(max / 2)));
  const uniqueIds = [...new Set(candidateRows.flat())];
  const summaries = await mapWithLimit(uniqueIds, STEAM_DETAILS_CONCURRENCY, getSteamAppSummary);
  const summaryById = new Map(uniqueIds.map((id, index) => [id, summaries[index]]));

  return candidateRows.map((ids) => {
    const games: CatalogGame[] = [];
    for (const id of ids) {
      const summary = summaryById.get(id);
      if (!summary || summary.type !== "game") continue;
      games.push({
        steamAppId: id,
        name: summary.name,
        releaseDate: summary.releaseDate,
        fallbackImageUrl: summary.headerImageUrl,
      });
      if (games.length === max) break;
    }
    return games;
  });
}
