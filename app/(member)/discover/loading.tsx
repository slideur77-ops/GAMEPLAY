import PageHeader from "@/components/PageHeader";

// Chargement de Découvrir (R8 ; DESIGN.md, États) : affiché pendant que le serveur vérifie qui est
// connecté, lit mes jeux et demande les rangées à Steam. Même en-tête que la page, le bandeau avec
// la recherche, puis les rangées en gris (Skeleton, avec le reflet qui passe), aux mêmes tailles que
// les vraies jaquettes : rien ne saute à l'arrivée.

const ROW_TITLE_WIDTHS = ["w-28", "w-24", "w-20", "w-52"];
const CARDS_PER_ROW = 8;

export default function DiscoverLoading() {
  return (
    <main className="w-full px-4 py-6 md:px-7 md:py-8 3xl:px-10" aria-busy="true">
      <p role="status" className="sr-only">
        Chargement du catalogue Steam…
      </p>
      <PageHeader
        eyebrow={<span aria-hidden="true">Chargement du catalogue…</span>}
        title="Découvrir"
        showSearch={false}
        loading
      />

      <div aria-hidden="true">
        {/* Bandeau : titre et recherche, à la même place que les vrais */}
        <div className="flex min-h-64 flex-col justify-end gap-4 py-6 lg:min-h-80 lg:py-10">
          <span className="skeleton h-4 w-56 rounded-sm" />
          <span className="skeleton h-9 w-72 max-w-full rounded-sm" />
          <span className="skeleton h-12 w-full max-w-xl rounded-md" />
        </div>

        <div className="mt-8 flex flex-col gap-10">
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
