import type { createClient } from "@/lib/supabase/server";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

// Mon pseudo Faceit (R10 ; data-model.md, colonne faceit_nickname de profiles).
// La RLS ne laisse lire que son propre profil ; le filtre sur l'identifiant est un deuxième verrou.
// Renvoie le pseudo, null si aucun pseudo n'est relié, ou "error" si la lecture a échoué.
export async function getFaceitNickname(
  supabase: ServerClient,
  userId: string,
): Promise<string | null | "error"> {
  const { data, error } = await supabase
    .from("profiles")
    .select("faceit_nickname")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    // Visible seulement dans le terminal du serveur
    console.error("Lecture du pseudo Faceit impossible :", error.message);
    return "error";
  }
  const nickname: unknown = data?.faceit_nickname;
  return typeof nickname === "string" && nickname !== "" ? nickname : null;
}
