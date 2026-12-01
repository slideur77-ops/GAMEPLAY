import EmptyState from "@/components/EmptyState";
import { CompassIcon } from "@/components/icons";

// Affiché quand la page d'un jeu du catalogue appelle notFound() (R9) : l'adresse est mal formée
// (/discover/abc) ou Steam ne connaît pas ce jeu.
export default function CatalogGameNotFound() {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10">
      <div className="flex w-full flex-1 flex-col">
        <EmptyState
          icon={<CompassIcon className="size-7" />}
          title="Jeu introuvable"
          description="Ce jeu n'existe pas dans le catalogue Steam."
          action={{ href: "/discover", label: "Retour à Découvrir" }}
        />
      </div>
    </main>
  );
}
