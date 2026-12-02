import { comparePlatforms, groupEntriesByGame } from "@/lib/games";
import type { createClient } from "@/lib/supabase/server";
import type {
  GamePlatformEntry,
  LibraryEntry,
  LibraryEntryDetail,
  LibraryGame,
  LibraryRow,
} from "@/lib/types";
import {
  isGenre,
  isPlatform,
  isRating,
  isStatus,
  isSteamAppId,
  isTheme,
  isThemeHue,
  isThemeIntensity,
  validateImageUrl,
} from "@/lib/validation";

// Lecture de Ma bibliothèque pour la page /library, la fiche /library/[id] et le tableau de bord.

type ServerClient = Awaited<ReturnType<typeof createClient>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Supabase ne connaît pas la forme de nos tableaux côté TypeScript : chaque ligne reçue est vérifiée
// avec les mêmes listes que le formulaire avant d'être affichée.
// Renvoie null si une valeur ne ressemble pas à ce qu'on attend.
function toLibraryEntry(row: unknown): LibraryEntry | null {
  if (!isRecord(row)) return null;

  const {
    id,
    platform,
    status,
    hours_played: hoursPlayed,
    rating,
    is_favorite: isFavorite,
  } = row;
  // Le jeu relié à la ligne (games), lu en même temps
  const game = row.games;
  if (!isRecord(game)) return null;
  const { name, theme } = game;
  // Image du jeu (R4) : identifiant Steam OU lien https://, chacun facultatif
  const steamAppId = game.steam_app_id ?? null;
  const imageUrl = game.image_url ?? null;
  // Teinte exacte (R12) : entier de 0 à 359, facultatif
  const themeHue = game.theme_hue ?? null;
  if (themeHue !== null && !isThemeHue(themeHue)) return null;
  // Intensité (R16) : entier de 25 à 100, facultatif
  const themeIntensity = game.theme_intensity ?? null;
  if (themeIntensity !== null && !isThemeIntensity(themeIntensity)) return null;
  if (steamAppId !== null && !isSteamAppId(steamAppId)) return null;
  if (imageUrl !== null && (typeof imageUrl !== "string" || validateImageUrl(imageUrl) !== undefined)) {
    return null;
  }

  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    !isTheme(theme) ||
    !isPlatform(platform) ||
    !isStatus(status) ||
    typeof hoursPlayed !== "number" ||
    !Number.isInteger(hoursPlayed) ||
    hoursPlayed < 0 ||
    typeof isFavorite !== "boolean"
  ) {
    return null;
  }
  // Note facultative : vide (null) ou un entier de 1 à 10
  if (rating !== null && !isRating(rating)) return null;

  return { id, name, theme, themeHue, themeIntensity, platform, status, hoursPlayed, rating, isFavorite, steamAppId, imageUrl };
}

// Une plateforme du même jeu (carte « Mes plateformes », T6), vérifiée comme les autres lignes
function toGamePlatformEntry(row: unknown): GamePlatformEntry | null {
  if (!isRecord(row)) return null;

  const { id, platform, status, hours_played: hoursPlayed, rating } = row;
  if (
    typeof id !== "string" ||
    !isPlatform(platform) ||
    !isStatus(status) ||
    typeof hoursPlayed !== "number" ||
    !Number.isInteger(hoursPlayed) ||
    hoursPlayed < 0
  ) {
    return null;
  }
  if (rating !== null && !isRating(rating)) return null;

  return { id, platform, status, hoursPlayed, rating };
}

// Même vérification pour la fiche, avec en plus le genre du jeu, mon avis (facultatif),
// la date d'ajout de la ligne (library_entries.created_at, pas celle du jeu)
// et toutes mes plateformes de ce jeu (games.library_entries), triées dans l'ordre de PROJECT.md
function toLibraryEntryDetail(row: unknown): LibraryEntryDetail | null {
  const entry = toLibraryEntry(row);
  if (!entry || !isRecord(row) || !isRecord(row.games)) return null;

  const { review, created_at: addedAt, updated_at: updatedAt, game_id: gameId } = row;
  const { genre, library_entries: platformRows } = row.games;
  if (typeof gameId !== "string" || !isGenre(genre)) return null;
  if (review !== null && typeof review !== "string") return null;
  if (typeof addedAt !== "string" || Number.isNaN(Date.parse(addedAt))) return null;
  if (typeof updatedAt !== "string" || Number.isNaN(Date.parse(updatedAt))) return null;
  if (!Array.isArray(platformRows)) return null;

  const platforms: GamePlatformEntry[] = [];
  for (const platformRow of platformRows) {
    const platformEntry = toGamePlatformEntry(platformRow);
    if (!platformEntry) return null;
    platforms.push(platformEntry);
  }
  platforms.sort((a, b) => comparePlatforms(a.platform, b.platform));

  return { ...entry, gameId, genre, review, addedAt, updatedAt, platforms };
}

// Même vérification pour la bibliothèque et le tableau de bord, avec en plus l'identifiant et le genre
// du jeu, la date d'ajout (created_at) et la date de modification (updated_at) de la ligne
function toLibraryRow(row: unknown): LibraryRow | null {
  const entry = toLibraryEntry(row);
  if (!entry || !isRecord(row) || !isRecord(row.games)) return null;

  const { game_id: gameId, created_at: addedAt, updated_at: updatedAt } = row;
  const { genre } = row.games;
  if (typeof gameId !== "string" || !isGenre(genre)) return null;
  if (typeof addedAt !== "string" || Number.isNaN(Date.parse(addedAt))) return null;
  if (typeof updatedAt !== "string" || Number.isNaN(Date.parse(updatedAt))) return null;

  return { ...entry, gameId, genre, addedAt, updatedAt };
}

// Mes jeux pour la bibliothèque ET le tableau de bord : une seule lecture, la même pour les deux pages,
// puis une carte par jeu (groupEntriesByGame, lib/games.ts). Les deux pages comptent donc les mêmes jeux.
// Le jeu qui a reçu une plateforme le plus récemment est en premier.
// Renvoie null si la lecture a échoué : la page affiche alors l'état d'erreur.
export async function getLibraryGames(
  supabase: ServerClient,
  userId: string,
): Promise<LibraryGame[] | null> {
  const { data, error } = await supabase
    .from("library_entries")
    .select(
      "id, game_id, platform, status, hours_played, rating, is_favorite, created_at, updated_at, games(name, genre, theme, theme_hue, theme_intensity, steam_app_id, image_url)",
    )
    // La RLS ne renvoie déjà que mes lignes ; ce filtre est un deuxième verrou
    // et rend la lecture plus rapide (index library_entries_user_id_idx de T1).
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    // Visible seulement dans le terminal du serveur, jamais dans le navigateur
    console.error("Lecture de la bibliothèque impossible :", error.message);
    return null;
  }

  const rows: LibraryRow[] = [];
  for (const row of data) {
    const libraryRow = toLibraryRow(row);
    if (!libraryRow) {
      console.error("Lecture de la bibliothèque impossible : une ligne a une forme inattendue");
      return null;
    }
    rows.push(libraryRow);
  }
  return groupEntriesByGame(rows);
}

// Une ligne de Ma bibliothèque pour sa fiche (/library/[id]), avec le nom, le genre et le thème du jeu,
// et toutes mes lignes du même jeu (une par plateforme), lues dans la même requête.
// La RLS ne renvoie que mes lignes, y compris dans games.library_entries.
// Trois réponses possibles :
// - la ligne, si elle existe ET qu'elle est à moi ;
// - "not_found" si elle n'existe pas OU qu'elle est à quelqu'un d'autre : la RLS ne la renvoie pas,
//   et la page ne fait pas la différence (on ne révèle jamais qu'un jeu existe chez un autre) ;
// - "error" si la lecture a échoué : la page affiche alors l'état d'erreur.
// entryId doit déjà être un identifiant bien formé (isUuid).
export async function getLibraryEntry(
  supabase: ServerClient,
  userId: string,
  entryId: string,
): Promise<LibraryEntryDetail | "not_found" | "error"> {
  const { data, error } = await supabase
    .from("library_entries")
    .select(
      "id, game_id, platform, status, hours_played, rating, review, is_favorite, created_at, updated_at, games(name, genre, theme, theme_hue, theme_intensity, steam_app_id, image_url, library_entries(id, platform, status, hours_played, rating))",
    )
    .eq("id", entryId)
    // Deuxième verrou en plus de la RLS : seulement une ligne de mon compte
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Lecture du jeu impossible :", error.message);
    return "error";
  }
  if (data === null) return "not_found";

  const entry = toLibraryEntryDetail(data);
  if (!entry) {
    console.error("Lecture du jeu impossible : la ligne a une forme inattendue");
    return "error";
  }
  return entry;
}
