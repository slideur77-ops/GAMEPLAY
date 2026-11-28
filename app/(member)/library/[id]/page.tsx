import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DeleteGameButton from "@/components/DeleteGameButton";
import EditGameForm from "@/components/EditGameForm";
import ErrorState from "@/components/ErrorState";
import GameBanner from "@/components/GameBanner";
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
// Mobile : pas d'en-tête de page (le retour est sur le bandeau) ; barre d'action fixe en bas ;
// « Mes plateformes » sous « Mon avancement ».
// Desktop : « Mon avancement » à gauche ; à droite, « Mes plateformes » (T6) puis « Supprimer ce jeu ».
// Pas de « Couleur de la fiche » (Should).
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

      <div className="relative mx-auto flex w-full max-w-page flex-1 flex-col">
        {/* Desktop seulement. « Fiche du jeu » n'est pas le h1 : c'est le nom du jeu, dans le bandeau. */}
        <div data-theme={DEFAULT_THEME} className="hidden lg:block">
          <PageHeader backLink={BACK_LINK} eyebrow="Bibliothèque" title="Fiche du jeu" titleAs="p" />
        </div>

        <GameBanner entry={entry} formId={EDIT_FORM_ID} />

        <div className="mt-4 grid items-start gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <EditGameForm
              entry={entry}
              formId={EDIT_FORM_ID}
              deleteButton={<DeleteGameButton {...deleteProps} variant="icon" />}
            />
          </div>

          <div className="flex flex-col gap-4">
            <GamePlatforms
              currentEntryId={entry.id}
              gameName={entry.name}
              genre={entry.genre}
              platforms={entry.platforms}
            />

            {/* Desktop : carte « Supprimer ce jeu » (sur mobile, la poubelle est dans la barre d'action) */}
            <section
              aria-labelledby="delete-game-title"
              className="hidden gap-4 rounded-lg border border-danger-text/30 bg-surface p-5 shadow-card lg:flex lg:flex-col lg:items-start xl:flex-row xl:items-center xl:justify-between"
            >
              <div>
                <h2 id="delete-game-title" className="text-base font-semibold text-foreground">
                  Supprimer ce jeu
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">Une confirmation est demandée.</p>
              </div>
              <DeleteGameButton {...deleteProps} variant="button" />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
