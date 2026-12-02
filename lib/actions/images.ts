"use server";

import { revalidatePath } from "next/cache";
import { toImageColumns } from "@/lib/game-images";
import { getSteamAppDetails, searchSteamCatalog } from "@/lib/steam";
import { createClient } from "@/lib/supabase/server";
import type { ActionState, SteamSearchState, Theme } from "@/lib/types";
import {
  checkImageChoice,
  isSteamAppId,
  isTheme,
  isThemeHue,
  isThemeIntensity,
  isUuid,
  validateSteamSearchTerm,
} from "@/lib/validation";

// Server Actions des images des jeux (R4) : chercher une jaquette sur Steam, changer l'image d'un jeu.
// Elles tournent sur le serveur et sont appelées par le sélecteur d'image (components/ImagePicker.tsx).
// Tout ce qui arrive du navigateur est revérifié ici, même si l'écran l'a déjà fait.

const SEARCH_UNAVAILABLE = "Recherche indisponible, colle un lien ou réessaie.";
const NOT_SIGNED_IN = "Ta session a expiré. Reconnecte-toi pour continuer.";
const GAME_NOT_FOUND = "Ce jeu n'est plus dans ta bibliothèque.";
const SAVE_ERROR = "Impossible d'enregistrer l'image. Réessaie dans un instant.";
const THEME_ERROR = "Cette couleur n'est pas valable. Choisis-en une autre.";
const THEME_SAVE_ERROR = "Impossible d'enregistrer la couleur. Réessaie dans un instant.";

// Chercher des jaquettes dans le catalogue public de Steam (12 au plus).
// Réservé aux membres connectés. Délai dépassé, Steam en panne ou réponse bizarre :
// un message en français pour le sélecteur, jamais une page d'erreur.
export async function searchSteamImages(term: unknown): Promise<SteamSearchState> {
  if (typeof term !== "string") return { ok: false, error: SEARCH_UNAVAILABLE };
  const trimmed = term.trim();
  const termError = validateSteamSearchTerm(trimmed);
  if (termError) return { ok: false, error: termError };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: NOT_SIGNED_IN };

  try {
    // En minuscules : « CS2 » et « cs2 » partagent le même résultat en cache
    const results = await searchSteamCatalog(trimmed.toLocaleLowerCase("fr-FR"));
    return { ok: true, results };
  } catch (error) {
    // Visible seulement dans le terminal du serveur
    console.error("Recherche Steam impossible :", error instanceof Error ? error.message : error);
    return { ok: false, error: SEARCH_UNAVAILABLE };
  }
}

// Image de secours d'un de MES jeux qui a un identifiant Steam (R11 ; DESIGN.md, Images des jeux) :
// pour un jeu récent, les adresses construites à partir de l'identifiant n'existent pas (dossier à
// empreinte chez Steam). GameImage demande alors l'image d'en-tête donnée par appdetails, vérifiée
// comme en R8 (https, CDN de Steam, dossier de ce jeu, .jpg) et gardée en cache une heure
// (getSteamAppDetails). Rien n'est enregistré en base.
// Ne répond que pour un membre connecté ET un identifiant Steam qui appartient à un de ses jeux
// (requête sur games filtrée sur user_id, en plus de la RLS) : sinon null. Steam en panne : null.
export async function getSteamFallbackImage(steamAppId: unknown): Promise<string | null> {
  if (!isSteamAppId(steamAppId)) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: games, error } = await supabase
    .from("games")
    .select("id")
    .eq("user_id", user.id)
    .eq("steam_app_id", steamAppId)
    .limit(1);
  if (error || games.length === 0) return null;

  try {
    const details = await getSteamAppDetails(steamAppId);
    return details?.headerImageUrl ?? null;
  } catch (fetchError) {
    console.error("Image de secours Steam indisponible :", fetchError instanceof Error ? fetchError.message : fetchError);
    return null;
  }
}

// Changer l'image d'un de mes jeux depuis sa fiche : seulement image_url et steam_app_id, et le thème
// tiré de l'image (R6) s'il a été lu (null : le thème du jeu ne change pas).
// Le choix (jaquette Steam, lien collé ou « Retirer l'image ») et le thème sont revérifiés ici.
// Seulement mon jeu : la RLS l'impose, et le filtre sur user_id est un deuxième verrou.
// select("id") renvoie les lignes modifiées : aucune ligne = ce jeu n'est pas (ou plus) à moi.
export async function updateGameImage(
  gameId: unknown,
  choice: unknown,
  theme: unknown = null,
  hue: unknown = null,
  intensity: unknown = null,
): Promise<ActionState> {
  if (!isUuid(gameId)) return { formError: GAME_NOT_FOUND };
  const check = checkImageChoice(choice);
  if (!check.ok) return { formError: check.error };
  if (theme !== null && !isTheme(theme)) return { formError: THEME_ERROR };
  if (hue !== null && !isThemeHue(hue)) return { formError: THEME_ERROR };
  if (intensity !== null && !isThemeIntensity(intensity)) return { formError: THEME_ERROR };

  // R12 : la teinte exacte lue dans l'image est enregistrée avec elle (et avec son thème nommé) ;
  // R16 : avec son intensité.
  // Rien de lu (image grise, illisible, ou « Retirer l'image ») : thème et teinte ne changent pas.
  const columns = toImageColumns(check.choice);
  return updateMyGame(
    gameId,
    {
      ...columns,
      ...(theme === null ? {} : { theme }),
      ...(hue === null ? {} : { theme_hue: hue, theme_intensity: intensity }),
    },
    SAVE_ERROR,
  );
}

// « Couleur de la fiche » (R6) : le thème d'un de mes jeux, une des 8 valeurs de THEMES.
// R12 : une pastille remet la teinte exacte à vide (le thème nommé s'applique de nouveau) ; R16 : et l'intensité.
export async function updateGameTheme(gameId: unknown, theme: unknown): Promise<ActionState> {
  if (!isUuid(gameId)) return { formError: GAME_NOT_FOUND };
  if (!isTheme(theme)) return { formError: THEME_ERROR };
  return updateMyGame(gameId, { theme, theme_hue: null, theme_intensity: null }, THEME_SAVE_ERROR);
}

// Curseurs « Teinte » et « Intensité », et « Couleur de l'image » (R12, R16) : la teinte exacte d'un de
// mes jeux (entier de 0 à 359) et son intensité (entier de 25 à 100, ou null : 100). Le thème nommé ne change pas.
export async function updateGameHue(gameId: unknown, hue: unknown, intensity: unknown = null): Promise<ActionState> {
  if (!isUuid(gameId)) return { formError: GAME_NOT_FOUND };
  if (!isThemeHue(hue)) return { formError: THEME_ERROR };
  if (intensity !== null && !isThemeIntensity(intensity)) return { formError: THEME_ERROR };
  return updateMyGame(gameId, { theme_hue: hue, theme_intensity: intensity }, THEME_SAVE_ERROR);
}

// Modifie des colonnes de games (image_url, steam_app_id, theme, theme_hue, theme_intensity : les seules modifiables)
// sur un jeu à moi. La RLS l'impose ; le filtre sur user_id est un deuxième verrou.
async function updateMyGame(
  gameId: string,
  columns: {
    steam_app_id?: number | null;
    image_url?: string | null;
    theme?: Theme;
    theme_hue?: number | null;
    theme_intensity?: number | null;
  },
  saveError: string,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { formError: NOT_SIGNED_IN };

  const { data: updatedRows, error } = await supabase
    .from("games")
    .update(columns)
    .eq("id", gameId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Enregistrement du jeu impossible :", error.message);
    return { formError: saveError };
  }
  if (updatedRows.length === 0) return { formError: GAME_NOT_FOUND };

  // La fiche, la bibliothèque et le tableau de bord montrent la nouvelle image ou couleur.
  // « layout » : toutes les fiches (/library/[id]) de ce jeu, une par plateforme.
  revalidatePath("/library", "layout");
  revalidatePath("/dashboard");
  return {};
}
