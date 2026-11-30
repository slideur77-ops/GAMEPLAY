import { cacheLife } from "next/cache";
import {
  STEAM_SEARCH_MAX_RESULTS,
  STEAM_SEARCH_TIMEOUT_MS,
  STEAM_SEARCH_URL,
} from "@/lib/constants";
import type { SteamSearchResult } from "@/lib/types";
import { isSteamAppId } from "@/lib/validation";

// Recherche dans le catalogue public de Steam (R4 ; DESIGN.md, Trouver l'image).
// Faite par le serveur seulement, sans clé ni compte : rien de secret.
// - Adresse fixe (STEAM_SEARCH_URL) : seul le texte cherché change, encodé par URLSearchParams.
//   Le serveur n'appelle jamais une adresse choisie par l'utilisateur.
// - 5 secondes au plus, puis abandon.
// - Réponse vérifiée champ par champ, comme les lignes de Supabase ; 12 résultats au plus.
// - Résultats gardés en cache quelques heures ("use cache") : la même recherche ne rappelle pas Steam.
//   Une erreur est lancée (throw) plutôt que renvoyée : elle n'est jamais gardée en cache.
// Le texte arrive déjà vérifié (2 à 100 caractères) et réservé aux membres connectés
// (searchSteamImages, lib/actions/images.ts) : ce fichier n'est importé que par cette Server Action.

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
