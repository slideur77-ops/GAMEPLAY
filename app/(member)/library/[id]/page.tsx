import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DeleteGameButton from "@/components/DeleteGameButton";
import EditGameForm from "@/components/EditGameForm";
import ErrorState from "@/components/ErrorState";
import GameBanner from "@/components/GameBanner";
import GameInfo from "@/components/GameInfo";
import GamePlatforms from "@/components/GamePlatforms";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { DEFAULT_THEME, PLATFORM_LABELS } from "@/lib/constants";
import { getLibraryEntry } from "@/lib/library";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Fiche du jeu",
};

// Formulaire « Mon avancement » : le cœur du bandeau et le bouton de la barre mobile s'y relient
const EDIT_FORM_ID = "edit-game-form";

const BACK_LINK = { href: "/library", label: "Revenir à la bibliothèque" };

// Fiche d'un jeu (DESIGN.md, Fiche ; maquettes desktop-03, mobile-03, sans-image-03 et etat-07) :
// voir, modifier ou supprimer une ligne de Ma bibliothèque.
// [id] est l'identifiant de la ligne (un jeu sur une plateforme), pas celui du jeu.
// États : chargement (loading.tsx), introuvable (not-found.tsx), erreur (ErrorState), le jeu.
// La page prend le thème du jeu (colonne games.theme, « bleu » aujourd'hui pour tous) :
// fond teinté, bandeau, boutons. L'en-tête garde le bleu de l'appli (data-theme bleu).
// Mobile : pas d'en-tête de page (le retour est sur le bandeau) ; barre d'action fixe en bas avec la
// poubelle ; « Mes plateformes » et « Infos » sous « Mon avancement ».
// Desktop (R5) : bandeau pleine largeur avec la bannière du jeu ; dessous, une grille sans trou :
// « Mon avancement » à gauche (avec le lien discret « Supprimer ce jeu » tout en bas) ; à droite, une
// colonne de même hauteur avec « Mes plateformes » (T6) puis « Infos », qui remplit le reste.
// La grande carte « Supprimer ce jeu » a disparu. Pas de « Couleur de la fiche » (Should).
export default async function GamePage({ params }: PageProps<"/library/[id]">) {
  // Réservé aux membres : sinon, renvoi vers /login
  const { supabase, user } = await requireUser();
  const { id } = await params;

  // Adresse mal formée (ex. /library/abc) : introuvable, sans interroger la base
  if (!isUuid(id)) notFound();

  // Ligne inexistante OU ligne d'un autre joueur : la même page « introuvable »,
  // on ne révèle jamais ce qu'il y a dans la bibliothèque d'un autre
  const entry = await getLibraryEntry(supabase, user.id, id);
  if (entry === "not_found") notFound();

  // Erreur de lecture : l'en-tête reste visible partout (retour à la bibliothèque), dans le thème bleu
  if (entry === "error") {
    return (
      <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
          <PageHeader backLink={BACK_LINK} eyebrow="Bibliothèque" title="Fiche du jeu" />
          <ErrorState
            title="Impossible de charger ce jeu"
            description="La connexion au serveur a échoué. Ton jeu n'est pas perdu : vérifie ta connexion puis réessaie."
          />
        </div>
      </main>
    );
  }

  const deleteProps = {
    entryId: entry.id,
    gameName: entry.name,
    platformLabel: PLATFORM_LABELS[entry.platform],
    theme: entry.theme,
  };

  return (
    <main
      data-theme={entry.theme}
      className="relative flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8"
    >
      {/* Fond teinté de la couleur du jeu, en haut de la fiche (DESIGN.md) ; décoratif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-linear-to-b from-accent-tint to-background"
      />

      {/* Desktop seulement. « Fiche du jeu » n'est pas le h1 : c'est le nom du jeu, dans le bandeau. */}
      <div data-theme={DEFAULT_THEME} className="relative mx-auto hidden w-full max-w-page lg:block">
        <PageHeader backLink={BACK_LINK} eyebrow="Bibliothèque" title="Fiche du jeu" titleAs="p" showAddGame={false} />
      </div>

      {/* Bandeau pleine largeur : il sort de la marge de la page pour toucher les bords */}
      <GameBanner entry={entry} formId={EDIT_FORM_ID} />

      <div className="relative mx-auto flex w-full max-w-page flex-1 flex-col">
        {/* Grille sans trou : les deux colonnes ont la même hauteur (items-stretch) */}
        <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
          <div className="lg:col-span-2">
            <EditGameForm
              entry={entry}
              formId={EDIT_FORM_ID}
              deleteButton={<DeleteGameButton {...deleteProps} variant="icon" />}
              deleteLink={<DeleteGameButton {...deleteProps} variant="link" />}
            />
          </div>

          <div className="flex flex-col gap-4 lg:gap-6">
            <GamePlatforms
              currentEntryId={entry.id}
              gameName={entry.name}
              genre={entry.genre}
              platforms={entry.platforms}
            />
            <GameInfo entry={entry} className="flex-1" />
          </div>
        </div>
      </div>
    </main>
  );
}
