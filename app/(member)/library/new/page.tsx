import type { Metadata } from "next";
import AddGameForm from "@/components/AddGameForm";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Ajouter un jeu",
};

// Formulaire d'ajout d'un jeu (DESIGN.md, Ajouter un jeu ; maquettes desktop-04 et mobile-04) :
// 3 étapes numérotées dans une carte (AddGameForm), bouton fixé en bas de l'écran sur mobile.
// Une fois le jeu enregistré, l'action renvoie vers /library.
export default async function NewGamePage() {
  // Réservé aux membres : sinon, renvoi vers /login
  await requireUser();

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        {/* Pas de bouton « Ajouter un jeu » dans l'en-tête : on est déjà sur l'ajout */}
        <PageHeader
          backLink={{ href: "/library", label: "Revenir à la bibliothèque" }}
          eyebrow="Bibliothèque"
          title="Ajouter un jeu"
          showAddGame={false}
        />

        <AddGameForm />
      </div>
    </main>
  );
}
