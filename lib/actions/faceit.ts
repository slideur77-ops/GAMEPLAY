"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";
import { validateFaceitNickname } from "@/lib/validation";

// Server Actions du pseudo Faceit (R10 ; DESIGN.md, Carte « Mes stats Faceit »).
// Elles tournent sur le serveur ; tout ce qui arrive du navigateur est revérifié ici.
// Seulement mon profil : la RLS l'impose (règle de modification de la migration R10), et le filtre sur
// mon identifiant est un deuxième verrou. Seule la colonne faceit_nickname est modifiable (GRANT).
// Aucun appel à Faceit ici : la carte lit les stats ensuite (et affiche « Aucun joueur Faceit avec ce
// pseudo » si besoin).

const NOT_SIGNED_IN = "Ta session a expiré. Reconnecte-toi pour continuer.";
const SAVE_ERROR = "Impossible d'enregistrer ton pseudo Faceit. Réessaie dans un instant.";

async function saveFaceitNickname(nickname: string | null): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { formError: NOT_SIGNED_IN };

  const { data, error } = await supabase
    .from("profiles")
    .update({ faceit_nickname: nickname })
    .eq("id", user.id)
    .select("id");

  if (error || data.length === 0) {
    console.error("Enregistrement du pseudo Faceit impossible :", error?.message ?? "aucune ligne");
    return { formError: SAVE_ERROR };
  }

  // Les fiches (une par plateforme) lisent le pseudo : elles se mettent à jour
  revalidatePath("/library", "layout");
  return {};
}

// « Relier » et « Changer de pseudo » : le pseudo tapé, sans espaces autour, revérifié
// (2 à 32 caractères, lettres, chiffres, _ et -)
export async function linkFaceitNickname(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const value = formData.get("faceit_nickname");
  const nickname = typeof value === "string" ? value.trim() : "";
  const error = validateFaceitNickname(nickname);
  if (error) return { formError: error };
  return saveFaceitNickname(nickname);
}

// « Délier » : la colonne revient à vide
export async function unlinkFaceitNickname(): Promise<ActionState> {
  return saveFaceitNickname(null);
}
