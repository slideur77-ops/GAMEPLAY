import "server-only";
import { cacheLife } from "next/cache";
import {
  FACEIT_API_BASE_URL,
  FACEIT_PROFILE_BASE_URL,
  FACEIT_RECENT_RESULTS,
  FACEIT_TIMEOUT_MS,
} from "@/lib/constants";
import type { FaceitResult, FaceitStats } from "@/lib/types";
import { validateFaceitNickname } from "@/lib/validation";

// Mes stats Faceit sur CS2 (R10 ; PROJECT.md, Should « stats Faceit sur CS2 » ; DESIGN.md, Carte
// « Mes stats Faceit »). C'est la seule API de l'appli qui demande une clé.
// - La clé est lue dans la variable d'environnement FACEIT_API_KEY (.env.local sur mon PC, Vercel en
//   ligne), jamais NEXT_PUBLIC_ : elle n'existe que sur le serveur. Elle n'est jamais écrite dans le
//   code, ni dans un message, ni dans un log, et n'est jamais renvoyée au navigateur.
// - import "server-only" : si ce fichier est importé par du code du navigateur, le build échoue.
// - Adresse fixe : seuls le pseudo (vérifié, encodé) et l'identifiant du joueur (renvoyé par Faceit,
//   encodé) changent. 5 secondes au plus par appel.
// - Réponses vérifiées champ par champ ; les champs inconnus sont ignorés.
// - Cache de 10 minutes par pseudo. Une erreur (y compris « pseudo introuvable ») est lancée, jamais
//   renvoyée : elle n'est jamais gardée en cache.
// Lecture seule : l'appli n'affiche que mes stats publiques, aucun classement entre joueurs.

// 10 minutes avant de redemander à Faceit ; gardé 15 minutes au plus
const FACEIT_CACHE_LIFE = { stale: 60, revalidate: 600, expire: 900 };
const NOT_FOUND = "faceit_not_found";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// La clé est-elle réglée ? (oui ou non seulement : sa valeur ne sort jamais d'ici)
function readApiKey(): string | null {
  const key = process.env.FACEIT_API_KEY;
  return typeof key === "string" && key.trim() !== "" ? key.trim() : null;
}

export function isFaceitConfigured(): boolean {
  return readApiKey() !== null;
}

async function fetchFaceit(path: string): Promise<unknown> {
  const key = readApiKey();
  if (!key) throw new Error("Clé Faceit absente");
  const response = await fetch(`${FACEIT_API_BASE_URL}${path}`, {
    signal: AbortSignal.timeout(FACEIT_TIMEOUT_MS),
    headers: { Accept: "application/json", Authorization: `Bearer ${key}` },
  });
  if (response.status === 404) throw new Error(NOT_FOUND);
  if (!response.ok) throw new Error(`Faceit a répondu ${response.status}`);
  return response.json();
}

// Nombre envoyé par Faceit en texte (« 1.45 », « 61 », « 7324 ») : un nombre positif, ou null
function readNumber(value: unknown): number | null {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(number) && number >= 0 ? number : null;
}

// Avatar : seulement une image en https du CDN de Faceit, sinon null (un rond avec l'initiale)
function readAvatarUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 500) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".faceit-cdn.net") ? url.toString() : null;
  } catch {
    return null;
  }
}

// Les 5 derniers résultats : Faceit les donne du plus ancien au plus récent (« 1 » victoire, « 0 »
// défaite ; ordre vérifié le 01/12/2026 avec l'historique des matchs). On les rend du plus récent au
// plus ancien. Une valeur inconnue est ignorée.
function readRecentResults(value: unknown): ("win" | "loss")[] {
  if (!Array.isArray(value)) return [];
  const results = value
    .filter((item): item is "0" | "1" => item === "0" || item === "1")
    .map((item) => (item === "1" ? ("win" as const) : ("loss" as const)));
  return results.slice(-FACEIT_RECENT_RESULTS).reverse();
}

// nickname : déjà vérifié (validateFaceitNickname). Deux appels : le joueur (niveau, ELO), puis ses stats.
async function fetchFaceitStats(nickname: string): Promise<FaceitStats> {
  "use cache";
  cacheLife(FACEIT_CACHE_LIFE);

  const params = new URLSearchParams({ nickname, game: "cs2" });
  const player = await fetchFaceit(`/players?${params.toString()}`);
  if (!isRecord(player) || typeof player.player_id !== "string" || player.player_id === "") {
    throw new Error("Réponse de Faceit inattendue (joueur)");
  }
  const games = isRecord(player.games) ? player.games : {};
  const cs2 = isRecord(games.cs2) ? games.cs2 : null;
  const level = readNumber(cs2?.skill_level);
  const elo = readNumber(cs2?.faceit_elo);
  // Un compte Faceit sans CS2 : comme un pseudo introuvable
  if (level === null || elo === null) throw new Error(NOT_FOUND);

  const stats = await fetchFaceit(`/players/${encodeURIComponent(player.player_id)}/stats/cs2`);
  if (!isRecord(stats) || !isRecord(stats.lifetime)) throw new Error("Réponse de Faceit inattendue (stats)");
  const lifetime = stats.lifetime;

  const name = typeof player.nickname === "string" && player.nickname !== "" ? player.nickname : nickname;
  return {
    nickname: name,
    avatarUrl: readAvatarUrl(player.avatar),
    profileUrl: `${FACEIT_PROFILE_BASE_URL}/${encodeURIComponent(name)}`,
    level: Math.min(10, Math.max(1, Math.round(level))),
    elo: Math.round(elo),
    kdRatio: readNumber(lifetime["Average K/D Ratio"]) ?? 0,
    winRate: Math.round(readNumber(lifetime["Win Rate %"]) ?? 0),
    matches: Math.round(readNumber(lifetime["Matches"]) ?? 0),
    recentResults: readRecentResults(lifetime["Recent Results"]),
  };
}

// Mes stats Faceit, ou l'état à afficher : clé absente, pseudo introuvable, Faceit indisponible
export async function getFaceitStats(nickname: string): Promise<FaceitResult> {
  if (!isFaceitConfigured()) return { status: "not_configured" };
  if (validateFaceitNickname(nickname)) return { status: "not_found" };
  try {
    return { status: "ok", stats: await fetchFaceitStats(nickname) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === NOT_FOUND) return { status: "not_found" };
    // Visible seulement dans le terminal du serveur ; jamais la clé
    console.error("Stats Faceit indisponibles :", message);
    return { status: "unavailable" };
  }
}
