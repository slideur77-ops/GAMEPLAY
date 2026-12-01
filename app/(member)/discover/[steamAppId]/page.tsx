import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CatalogGameBanner from "@/components/CatalogGameBanner";
import CatalogGameInfo from "@/components/CatalogGameInfo";
import DetectedThemeScope from "@/components/DetectedThemeScope";
import ErrorState from "@/components/ErrorState";
import PageHeader from "@/components/PageHeader";
import SteamReviewsCard, { SteamReviewsSkeleton } from "@/components/SteamReviewsCard";
import { requireUser } from "@/lib/auth";
import { buildOwnedGames, findOwnedEntryId } from "@/lib/games";
import { getLibraryGames } from "@/lib/library";
import { getSteamAppDetails } from "@/lib/steam";
import type { SteamAppDetails } from "@/lib/types";
import { parseSteamAppId } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Jeu du catalogue",
};

const BACK_LINK = { href: "/discover", label: "Revenir à Découvrir" };
const PAGE_CLASSES = "relative flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10";

// Page d'un jeu du catalogue Steam (R9 ; DESIGN.md, Page d'un jeu du catalogue ; PROJECT.md, Should
// « recherche dans le catalogue Steam » et « avis Steam »). Réservée aux membres.
// Même construction que la fiche, en lecture : bannière en fondu, page au thème détecté de la jaquette
// (DetectedThemeScope, bleu en attendant), nom, date de sortie, développeur, genres Steam, plateformes
// Steam (Windows, macOS, Linux), description courte. Action principale : « Ajouter à ma bibliothèque »
// ou « Voir ma fiche ». Dessous : la carte « Avis Steam », chargée à part. Pas de prix, pas de lien
// d'achat ; rien n'est enregistré en base.
// États : chargement (loading.tsx), « Jeu introuvable » (not-found.tsx : identifiant mal formé ou
// inconnu de Steam), erreur (Steam ne répond pas).
export default async function CatalogGamePage({ params }: PageProps<"/discover/[steamAppId]">) {
  const { supabase, user } = await requireUser();
  const steamAppId = parseSteamAppId((await params).steamAppId);
  if (steamAppId === null) notFound();

  let game: SteamAppDetails | null;
  try {
    game = await getSteamAppDetails(steamAppId);
  } catch (error) {
    console.error("Jeu du catalogue indisponible :", error instanceof Error ? error.message : error);
    return (
      <main className={PAGE_CLASSES}>
        <PageHeader backLink={BACK_LINK} eyebrow="Catalogue Steam" title="Jeu du catalogue" showAddGame={false} />
        <ErrorState
          title="Impossible de charger ce jeu"
          description="Le catalogue de Steam ne répond pas. Réessaie dans un instant."
        />
      </main>
    );
  }
  if (game === null) notFound();

  // Je l'ai déjà ? (identifiant Steam, puis nom, comme Découvrir). Sans mes jeux, on propose l'ajout :
  // l'ajout retrouve de toute façon un jeu déjà présent (T6).
  const games = await getLibraryGames(supabase, user.id);
  const ownedEntryId = games ? findOwnedEntryId(game, buildOwnedGames(games)) : null;

  return (
    <DetectedThemeScope steamAppId={steamAppId} className={PAGE_CLASSES}>
      {/* Fond teinté de la couleur détectée, comme la fiche ; décoratif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[36rem] bg-linear-to-b from-accent-tint from-55% to-background lg:h-[52rem]"
      />
      <div className="relative w-full">
        {/* « Jeu du catalogue » n'est pas le h1 : c'est le nom du jeu, dans le bandeau */}
        <PageHeader backLink={BACK_LINK} eyebrow="Catalogue Steam" title="Jeu du catalogue" titleAs="p" showAddGame={false} />
      </div>

      <CatalogGameBanner game={game} ownedEntryId={ownedEntryId} />

      <div className="relative mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
        <CatalogGameInfo game={game} />

        <Suspense fallback={<SteamReviewsSkeleton className="lg:col-span-2" />}>
          <SteamReviewsCard steamAppId={steamAppId} className="lg:col-span-2" />
        </Suspense>
      </div>
      <p className="relative mt-10 text-xs text-subtle-foreground">Données : Steam</p>
    </DetectedThemeScope>
  );
}
