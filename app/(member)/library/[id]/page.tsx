import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import DeleteGameButton from "@/components/DeleteGameButton";
import EditGameForm from "@/components/EditGameForm";
import FaceitCard, { FaceitCardSkeleton } from "@/components/FaceitCard";
import ErrorState from "@/components/ErrorState";
import GameBanner from "@/components/GameBanner";
import GameEditDraftProvider from "@/components/GameEditDraft";
import GameInfo from "@/components/GameInfo";
import { HERO_HEADER_CLASSES, HERO_OVERLAP_CLASSES } from "@/components/HeroBanner";
import GamePlatforms from "@/components/GamePlatforms";
import PageHeader from "@/components/PageHeader";
import SteamReviewsCard, { SteamReviewsSkeleton } from "@/components/SteamReviewsCard";
import ThemeBackdrop from "@/components/ThemeBackdrop";
import { requireUser } from "@/lib/auth";
import { PLATFORM_LABELS } from "@/lib/constants";
import { isCounterStrike } from "@/lib/games";
import { getLibraryEntry } from "@/lib/library";
import { themeScopeProps } from "@/lib/theme-scope";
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
// La page prend le thème du jeu (colonne games.theme ; R6 : tiré de l'image ou « Couleur de la fiche ») :
// toute la page, en-tête compris (petit titre, retour, recherche), fond teinté, bandeau, Enregistrer,
// pastille et plateforme choisies, focus. Seule la barre de navigation de l'appli, hors de main, reste bleue.
// Mobile : pas d'en-tête de page (le retour est sur le bandeau) ; barre d'action fixe en bas avec la
// poubelle ; « Mes plateformes » et « Infos » sous « Mon avancement ».
// Desktop (R5) : bandeau pleine largeur avec la bannière du jeu ; dessous, une grille sans trou :
// « Mon avancement » à gauche (avec le lien discret « Supprimer ce jeu » tout en bas) ; à droite, une
// colonne de même hauteur avec « Mes plateformes » (T6) puis « Infos », qui remplit le reste.
// La grande carte « Supprimer ce jeu » a disparu. « Couleur de la fiche » est dans « Infos » (R6).
// R6 : pleine largeur (marge de page seulement). À partir de 1600 px, 3 colonnes de même hauteur :
// « Mon avancement », « Mes plateformes », « Infos » (la colonne de droite se défait : display contents).
// R15 : le bandeau (cœur, bloc de chiffres) et « Mon avancement » partagent le brouillon de la fiche
// (GameEditDraftProvider) : « Modifications non enregistrées », confirmation avant de quitter, Ctrl+Entrée.
// key : si la ligne a été modifiée ailleurs (updatedAt change), le brouillon repart des valeurs enregistrées.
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
      <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10">
        <div className="flex w-full flex-1 flex-col">
          <PageHeader backLink={BACK_LINK} title="Fiche du jeu" />
          <ErrorState
            title="Impossible de charger ce jeu"
            description="La connexion au serveur a échoué. Ton jeu n'est pas perdu : vérifie ta connexion puis réessaie."
          />
        </div>
      </main>
    );
  }

  const showFaceit = isCounterStrike(entry);
  const reviewsSpan = showFaceit ? "lg:col-span-2" : "lg:col-span-3";

  const deleteProps = {
    entryId: entry.id,
    gameName: entry.name,
    platformLabel: PLATFORM_LABELS[entry.platform],
    theme: entry.theme,
    themeHue: entry.themeHue,
    themeIntensity: entry.themeIntensity,
  };

  return (
    <main
      {...themeScopeProps(entry.theme, entry.themeHue, entry.themeIntensity)}
      className="tinted-page relative flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10"
    >
      {/* Fond teinté de la couleur du jeu (DESIGN.md) : uni derrière l'en-tête et le bandeau, puis un
          long dégradé vers le fond de la page (R11). R14 (tinted-page) : les cartes de la fiche sont
          sur frame-tint, les champs sur accent-tint, le texte secondaire en frame-muted. */}
      <ThemeBackdrop />

      {/* Desktop seulement. « Fiche du jeu » n'est pas le h1 : c'est le nom du jeu, dans le bandeau. */}
      <div className={HERO_HEADER_CLASSES}>
        <PageHeader backLink={BACK_LINK} title="Fiche du jeu" titleAs="p" showAddGame={false} />
      </div>

      <GameEditDraftProvider
        key={`${entry.id}-${entry.updatedAt}`}
        formId={EDIT_FORM_ID}
        gameName={entry.name}
        theme={entry.theme}
        themeHue={entry.themeHue}
        themeIntensity={entry.themeIntensity}
        initial={{
          status: entry.status,
          hours: String(entry.hoursPlayed),
          rating: entry.rating ?? 0,
          review: entry.review ?? "",
          favorite: entry.isFavorite,
        }}
      >
        {/* Bandeau pleine largeur : il sort de la marge de la page pour toucher les bords */}
        <GameBanner entry={entry} />

        <div className="relative flex w-full flex-1 flex-col">
          {/* Grille sans trou : les colonnes ont la même hauteur (items-stretch) ; 3 à partir de 1600 px.
              Sur desktop, elle chevauche le bas du bandeau (R11) */}
          <div
            className={`${HERO_OVERLAP_CLASSES} grid gap-4 lg:grid-cols-3 lg:gap-6 3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]`}
          >
            <div className="lg:col-span-2 3xl:col-span-1">
              <EditGameForm
                entry={entry}
                formId={EDIT_FORM_ID}
                deleteButton={<DeleteGameButton {...deleteProps} variant="icon" />}
                deleteLink={<DeleteGameButton {...deleteProps} variant="link" />}
              />
            </div>

            <div className="flex flex-col gap-4 lg:gap-6 3xl:contents">
              <GamePlatforms
                currentEntryId={entry.id}
                gameName={entry.name}
                genre={entry.genre}
                platforms={entry.platforms}
              />
              <GameInfo entry={entry} className="flex-1" />
            </div>
          </div>

          {/* Sous la grille, chargées à part (Suspense) : la fiche s'affiche sans les attendre, et reste
              utilisable si Steam ou Faceit ne répondent pas.
              - R10 : « Mes stats Faceit », sur la fiche de CS2 seulement (1 colonne sur desktop) ;
              - R9 : avis publics de Steam, si le jeu a un identifiant Steam (le reste de la largeur). */}
          {(showFaceit || entry.steamAppId !== null) && (
            <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:items-start lg:gap-6">
              {showFaceit && (
                <Suspense fallback={<FaceitCardSkeleton />}>
                  <FaceitCard theme={entry.theme} themeHue={entry.themeHue} themeIntensity={entry.themeIntensity} />
                </Suspense>
              )}
              {entry.steamAppId !== null && (
                <Suspense fallback={<SteamReviewsSkeleton className={reviewsSpan} />}>
                  <SteamReviewsCard steamAppId={entry.steamAppId} className={reviewsSpan} />
                </Suspense>
              )}
            </div>
          )}
        </div>
      </GameEditDraftProvider>
    </main>
  );
}
