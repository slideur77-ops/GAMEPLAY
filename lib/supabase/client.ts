import { createBrowserClient } from "@supabase/ssr";

// Client Supabase pour les composants qui tournent dans le navigateur ("use client").
// Il n'utilise que l'adresse du projet et la clé publique : c'est la RLS qui protège les données.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Variables Supabase manquantes : copie .env.example en .env.local et remplis-le.",
    );
  }

  return createBrowserClient(url, publishableKey);
}
