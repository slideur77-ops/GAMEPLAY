import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Vérification côté serveur, à appeler en haut de chaque page réservée aux membres.
// getUser() demande au serveur de Supabase qui est connecté : un faux cookie ne passe pas.
// Si personne n'est connecté, on part sur /login.
// Renvoie aussi le client Supabase, pour lire ensuite les données du membre.
export async function requireUser() {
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
}
