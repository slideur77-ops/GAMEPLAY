import type { Metadata } from "next";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import GameCard from "@/components/GameCard";
import { LibraryIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { getLibraryEntries } from "@/lib/library";
import type { LibraryEntry } from "@/lib/types";

export const metadata: Metadata = {
  title: "Bibliothèque",
};

// Les états de la liste (DESIGN.md) ; le chargement est dans loading.tsx.
// entries vaut null si Supabase n'a pas pu lire la bibliothèque.
function LibraryContent({ entries }: { entries: LibraryEntry[] | null }) {
  // Erreur : message et bouton « Réessayer » (maquette 09)
  if (entries === null) {
    return (
      <ErrorState
        title="Impossible de charger tes jeux"
        description="Vérifie ta connexion, puis réessaie."
      />
    );
  }

  // Vide : aucun jeu pour l'instant (maquette 07)
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<LibraryIcon className="size-12" />}
        title="Ta bibliothèque est vide"
        description="Ajoute ton premier jeu pour commencer."
        action={{ href: "/library/new", label: "Ajouter mon premier jeu" }}
      />
    );
  }

  // Succès : mes jeux, le plus récent en premier (maquettes 04 et 14)
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent lg:grid-cols-3 xl:grid-cols-4">
      {entries.map((entry) => (
        <li key={entry.id}>
          <GameCard game={entry} />
        </li>
      ))}
    </ul>
  );
}

export default async function LibraryPage() {
  // Réservé aux membres : sinon, renvoi vers /login
  const { supabase, user } = await requireUser();
  const entries = await getLibraryEntries(supabase, user.id);
  const count = entries?.length ?? 0;

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        {/* Le nombre de jeux, en petit titre, n'apparaît que s'il y en a */}
        <PageHeader
          eyebrow={count > 0 ? `${count} ${count > 1 ? "jeux" : "jeu"}` : undefined}
          title="Bibliothèque"
        />

        <LibraryContent entries={entries} />
      </div>
    </main>
  );
}
