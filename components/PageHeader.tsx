import type { ReactNode } from "react";
import AccountMenu from "@/components/AccountMenu";
import { requireProfile } from "@/lib/auth";

// En-tête commun des pages réservées : le titre de la page à gauche (children),
// l'accès au compte et la déconnexion à droite (maquettes 03 et 13).
// Le pseudo et l'email viennent du membre connecté, lus une seule fois par visite.
export default async function PageHeader({ children }: { children: ReactNode }) {
  const { user, username } = await requireProfile();

  return (
    <header className="mb-6 flex items-center justify-between gap-4">
      <div className="min-w-0 flex-1">{children}</div>
      <AccountMenu username={username} email={user.email ?? null} />
    </header>
  );
}
