// Affiché pendant que le serveur vérifie qui est connecté et lit le jeu.
// Sans ce fichier, Next prendrait l'écran de chargement de la bibliothèque (une grille de jaquettes).
// Même forme et mêmes places que la fiche (Skeleton, avec le reflet qui passe) :
// en-tête (desktop), bandeau, bloc de chiffres (mobile), « Mon avancement », « Mes plateformes »
// (une plateforme et le bouton d'ajout) et « Supprimer ce jeu ».
// Le thème du jeu n'est pas encore connu : le fond reste bleu.

import PageHeader from "@/components/PageHeader";

const BAR = "skeleton rounded-sm";
const FIELD = "skeleton h-14 w-full rounded-md";

export default function GameLoading() {
  return (
    <main
      className="relative flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8"
      aria-busy="true"
    >
      {/* Même fond teinté que la fiche */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-linear-to-b from-accent-tint to-background"
      />

      <div className="relative mx-auto flex w-full max-w-page flex-1 flex-col">
        <p role="status" className="sr-only">
          Chargement du jeu…
        </p>

        <div className="hidden lg:block">
          <PageHeader
            backLink={{ href: "/library", label: "Revenir à la bibliothèque" }}
            eyebrow="Bibliothèque"
            title="Fiche du jeu"
            titleAs="p"
            loading
          />
        </div>

        <div aria-hidden="true">
          {/* Bandeau : touche les bords de la page, comme la fiche (R5) */}
          <div className="skeleton -mx-4 -mt-6 min-h-80 md:-mx-8 md:-mt-8 lg:mt-0 lg:min-h-96 lg:mx-[calc(-1*max(2rem,(100vw_-_94rem)/2_+_2rem))]" />
          {/* Bloc de chiffres sous le bandeau (mobile) */}
          <div className="skeleton mt-4 h-18 rounded-lg lg:hidden" />

          <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
            {/* Mon avancement : titre, pastilles de statut, heures et note, avis */}
            <div className="flex flex-col gap-6 rounded-lg border border-border bg-surface p-4 lg:col-span-2 lg:p-6">
              <div className="flex h-7 items-center">
                <span className={`h-5 w-40 ${BAR}`} />
              </div>
              <div className="flex flex-col gap-2">
                <span className={`h-3 w-12 ${BAR}`} />
                <div className="flex flex-wrap gap-2">
                  {["w-20", "w-22", "w-26", "w-22", "w-20", "w-24"].map((width, index) => (
                    <span key={index} className={`skeleton h-11 rounded-md ${width}`} />
                  ))}
                </div>
              </div>
              <div className="grid gap-6 md:grid-cols-5 md:gap-4">
                <div className="flex flex-col gap-2 md:col-span-2">
                  <span className={`h-3 w-24 ${BAR}`} />
                  <div className={FIELD} />
                </div>
                <div className="flex flex-col gap-2 md:col-span-3">
                  <span className={`h-3 w-16 ${BAR}`} />
                  <div className={FIELD} />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <span className={`h-3 w-16 ${BAR}`} />
                <div className="skeleton h-28 w-full rounded-md" />
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:gap-6">
              {/* Mes plateformes : titre et nombre, une plateforme, « Ajouter une plateforme » */}
              <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5">
                <div className="flex h-6 items-center justify-between">
                  <span className={`h-4 w-32 ${BAR}`} />
                  <span className={`h-3 w-3 ${BAR}`} />
                </div>
                <div className="skeleton h-14 w-full rounded-md" />
                <div className="skeleton h-11 w-full rounded-md" />
              </div>

              {/* Infos : remplit le reste de la colonne */}
              <div className="flex flex-1 flex-col gap-3 rounded-lg border border-border bg-surface p-5">
                <span className={`h-4 w-16 ${BAR}`} />
                {["w-24", "w-20", "w-28", "w-28"].map((width, index) => (
                  <span key={index} className={`h-3.5 ${width} ${BAR}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
