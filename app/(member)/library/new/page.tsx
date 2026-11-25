import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Ajouter un jeu",
};

// Page provisoire : le bouton + de la navigation y mène déjà.
// Le formulaire d'ajout arrive avec T4, qui remplacera ce contenu.
export default async function NewGamePage() {
  // Réservé aux membres : sinon, renvoi vers /login
  await requireUser();

  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-page">
        <PageHeader>
          <h1 className="text-3xl font-semibold text-foreground">Ajouter un jeu</h1>
        </PageHeader>

        <section className="max-w-form rounded-lg border border-border bg-surface p-6">
          <p className="text-base text-foreground">Le formulaire d&apos;ajout arrive bientôt.</p>
          <Link
            href="/library"
            className="mt-2 inline-flex min-h-11 items-center rounded-sm text-base font-semibold text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            Retour à la bibliothèque
          </Link>
        </section>
      </div>
    </main>
  );
}
