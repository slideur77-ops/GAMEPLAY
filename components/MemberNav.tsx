"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { CompassIcon, HomeIcon, LibraryIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { LogoSymbol } from "@/components/Logo";

// Navigation des pages réservées (DESIGN.md, maquettes desktop-01 et mobile-01) :
// - mobile et tablette (moins de 1024 px) : barre fixe en bas, fond flouté : Accueil, Découvrir,
//   bouton + bleu surélevé au centre, Bibliothèque, Rechercher (R8 : ouvre Découvrir avec le curseur
//   dans la recherche du catalogue Steam, /discover?focus=search) ;
// - desktop (1024 px et plus) : barre d'icônes de 80 px à gauche : symbole GAMEPLAY,
//   Tableau de bord, Découvrir (boussole, R8), Bibliothèque, puis en bas le + (contour en pointillés)
//   et l'avatar.
// Élément actif : fond accent à 25 %, contour et icône accent-text, halo bleu discret,
// plus un petit trait bleu sur le bord gauche de la barre d'icônes.
// Règle 60-30-10 (R5) : le bleu est réservé à l'élément actif. Le carré du logo, le + de la barre
// d'icônes et l'avatar sont neutres ; seul le + central de la barre du bas reste bleu (action principale).
// Accessibilité : chaque lien a un aria-label (son libellé), la page active a aria-current="page",
// et sur desktop une infobulle montre le libellé au survol et au focus clavier.
// "use client" : il faut savoir sur quelle page on est (usePathname).
// La barre ne lit aucune donnée du membre : l'avatar (account) lui est donné tout prêt par le layout.

type NavLink = {
  href: string;
  // Libellé sous l'icône, dans la barre du bas
  label: string;
  // Libellé de la barre d'icônes (infobulle et aria-label)
  sideLabel: string;
  Icon: ComponentType<{ className?: string }>;
};

const HOME: NavLink = {
  href: "/dashboard",
  label: "Accueil",
  sideLabel: "Tableau de bord",
  Icon: HomeIcon,
};
const LIBRARY: NavLink = {
  href: "/library",
  label: "Bibliothèque",
  sideLabel: "Bibliothèque",
  Icon: LibraryIcon,
};
const DISCOVER: NavLink = {
  href: "/discover",
  label: "Découvrir",
  sideLabel: "Découvrir",
  Icon: CompassIcon,
};
// Barre du bas seulement : Découvrir, curseur dans la recherche du catalogue
const SEARCH: NavLink = {
  href: "/discover?focus=search",
  label: "Rechercher",
  sideLabel: "Rechercher",
  Icon: SearchIcon,
};
const ADD_GAME_HREF = "/library/new";
const ADD_GAME_LABEL = "Ajouter un jeu";

// Focus clavier (DESIGN.md, Accessibilité) : contour de 2 px en accent-text, décalé de 3 px
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// Élément actif : fond accent à 25 %, contour accent-text, halo bleu discret (DESIGN.md, Ombres)
const ACTIVE_CLASSES = "bg-accent/25 text-accent-text shadow-nav-active";

function isOnPage(currentPath: string | null, href: string) {
  return currentPath !== null && (currentPath === href || currentPath.startsWith(`${href}/`));
}

// Infobulle de la barre d'icônes : le libellé apparaît à droite au survol et au focus clavier.
// Cachée aux lecteurs d'écran : le lien ou le bouton porte déjà ce libellé (aria-label).
// Le parent doit avoir les classes « group relative ». Aussi utilisée par l'avatar (AccountMenu).
export function NavTooltip({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-full z-20 ml-5 -translate-y-1/2 rounded-sm border border-border bg-surface-2 px-2 py-1 text-label font-semibold whitespace-nowrap text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}

// Barre du bas : icône dans un petit carré (teinté quand la page est active), libellé dessous
function BottomBarLink({ link, isActive }: { link: NavLink; isActive: boolean }) {
  return (
    <Link
      href={link.href}
      aria-label={link.label}
      aria-current={isActive ? "page" : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-xs transition-colors ${FOCUS_RING} ${
        isActive ? "font-semibold text-foreground" : "font-medium text-muted-foreground hover:text-foreground"
      }`}
    >
      <span
        className={`flex h-9 w-12 items-center justify-center rounded-md transition-colors ${
          isActive ? ACTIVE_CLASSES : ""
        }`}
      >
        <link.Icon className="size-5" />
      </span>
      {link.label}
    </Link>
  );
}

// Barre du bas : bouton + bleu au centre, légèrement surélevé (la seule action bleue pleine sur mobile)
function BottomBarAddLink({ isActive }: { isActive: boolean }) {
  return (
    <Link
      href={ADD_GAME_HREF}
      aria-label={ADD_GAME_LABEL}
      aria-current={isActive ? "page" : undefined}
      className={`flex size-14 -translate-y-4 items-center justify-center rounded-lg bg-accent text-on-accent shadow-button transition-[background-color,scale] hover:bg-accent-hover active:bg-accent-active motion-safe:active:scale-97 ${FOCUS_RING} ${
        isActive ? "ring-2 ring-accent-text ring-offset-2 ring-offset-surface" : ""
      }`}
    >
      <PlusIcon className="size-6" />
    </Link>
  );
}

// Barre d'icônes : un élément de la liste. Le petit trait bleu de la page active touche le bord
// gauche de la barre (barre de 80 px, élément de 48 px centré : 16 px de chaque côté, d'où -left-4).
function SideBarItem({ isActive, children }: { isActive: boolean; children: ReactNode }) {
  return (
    <li className="relative">
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-4 h-6 w-1 -translate-y-1/2 rounded-r-full bg-accent-text"
        />
      )}
      {children}
    </li>
  );
}

// Barre d'icônes : icône seule dans un carré de 48 px, avec son infobulle
function SideBarLink({ link, isActive }: { link: NavLink; isActive: boolean }) {
  return (
    <Link
      href={link.href}
      aria-label={link.sideLabel}
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex size-12 items-center justify-center rounded-md border transition-colors ${FOCUS_RING} ${
        isActive
          ? `border-accent-text ${ACTIVE_CLASSES}`
          : "border-border text-muted-foreground hover:bg-surface-2 hover:text-foreground"
      }`}
    >
      <link.Icon className="size-5" />
      <NavTooltip>{link.sideLabel}</NavTooltip>
    </Link>
  );
}

// Barre d'icônes : bouton + (Ajouter un jeu), neutre : contour en pointillés border-input, icône grise.
// Bleu seulement au survol et quand on est sur l'ajout : sur desktop, l'action bleue est
// « Ajouter un jeu » dans l'en-tête (R5, une seule chose bleue par zone).
function SideBarAddLink({ isActive }: { isActive: boolean }) {
  return (
    <Link
      href={ADD_GAME_HREF}
      aria-label={ADD_GAME_LABEL}
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex size-12 items-center justify-center rounded-md border border-dashed transition-colors ${FOCUS_RING} ${
        isActive
          ? `border-accent-text ${ACTIVE_CLASSES}`
          : "border-border-input text-muted-foreground hover:border-accent-text hover:text-accent-text"
      }`}
    >
      <PlusIcon className="size-5" />
      <NavTooltip>{ADD_GAME_LABEL}</NavTooltip>
    </Link>
  );
}

type MemberNavBarsProps = {
  // Page affichée ; null tant qu'elle n'est pas connue : la navigation s'affiche alors sans élément actif
  currentPath: string | null;
  // Avatar et menu du compte, en bas de la barre d'icônes
  account: ReactNode;
};

// Les deux barres
export function MemberNavBars({ currentPath, account }: MemberNavBarsProps) {
  const isAddGameActive = isOnPage(currentPath, ADD_GAME_HREF);
  const isHomeActive = isOnPage(currentPath, HOME.href);
  // Découvrir et la page d'un jeu du catalogue (/discover/[steamAppId], R9)
  const isDiscoverActive = isOnPage(currentPath, DISCOVER.href);
  // La bibliothèque et les fiches de jeu, mais pas le formulaire d'ajout
  const isLibraryActive = isOnPage(currentPath, LIBRARY.href) && !isAddGameActive;
  // Fiche d'un jeu (/library/[id]) : toute adresse sous /library/, sauf l'ajout
  const isGameDetail =
    currentPath !== null && currentPath.startsWith(`${LIBRARY.href}/`) && !isAddGameActive;
  // Barre du bas masquée sur l'ajout et sur la fiche : une barre d'action fixe la remplace (DESIGN.md).
  // currentPath vaut null seulement pendant que la page d'une fiche (adresse variable) se prépare :
  // la barre reste alors masquée, pour ne pas apparaître puis disparaître.
  const showBottomBar = currentPath !== null && !isAddGameActive && !isGameDetail;

  return (
    <>
      {showBottomBar && (
        <nav
          aria-label="Navigation principale"
          className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface/90 backdrop-blur-md lg:hidden"
        >
          {/* 5 cases (R8) : Accueil, Découvrir, +, Bibliothèque, Rechercher. « Rechercher » n'est jamais
              actif : c'est Découvrir qui l'est, sur la même page. */}
          <ul className="mx-auto grid h-20 max-w-form grid-cols-5 items-center px-2">
            <li>
              <BottomBarLink link={HOME} isActive={isHomeActive} />
            </li>
            <li>
              <BottomBarLink link={DISCOVER} isActive={isDiscoverActive} />
            </li>
            <li className="flex justify-center">
              <BottomBarAddLink isActive={isAddGameActive} />
            </li>
            <li>
              <BottomBarLink link={LIBRARY} isActive={isLibraryActive} />
            </li>
            <li>
              <BottomBarLink link={SEARCH} isActive={false} />
            </li>
          </ul>
        </nav>
      )}

      <nav
        aria-label="Navigation principale"
        className="fixed inset-y-0 left-0 z-10 hidden w-20 flex-col items-center border-r border-border bg-surface py-5 lg:flex"
      >
        {/* Symbole en accent-text (la marque) dans un carré neutre, sans halo (R5) */}
        <div className="flex size-12 items-center justify-center rounded-md border border-border bg-surface-2">
          <LogoSymbol className="size-8 text-accent-text" />
        </div>

        <ul className="mt-8 flex flex-col items-center gap-3">
          <SideBarItem isActive={isHomeActive}>
            <SideBarLink link={HOME} isActive={isHomeActive} />
          </SideBarItem>
          <SideBarItem isActive={isDiscoverActive}>
            <SideBarLink link={DISCOVER} isActive={isDiscoverActive} />
          </SideBarItem>
          <SideBarItem isActive={isLibraryActive}>
            <SideBarLink link={LIBRARY} isActive={isLibraryActive} />
          </SideBarItem>
        </ul>

        {/* En bas : le + (Ajouter un jeu), puis l'avatar et le menu du compte */}
        <div className="mt-auto flex flex-col items-center gap-5">
          <ul>
            <SideBarItem isActive={isAddGameActive}>
              <SideBarAddLink isActive={isAddGameActive} />
            </SideBarItem>
          </ul>
          {account}
        </div>
      </nav>
    </>
  );
}

export default function MemberNav({ account }: { account: ReactNode }) {
  const pathname = usePathname();
  return <MemberNavBars currentPath={pathname} account={account} />;
}
