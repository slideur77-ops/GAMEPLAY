import PageHeader from "@/components/PageHeader";

// Affiché pendant que le serveur vérifie qui est connecté et lit mes jeux (maquette etat-04).
// Obligatoire : avec cacheComponents, une page qui lit les cookies doit avoir un état de chargement.
// Même en-tête que la page (« Bonsoir, [pseudo] » n'est pas encore connu), puis des blocs gris
// (Skeleton, avec le reflet qui passe) à la place et à la taille des vrais blocs, dans la même grille :
// une colonne jusqu'à 1279 px, deux colonnes à partir de 1280 px, bandeau puis trois colonnes à partir
// de 1600 px (R6). Rien ne saute à l'arrivée.

const CARD = "rounded-lg border border-border bg-surface shadow-card";

export default function DashboardLoading() {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10" aria-busy="true">
      <div className="w-full">
        <p role="status" className="sr-only">
          Chargement de ton tableau de bord…
        </p>
        <PageHeader eyebrow="Tableau de bord" titlePlaceholder loading />

        <div aria-hidden="true" className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_--spacing(90)] xl:grid-rows-[auto_auto_1fr] 3xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Bandeau */}
          <div className="skeleton min-h-72 rounded-lg xl:col-start-1 xl:row-start-1 3xl:col-span-3" />

          {/* Cartes de statistiques : libellé, chiffre (et mini-graphique), phrase à partir de 1024 px */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 xl:col-start-1 xl:row-start-2 3xl:row-span-2 3xl:grid-cols-1">
            {[0, 1, 2].map((index) => (
              <div key={index} className={`p-3 lg:p-5 ${CARD}`}>
                <div className="flex h-4.5 items-center">
                  <span className="skeleton h-3 w-20 max-w-full rounded-sm" />
                </div>
                <div className="mt-2 flex h-6.5 items-center justify-between gap-3 lg:mt-3 lg:h-10">
                  <span className="skeleton h-5 w-12 rounded-sm lg:h-8 lg:w-24" />
                  <span className="skeleton hidden h-10 w-24 rounded-sm lg:block" />
                </div>
                <div className="mt-3 hidden h-4 items-center lg:flex">
                  <span className="skeleton h-3 w-40 max-w-full rounded-sm" />
                </div>
              </div>
            ))}
          </div>

          {/* Colonne de droite (1280 px et plus) : À reprendre, puis Statuts jusqu'en bas */}
          <div className="flex min-w-0 flex-col gap-4 xl:col-start-2 xl:row-span-3 xl:row-start-1 3xl:col-start-3 3xl:row-span-2 3xl:row-start-2">
          {/* À reprendre : jaquettes côte à côte sur mobile, lignes dans une carte à partir de 768 px */}
          <div className="md:rounded-lg md:border md:border-border md:bg-surface md:p-5 md:shadow-card">
            <div className="mb-3 flex min-h-7 items-center md:mb-4">
              <span className="skeleton h-5 w-28 rounded-sm" />
            </div>
            <div className="-mx-4 flex gap-3 overflow-hidden px-4 md:mx-0 md:grid md:grid-cols-2 md:px-0 lg:grid-cols-3 xl:grid-cols-1">
              {[0, 1, 2].map((index) => (
                <div key={index} className="w-28 shrink-0 md:w-auto">
                  <div className="md:hidden">
                    <div className="skeleton aspect-3/4 w-full rounded-lg" />
                    <div className="mt-2 flex h-6 items-center justify-between gap-2">
                      <span className="skeleton h-4 w-20 rounded-sm" />
                      <span className="skeleton h-3.5 w-10 rounded-sm" />
                    </div>
                  </div>
                  <div className="skeleton hidden h-22.5 rounded-lg md:block" />
                </div>
              ))}
            </div>
          </div>

          {/* Statuts : titre, barre de répartition, une ligne par statut */}
          <div className={`flex-1 p-4 lg:p-5 ${CARD}`}>
            <div className="mb-4 flex min-h-7 items-center justify-between">
              <span className="skeleton h-5 w-20 rounded-sm" />
              <span className="skeleton h-3 w-12 rounded-sm" />
            </div>
            <div className="skeleton mb-4 h-2 rounded-full" />
            <div className="flex flex-col gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div key={index} className="skeleton h-15.5 rounded-lg" />
              ))}
            </div>
          </div>
          </div>

          {/* Récemment modifiés : 5 lignes (liste sur mobile, tableau à partir de 1024 px) */}
          <div className={`p-4 lg:p-5 xl:col-start-1 xl:row-start-3 3xl:col-start-2 3xl:row-span-2 3xl:row-start-2 ${CARD}`}>
            <div className="mb-2 flex min-h-11 items-center">
              <span className="skeleton h-5 w-44 rounded-sm" />
            </div>
            <div className="hidden h-6 lg:block" />
            <div className="flex flex-col">
              {[0, 1, 2, 3, 4].map((index) => (
                <div key={index} className="flex h-17 items-center gap-3 lg:h-15">
                  <span className="skeleton aspect-3/4 w-10 shrink-0 rounded-md lg:w-9" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <span className="skeleton h-3.5 w-32 max-w-full rounded-sm" />
                    <span className="skeleton h-3 w-48 max-w-full rounded-sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
