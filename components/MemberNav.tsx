"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { HomeIcon, LibraryIcon, PlusIcon } from "@/components/icons";
import { LogoSymbol } from "@/components/Logo";

// Navigation des pages réservées (maquettes 03, 04, 13 et 14) :
// - mobile et tablette (moins de 1024 px) : barre fixe en bas, bouton + au centre ;
// - desktop (1024 px et plus) : barre d'icônes à gauche, symbole GAMEPLAY en haut.
// L'élément actif a son icône et son libellé en accent-text (et un fond surface-2 sur desktop) ;
// seul le bouton « Ajouter un jeu » a un fond accent (DESIGN.md).
// "use client" : il faut savoir sur quelle page on est (usePathname).

type NavLink = {
  href: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
};

const HOME: NavLink = { href: "/dashboard", label: "Accueil", Icon: HomeIcon };
const LIBRARY: NavLink = { href: "/library", label: "Bibliothèque", Icon: LibraryIcon };
const ADD_GAME: NavLink = { href: "/library/new", label: "Ajouter un jeu", Icon: PlusIcon };

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

function isOnPage(currentPath: string | null, href: string) {
  return currentPath !== null && (currentPath === href || currentPath.startsWith(`${href}/`));
}

// Mobile : icône et libellé l'un sous l'autre
function BottomBarLink({ link, isActive }: { link: NavLink; isActive: boolean }) {
  return (
    <Link
      href={link.href}
      aria-current={isActive ? "page" : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-xs transition-colors ${FOCUS_RING} ${
        isActive ? "font-semibold text-accent-text" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <link.Icon className="size-6" />
      {link.label}
    </Link>
  );
}

// Desktop : icône seule. Son libellé apparaît à droite au survol et au focus clavier ;
// c'est aussi lui que lisent les lecteurs d'écran.
function SideBarLink({ link, isActive }: { link: NavLink; isActive: boolean }) {
  return (
    <Link
      href={link.href}
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex size-12 items-center justify-center rounded-md transition-colors ${FOCUS_RING} ${
        isActive
          ? "bg-surface-2 text-accent-text"
          : "text-muted-foreground hover:bg-surface-2 hover:text-foreground"
      }`}
    >
      <link.Icon className="size-6" />
      <SideBarLabel>{link.label}</SideBarLabel>
    </Link>
  );
}

function SideBarLabel({ children }: { children: string }) {
  return (
    <span className="pointer-events-none absolute top-1/2 left-full ml-3 -translate-y-1/2 rounded-sm border border-border bg-surface-2 px-2 py-1 text-sm font-semibold whitespace-nowrap text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
      {children}
    </span>
  );
}

// Bouton rond « Ajouter un jeu » (le seul élément à fond accent)
function AddGameLink({ isActive, variant }: { isActive: boolean; variant: "bottom" | "side" }) {
  return (
    <Link
      href={ADD_GAME.href}
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex items-center justify-center rounded-full bg-accent text-on-accent transition-colors hover:bg-accent/90 ${FOCUS_RING} ${
        variant === "bottom" ? "size-14" : "size-12"
      }`}
    >
      <ADD_GAME.Icon className="size-6" />
      {variant === "bottom" ? (
        <span className="sr-only">{ADD_GAME.label}</span>
      ) : (
        <SideBarLabel>{ADD_GAME.label}</SideBarLabel>
      )}
    </Link>
  );
}

// Les deux barres. currentPath vaut null tant que la page n'est pas connue :
// la navigation s'affiche alors sans élément actif.
export function MemberNavBars({ currentPath }: { currentPath: string | null }) {
  const isAddGameActive = isOnPage(currentPath, ADD_GAME.href);
  const isHomeActive = isOnPage(currentPath, HOME.href);
  // La bibliothèque et les fiches de jeu, mais pas le formulaire d'ajout
  const isLibraryActive = isOnPage(currentPath, LIBRARY.href) && !isAddGameActive;

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface lg:hidden"
      >
        <ul className="mx-auto grid h-20 max-w-form grid-cols-3 items-center px-4">
          <li>
            <BottomBarLink link={HOME} isActive={isHomeActive} />
          </li>
          <li className="flex justify-center">
            <AddGameLink isActive={isAddGameActive} variant="bottom" />
          </li>
          <li>
            <BottomBarLink link={LIBRARY} isActive={isLibraryActive} />
          </li>
        </ul>
      </nav>

      <nav
        aria-label="Navigation principale"
        className="fixed inset-y-0 left-0 z-10 hidden w-20 flex-col items-center gap-8 border-r border-border bg-surface py-6 lg:flex"
      >
        {/* Symbole seul, couleur du token accent (CHARTE.md) */}
        <LogoSymbol className="size-12 text-accent" />
        <ul className="flex flex-col items-center gap-3">
          <li>
            <SideBarLink link={HOME} isActive={isHomeActive} />
          </li>
          <li>
            <SideBarLink link={LIBRARY} isActive={isLibraryActive} />
          </li>
          <li>
            <AddGameLink isActive={isAddGameActive} variant="side" />
          </li>
        </ul>
      </nav>
    </>
  );
}

export default function MemberNav() {
  const pathname = usePathname();
  return <MemberNavBars currentPath={pathname} />;
}
