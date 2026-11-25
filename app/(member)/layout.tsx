import { Suspense, type ReactNode } from "react";
import MemberNav, { MemberNavBars } from "@/components/MemberNav";

// Cadre commun des pages réservées (/dashboard, /library…).
// Les parenthèses de (member) regroupent ces pages sans changer leur adresse.
// La navigation ne lit aucune donnée du membre : Next la prépare à l'avance, elle s'affiche
// tout de suite et reste en place quand on change de page.
// Chaque page vérifie elle-même qui est connecté (requireUser ou requireProfile).
export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Suspense : nécessaire dès qu'une adresse aura une partie variable (/library/[id], T5).
          Tant que la page n'est pas connue, la navigation s'affiche sans élément actif. */}
      <Suspense fallback={<MemberNavBars currentPath={null} />}>
        <MemberNav />
      </Suspense>

      {/* Place laissée à la barre du bas (mobile, 80 px) ou à la barre de gauche (desktop, 80 px) */}
      <div className="flex w-full flex-1 flex-col pb-20 lg:pb-0 lg:pl-20">{children}</div>
    </>
  );
}
