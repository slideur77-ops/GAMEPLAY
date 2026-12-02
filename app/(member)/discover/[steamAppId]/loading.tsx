import PageHeader from "@/components/PageHeader";
import { SteamReviewsSkeleton } from "@/components/SteamReviewsCard";

// Chargement de la page d'un jeu du catalogue (R9 ; DESIGN.md, États) : même en-tête, bandeau, carte
// « À propos » et carte « Avis Steam » en gris, aux mêmes places que les vrais : rien ne saute à l'arrivée.
// R11 : mêmes places que la fiche (en-tête sur desktop seulement, bandeau qui touche les bords, grille
// qui chevauche le bas du bandeau, « Avis Steam » sur 2 parts sur 3 à partir de 1280 px).
export default function CatalogGameLoading() {
  return (
    <main className="relative flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10" aria-busy="true">
      <p role="status" className="sr-only">
        Chargement du jeu…
      </p>
      <div className="relative z-10 hidden lg:block">
        <PageHeader
          backLink={{ href: "/discover", label: "Revenir à Découvrir" }}
          title="Jeu du catalogue"
          titleAs="p"
          showAddGame={false}
          showSearch={false}
          loading
        />
      </div>
      <div
        aria-hidden="true"
        className="-mx-4 -mt-6 flex min-h-80 flex-col justify-end gap-4 p-4 md:-mx-7 md:-mt-8 md:px-7 lg:-mt-27 lg:aspect-[3.1] lg:max-h-140 lg:pb-16 3xl:-mx-10 3xl:px-10"
      >
        <span className="skeleton h-6 w-40 rounded-sm" />
        <span className="skeleton h-24 w-67 max-w-full rounded-sm lg:h-35 lg:w-97.5" />
        <span className="skeleton h-11 w-64 rounded-md" />
      </div>
      <div className="mt-4 grid gap-4 lg:-mt-10 lg:gap-6 xl:grid-cols-3">
        <span aria-hidden="true" className="skeleton h-72 rounded-lg" />
        <SteamReviewsSkeleton className="xl:col-span-2" />
      </div>
    </main>
  );
}
