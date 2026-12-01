import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages réservées aux membres, et pages réservées aux visiteurs non connectés.
// L'accueil (/) est aussi pour les visiteurs : un membre connecté part sur /dashboard
// (parcours de PROJECT.md).
const MEMBER_ROUTES = ["/dashboard", "/discover", "/library"];
const GUEST_ROUTES = ["/login", "/signup"];

function matchesRoute(pathname: string, routes: string[]) {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

type CookieToSet = { name: string; value: string; options: CookieOptions };

// Client Supabase du proxy (proxy.ts) : il tourne avant chaque page.
// 1. Il renouvelle la session si le badge de connexion a expiré.
// 2. Il fait un premier tri rapide (getClaims). La vraie vérification se fait
//    ensuite dans chaque page réservée, avec getUser() (voir lib/auth.ts).
export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Variables Supabase manquantes : copie .env.example en .env.local et remplis-le.",
    );
  }

  // Cookies et en-têtes que Supabase demande d'écrire (session renouvelée ou effacée)
  const cookiesToWrite: CookieToSet[] = [];
  const headersToWrite: Record<string, string> = {};

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // Mis sur la requête : la page qui suit voit tout de suite la session à jour
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        cookiesToWrite.push(...cookiesToSet);
        Object.assign(headersToWrite, headers);
      },
    },
  });

  // Ne rien ajouter entre createServerClient et getClaims : c'est cet appel qui renouvelle la session.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  let response: NextResponse;
  if (!isSignedIn && matchesRoute(pathname, MEMBER_ROUTES)) {
    response = NextResponse.redirect(new URL("/login", request.url));
  } else if (
    isSignedIn &&
    (pathname === "/" || matchesRoute(pathname, GUEST_ROUTES))
  ) {
    response = NextResponse.redirect(new URL("/dashboard", request.url));
  } else {
    response = NextResponse.next({ request });
  }

  // Le navigateur reçoit la session à jour, même en cas de redirection
  cookiesToWrite.forEach(({ name, value, options }) =>
    response.cookies.set(name, value, options),
  );
  Object.entries(headersToWrite).forEach(([key, value]) =>
    response.headers.set(key, value),
  );

  return response;
}
