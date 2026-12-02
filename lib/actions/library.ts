"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { toImageColumns } from "@/lib/game-images";
import { createClient } from "@/lib/supabase/server";
import type {
  ActionState,
  AddGameField,
  EditGameField,
  FormState,
  ImageChoice,
  Theme,
} from "@/lib/types";
import {
  isUuid,
  parseAddGameForm,
  parseEditGameForm,
  readAddGameImage,
  readAddGameTheme,
  readAddGameThemeHue,
  readAddGameThemeIntensity,
  readEntryId,
  validateAddGame,
  validateEditGame,
} from "@/lib/validation";

// Server Actions de Ma bibliothèque (ajouter, modifier, supprimer un jeu) :
// elles tournent sur le serveur, jamais dans le navigateur.
// Les champs sont revérifiés ici, même s'ils l'ont déjà été à l'écran.

const ALREADY_IN_LIBRARY = "Déjà dans ta bibliothèque";
const GENERIC_ERROR = "Une erreur est survenue. Réessaie dans un instant.";
const GAME_NOT_FOUND = "Ce jeu n'est plus dans ta bibliothèque.";
const DELETE_ERROR = "Impossible de supprimer ce jeu. Réessaie dans un instant.";

// Code d'erreur de Postgres quand une règle d'unicité refuse l'ajout.
// Depuis T6, c'est la règle library_entries_game_platform_unique : ce jeu est déjà sur cette plateforme.
// (Un jeu du même nom n'est plus refusé : la base le réutilise pour l'ajouter sur une autre plateforme.)
const UNIQUE_VIOLATION = "23505";

// Enregistre l'image choisie à l'ajout sur le jeu de la ligne qui vient d'être créée.
// add_game_to_library renvoie l'identifiant de la ligne : on lit son jeu (game_id), puis on modifie
// seulement image_url et steam_app_id de ce jeu, à moi (RLS et filtre sur user_id), et son thème
// s'il a été lu dans l'image (R6 ; déjà revérifié par validateAddGame).
// Si cela échoue, le jeu reste ajouté sans image (l'image est facultative) : l'erreur va dans le journal.
async function saveAddedGameImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  entryId: string,
  image: ImageChoice,
  theme: Theme | null,
  hue: number | null,
  intensity: number | null,
) {
  const { data: entry, error: readError } = await supabase
    .from("library_entries")
    .select("game_id")
    .eq("id", entryId)
    .eq("user_id", userId)
    .maybeSingle();
  const gameId: unknown = entry?.game_id;
  if (readError || !isUuid(gameId)) {
    console.error("Image du jeu ajouté non enregistrée :", readError?.message ?? "jeu introuvable");
    return;
  }

  const { error } = await supabase
    .from("games")
    // Thème et teinte exacte tirés de l'image (R6, R12) : enregistrés avec elle ; sans couleur lue,
    // ceux du jeu ne changent pas
    .update({
      ...toImageColumns(image),
      ...(theme ? { theme } : {}),
      // R16 : l'intensité va avec la teinte (vide = 100)
      ...(hue === null ? {} : { theme_hue: hue, theme_intensity: intensity }),
    })
    .eq("id", gameId)
    .eq("user_id", userId);
  if (error) console.error("Image du jeu ajouté non enregistrée :", error.message);
}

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

  // Le jeu et sa ligne dans Ma bibliothèque, enregistrés ensemble, tout ou rien
  // (supabase/migrations/20261128233000_add_game_reuses_existing.sql).
  // Si j'ai déjà un jeu de ce nom (majuscules ignorées), la base le réutilise :
  // il garde son nom et son genre, seule la plateforme est ajoutée.
  // Le propriétaire n'est pas envoyé : la base prend le compte connecté.
  const { data: newEntryId, error } = await supabase.rpc("add_game_to_library", {
    game_name: values.name,
    game_genre: values.genre,
    entry_platform: values.platform,
    entry_status: values.status,
  });

  if (error) {
    // Ce jeu est déjà sur cette plateforme : le message va sous les tuiles de plateforme,
    // puisque c'est la plateforme qui est en double
    if (error.code === UNIQUE_VIOLATION) {
      return { fieldErrors: { platform: ALREADY_IN_LIBRARY } };
    }
    console.error("Ajout du jeu impossible :", error.message);
    return { fieldErrors: {}, formError: GENERIC_ERROR };
  }

  // Image choisie à l'étape 1 (R4), déjà revérifiée par validateAddGame.
  // Seulement si une image a vraiment été choisie : sinon, l'image actuelle d'un jeu déjà présent
  // (ajout d'une 2e plateforme) n'est jamais effacée. Si j'ai choisi une image, elle remplace la sienne.
  const image = readAddGameImage(values);
  if (image && isUuid(newEntryId)) {
    await saveAddedGameImage(
      supabase,
      user.id,
      newEntryId,
      image,
      readAddGameTheme(values) ?? null,
      readAddGameThemeHue(values) ?? null,
      readAddGameThemeIntensity(values) ?? null,
    );
  }

  // La liste de /library doit montrer le nouveau jeu, même si le navigateur l'avait gardée en mémoire
  revalidatePath("/library");
  // « replace » : le bouton retour ne ramène pas sur le formulaire déjà envoyé.
  // En dehors de tout try/catch : redirect() fonctionne en lançant une erreur spéciale.
  redirect("/library", RedirectType.replace);
}

// Modifier un jeu depuis sa fiche : statut, heures, note, avis et favori (US-03).
// Le nom et le genre ne sont jamais envoyés : ils ne se modifient pas.
export async function updateGame(
  _previousState: FormState<EditGameField>,
  formData: FormData,
): Promise<FormState<EditGameField>> {
  const check = validateEditGame(parseEditGameForm(formData));
  if (!check.ok) {
    return { fieldErrors: check.fieldErrors };
  }
  const values = check.data;

  // Identifiant mal formé : il ne peut correspondre à aucune ligne
  const entryId = readEntryId(formData);
  if (!entryId) {
    return { fieldErrors: {}, formError: GAME_NOT_FOUND };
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

  // Seulement ma ligne : la RLS l'impose, et le filtre sur user_id est un deuxième verrou.
  // select("id") renvoie les lignes modifiées : aucune ligne = ce jeu n'est pas (ou plus) à moi.
  // La date de modification (updated_at) se met à jour toute seule (déclencheur de T1).
  const { data: updatedRows, error } = await supabase
    .from("library_entries")
    .update({
      is_favorite: values.isFavorite,
      status: values.status,
      hours_played: values.hoursPlayed,
      rating: values.rating,
      review: values.review,
    })
    .eq("id", entryId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Modification du jeu impossible :", error.message);
    return { fieldErrors: {}, formError: GENERIC_ERROR };
  }
  if (updatedRows.length === 0) {
    return { fieldErrors: {}, formError: GAME_NOT_FOUND };
  }

  // La liste et la fiche doivent montrer les nouvelles valeurs
  revalidatePath("/library");
  revalidatePath(`/library/${entryId}`);
  // Retour à la liste, comme après un ajout ; « replace » : le bouton retour
  // ne ramène pas sur le formulaire déjà envoyé.
  // ?saved= : la liste affiche le message « Modifications enregistrées » pour cette ligne.
  // Seul l'identifiant (déjà vérifié) passe dans l'adresse : le nom du jeu affiché
  // est toujours pris dans la liste chargée par /library, jamais dans l'adresse.
  redirect(`/library?saved=${entryId}`, RedirectType.replace);
}

// Supprimer un jeu depuis sa fiche, après la fenêtre de confirmation (US-04).
// On supprime la ligne de Ma bibliothèque (ce jeu sur cette plateforme).
// Si c'était sa dernière plateforme, la base supprime aussi le jeu de mon catalogue, dans la même
// opération (supabase/migrations/20261126232513_delete_game_without_entries.sql).
export async function deleteGame(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const entryId = readEntryId(formData);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // Identifiant mal formé, ligne déjà supprimée (autre onglet) ou ligne d'un autre joueur :
  // rien n'est supprimé, et on revient à la liste comme après une suppression.
  if (entryId) {
    const { error } = await supabase
      .from("library_entries")
      .delete()
      .eq("id", entryId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Suppression du jeu impossible :", error.message);
      return { formError: DELETE_ERROR };
    }
  }

  revalidatePath("/library");
  // « replace » : la fiche n'existe plus, le bouton retour ne doit pas y ramener
  redirect("/library", RedirectType.replace);
}
