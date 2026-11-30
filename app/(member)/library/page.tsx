import type { Metadata } from "next";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import { LibraryIcon } from "@/components/icons";
import LibraryBrowser from "@/components/LibraryBrowser";
import PageHeader from "@/components/PageHeader";
import Toast from "@/components/Toast";
import { requireUser } from "@/lib/auth";
import { PLATFORM_LABELS, STATUS_LABELS } from "@/lib/constants";
import { formatGameCount, formatHours } from "@/lib/format";
import { sumHours } from "@/lib/games";
import { getLibraryGames } from "@/lib/library";
import type { LibraryGame } from "@/lib/types";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Bibliothèque",
};

// Petit titre de l'en-tête (maquettes desktop-02, etat-02 et etat-05) :
// « 6 jeux · 1 405 h de jeu », « 0 jeu » si la bibliothèque est vide,
// « Bibliothèque indisponible » si la lecture a échoué.
// Calculé à partir des jeux déjà chargés : un jeu compte pour 1, même sur plusieurs plateformes
// (Minecraft sur PC et sur Switch = 1 jeu), comme les tuiles et le tableau de bord.
function getEyebrow(games: LibraryGame[] | null) {
  if (games === null) return "Bibliothèque indisponible";

  const count = formatGameCount(games.length);
  if (games.length === 0) return count;

  return `${count} · ${formatHours(sumHours(games))} de jeu`;
}

// Les états de la liste (DESIGN.md) ; le chargement est dans loading.tsx.
// games vaut null si Supabase n'a pas pu lire la bibliothèque.
function LibraryContent({ games }: { games: LibraryGame[] | null }) {
  // Erreur : message rassurant, « Réessayer » et « Retour au tableau de bord » (maquette etat-05)
  if (games === null) {
    return (
      <ErrorState
        title="Impossible de charger tes jeux"
        description="La connexion au serveur a échoué. Tes jeux ne sont pas perdus : vérifie ta connexion puis réessaie."
      />
    );
  }

  // Vide : aucun jeu pour l'instant. Textes de DESIGN.md (décision de T4).
  if (games.length === 0) {
    return (
      <EmptyState
        icon={<LibraryIcon className="size-7" />}
        title="Ta bibliothèque est vide"
        description="Ajoute ton premier jeu pour commencer."
        action={{ href: "/library/new", label: "Ajouter mon premier jeu" }}
      />
    );
  }

  // Succès : barre de filtres (recherche, pastilles de statut, menu des plateformes) et jaquettes (T7, R5).
  // Les critères sont lus dans l'adresse (/library?q=…&status=…&platform=…) par LibraryBrowser.
  return <LibraryBrowser games={games} />;
}

export default async function LibraryPage({ searchParams }: PageProps<"/library">) {
  // Réservé aux membres : sinon, renvoi vers /login
  const { supabase, user } = await requireUser();
  const [games, { saved }] = await Promise.all([getLibraryGames(supabase, user.id), searchParams]);

  // Message « Modifications enregistrées » après « Enregistrer » sur une fiche (?saved=<id>).
  // Seulement si cette ligne est dans un de mes jeux ; ce qui est affiché vient toujours des jeux
  // chargés, jamais de l'adresse. Le message reprend la plateforme enregistrée (nom, plateforme,
  // heures et statut de cette plateforme) : la jaquette, elle, additionne les heures de toutes.
  const savedEntry =
    games !== null && isUuid(saved)
      ? games.flatMap((game) => game.entries).find((entry) => entry.id === saved)
      : undefined;

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        {/* Pas de barre de recherche dans l'en-tête : « Filtrer par nom… » fait déjà ce travail */}
        <PageHeader eyebrow={getEyebrow(games)} title="Bibliothèque" showSearch={false} />

        <LibraryContent games={games} />
      </div>

      {savedEntry && (
        <Toast
          title="Modifications enregistrées"
          description={`${savedEntry.name} · ${PLATFORM_LABELS[savedEntry.platform]} · ${formatHours(savedEntry.hoursPlayed)} · ${STATUS_LABELS[savedEntry.status]}`}
          clearSearchParam="saved"
        />
      )}
    </main>
  );
}
