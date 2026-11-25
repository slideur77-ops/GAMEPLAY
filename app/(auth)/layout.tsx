import type { ReactNode } from "react";
import Link from "next/link";

// Cadre commun de /login et /signup (maquette docs/screens/02-connexion.png).
// Les parenthèses de (auth) regroupent ces pages sans changer leur adresse.
// Mobile : bouton principal en bas de l'écran. Desktop : colonne de 480 px centrée.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:items-center md:justify-center md:px-8 md:py-8">
      <div className="flex w-full max-w-form flex-1 flex-col md:flex-none">
        <Link
          href="/"
          aria-label="Retour à l'accueil"
          className="-ml-3 flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        {children}
      </div>
    </main>
  );
}
