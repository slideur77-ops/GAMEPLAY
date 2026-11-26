// Affiché pendant que le serveur vérifie qui est connecté et lit mes jeux (maquette 08).
// Obligatoire : avec cacheComponents, une page qui lit les cookies doit avoir un état de chargement.
// Le titre ne change jamais : il est déjà écrit. Le reste a la forme des cartes (GameCard),
// à la même hauteur, pour que rien ne saute quand les jeux arrivent.
// Pas de barre de recherche : elle arrive avec T7.

// Longueurs différentes, comme de vrais noms de jeux
const PLACEHOLDERS = [
  { name: "w-32", details: "w-48" },
  { name: "w-24", details: "w-56" },
  { name: "w-40", details: "w-44" },
  { name: "w-28", details: "w-52" },
];

const BAR = "animate-pulse rounded-sm bg-surface-2";

export default function LibraryLoading() {
  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8" aria-busy="true">
      <div className="mx-auto w-full max-w-page">
        <p role="status" className="sr-only">
          Chargement de tes jeux…
        </p>

        {/* Même forme que l'en-tête : le titre à gauche, l'avatar à droite */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold text-foreground">Bibliothèque</h1>
          <div aria-hidden="true" className="size-11 shrink-0 animate-pulse rounded-full bg-surface" />
        </div>

        <div aria-hidden="true">
          {/* Mobile : des lignes dans un seul bloc */}
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface md:hidden">
            {PLACEHOLDERS.map((placeholder) => (
              <li key={placeholder.name} className="flex items-center gap-3 p-4">
                <span className="size-3 shrink-0 rounded-full bg-surface-2" />
                <div className="flex-1">
                  {/* Hauteur d'une ligne de nom, puis d'une ligne de détails */}
                  <div className="flex h-6 items-center">
                    <span className={`h-4 ${placeholder.name} ${BAR}`} />
                  </div>
                  <div className="flex h-5 items-center">
                    <span className={`h-3 ${placeholder.details} ${BAR}`} />
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Tablette et desktop : une grille de cartes */}
          <ul className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {PLACEHOLDERS.map((placeholder) => (
              <li
                key={placeholder.name}
                className="overflow-hidden rounded-lg border border-border bg-surface"
              >
                <div className="flex h-24 items-end p-4 pb-3">
                  <span className={`h-5 ${placeholder.name} ${BAR}`} />
                </div>
                <div className="flex flex-col gap-2 px-4 pt-3 pb-4">
                  <div className="flex h-5 items-center">
                    <span className={`h-3 ${placeholder.details} ${BAR}`} />
                  </div>
                  <div className="flex h-5 items-center">
                    <span className={`h-3 w-20 ${BAR}`} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
