import EmptyState from "@/components/EmptyState";
import { LibraryIcon } from "@/components/icons";

// Affiché quand page.tsx appelle notFound() : l'adresse est mal formée, la ligne n'existe pas,
// ou elle appartient à un autre joueur. Le même message dans tous les cas :
// on ne révèle jamais qu'un jeu existe dans la bibliothèque de quelqu'un d'autre.
export default function GameNotFound() {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        <EmptyState
          icon={<LibraryIcon className="size-12" />}
          title="Jeu introuvable"
          description="Ce jeu n'existe pas ou n'est pas dans ta bibliothèque."
          action={{ href: "/library", label: "Retour à la bibliothèque" }}
        />
      </div>
    </main>
  );
}
