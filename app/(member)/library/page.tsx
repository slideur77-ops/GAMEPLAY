import type { Metadata } from "next";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import GameCard from "@/components/GameCard";
import { LibraryIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import Toast from "@/components/Toast";
import { requireUser } from "@/lib/auth";
import { STATUS_LABELS } from "@/lib/constants";
import { getLibraryEntries } from "@/lib/library";
import type { LibraryEntry } from "@/lib/types";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Bibliothèque",
};

// Heures avec une espace fine entre les milliers (DESIGN.md) : « 1 405 h »
const hoursFormatter = new Intl.NumberFormat("fr-FR");

function formatHours(hours: number) {
  return `${hoursFormatter.format(hours)} h`;
}

// Petit titre de l'en-tête (maquettes desktop-02, etat-02 et etat-05) :
// « 6 jeux · 1 405 h de jeu », « 0 jeu » si la bibliothèque est vide,
// « Bibliothèque indisponible » si la lecture a échoué.
// Calculé à partir de la liste déjà chargée. Un « jeu » = une carte = un jeu sur une plateforme
// (décision de T6) : Minecraft sur PC et sur Switch compte pour 2, partout dans l'appli.
function getEyebrow(entries: LibraryEntry[] | null) {
  if (entries === null) return "Bibliothèque indisponible";

  const count = entries.length;
  const games = `${count} ${count > 1 ? "jeux" : "jeu"}`;
  if (count === 0) return games;

  const totalHours = entries.reduce((sum, entry) => sum + entry.hoursPlayed, 0);
  return `${games} · ${formatHours(totalHours)} de jeu`;
}

// Les états de la liste (DESIGN.md) ; le chargement est dans loading.tsx.
// entries vaut null si Supabase n'a pas pu lire la bibliothèque.
function LibraryContent({ entries }: { entries: LibraryEntry[] | null }) {
  // Erreur : message rassurant, « Réessayer » et « Retour au tableau de bord » (maquette etat-05)
  if (entries === null) {
    return (
      <ErrorState
        title="Impossible de charger tes jeux"
        description="La connexion au serveur a échoué. Tes jeux ne sont pas perdus : vérifie ta connexion puis réessaie."
      />
    );
  }

  // Vide : aucun jeu pour l'instant. Textes de DESIGN.md (décision de T4).
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<LibraryIcon className="size-7" />}
        title="Ta bibliothèque est vide"
        description="Ajoute ton premier jeu pour commencer."
        action={{ href: "/library/new", label: "Ajouter mon premier jeu" }}
      />
    );
  }

  // Succès : mes jeux en jaquettes, le plus récent en premier.
  // 2 colonnes, 3 à partir de 768 px, 4 à partir de 1024 px, 6 à partir de 1280 px (DESIGN.md).
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {entries.map((entry) => (
        <li key={entry.id}>
          <GameCard game={entry} />
        </li>
      ))}
    </ul>
  );
}

export default async function LibraryPage({ searchParams }: PageProps<"/library">) {
  // Réservé aux membres : sinon, renvoi vers /login
  const { supabase, user } = await requireUser();
  const [entries, { saved }] = await Promise.all([
    getLibraryEntries(supabase, user.id),
    searchParams,
  ]);

  // Message « Modifications enregistrées » après « Enregistrer » sur une fiche (?saved=<id>).
  // Seulement si cette ligne est dans ma liste ; le nom affiché vient toujours de la liste chargée,
  // jamais de l'adresse.
  const savedEntry =
    entries !== null && isUuid(saved) ? entries.find((entry) => entry.id === saved) : undefined;

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        <PageHeader eyebrow={getEyebrow(entries)} title="Bibliothèque" />

        <LibraryContent entries={entries} />
      </div>

      {savedEntry && (
        <Toast
          title="Modifications enregistrées"
          description={`${savedEntry.name} · ${formatHours(savedEntry.hoursPlayed)} · ${STATUS_LABELS[savedEntry.status]}`}
          clearSearchParam="saved"
        />
      )}
    </main>
  );
}
