import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CatalogGameBanner from "@/components/CatalogGameBanner";
import CatalogGameInfo from "@/components/CatalogGameInfo";
import DetectedThemeScope from "@/components/DetectedThemeScope";
import ErrorState from "@/components/ErrorState";
import { HERO_HEADER_CLASSES, HERO_OVERLAP_CLASSES } from "@/components/HeroBanner";
import PageHeader from "@/components/PageHeader";
import SteamReviewsCard, { SteamReviewsSkeleton } from "@/components/SteamReviewsCard";
import ThemeBackdrop from "@/components/ThemeBackdrop";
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
// R11 : construite exactement comme la fiche (même en-tête, même bandeau HeroBanner, même fond
// ThemeBackdrop, grille qui chevauche le bas du bandeau).
// En lecture : bannière en fondu, page au thème détecté de la jaquette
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
        <PageHeader backLink={BACK_LINK} title="Jeu du catalogue" showAddGame={false} showSearch={false} />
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
    // R14 (tinted-page) : comme la fiche, les cartes de la page prennent la teinte du jeu
    <DetectedThemeScope steamAppId={steamAppId} className={`tinted-page ${PAGE_CLASSES}`}>
      {/* Fond teinté de la couleur détectée, exactement comme la fiche (R11) */}
      <ThemeBackdrop />
      {/* Desktop seulement, comme la fiche (sur mobile, le retour est sur le bandeau).
          « Jeu du catalogue » n'est pas le h1 : c'est le nom du jeu, dans le bandeau */}
      <div className={HERO_HEADER_CLASSES}>
        {/* R15 (F42) : pas de recherche de ma bibliothèque sur une page du catalogue Steam */}
        <PageHeader backLink={BACK_LINK} title="Jeu du catalogue" titleAs="p" showAddGame={false} showSearch={false} />
      </div>

      <CatalogGameBanner game={game} ownedEntryId={ownedEntryId} />

      {/* Grille sans trou, colonnes de même hauteur : « À propos » puis « Avis Steam », qui prend
          2 parts sur 3 à partir de 1280 px. Sur desktop, elle chevauche le bas du bandeau (R11) */}
      <div className={`${HERO_OVERLAP_CLASSES} relative grid gap-4 lg:gap-6 xl:grid-cols-3`}>
        <CatalogGameInfo game={game} />

        <Suspense fallback={<SteamReviewsSkeleton className="xl:col-span-2" />}>
          <SteamReviewsCard steamAppId={steamAppId} className="xl:col-span-2" />
        </Suspense>
      </div>
      <p className="relative mt-10 text-xs text-subtle-foreground">Données : Steam</p>
    </DetectedThemeScope>
  );
}
