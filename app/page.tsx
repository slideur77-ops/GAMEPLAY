import Link from "next/link";
import { LogoHorizontal } from "@/components/Logo";
import { buttonClassName } from "@/components/ui/Button";

// Exemple affiché sur l'accueil (maquette 01) : ce ne sont pas de vraies données.
// Chaque jeu prend la couleur de son thème (DESIGN.md) pour sa pastille.
const EXAMPLE_GAMES = [
  { name: "CS2", theme: "orange", detail: "850 h" },
  { name: "Minecraft", theme: "vert", detail: "300 h" },
  { name: "GTA 6", theme: "rose", detail: "À jouer" },
] as const;

// Page d'accueil des visiteurs (un membre connecté part sur /dashboard, voir le proxy).
// Mobile (maquette 01) : logo, exemple, titre, puis les deux actions en bas de l'écran.
// Tablette : la même colonne, centrée. Desktop : le texte à gauche, l'exemple à droite.
// Page statique : elle ne lit aucune donnée, donc elle s'affiche tout de suite.
export default function HomePage() {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-form flex-1 flex-col lg:max-w-page">
        <header>
          {/* Version blanche sur fond sombre (CHARTE.md), 32 px de haut */}
          <LogoHorizontal className="h-8 w-auto text-foreground" />
        </header>

        <div className="mt-12 flex flex-1 flex-col md:my-auto md:flex-none md:pt-12 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
          <figure className="lg:order-2">
            <figcaption className="sr-only">Exemple de bibliothèque</figcaption>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
              {EXAMPLE_GAMES.map((game) => (
                <li
                  key={game.name}
                  data-theme={game.theme}
                  className="flex items-center gap-3 px-4 py-3 lg:py-4"
                >
                  <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-accent-text" />
                  <span className="flex-1 text-base font-semibold text-foreground lg:text-xl">
                    {game.name}
                  </span>
                  <span className="text-sm text-muted-foreground lg:text-base">{game.detail}</span>
                </li>
              ))}
            </ul>
          </figure>

          <div className="mt-8 flex flex-1 flex-col md:flex-none lg:mt-0">
            <h1 className="text-3xl font-semibold text-foreground">
              Tous tes jeux.
              <br />
              Une seule liste.
            </h1>
            <p className="mt-4 text-base text-muted-foreground">
              Steam, Epic, consoles&nbsp;: retrouve ce que tu as et où tu en es.
            </p>

            <div className="mt-auto flex flex-col gap-2 pt-8 md:mt-8 md:pt-0 lg:flex-row lg:items-center lg:gap-4">
              <Link href="/signup" className={buttonClassName("primary", "w-full lg:w-auto")}>
                Créer un compte
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center justify-center rounded-md px-4 py-3 text-base font-semibold text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
              >
                J&apos;ai déjà un compte
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
