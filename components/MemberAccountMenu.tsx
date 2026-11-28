import AccountMenu, { type AccountMenuPlacement } from "@/components/AccountMenu";
import { requireProfile } from "@/lib/auth";

// Avatar et menu du compte du membre connecté (pseudo, email, déconnexion).
// Composant serveur : il lit qui est connecté. Utilisé à deux endroits :
// - en bas de la barre d'icônes (desktop), depuis app/(member)/layout.tsx ;
// - dans l'en-tête de page (mobile), depuis PageHeader.
// requireProfile est mis en cache : pendant une même visite, Supabase n'est interrogé qu'une fois.
export default async function MemberAccountMenu({
  placement,
}: {
  placement: AccountMenuPlacement;
}) {
  const { user, username } = await requireProfile();

  return <AccountMenu placement={placement} username={username} email={user.email ?? null} />;
}
