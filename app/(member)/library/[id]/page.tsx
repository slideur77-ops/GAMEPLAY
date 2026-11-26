import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteGameButton from "@/components/DeleteGameButton";
import EditGameForm from "@/components/EditGameForm";
import ErrorState from "@/components/ErrorState";
import { ChevronLeftIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { PLATFORM_LABELS } from "@/lib/constants";
import { getLibraryEntry } from "@/lib/library";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Fiche du jeu",
};

// Fiche d'un jeu (maquettes 06 et 12) : voir, modifier ou supprimer une ligne de Ma bibliothèque.
// [id] est l'identifiant de la ligne (un jeu sur une plateforme), pas celui du jeu.
// États : chargement (loading.tsx), introuvable (not-found.tsx), erreur (ErrorState), le jeu.
// La fiche reste dans le thème bleu : la couleur par jeu est un Should de PROJECT.md.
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

  return (
    <main className="relative flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      {/* Bandeau en dégradé accent-tint, en haut de la fiche (DESIGN.md) ; décoratif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-accent-tint to-background"
      />

      <div className="relative mx-auto flex w-full max-w-page flex-1 flex-col">
        <PageHeader>
          {/* -ml aligne l'icône sur la marge de la page */}
          <Link
            href="/library"
            aria-label="Revenir à la bibliothèque"
            className="-ml-2.5 flex size-11 shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            <ChevronLeftIcon className="size-6" />
          </Link>
        </PageHeader>

        {entry === "error" ? (
          <ErrorState
            title="Impossible de charger ce jeu"
            description="Vérifie ta connexion, puis réessaie."
          />
        ) : (
          // Une colonne de 480 px maximum, comme tous les formulaires (DESIGN.md)
          <div className="flex w-full max-w-form flex-1 flex-col">
            <EditGameForm entry={entry} />
            <div className="mt-4 flex justify-center">
              <DeleteGameButton
                entryId={entry.id}
                gameName={entry.name}
                platformLabel={PLATFORM_LABELS[entry.platform]}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
