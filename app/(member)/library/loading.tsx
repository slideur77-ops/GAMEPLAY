// Affiché pendant que le serveur vérifie qui est connecté (forme des cartes, sans texte qui saute).
// Obligatoire : avec cacheComponents, une page qui lit les cookies doit avoir un état de chargement.
export default function LibraryLoading() {
  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8" aria-busy="true">
      <div className="mx-auto w-full max-w-page">
        <p role="status" className="sr-only">
          Chargement…
        </p>
        <div aria-hidden="true">
          {/* Même forme que l'en-tête : le titre à gauche, l'avatar à droite */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="h-10 w-48 animate-pulse rounded-md bg-surface" />
            <div className="size-11 shrink-0 animate-pulse rounded-full bg-surface" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-20 animate-pulse rounded-lg bg-surface md:h-44" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
