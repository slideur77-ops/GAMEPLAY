import PageHeader from "@/components/PageHeader";

// Affiché pendant que le serveur vérifie qui est connecté.
// Obligatoire : avec cacheComponents, une page qui lit les cookies doit avoir un état de chargement.
export default function DashboardLoading() {
  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8" aria-busy="true">
      <div className="mx-auto w-full max-w-page">
        <p role="status" className="sr-only">
          Chargement…
        </p>
        {/* Même en-tête que la page : « Bonsoir, [pseudo] » n'est pas encore connu */}
        <PageHeader eyebrow="Tableau de bord" titlePlaceholder loading />
      </div>
    </main>
  );
}
