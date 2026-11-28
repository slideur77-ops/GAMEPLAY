import type { ReactNode } from "react";
import Link from "next/link";
import CoverMosaic from "@/components/CoverMosaic";
import { ArrowLeftIcon } from "@/components/icons";
import { LogoHorizontal } from "@/components/Logo";

// Cadre commun de /login et /signup (DESIGN.md ; maquettes desktop-06, desktop-07 et mobile-06).
// Les parenthèses de (auth) regroupent ces pages sans changer leur adresse.
// - Mobile et tablette (moins de 1024 px) : retour rond et logo, petit bandeau de visuels,
//   puis le titre et le formulaire ; le bouton principal reste en bas de l'écran.
// - Desktop : à gauche le logo, le formulaire (420 px) centré et le pied de page ;
//   à droite la mosaïque de visuels inclinée, avec la phrase de l'appli.
// Les visuels sont des exemples (GameCover) : rien n'est lu dans Supabase.

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex w-full flex-1 flex-col lg:grid lg:min-h-dvh lg:grid-cols-12">
      {/* Halo bleu discret en haut à gauche (décoratif) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-radial-[at_0%_0%] from-accent-tint to-transparent to-60%"
      />

      <div className="flex w-full flex-1 flex-col px-4 py-6 lg:col-span-7 lg:px-12 lg:py-10">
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

        {/* Mobile : petite mosaïque au-dessus du formulaire */}
        <div className="relative mt-6 h-36 overflow-hidden rounded-lg border border-border bg-surface lg:hidden">
          <CoverMosaic variant="strip" />
        </div>

        <main className="mx-auto flex w-full max-w-form flex-1 flex-col lg:max-w-105 lg:justify-center lg:py-12">
          {children}
        </main>

        <footer className="hidden text-xs text-subtle-foreground lg:block">
          © 2026 GAMEPLAY · projet B2 NoCode &amp; IA
        </footer>
      </div>

      {/* Desktop : grande mosaïque inclinée, et la phrase de l'appli posée sur un fondu */}
      <div className="hidden p-4 lg:col-span-5 lg:block">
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
