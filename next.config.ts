import type { NextConfig } from "next";

// En-têtes de sécurité envoyés avec chaque réponse (audit de sécurité du 29/11/2026).
// - Content-Security-Policy « frame-ancestors 'none' » et X-Frame-Options : aucun autre site ne peut
//   afficher l'appli dans un cadre (protection contre le clickjacking, par ex. sur « Supprimer ce jeu »).
//   La CSP ne contient que frame-ancestors : scripts, polices (next/font, servies par l'appli)
//   et requêtes vers Supabase ne sont pas limités.
// - X-Content-Type-Options : le navigateur ne devine jamais le type d'un fichier.
// - Referrer-Policy : un autre site ne reçoit que l'origine (https://…), jamais l'adresse complète.
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  /* config options here */
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
