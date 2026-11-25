import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client Supabase pour le serveur (composants serveur, Server Actions, Route Handlers).
// Il lit la session dans les cookies. Il faut en créer un nouveau à chaque requête.
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Variables Supabase manquantes : copie .env.example en .env.local et remplis-le.",
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Un composant serveur n'a pas le droit d'écrire des cookies.
          // Le proxy (ticket T2) se chargera de rafraîchir la session.
        }
      },
    },
  });
}
