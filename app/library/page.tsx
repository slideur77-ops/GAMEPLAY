import type { Metadata } from "next";
import GameCard from "@/components/GameCard";
import { requireUser } from "@/lib/auth";
import { games } from "@/lib/games";

export const metadata: Metadata = {
  title: "Bibliothèque",
};

export default async function LibraryPage() {
  // Réservé aux membres : sinon, renvoi vers /login (les jeux restent fictifs jusqu'à T4)
  await requireUser();

  const count = games.length;

  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-page">
        <header className="mb-6 flex items-baseline justify-between gap-4 md:justify-start">
          <h1 className="text-3xl font-semibold text-foreground">Bibliothèque</h1>
          <p className="text-base text-muted-foreground">
            {count} {count > 1 ? "jeux" : "jeu"}
          </p>
        </header>

        {count === 0 ? (
          <section className="rounded-lg border border-border bg-surface p-6 text-center">
            <p className="text-base font-semibold text-foreground">
              Ta bibliothèque est vide
            </p>
          </section>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent lg:grid-cols-3 xl:grid-cols-4">
            {games.map((game) => (
              <li key={game.id}>
                <GameCard game={game} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
