// Affiché pendant que le serveur vérifie qui est connecté et lit mes jeux (maquette etat-04).
// Obligatoire : avec cacheComponents, une page qui lit les cookies doit avoir un état de chargement.
// Même en-tête que la page (« Chargement de tes jeux… » en petit titre), puis des jaquettes en gris
// (Skeleton, avec le reflet qui passe), à la même taille que les vraies : rien ne saute à l'arrivée.
// Même grille que la page : 2, 3, 4 puis 6 colonnes.
// R5 : au-dessus, la barre de filtres unique (recherche, pastilles de statut compactes, menu des
// plateformes), aux mêmes tailles que la vraie.

import PageHeader from "@/components/PageHeader";

// Longueurs différentes, comme de vrais noms de jeux ; 12 jaquettes = 2 rangées de 6 sur grand écran
const NAME_WIDTHS = ["w-20", "w-28", "w-16", "w-24", "w-20", "w-14", "w-24", "w-16", "w-28", "w-20", "w-14", "w-24"];

// Largeur des pastilles de statut (« Tous 12 », « En rotation 3 »…)
const CHIP_WIDTHS = ["w-18", "w-32", "w-28", "w-24"];

export default function LibraryLoading() {
  return (
    <main className="w-full px-4 py-6 md:px-7 md:py-8 3xl:px-10" aria-busy="true">
      <div className="w-full">
        <p role="status" className="sr-only">
          Chargement de tes jeux…
        </p>

        {/* Déjà annoncé par la zone role="status" : caché aux lecteurs d'écran */}
        <PageHeader
          eyebrow={<span aria-hidden="true">Chargement de tes jeux…</span>}
          title="Bibliothèque"
          showSearch={false}
          loading
        />

        <div aria-hidden="true">
          {/* Barre de filtres : mêmes marges, mêmes hauteurs et même grille que LibraryBrowser (R7 :
              deux lignes de 1024 à 1599 px, une seule à partir de 1600 px) */}
          <div className="mb-6 flex flex-col gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_--spacing(44)] lg:items-center lg:gap-3 3xl:grid-cols-[--spacing(72)_minmax(0,1fr)_--spacing(44)]">
            <span className="skeleton h-12 rounded-md lg:col-span-2 lg:max-w-sm 3xl:col-span-1 3xl:max-w-none" />
            <div className="-mx-4 flex gap-2 overflow-hidden px-4 md:-mx-7 md:px-7 lg:mx-0 lg:px-1">
              {CHIP_WIDTHS.map((width, index) => (
                <span key={index} className="flex min-h-11 shrink-0 items-center">
                  <span className={`skeleton h-9 rounded-md ${width}`} />
                </span>
              ))}
            </div>
            <span className="skeleton h-12 rounded-md" />
          </div>
        </div>

        <ul
          aria-hidden="true"
          className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 3xl:grid-cols-7 4xl:grid-cols-8"
        >
          {NAME_WIDTHS.map((nameWidth, index) => (
            // Les 6 dernières seulement sur grand écran (2 rangées de 6)
            <li key={index} className={index >= 6 ? "hidden xl:block" : undefined}>
              <div className="skeleton aspect-3/4 w-full rounded-lg" />
              {/* Hauteurs des lignes de la jaquette : nom et heures, puis plateforme et étoiles */}
              <div className="mt-3 flex h-6 items-center justify-between gap-2">
                <span className={`skeleton h-4 rounded-sm ${nameWidth}`} />
                <span className="skeleton h-3.5 w-10 rounded-sm" />
              </div>
              <div className="mt-1 flex h-4 items-center justify-between gap-2">
                <span className="skeleton h-3 w-16 rounded-sm" />
                <span className="skeleton h-3 w-14 rounded-sm" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
