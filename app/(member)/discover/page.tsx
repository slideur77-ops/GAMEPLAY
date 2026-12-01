import type { Metadata } from "next";
import DiscoverBrowser from "@/components/DiscoverBrowser";
import DiscoverRow from "@/components/DiscoverRow";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import { CompassIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { getDiscoverRows } from "@/lib/discover";
import { buildOwnedGames } from "@/lib/games";
import { getLibraryGames } from "@/lib/library";
import type { DiscoverRow as DiscoverRowData, OwnedGames } from "@/lib/types";

export const metadata: Metadata = {
  title: "Découvrir",
};

// Page Découvrir (R8 ; DESIGN.md, Découvrir ; PROJECT.md, Should « page Découvrir » et « recherche dans
// le catalogue Steam »). Réservée aux membres, comme les autres pages membres.
// - En haut : bandeau en fondu avec un jeu populaire et la recherche dans le catalogue Steam.
// - Dessous : Nouveautés, Populaires, À venir, puis « Tu y as peut-être joué ? » (les populaires et les
//   nouveautés que je n'ai pas encore), en rangées horizontales.
// - Chaque jeu : « Ajouter » (ajout pré-rempli, rien n'est enregistré tout seul) ou « Dans ta
//   bibliothèque » (comparaison par identifiant Steam, puis par nom ; mène à ma fiche).
// États : chargement (loading.tsx, rangées en gris), erreur (« Découvrir est indisponible pour le
// moment » et Réessayer), vide (aucune rangée n'a de jeu).
// Les données de Steam sont lues par le serveur (lib/steam.ts) et gardées en cache une heure ; rien
// n'est enregistré en base. Aucun prix nulle part. En bas de page, en petit : « Données : Steam ».

type DiscoverData = { ok: true; rows: DiscoverRowData[]; owned: OwnedGames } | { ok: false };

async function loadDiscover(): Promise<DiscoverData> {
  const { supabase, user } = await requireUser();
  const games = await getLibraryGames(supabase, user.id);
  // Sans mes jeux, « Dans ta bibliothèque » serait faux : on affiche l'erreur
  if (games === null) return { ok: false };
  const owned = buildOwnedGames(games);
  try {
    return { ok: true, rows: await getDiscoverRows(owned), owned };
  } catch (error) {
    // Visible seulement dans le terminal du serveur
    console.error("Découvrir indisponible :", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}

function DiscoverContent({ data }: { data: DiscoverData }) {
  if (!data.ok) {
    return (
      <ErrorState
        title="Découvrir est indisponible pour le moment"
        description="Le catalogue de Steam ne répond pas. Tes jeux ne sont pas touchés : réessaie dans un instant."
      />
    );
  }

  const { rows, owned } = data;
  if (rows.every((row) => row.games.length === 0)) {
    return (
      <EmptyState
        icon={<CompassIcon className="size-7" />}
        title="Rien à découvrir pour le moment"
        description="Steam n'a renvoyé aucun jeu. Reviens un peu plus tard, ou ajoute un jeu à la main."
        action={{ href: "/library/new", label: "Ajouter un jeu" }}
      />
    );
  }

  // Le bandeau montre le premier des Populaires (sinon la première nouveauté)
  const heroGame =
    rows.find((row) => row.id === "popular")?.games[0] ?? rows.find((row) => row.games.length > 0)?.games[0] ?? null;

  return (
    <DiscoverBrowser heroGame={heroGame} owned={owned}>
      {rows.map((row) => (
        <DiscoverRow key={row.id} row={row} owned={owned} />
      ))}
    </DiscoverBrowser>
  );
}

export default async function DiscoverPage() {
  const data = await loadDiscover();

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10">
      <div className="flex w-full flex-1 flex-col">
        {/* La recherche de l'en-tête (ma bibliothèque) laisse la place à celle du catalogue Steam */}
        <PageHeader eyebrow="Catalogue Steam" title="Découvrir" showSearch={false} />
        <DiscoverContent data={data} />
        <p className="mt-10 text-xs text-subtle-foreground">Données : Steam</p>
      </div>
    </main>
  );
}
