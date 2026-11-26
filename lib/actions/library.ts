"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AddGameField, FormState } from "@/lib/types";
import { parseAddGameForm, validateAddGame } from "@/lib/validation";

// Server Action de l'ajout d'un jeu : elle tourne sur le serveur, jamais dans le navigateur.
// Les champs sont revérifiés ici, même s'ils l'ont déjà été à l'écran.

const ALREADY_IN_LIBRARY = "Déjà dans ta bibliothèque";
const GENERIC_ERROR = "Une erreur est survenue. Réessaie dans un instant.";

// Code d'erreur de Postgres quand une règle d'unicité refuse l'ajout.
// En T4, c'est l'index games_user_name_unique : j'ai déjà un jeu de ce nom (majuscules ignorées).
const UNIQUE_VIOLATION = "23505";

export async function addGame(
  _previousState: FormState<AddGameField>,
  formData: FormData,
): Promise<FormState<AddGameField>> {
  const values = parseAddGameForm(formData);
  const fieldErrors = validateAddGame(values);
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();

  // Qui est connecté ? On le redemande au serveur de Supabase :
  // cette action peut être appelée sans passer par le formulaire.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // Le jeu et sa ligne dans Ma bibliothèque, enregistrés ensemble
  // (supabase/migrations/20261126230816_add_game_to_library.sql).
  // Le propriétaire n'est pas envoyé : la base prend le compte connecté.
  const { error } = await supabase.rpc("add_game_to_library", {
    game_name: values.name,
    game_genre: values.genre,
    entry_platform: values.platform,
    entry_status: values.status,
  });

  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return { fieldErrors: { name: ALREADY_IN_LIBRARY } };
    }
    console.error("Ajout du jeu impossible :", error.message);
    return { fieldErrors: {}, formError: GENERIC_ERROR };
  }

  // La liste de /library doit montrer le nouveau jeu, même si le navigateur l'avait gardée en mémoire
  revalidatePath("/library");
  // « replace » : le bouton retour ne ramène pas sur le formulaire déjà envoyé.
  // En dehors de tout try/catch : redirect() fonctionne en lançant une erreur spéciale.
  redirect("/library", RedirectType.replace);
}
