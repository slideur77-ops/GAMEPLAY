import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import { signOut } from "@/lib/actions/auth";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

// Page simple pour T2 : elle prouve que le profil existe (pseudo) et permet de se déconnecter.
// Le vrai tableau de bord arrive avec T8.
export default async function DashboardPage() {
  const { supabase, user } = await requireUser();

  // La RLS ne laisse lire que son propre profil
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  const username: unknown = profile?.username;

  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-page">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold text-foreground">
            {typeof username === "string" ? `Bonjour, ${username}` : "Bonjour"}
          </h1>
          <form action={signOut}>
            <Button type="submit" variant="secondary">
              Se déconnecter
            </Button>
          </form>
        </header>

        {error ? (
          <p role="alert" className="mt-4 text-base text-danger-text">
            Impossible de charger ton profil. Recharge la page pour réessayer.
          </p>
        ) : (
          <p className="mt-4 text-base text-muted-foreground">
            Ton tableau de bord arrive bientôt.
          </p>
        )}
      </div>
    </main>
  );
}
