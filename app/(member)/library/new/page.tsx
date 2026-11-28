import type { Metadata } from "next";
import AddGameForm from "@/components/AddGameForm";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { GAME_NAME_MAX_LENGTH } from "@/lib/constants";
import { countCharacters, isGenre } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Ajouter un jeu",
};

// Nom prérempli depuis l'adresse (?name=…) : seulement un texte qui respecte la règle du nom
// (100 caractères maximum). Sinon, le champ reste vide.
function readDefaultName(value: string | string[] | undefined): string {
  if (typeof value !== "string") return "";
  const name = value.trim();
  return countCharacters(name) <= GAME_NAME_MAX_LENGTH ? name : "";
}

// Formulaire d'ajout d'un jeu (DESIGN.md, Ajouter un jeu ; maquettes desktop-04 et mobile-04) :
// 3 étapes numérotées dans une carte (AddGameForm), bouton fixé en bas de l'écran sur mobile.
// Une fois le jeu enregistré, l'action renvoie vers /library.
// T6 : ?name=…&genre=… préremplit le nom et le genre (bouton « Ajouter une plateforme » de la fiche).
// Ces valeurs viennent de l'adresse : elles sont vérifiées ici (genre de la liste fixe), puis revérifiées
// par le formulaire et par le serveur à l'envoi, comme une saisie à la main.
export default async function NewGamePage({ searchParams }: PageProps<"/library/new">) {
  // Réservé aux membres : sinon, renvoi vers /login
  await requireUser();
  const { name, genre } = await searchParams;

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

        <AddGameForm
          defaultName={readDefaultName(name)}
          defaultGenre={isGenre(genre) ? genre : undefined}
        />
      </div>
    </main>
  );
}
