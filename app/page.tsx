import Link from "next/link";
import type { ComponentType } from "react";
import GameImage from "@/components/GameImage";
import { ArrowRightIcon, ClockIcon, HomeIcon, MonitorIcon } from "@/components/icons";
import { LogoHorizontal } from "@/components/Logo";
import { StarIcon } from "@/components/StarRating";
import { buttonClassName } from "@/components/ui/Button";
import StatusPill from "@/components/ui/StatusPill";
import { SHOWCASE_GAMES } from "@/lib/constants";
import type { GameImageSource } from "@/lib/types";

// Page d'accueil des visiteurs (un membre connecté part sur /dashboard, voir le proxy).
// DESIGN.md, Accueil ; maquettes desktop-05 et mobile-05.
// - Mobile et tablette (moins de 1024 px) : logo et « Connexion » en haut, éventail de jaquettes,
//   titre et phrase, puis les deux boutons en bas de l'écran.
// - Desktop : barre du haut avec les deux boutons ; le texte à gauche ; l'éventail et le bloc
//   de chiffres à droite ; en bas, trois cartes qui expliquent l'appli.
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

type Feature = {
  Icon: ComponentType<{ className?: string }>;
  title: string;
  text: string;
};

const FEATURES: Feature[] = [
  {
    Icon: MonitorIcon,
    title: "Toutes tes plateformes",
    text: "Un même jeu sur PC et sur Switch ? Une seule fiche, une ligne par plateforme.",
  },
  {
    Icon: ClockIcon,
    title: "Où tu en es",
    text: "Statut, heures jouées, note en demi-étoiles et ton avis, pour chaque jeu.",
  },
  {
    Icon: HomeIcon,
    title: "Ton tableau de bord",
    text: "Ton temps de jeu, ton jeu le plus joué et tes statuts, en un coup d'œil.",
  },
];

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// Lien discret de la barre du haut (texte blanc, sans fond)
const TOP_LINK_CLASSES = `inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2 ${FOCUS_RING}`;

// Jaquettes officielles de jeux connus (SHOWCASE_GAMES, R4) : illustration, rien n'est lu dans Supabase
function showcase(index: number): GameImageSource {
  const game = SHOWCASE_GAMES[index];
  return { name: game.name, theme: game.theme, steamAppId: game.steamAppId, imageUrl: null };
}

// Éventail de trois jaquettes : Stardew Valley à gauche, CS2 au centre, Football Manager à droite.
// Les jaquettes de côté sont inclinées et passent derrière celle du centre.
function ExampleFan() {
  const sideCard =
    "absolute top-6 w-2/5 rounded-lg border border-border bg-surface p-1.5 shadow-card lg:top-12 lg:w-1/3";

  return (
    <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
      <div className={`${sideCard} -left-6 -rotate-8 lg:left-0`}>
        <GameImage game={showcase(5)} decorative sizes="200px" className="aspect-4/5 rounded-md" />
      </div>
      <div className={`${sideCard} -right-6 rotate-8 lg:right-0`}>
        <GameImage game={showcase(7)} decorative sizes="200px" className="aspect-4/5 rounded-md" />
      </div>

      {/* Jaquette du centre : data-theme donne au halo du dessous (shadow-cover) la couleur du jeu */}
      <div
        data-theme="orange"
        className="relative z-10 mx-auto w-1/2 rounded-lg border border-border bg-surface p-2 shadow-cover lg:w-5/12"
      >
        <div className="relative">
          <GameImage game={showcase(0)} decorative sizes="280px" className="aspect-10/9 rounded-md lg:aspect-5/6" />
          <StatusPill status="rotation" variant="glass" className="absolute bottom-3 left-3" />
        </div>
        <div className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1">
          <span className="truncate text-base font-semibold text-foreground">CS2</span>
          <span className="shrink-0 font-mono text-sm text-foreground">850 h</span>
        </div>
      </div>
    </div>
  );
}

// Bloc de chiffres (desktop) : trois chiffres séparés par des traits fins
function ExampleStats() {
  return (
    <ul className="mx-auto mt-12 hidden w-fit divide-x divide-border rounded-lg border border-border bg-surface shadow-card lg:flex">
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

export default function HomePage() {
  return (
    <div className="relative isolate flex w-full flex-1 flex-col overflow-x-clip">
      {/* Halo bleu discret en haut de la page (décoratif) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-160 bg-radial-[at_75%_0%] from-accent-tint to-transparent to-70%"
      />

      <header className="lg:border-b lg:border-border">
        <div className="mx-auto flex w-full max-w-page items-center justify-between gap-4 px-4 py-4 lg:px-7">
          {/* Version blanche sur fond sombre, symbole en Bleu clair (CHARTE.md) */}
          <LogoHorizontal className="h-7 w-auto text-foreground lg:h-8" symbolClassName="text-accent-text" />

          <Link href="/login" className={`-mr-3 lg:hidden ${TOP_LINK_CLASSES}`}>
            Connexion
          </Link>
          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/login" className={TOP_LINK_CLASSES}>
              J&apos;ai déjà un compte
            </Link>
            <Link href="/signup" className={buttonClassName("primary")}>
              Créer un compte
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-form flex-1 flex-col px-4 pb-6 lg:max-w-page lg:px-7 lg:pb-12">
        <div className="flex flex-1 flex-col lg:flex-row lg:items-center lg:gap-8 lg:py-12">
          <figure className="mt-4 lg:order-2 lg:mt-0 lg:min-w-0 lg:flex-1">
            <figcaption className="sr-only">Exemple de bibliothèque</figcaption>
            <div className="w-full lg:ml-auto lg:max-w-140">
              <ExampleFan />
              <ExampleStats />
            </div>
          </figure>

          {/* Desktop : la colonne prend la largeur de son titre, l'éventail prend le reste */}
          <div className="mt-10 flex flex-1 flex-col lg:mt-0 lg:flex-none lg:shrink-0">
            <h1 className="text-hero-sm font-extrabold text-foreground lg:text-hero">
              Tous tes jeux.
              <br />
              <span className="text-accent-text">Une seule liste.</span>
            </h1>
            <p className="mt-4 text-base text-muted-foreground lg:mt-6 lg:text-lg">
              Steam, Epic, consoles&nbsp;: retrouve ce que tu as et où tu en es.
            </p>

            <div className="mt-auto flex flex-col gap-3 pt-8 lg:mt-8 lg:flex-row lg:pt-0">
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

        {/* Trois cartes qui expliquent l'appli (desktop) */}
        <ul className="hidden gap-4 lg:grid lg:grid-cols-3">
          {FEATURES.map(({ Icon, title, text }) => (
            <li
              key={title}
              className="flex gap-4 rounded-lg border border-border bg-surface p-5 shadow-card"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-surface-2 text-accent-text">
                <Icon className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">{title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
