import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Proxy de Next 16 (ancien « middleware ») : il tourne avant chaque page.
// Il renouvelle la session Supabase et renvoie vers /login ou /dashboard (voir lib/supabase/proxy.ts).
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Toutes les adresses, sauf les fichiers de Next et les images
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
