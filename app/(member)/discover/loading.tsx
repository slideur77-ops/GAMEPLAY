import PageHeader from "@/components/PageHeader";

// Chargement de Découvrir (R8 ; DESIGN.md, États) : affiché pendant que le serveur vérifie qui est
// connecté, lit mes jeux et demande les rangées à Steam. Même en-tête que la page (R16 : le titre et la
// recherche sur la même ligne), « À la une » puis les rangées en gris (Skeleton, avec le reflet qui
// passe), aux mêmes tailles que les vraies images : rien ne saute à l'arrivée.

const ROW_TITLE_WIDTHS = ["w-28", "w-24", "w-20", "w-52"];
const CARDS_PER_ROW = 8;

export default function DiscoverLoading() {
  return (
    <main className="w-full px-4 py-6 md:px-7 md:py-8 3xl:px-10" aria-busy="true">
      <p role="status" className="sr-only">
        Chargement du catalogue Steam…
      </p>
      <PageHeader
        title="Découvrir"
        showSearch={false}
        loading
        besideTitle={<span aria-hidden="true" className="skeleton block h-12 w-full rounded-md" />}
      />

      <div aria-hidden="true">
        <div className="flex flex-col gap-10">
          {/* À la une : 3 grandes images larges (2 sur tablette, 1 sur mobile) */}
          <div>
            <span className="skeleton mb-3 block h-7 w-28 rounded-sm" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((index) => (
                <div key={index} className={`flex max-w-154 flex-col gap-3 ${index === 2 ? "md:hidden lg:flex" : ""}`}>
                  <span className="skeleton aspect-616/353 w-full rounded-lg" />
                  <span className="skeleton h-11 w-full rounded-md" />
                </div>
              ))}
            </div>
          </div>

          {ROW_TITLE_WIDTHS.map((width, rowIndex) => (
            <div key={rowIndex}>
              <span className={`skeleton mb-3 block h-7 rounded-sm ${width}`} />
              <div className="-mx-4 flex gap-4 overflow-hidden px-4 pt-1 pb-3 md:-mx-7 md:px-7 lg:mx-0 lg:px-1">
                {Array.from({ length: CARDS_PER_ROW }, (_, index) => (
                  <div key={index} className="flex w-36 shrink-0 flex-col gap-2 lg:w-44 3xl:w-48">
                    <span className="skeleton aspect-3/4 w-full rounded-lg" />
                    <span className="skeleton h-4 w-3/4 rounded-sm" />
                    <span className="skeleton h-3 w-1/2 rounded-sm" />
                    <span className="skeleton h-11 w-full rounded-md" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
