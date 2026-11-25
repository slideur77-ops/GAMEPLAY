import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Vérification côté serveur, à appeler en haut de chaque page réservée aux membres.
// getUser() demande au serveur de Supabase qui est connecté : un faux cookie ne passe pas.
// Si personne n'est connecté, on part sur /login.
// Renvoie aussi le client Supabase, pour lire ensuite les données du membre.
// cache() : la page et son en-tête l'appellent tous les deux, mais pendant une même visite
// Supabase n'est interrogé qu'une fois.
export const requireUser = cache(async () => {
  // Attendre une vraie visite : la vérification n'est jamais préparée à l'avance.
  // Sans cette ligne, Next prépare la page pour la session et refuse le Date.now()
  // que Supabase utilise pour savoir si le badge de connexion a expiré.
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
});

// Comme requireUser, avec en plus le pseudo du membre (lu une seule fois par visite).
// username vaut null si le profil n'a pas pu être lu : profileError le signale.
export const requireProfile = cache(async () => {
  const { supabase, user } = await requireUser();

  // La RLS ne laisse lire que son propre profil
  const { data, error } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  const username: unknown = data?.username;

  return {
    supabase,
    user,
    username: typeof username === "string" ? username : null,
    profileError: error !== null,
  };
});
