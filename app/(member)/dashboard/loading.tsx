// Affiché pendant que le serveur vérifie qui est connecté.
// Obligatoire : avec cacheComponents, une page qui lit les cookies doit avoir un état de chargement.
export default function DashboardLoading() {
  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8" aria-busy="true">
      <div className="mx-auto w-full max-w-page">
        <p role="status" className="sr-only">
          Chargement…
        </p>
        {/* Même forme que l'en-tête : « Bonsoir, » et le pseudo à gauche, l'avatar à droite */}
        <div aria-hidden="true" className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="h-5 w-24 animate-pulse rounded-sm bg-surface" />
            <div className="h-9 w-48 animate-pulse rounded-md bg-surface" />
          </div>
          <div className="size-11 shrink-0 animate-pulse rounded-full bg-surface" />
        </div>
      </div>
    </main>
  );
}
