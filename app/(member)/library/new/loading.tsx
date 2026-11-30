// Affiché pendant que le serveur vérifie qui est connecté, avant le formulaire d'ajout.
// Sans ce fichier, Next prendrait l'écran de chargement le plus proche, celui de la bibliothèque.
// Même en-tête que la page, puis la carte des 3 étapes en gris (Skeleton, avec le reflet qui passe),
// aux mêmes places que les vrais champs, et l'aperçu à droite (R5) : rien ne saute à l'arrivée.

import PageHeader from "@/components/PageHeader";

const BAR = "skeleton rounded-sm";
const FIELD = "skeleton h-12 w-full rounded-md";

// Titre d'une étape : le numéro rond, puis le titre
function StepTitle({ width }: { width: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="skeleton size-7 shrink-0 rounded-full" />
      <span className={`h-4 ${width} ${BAR}`} />
    </div>
  );
}

export default function NewGameLoading() {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8" aria-busy="true">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        <p role="status" className="sr-only">
          Chargement…
        </p>

        <PageHeader
          backLink={{ href: "/library", label: "Revenir à la bibliothèque" }}
          eyebrow="Bibliothèque"
          title="Ajouter un jeu"
          showAddGame={false}
          loading
        />

        <div
          aria-hidden="true"
          className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]"
        >
        {/* Mobile : l'aperçu en petit */}
        <div className="skeleton h-24 rounded-lg lg:hidden" />
        <div className="flex w-full flex-col gap-8 rounded-lg border border-border bg-surface p-4 lg:p-7">
          {/* 1. Ton jeu : nom, genre et image */}
          <div className="flex flex-col gap-4">
            <StepTitle width="w-16" />
            <div className="grid gap-5 lg:grid-cols-3 lg:pl-10">
              <div className="flex flex-col gap-2 lg:col-span-2">
                <span className={`h-3 w-24 ${BAR}`} />
                <div className={FIELD} />
              </div>
              <div className="flex flex-col gap-2">
                <span className={`h-3 w-12 ${BAR}`} />
                <div className={FIELD} />
              </div>
              <div className="flex items-center gap-4 lg:col-span-3">
                <span className="skeleton aspect-3/4 w-16 rounded-md" />
                <span className="skeleton h-11 w-40 rounded-md" />
              </div>
            </div>
          </div>

          {/* 2. Où tu y joues : les 7 tuiles (4 par ligne sur mobile) */}
          <div className="flex flex-col gap-4">
            <StepTitle width="w-28" />
            <div className="grid grid-cols-4 gap-2 lg:grid-cols-7 lg:pl-10">
              {Array.from({ length: 7 }, (_, index) => (
                <span key={index} className="skeleton h-16 rounded-md" />
              ))}
            </div>
          </div>

          {/* 3. Ton avancement : les pastilles de statut */}
          <div className="flex flex-col gap-4">
            <StepTitle width="w-32" />
            <div className="flex flex-wrap gap-2 lg:pl-10">
              {["w-24", "w-22", "w-26", "w-22", "w-20", "w-24"].map((width, index) => (
                <span key={index} className={`skeleton h-11 rounded-md ${width}`} />
              ))}
            </div>
          </div>

          {/* Bouton « Ajouter à ma bibliothèque » (desktop : juste sous la dernière étape) */}
          <div className="hidden lg:block lg:pl-10">
            <div className="skeleton h-12 w-64 rounded-md" />
          </div>
        </div>
        {/* Desktop : l'aperçu de la jaquette */}
        <div className="hidden rounded-lg border border-border bg-surface p-3 lg:block">
          <span className={`block h-3 w-16 ${BAR}`} />
          <div className="skeleton mt-3 aspect-3/4 w-full rounded-lg" />
          <span className={`mt-3 block h-5 w-32 ${BAR}`} />
        </div>
        </div>
      </div>
    </main>
  );
}
