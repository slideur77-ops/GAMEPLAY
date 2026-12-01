import PageHeader from "@/components/PageHeader";
import { SteamReviewsSkeleton } from "@/components/SteamReviewsCard";

// Chargement de la page d'un jeu du catalogue (R9 ; DESIGN.md, États) : même en-tête, bandeau, carte
// « Infos » et carte « Avis Steam » en gris, aux mêmes places que les vrais : rien ne saute à l'arrivée.
export default function CatalogGameLoading() {
  return (
    <main className="relative flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10" aria-busy="true">
      <p role="status" className="sr-only">
        Chargement du jeu…
      </p>
      <PageHeader
        backLink={{ href: "/discover", label: "Revenir à Découvrir" }}
        eyebrow={<span aria-hidden="true">Catalogue Steam</span>}
        title="Jeu du catalogue"
        titleAs="p"
        showAddGame={false}
        loading
      />
      <div aria-hidden="true" className="flex min-h-80 flex-col justify-end gap-4 py-4 lg:min-h-96 lg:py-6">
        <span className="skeleton h-6 w-40 rounded-sm" />
        <span className="skeleton h-12 w-96 max-w-full rounded-sm lg:h-20" />
        <span className="skeleton h-11 w-64 rounded-md" />
      </div>
      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
        <span aria-hidden="true" className="skeleton h-72 rounded-lg" />
        <SteamReviewsSkeleton className="lg:col-span-2" />
      </div>
    </main>
  );
}
