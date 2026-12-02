import { Suspense, type ReactNode } from "react";
import { AccountAvatarPlaceholder } from "@/components/AccountMenu";
import MemberAccountMenu from "@/components/MemberAccountMenu";
import MemberNav, { MemberNavBars } from "@/components/MemberNav";
import SearchShortcut from "@/components/SearchShortcut";

// Cadre commun des pages réservées (/dashboard, /library…).
// Les parenthèses de (member) regroupent ces pages sans changer leur adresse.
// La navigation ne lit aucune donnée du membre : Next la prépare à l'avance, elle s'affiche
// tout de suite et reste en place quand on change de page.
// Seul l'avatar du bas de la barre d'icônes lit qui est connecté : il a son propre Suspense,
// avec un rond gris à sa place en attendant (rien ne bouge quand il arrive).
// Chaque page vérifie elle-même qui est connecté (requireUser ou requireProfile).
// R15 (F52) : la touche « / » met le curseur dans la recherche de la page (SearchShortcut).
export default function MemberLayout({ children }: { children: ReactNode }) {
  const account = (
    <Suspense fallback={<AccountAvatarPlaceholder />}>
      <MemberAccountMenu placement="sidebar" />
    </Suspense>
  );

  return (
    <>
      {/* Suspense : nécessaire dès qu'une adresse a une partie variable (/library/[id]).
          Tant que la page n'est pas connue, la navigation s'affiche sans élément actif. */}
      <Suspense
        fallback={<MemberNavBars currentPath={null} account={<AccountAvatarPlaceholder />} />}
      >
        <MemberNav account={account} />
      </Suspense>
      <SearchShortcut />

      {/* Place laissée à la barre du bas (mobile, 80 px, plus le + surélevé)
          ou à la barre d'icônes (desktop, 80 px) */}
      <div className="flex w-full flex-1 flex-col pb-24 lg:pb-0 lg:pl-20">{children}</div>
    </>
  );
}
