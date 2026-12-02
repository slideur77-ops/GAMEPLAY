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
  STEAM_REVIEW_HISTOGRAM_URL,
  STEAM_REVIEW_MAX_LENGTH,
  STEAM_REVIEWS_SHOWN,
  STEAM_REVIEWS_URL,
} from "@/lib/constants";
import type {
  CatalogGame,
  ReviewMonth,
  ReviewTally,
  SteamAppDetails,
  SteamFrenchReviews,
  SteamReview,
  SteamReviewHistory,
  SteamReviews,
  SteamSearchResult,
} from "@/lib/types";
import { toPlainReviewText } from "@/lib/format";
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

// Une liste de textes (développeurs) : seulement les textes non vides, 5 au plus
function readTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim() !== "")
    .map((item) => item.trim())
    .slice(0, 5);
}

// Genres Steam : [{ id, description }] → les descriptions (« Action », « Aventure »), 5 au plus
function readGenres(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return readTextList(value.map((genre) => (isRecord(genre) ? genre.description : null)));
}

// Description courte : du texte simple. Steam y laisse parfois des balises ou des entités HTML
// (&amp;, &quot;) : les balises sont retirées et les entités courantes remplacées. Le résultat est
// toujours affiché comme du texte, jamais interprété comme du HTML.
const HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
};
function readPlainText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value
    .replace(/<[^>]*>/g, " ")
    .replace(/&(amp|quot|#39|apos|lt|gt|nbsp);/g, (entity) => HTML_ENTITIES[entity] ?? entity)
    .replace(/\s+/g, " ")
    .trim();
  return text === "" ? null : text;
}

// Infos d'un jeu (appdetails), en français, gardées une heure : type, nom, date de sortie, développeurs,
// genres, plateformes (Windows, macOS, Linux), description courte et image d'en-tête. Jamais le prix,
// ni les liens d'achat (packages), ni le HTML de la description longue : ces champs ne sont pas lus.
// null : Steam ne connaît pas ce jeu (success: false), ce qui est une vraie réponse et peut rester
// en cache. steamAppId est vérifié (entier positif) avant l'appel : l'adresse ne contient rien d'autre.
// Utilisée par les rangées de Découvrir (R8) et par la page d'un jeu du catalogue (R9).
export async function getSteamAppDetails(steamAppId: number): Promise<SteamAppDetails | null> {
  "use cache";
  cacheLife("hours");

  if (!isSteamAppId(steamAppId)) return null;
  const params = new URLSearchParams({ appids: String(steamAppId), cc: "FR", l: "french" });
  const body = await fetchSteamJson(`${STEAM_APP_DETAILS_URL}?${params.toString()}`);
  if (!isRecord(body)) throw new Error("Réponse de Steam inattendue (appdetails)");
  const entry = body[String(steamAppId)];
  if (!isRecord(entry)) throw new Error("Réponse de Steam inattendue (appdetails)");
  if (entry.success !== true || !isRecord(entry.data)) return null;

  const data = entry.data;
  if (typeof data.type !== "string" || typeof data.name !== "string" || data.name.trim() === "") {
    return null;
  }
  const platforms = isRecord(data.platforms) ? data.platforms : {};
  return {
    steamAppId,
    type: data.type,
    name: data.name.trim(),
    releaseDate: readReleaseDate(data.release_date),
    developers: readTextList(data.developers),
    genres: readGenres(data.genres),
    platforms: {
      windows: platforms.windows === true,
      mac: platforms.mac === true,
      linux: platforms.linux === true,
    },
    shortDescription: readPlainText(data.short_description),
    headerImageUrl: readHeaderImageUrl(data.header_image, steamAppId),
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
  const summaries = await mapWithLimit(uniqueIds, STEAM_DETAILS_CONCURRENCY, getSteamAppDetails);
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

// ---------------------------------------------------------------------------------------------
// Avis Steam (R9, revus en R11 ; DESIGN.md, Carte « Avis Steam »). Ce sont les avis publics de Steam,
// pas ceux des membres de GAMEPLAY. Mêmes règles : adresses fixes, sans clé, 5 secondes au plus,
// réponses vérifiées champ par champ, erreurs jamais mises en cache. Cache de 30 minutes.
// Deux sources, appelées en même temps :
// - l'histogramme (appreviewhistogram, toutes langues) : tous les avis, les 30 derniers jours et les
//   12 derniers mois, pour les étoiles et la courbe ;
// - appreviews (en français) : le libellé de Steam et 3 vrais avis. Pour chaque avis : pouce, texte,
//   heures de jeu de l'auteur, date. Jamais le nom, l'identifiant ni l'avatar de l'auteur.

// 30 minutes avant de redemander à Steam ; gardé 1 heure au plus
const REVIEWS_CACHE_LIFE = { stale: 300, revalidate: 1800, expire: 3600 };

function readCount(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
}

// Un avis de la réponse de appreviews, ou null s'il est mal formé
function readReview(value: unknown): SteamReview | null {
  if (!isRecord(value) || typeof value.voted_up !== "boolean" || typeof value.review !== "string") {
    return null;
  }
  const created = readCount(value.timestamp_created);
  if (created === null) return null;
  const { text, isTruncated } = toPlainReviewText(value.review, STEAM_REVIEW_MAX_LENGTH);
  if (text === "") return null;
  // Heures de jeu de l'auteur : author.playtime_forever, en minutes
  const minutes = isRecord(value.author) ? readCount(value.author.playtime_forever) : null;
  return {
    votedUp: value.voted_up,
    text,
    isTruncated,
    hoursPlayed: minutes === null ? 0 : Math.floor(minutes / 60),
    createdAt: new Date(created * 1000).toISOString(),
  };
}

// La note globale et 3 avis en français (appreviews). Steam renvoie parfois une redirection vers sa
// page d'accueil au lieu du JSON : redirect "manual" la voit comme une erreur, sans la suivre.
async function getSteamReviewSummary(steamAppId: number): Promise<SteamFrenchReviews> {
  "use cache";
  cacheLife(REVIEWS_CACHE_LIFE);

  const params = new URLSearchParams({
    json: "1",
    language: "french",
    num_per_page: String(STEAM_REVIEWS_SHOWN),
    purchase_type: "all",
  });
  const response = await fetch(`${STEAM_REVIEWS_URL}/${steamAppId}?${params.toString()}`, {
    signal: AbortSignal.timeout(STEAM_TIMEOUT_MS),
    headers: { Accept: "application/json" },
    redirect: "manual",
  });
  if (response.status !== 200) throw new Error(`Steam a répondu ${response.status} (appreviews)`);

  const body: unknown = await response.json();
  if (!isRecord(body) || body.success !== 1 || !isRecord(body.query_summary)) {
    throw new Error("Réponse de Steam inattendue (appreviews)");
  }
  const summary = body.query_summary;
  const positive = readCount(summary.total_positive);
  const total = readCount(summary.total_reviews);
  if (positive === null || total === null || positive > total) {
    throw new Error("Réponse de Steam inattendue (appreviews)");
  }
  const label =
    typeof summary.review_score_desc === "string" && summary.review_score_desc.trim() !== ""
      ? summary.review_score_desc.trim()
      : null;
  const reviews = (Array.isArray(body.reviews) ? body.reviews : [])
    .map(readReview)
    .filter((review): review is SteamReview => review !== null)
    .slice(0, STEAM_REVIEWS_SHOWN);

  return { scoreLabel: label, positive, total, reviews };
}

// Les 12 derniers mois de l'histogramme, du plus ancien au plus récent : mois civils (UTC) finissant
// par celui de end_date. Steam donne des totaux par mois (rollup_type « month ») ou par semaine pour
// un jeu récent (« week ») : les semaines sont regroupées dans le mois de leur premier jour.
// Un mois sans avis reste à 0 (trou dans la courbe).
const HISTORY_MONTHS = 12;

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function readMonths(rollups: unknown[], endSeconds: number): ReviewMonth[] {
  const end = new Date(endSeconds * 1000);
  const months: ReviewMonth[] = [];
  for (let offset = HISTORY_MONTHS - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - offset, 1));
    months.push({ month: monthKey(date), positive: 0, total: 0 });
  }
  const byKey = new Map(months.map((month) => [month.month, month]));
  for (const rollup of rollups) {
    if (!isRecord(rollup)) continue;
    const date = readCount(rollup.date);
    if (date === null) continue;
    const month = byKey.get(monthKey(new Date(date * 1000)));
    if (!month) continue;
    const up = readCount(rollup.recommendations_up) ?? 0;
    const down = readCount(rollup.recommendations_down) ?? 0;
    month.positive += up;
    month.total += up + down;
  }
  return months;
}

// Somme des avis positifs et négatifs d'une liste de l'histogramme (rollups ou recent)
function sumTally(items: unknown[]): ReviewTally {
  let positive = 0;
  let total = 0;
  for (const item of items) {
    if (!isRecord(item)) continue;
    const up = readCount(item.recommendations_up) ?? 0;
    const down = readCount(item.recommendations_down) ?? 0;
    positive += up;
    total += up + down;
  }
  return { positive, total };
}

// L'histogramme des avis (appreviewhistogram), toutes langues : tous les avis (somme des rollups),
// les 30 derniers jours (recent, jour par jour) et les 12 derniers mois
async function getSteamReviewHistogram(steamAppId: number): Promise<SteamReviewHistory> {
  "use cache";
  cacheLife(REVIEWS_CACHE_LIFE);

  const params = new URLSearchParams({ l: "french", review_score_preference: "0" });
  const body = await fetchSteamJson(`${STEAM_REVIEW_HISTOGRAM_URL}/${steamAppId}?${params.toString()}`);
  if (!isRecord(body) || body.success !== 1 || !isRecord(body.results) || !Array.isArray(body.results.rollups)) {
    throw new Error("Réponse de Steam inattendue (appreviewhistogram)");
  }
  const results = body.results;
  const rollups: unknown[] = Array.isArray(results.rollups) ? results.rollups : [];
  const recent: unknown[] = Array.isArray(results.recent) ? results.recent : [];
  const endSeconds = readCount(results.end_date) ?? Math.floor(Date.now() / 1000);
  return {
    all: sumTally(rollups),
    recent: sumTally(recent),
    months: readMonths(rollups, endSeconds),
  };
}

// Les avis Steam d'un jeu : l'histogramme et appreviews, appelés en même temps. Si l'un échoue, la
// carte affiche l'autre (un avertissement, pas une erreur) ; si les deux échouent, une erreur est
// lancée (la carte affiche alors un message court). Jamais d'avis inventé.
export async function getSteamReviews(steamAppId: number): Promise<SteamReviews> {
  if (!isSteamAppId(steamAppId)) throw new Error("Identifiant Steam non valable");
  const [history, french] = await Promise.allSettled([
    getSteamReviewHistogram(steamAppId),
    getSteamReviewSummary(steamAppId),
  ]);
  if (history.status === "rejected" && french.status === "rejected") {
    throw new Error(
      `Avis Steam indisponibles (${history.reason instanceof Error ? history.reason.message : "histogramme"})`,
    );
  }
  for (const result of [history, french]) {
    if (result.status === "rejected") {
      console.warn("Avis Steam : une source ne répond pas :",
        result.reason instanceof Error ? result.reason.message : result.reason);
    }
  }
  return {
    history: history.status === "fulfilled" ? history.value : null,
    french: french.status === "fulfilled" ? french.value : null,
  };
}
