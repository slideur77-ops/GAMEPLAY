import type { Metadata } from "next";
import Link from "next/link";
import AddGameForm from "@/components/AddGameForm";
import { CloseIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Ajouter un jeu",
};

// Formulaire d'ajout d'un jeu (maquette 05) : une colonne, 480 px maximum (DESIGN.md).
// Une fois le jeu enregistré, l'action renvoie vers /library.
export default async function NewGamePage() {
  // Réservé aux membres : sinon, renvoi vers /login
  await requireUser();

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        <PageHeader>
          <div className="flex items-center gap-2">
            {/* La croix ferme le formulaire ; -ml aligne l'icône sur la marge de la page */}
            <Link
              href="/library"
              aria-label="Fermer et revenir à la bibliothèque"
              className="-ml-2.5 flex size-11 shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            >
              <CloseIcon className="size-6" />
            </Link>
            {/* 24 px comme sur la maquette : la croix, le titre et l'avatar tiennent sur une ligne à 375 px */}
            <h1 className="truncate text-2xl font-semibold text-foreground">Ajouter un jeu</h1>
          </div>
        </PageHeader>

        <AddGameForm />
      </div>
    </main>
  );
}
