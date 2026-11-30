import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import CoverMosaic from "@/components/CoverMosaic";
import { ArrowLeftIcon, ClockIcon, LibraryIcon, MonitorIcon } from "@/components/icons";
import { LogoHorizontal } from "@/components/Logo";

// Cadre commun de /login et /signup (DESIGN.md, Connexion et inscription ; maquettes desktop-06,
// desktop-07 et mobile-06 ; retouches R5).
// Les parenthèses de (auth) regroupent ces pages sans changer leur adresse.
// - Le formulaire est dans une carte surface (440 px) avec une bordure et un léger halo, centrée
//   verticalement, puis 3 courts avantages (icône + phrase).
// - Desktop : le logo et la carte à gauche ; à droite, un mur de vraies jaquettes inclinées avec la
//   phrase de l'appli posée sur un fondu.
// - Mobile et tablette (moins de 1024 px) : retour rond et logo, petite mosaïque de jaquettes, puis la
//   carte ; le bouton principal reste en bas de l'écran.
// Les jaquettes sont une illustration (SHOWCASE_GAMES) : rien n'est lu dans Supabase.

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

type Perk = {
  Icon: ComponentType<{ className?: string }>;
  text: string;
};

const PERKS: Perk[] = [
  { Icon: MonitorIcon, text: "Steam, Epic, consoles : tous tes jeux au même endroit." },
  { Icon: ClockIcon, text: "Ton statut, tes heures et ta note, jeu par jeu." },
  { Icon: LibraryIcon, text: "Gratuit : un pseudo, un email, un mot de passe." },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex w-full flex-1 flex-col lg:grid lg:min-h-dvh lg:grid-cols-12">
      {/* Halo discret en haut à gauche (décoratif) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-radial-[at_0%_0%] from-accent-tint to-transparent to-60%"
      />

      <div className="flex w-full flex-1 flex-col px-4 py-6 lg:col-span-6 lg:px-12 lg:py-10 xl:col-span-5">
        <header className="flex items-center gap-3">
          {/* Mobile : retour rond, puis le logo (version blanche, symbole en Bleu clair) */}
          <Link
            href="/"
            aria-label="Retour à l'accueil"
            className={`flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-2 lg:hidden ${FOCUS_RING}`}
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
          <LogoHorizontal className="h-7 w-auto text-foreground lg:hidden" symbolClassName="text-accent-text" />
          {/* Desktop : pas de bouton retour, le logo ramène à l'accueil */}
          <Link
            href="/"
            aria-label="GAMEPLAY, retour à l'accueil"
            className={`hidden rounded-sm lg:block ${FOCUS_RING}`}
          >
            <LogoHorizontal className="h-8 w-auto text-foreground" symbolClassName="text-accent-text" />
          </Link>
        </header>

        {/* Mobile : petite mosaïque au-dessus de la carte */}
        <div className="relative mt-5 h-28 overflow-hidden rounded-lg border border-border bg-surface lg:hidden">
          <CoverMosaic variant="strip" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-background/70 to-transparent" />
        </div>

        <div className="mx-auto flex w-full max-w-auth flex-1 flex-col lg:justify-center lg:py-10">
          <main className="mt-5 flex flex-1 flex-col rounded-lg border border-border bg-surface p-5 shadow-auth-card sm:p-7 lg:mt-0 lg:flex-none">
            {children}
          </main>

          {/* 3 courts avantages sous la carte */}
          <ul className="mt-6 hidden flex-col gap-3 sm:flex">
            {PERKS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-2 text-foreground">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <footer className="hidden text-xs text-subtle-foreground lg:block">
          © 2026 GAMEPLAY · projet B2 NoCode &amp; IA
        </footer>
      </div>

      {/* Desktop : grand mur de jaquettes inclinées, et la phrase de l'appli posée sur un fondu */}
      <div className="hidden p-4 lg:col-span-6 lg:block xl:col-span-7">
        <div className="relative h-full overflow-hidden rounded-lg border border-border bg-surface shadow-card">
          <CoverMosaic variant="panel" />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background from-35% via-background/90 to-transparent px-8 pt-40 pb-8">
            <p className="text-3xl font-bold text-foreground">
              «&nbsp;Tous tes jeux. Une seule liste.&nbsp;»
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Steam, Epic, PS5, Switch&nbsp;: retrouve ce que tu as et où tu en es, sur une seule page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
