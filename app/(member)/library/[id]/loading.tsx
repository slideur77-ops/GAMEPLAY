// Affiché pendant que le serveur vérifie qui est connecté et lit le jeu.
// Sans ce fichier, Next prendrait l'écran de chargement de la bibliothèque (une liste de cartes).
// Même forme et mêmes hauteurs que la fiche, pour que rien ne saute quand le jeu arrive.

const BAR = "animate-pulse rounded-sm bg-surface";
const FIELD = "h-12 w-full animate-pulse rounded-md bg-surface";
const LABEL = `h-3 ${BAR}`;

export default function GameLoading() {
  return (
    <main
      className="relative flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8"
      aria-busy="true"
    >
      {/* Même bandeau en dégradé que la fiche */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-accent-tint to-background"
      />

      <div className="relative mx-auto flex w-full max-w-page flex-1 flex-col">
        <p role="status" className="sr-only">
          Chargement du jeu…
        </p>

        {/* Même forme que l'en-tête : la flèche retour à gauche, l'avatar à droite */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div aria-hidden="true" className="-ml-2.5 size-11 shrink-0" />
          <div aria-hidden="true" className="size-11 shrink-0 animate-pulse rounded-full bg-surface" />
        </div>

        <div aria-hidden="true" className="flex w-full max-w-form flex-1 flex-col">
          {/* Nom du jeu (32 px), puis plateforme · genre */}
          <div className="mb-8">
            <div className="flex h-10 items-center">
              <span className={`h-7 w-40 ${BAR}`} />
            </div>
            <div className="mt-1 flex h-6 items-center">
              <span className={`h-4 w-32 ${BAR}`} />
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* Statut et heures */}
            <div className="grid grid-cols-5 gap-3">
              <div className="col-span-3 flex flex-col gap-2">
                <div className="flex h-5 items-center">
                  <span className={`w-12 ${LABEL}`} />
                </div>
                <div className={FIELD} />
              </div>
              <div className="col-span-2 flex flex-col gap-2">
                <div className="flex h-5 items-center">
                  <span className={`w-12 ${LABEL}`} />
                </div>
                <div className={FIELD} />
              </div>
            </div>
            {/* Ma note : cinq étoiles de 48 px */}
            <div className="flex flex-col gap-2">
              <div className="flex h-5 items-center">
                <span className={`w-16 ${LABEL}`} />
              </div>
              <div className="h-12 w-60 animate-pulse rounded-md bg-surface" />
            </div>
            {/* Mon avis et son compteur */}
            <div className="flex flex-col gap-2">
              <div className="flex h-5 items-center">
                <span className={`w-16 ${LABEL}`} />
              </div>
              <div className="h-30 w-full animate-pulse rounded-md bg-surface" />
              <div className="flex h-4 items-center">
                <span className={`w-24 ${LABEL}`} />
              </div>
            </div>
          </div>

          {/* Enregistrer, puis Supprimer ce jeu */}
          <div className="mt-auto pt-8 md:mt-8">
            <div className={FIELD} />
          </div>
          <div className="mt-4 flex justify-center">
            <div className="h-11 w-36 animate-pulse rounded-md bg-surface" />
          </div>
        </div>
      </div>
    </main>
  );
}
