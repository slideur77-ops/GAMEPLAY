import type { SteamAppDetails } from "@/lib/types";

// Carte « À propos » (R11, ex « Infos ») de la page d'un jeu du catalogue (R9 ; DESIGN.md, Page d'un jeu du catalogue) :
// description courte, puis date de sortie, développeur, genres Steam et plateformes Steam
// (Windows, macOS, Linux). En lecture seule, tout en texte simple. Une ligne sans valeur n'est pas
// affichée. Pas de prix.

export default function CatalogGameInfo({ game, className = "" }: { game: SteamAppDetails; className?: string }) {
  const platforms = [
    game.platforms.windows && "Windows",
    game.platforms.mac && "macOS",
    game.platforms.linux && "Linux",
  ].filter((name): name is string => typeof name === "string");
  const rows = [
    { label: "Sortie", value: game.releaseDate },
    { label: game.developers.length > 1 ? "Développeurs" : "Développeur", value: game.developers.join(", ") },
    { label: "Genres", value: game.genres.join(", ") },
    { label: "Plateformes Steam", value: platforms.join(" · ") },
  ].filter((row) => row.value);

  return (
    <section
      aria-labelledby="catalog-info-title"
      className={`flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-card ${className}`}
    >
      <h2 id="catalog-info-title" className="text-base font-semibold text-foreground">
        À propos
      </h2>
      {game.shortDescription && <p className="max-w-prose text-sm text-muted-foreground">{game.shortDescription}</p>}
      <dl className="flex flex-col divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-2.5 last:pb-0">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-right text-sm font-semibold text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
