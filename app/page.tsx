import Link from "next/link";
import GameImage from "@/components/GameImage";
import { ArrowRightIcon } from "@/components/icons";
import { LogoHorizontal } from "@/components/Logo";
import PlatformLogos from "@/components/PlatformLogos";
import StarRating, { StarIcon } from "@/components/StarRating";
import { buttonClassName } from "@/components/ui/Button";
import StatusPill from "@/components/ui/StatusPill";
import { SHOWCASE_GAMES } from "@/lib/constants";
import { formatHours } from "@/lib/format";
import { themeScopeProps } from "@/lib/theme-scope";
import type { GameImageSource } from "@/lib/types";

// Page d'accueil des visiteurs (un membre connecté part sur /dashboard, voir le proxy).
// DESIGN.md, Accueil ; maquettes desktop-05 et mobile-05 ; retouches R5.
// - Contenu jusqu'à 1440 px (container-wide) : pas de grandes bandes vides sur un grand écran.
// - Desktop : le texte à gauche ; à droite, un mur de cartes de jeux inclinées (R14 : chacune encadrée de
//   la couleur de son jeu) qui déborde jusqu'au bord droit de l'écran, avec le bloc de chiffres par-dessus ;
//   en bas, une seule carte de jeu annotée qui montre ce que l'appli garde pour chaque jeu (R14).
// - Mobile et tablette (moins de 1024 px) : logo et « Connexion » en haut, une bande du mur de
//   jaquettes, le titre et la phrase, puis les deux boutons en bas de l'écran.
// Règle 60-30-10 : « Créer un compte » est le seul élément bleu ; les icônes sont neutres.
// Les images des jeux et leurs cadres apportent la couleur.
// Page statique : elle ne lit aucune donnée, donc elle s'affiche tout de suite.

// Illustration fixe : ce ne sont pas de vraies données, rien n'est lu dans Supabase.
// Les chiffres sont ceux des maquettes ; espace fine entre les milliers des heures (DESIGN.md).
const hoursFormatter = new Intl.NumberFormat("fr-FR");

type ExampleStat = {
  value: string;
  label: string;
  unit?: string;
  hasStar?: boolean;
};

const EXAMPLE_STATS: ExampleStat[] = [
  { value: hoursFormatter.format(1405), unit: "h", label: "de jeu au total" },
  { value: "6", label: "jeux suivis" },
  { value: "3,9", label: "note moyenne", hasStar: true },
];

type Annotation = {
  title: string;
  text: string;
};

// Légendes de la carte d'exemple, dans son ordre de lecture, de haut en bas (R14, F3)
const ANNOTATIONS: Annotation[] = [
  {
    title: "Un statut pour chaque jeu",
    text: "À jouer, En cours, Terminé… et En rotation pour les jeux sans fin.",
  },
  {
    title: "Tes heures",
    text: "Le temps passé sur le jeu, toutes plateformes additionnées.",
  },
  {
    title: "Toutes tes plateformes, et ta note",
    text: "Un jeu sur PC et sur PS5 reste une seule carte, noté en demi-étoiles.",
  },
  {
    title: "Sa couleur",
    text: "Le cadre prend la couleur de l'image du jeu.",
  },
];

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// Lien discret de la barre du haut (texte blanc, sans fond)
const TOP_LINK_CLASSES = `inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2 ${FOCUS_RING}`;

// Jaquettes officielles de jeux connus (SHOWCASE_GAMES, R4) : illustration, rien n'est lu dans Supabase
const SHOWCASE: GameImageSource[] = SHOWCASE_GAMES.map((game) => ({
  name: game.name,
  theme: game.theme,
  steamAppId: game.steamAppId,
  imageUrl: null,
}));

// Quatre colonnes de trois jaquettes ; une colonne sur deux est décalée vers le bas
const WALL_COLUMNS: GameImageSource[][] = [0, 1, 2, 3].map((column) =>
  [0, 1, 2].map((row) => SHOWCASE[(column * 3 + row) % SHOWCASE.length]),
);

// Mur de jaquettes inclinées. Il déborde de son cadre pour que l'inclinaison ne laisse aucun coin vide :
// le parent doit avoir « relative overflow-hidden » et une hauteur. Décoratif.
function CoverWall() {
  return (
    <div
      aria-hidden="true"
      className="absolute -inset-y-24 -right-24 -left-10 grid -rotate-12 grid-cols-4 gap-3 lg:-inset-y-40 lg:gap-5"
    >
      {WALL_COLUMNS.map((column, columnIndex) => (
        <div
          key={columnIndex}
          className={`flex flex-col gap-3 lg:gap-5 ${columnIndex % 2 === 1 ? "mt-16 lg:mt-28" : ""}`}
        >
          {column.map((game, index) => (
            <div key={`${game.name}-${index}`} {...themeScopeProps(game.theme, null)} className="card-frame shrink-0">
              <div className="card-frame-art">
                <GameImage game={game} decorative sizes="(min-width: 1024px) 200px, 25vw" className="aspect-3/4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// Bloc de chiffres posé sur le mur (verre : il est sur une image)
function ExampleStats() {
  return (
    <ul className="flex w-fit divide-x divide-glass-border rounded-lg border border-glass-border bg-glass shadow-card-hover backdrop-blur-md">
      {EXAMPLE_STATS.map((stat) => (
        <li key={stat.label} className="px-5 py-3">
          <p className="flex items-center gap-1.5 font-mono text-figure font-semibold text-foreground">
            {stat.hasStar && (
              <span className="text-star">
                <StarIcon fill="full" sizeClassName="size-4" />
              </span>
            )}
            {stat.value}
            {stat.unit && (
              <span className="text-label font-normal text-muted-foreground">{stat.unit}</span>
            )}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
        </li>
      ))}
    </ul>
  );
}

// Carte de jeu d'exemple (mêmes éléments que GameCard), annotée à côté. Illustration : rien n'est lu.
const EXAMPLE_GAME = SHOWCASE[0];

function ExampleCard() {
  return (
    <div {...themeScopeProps(EXAMPLE_GAME.theme, null)} className="card-frame w-60 shrink-0">
      <div className="card-frame-art">
        <GameImage game={EXAMPLE_GAME} decorative sizes="240px" className="aspect-3/4 w-full" />
        <StatusPill status="rotation" variant="frame" className="absolute bottom-2 left-2" />
      </div>
      <div className="flex flex-col gap-1 px-1.5 pt-2.5 pb-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="min-w-0 truncate text-card-name font-bold stretch-card text-foreground">{EXAMPLE_GAME.name}</p>
          <span className="shrink-0 font-mono text-sm text-foreground tabular-nums">{formatHours(1405)}</span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs card-frame-muted">
          <PlatformLogos platforms={["pc_steam", "ps5"]} />
          <StarRating rating={9} size="sm" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="relative isolate flex w-full flex-1 flex-col overflow-x-clip">
      {/* Halo discret en haut de la page (décoratif) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-160 bg-radial-[at_25%_0%] from-accent-tint to-transparent to-70%"
      />

      <header className="relative z-10 lg:border-b lg:border-border">
        <div className="mx-auto flex w-full max-w-wide items-center justify-between gap-4 px-4 py-4 lg:px-7">
          {/* Version blanche sur fond sombre, symbole en Bleu clair (CHARTE.md) */}
          <LogoHorizontal className="h-7 w-auto text-foreground lg:h-8" symbolClassName="text-accent-text" />

          <Link href="/login" className={`-mr-3 lg:hidden ${TOP_LINK_CLASSES}`}>
            Connexion
          </Link>
          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/login" className={TOP_LINK_CLASSES}>
              J&apos;ai déjà un compte
            </Link>
            <Link href="/signup" className={buttonClassName("secondary")}>
              Créer un compte
            </Link>
          </div>
        </div>
      </header>

      <main className="flex w-full flex-1 flex-col">
        {/* Grand bandeau : le texte dans la largeur du contenu, le mur jusqu'au bord droit de l'écran */}
        <section className="relative flex flex-1 flex-col lg:min-h-160">
          <figure className="relative mx-4 mt-2 h-64 overflow-hidden rounded-lg border border-border sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:left-[46%] lg:m-0 lg:h-auto lg:rounded-none lg:border-0 xl:left-1/2">
            <figcaption className="sr-only">Exemple de bibliothèque : des jaquettes de jeux</figcaption>
            <CoverWall />
            {/* Fondus vers le fond : le mur se fond dans la page à gauche (desktop) et en bas */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-background via-background/10 to-transparent lg:via-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 hidden w-2/5 bg-linear-to-r from-background to-transparent lg:block"
            />
            <div className="absolute bottom-10 left-[12%] hidden lg:block">
              <ExampleStats />
            </div>
          </figure>

          <div className="relative mx-auto flex w-full max-w-wide flex-1 flex-col px-4 pb-6 lg:justify-center lg:px-7 lg:py-20">
            <div className="mt-8 flex flex-1 flex-col lg:mt-0 lg:max-w-[44%] lg:flex-none xl:max-w-[48%]">
              {/* R14 (F5) : la promesse « Une seule liste. » en blanc, l'introduction en gris */}
              <h1 className="text-hero-sm font-extrabold stretch-card text-foreground lg:text-hero">
                <span className="text-muted-foreground">Tous tes jeux.</span>
                <br />
                Une seule liste.
              </h1>
              <p className="mt-4 max-w-md text-base text-pretty text-muted-foreground lg:mt-6 lg:text-lg">
                Steam, Epic, consoles&nbsp;: retrouve ce que tu as et où tu en es.
              </p>

              <div className="mt-auto flex flex-col gap-3 pt-8 lg:mt-10 lg:flex-row lg:pt-0">
                <Link
                  href="/signup"
                  className={buttonClassName("primary", "min-h-12 w-full lg:w-auto lg:gap-4 lg:pr-2 lg:pl-6")}
                >
                  Créer un compte
                  <span
                    aria-hidden="true"
                    className="hidden size-8 items-center justify-center rounded-full bg-on-accent/20 lg:flex"
                  >
                    <ArrowRightIcon className="size-4" />
                  </span>
                </Link>
                <Link
                  href="/login"
                  className={buttonClassName("secondary", "min-h-12 w-full lg:w-auto lg:px-6")}
                >
                  J&apos;ai déjà un compte
                </Link>
              </div>
              <p className="mt-4 hidden text-xs text-subtle-foreground lg:block">
                Gratuit · ton pseudo, ton email, un mot de passe, et c&apos;est parti.
              </p>
            </div>
          </div>
        </section>

        {/* Une carte de jeu annotée (R14) : le vrai objet de l'appli, au lieu de cartes d'icônes.
            Les légendes suivent la carte de haut en bas, chacune précédée d'un trait tourné vers elle.
            Sur mobile : la carte, puis ses légendes dessous. */}
        <section aria-labelledby="home-card-title" className="mx-auto w-full max-w-wide px-4 pt-10 pb-16 lg:px-7 lg:pt-8">
          <h2 id="home-card-title" className="text-3xl font-bold stretch-display text-foreground">
            Chaque jeu a sa carte
          </h2>
          <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row lg:gap-6">
            <ExampleCard />
            <div className="min-w-0 flex-1">
              <ol className="flex max-w-xl flex-col gap-5">
                {ANNOTATIONS.map(({ title, text }) => (
                  <li key={title} className="flex items-baseline gap-4">
                    <span aria-hidden="true" className="hidden h-px w-8 shrink-0 self-center bg-border-input sm:block lg:w-12" />
                    <div>
                      <h3 className="text-base font-semibold text-foreground">{title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
