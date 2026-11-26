import type { createClient } from "@/lib/supabase/server";
import type { LibraryEntry } from "@/lib/types";
import { isPlatform, isRating, isStatus } from "@/lib/validation";

// Lecture de Ma bibliothèque pour la page /library.

type ServerClient = Awaited<ReturnType<typeof createClient>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Supabase ne connaît pas la forme de nos tableaux côté TypeScript : chaque ligne reçue est vérifiée
// avec les mêmes listes que le formulaire avant d'être affichée.
// Renvoie null si une valeur ne ressemble pas à ce qu'on attend.
function toLibraryEntry(row: unknown): LibraryEntry | null {
  if (!isRecord(row)) return null;

  const { id, platform, status, hours_played: hoursPlayed, rating } = row;
  // Le jeu relié à la ligne (games), lu en même temps
  const game = row.games;
  if (!isRecord(game)) return null;
  const { name } = game;

  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    !isPlatform(platform) ||
    !isStatus(status) ||
    typeof hoursPlayed !== "number" ||
    !Number.isInteger(hoursPlayed) ||
    hoursPlayed < 0
  ) {
    return null;
  }
  // Note facultative : vide (null) ou un entier de 1 à 10
  if (rating !== null && !isRating(rating)) return null;

  return { id, name, platform, status, hoursPlayed, rating };
}

// Mes lignes de Ma bibliothèque avec le nom du jeu, la plus récente en premier :
// un jeu qui vient d'être ajouté apparaît en haut de la liste.
// Renvoie null si la lecture a échoué : la page affiche alors l'état d'erreur.
export async function getLibraryEntries(
  supabase: ServerClient,
  userId: string,
): Promise<LibraryEntry[] | null> {
  const { data, error } = await supabase
    .from("library_entries")
    .select("id, platform, status, hours_played, rating, games(name)")
    // La RLS ne renvoie déjà que mes lignes ; ce filtre est un deuxième verrou
    // et rend la lecture plus rapide (index library_entries_user_id_idx de T1).
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    // Visible seulement dans le terminal du serveur, jamais dans le navigateur
    console.error("Lecture de la bibliothèque impossible :", error.message);
    return null;
  }

  const entries: LibraryEntry[] = [];
  for (const row of data) {
    const entry = toLibraryEntry(row);
    if (!entry) {
      console.error("Lecture de la bibliothèque impossible : une ligne a une forme inattendue");
      return null;
    }
    entries.push(entry);
  }
  return entries;
}
