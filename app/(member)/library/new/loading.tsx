// Affiché pendant que le serveur vérifie qui est connecté, avant le formulaire d'ajout.
// Sans ce fichier, Next prendrait l'écran de chargement le plus proche, celui de la bibliothèque.
// Le titre ne change jamais : il est déjà écrit. Les champs ont la forme et la hauteur des vrais.

const FIELD = "h-12 w-full animate-pulse rounded-md bg-surface";
const LABEL = "h-3 animate-pulse rounded-sm bg-surface";

export default function NewGameLoading() {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8" aria-busy="true">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        <p role="status" className="sr-only">
          Chargement…
        </p>

        {/* Même forme que l'en-tête : la croix et le titre à gauche, l'avatar à droite */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div aria-hidden="true" className="-ml-2.5 size-11 shrink-0" />
            <h1 className="truncate text-2xl font-semibold text-foreground">Ajouter un jeu</h1>
          </div>
          <div aria-hidden="true" className="size-11 shrink-0 animate-pulse rounded-full bg-surface" />
        </div>

        <div aria-hidden="true" className="flex w-full max-w-form flex-1 flex-col">
          <div className="flex flex-col gap-6">
            {/* Nom du jeu */}
            <div className="flex flex-col gap-2">
              <div className="flex h-5 items-center">
                <span className={`w-24 ${LABEL}`} />
              </div>
              <div className={FIELD} />
            </div>
            {/* Plateforme et statut */}
            <div className="grid grid-cols-2 gap-3">
              {["w-20", "w-14"].map((width) => (
                <div key={width} className="flex flex-col gap-2">
                  <div className="flex h-5 items-center">
                    <span className={`${width} ${LABEL}`} />
                  </div>
                  <div className={FIELD} />
                </div>
              ))}
            </div>
            {/* Genre */}
            <div className="flex flex-col gap-2">
              <div className="flex h-5 items-center">
                <span className={`w-14 ${LABEL}`} />
              </div>
              <div className={FIELD} />
            </div>
          </div>

          {/* Bouton « Ajouter » */}
          <div className="mt-auto pt-8 md:mt-8">
            <div className={FIELD} />
          </div>
        </div>
      </div>
    </main>
  );
}
