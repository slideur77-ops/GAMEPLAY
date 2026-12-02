import Link from "next/link";
import type { ReactNode } from "react";
import GameImage from "@/components/GameImage";
import { ArrowLeftIcon } from "@/components/icons";
import type { GameImageSource } from "@/lib/types";

// Bandeau commun de la fiche d'un jeu et de la page d'un jeu du catalogue (R11 ; DESIGN.md, Images des
// jeux, « Bandeau de la fiche », « Netteté », et Écrans, Fiche et Page d'un jeu du catalogue).
// Les deux pages ont exactement la même construction : même hauteur, mêmes fondus, même long dégradé
// vers la grille. Seul le contenu change (GameBanner pour la fiche, CatalogGameBanner pour le catalogue).
// - Visuel : couche accent-tint (la couleur sombre du thème, unie : aucun bord contre la barre de
//   navigation), puis la bannière du jeu (GameImage, bords fondus, calée à droite, jamais agrandie
//   au-delà de sa taille réelle), puis les dégradés accent-tint sous le texte (jamais du gris).
// - Bas : tout le visuel s'efface sur les 160 derniers px (utilité hero-fade-bottom) : le bandeau n'a
//   plus de bord opaque et se fond dans le fond teinté de la page (ThemeBackdrop), sans ligne. Sur
//   desktop, la grille de la page chevauche le bas du bandeau (HERO_OVERLAP_CLASSES) : le contenu du
//   bandeau garde une marge en bas pour ne pas passer dessous.
// - Contenu : retour rond (mobile ; sur desktop il est dans l'en-tête de page), actions en haut à droite,
//   puces (au-dessus du nom sur mobile, en haut à gauche sur desktop), nom en grand sur 2 lignes au plus,
//   sous-titre, pied (boutons du catalogue) et bloc de droite (chiffres de la fiche, desktop).

// À poser sur la grille qui suit le bandeau : elle chevauche le bas du bandeau sur desktop
export const HERO_OVERLAP_CLASSES = "mt-4 lg:-mt-10";

const GLASS_CLASSES = "border border-glass-border bg-glass backdrop-blur-md";
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// Puce posée sur le visuel (genre, plateforme, genres Steam)
export function HeroChip({ children }: { children: ReactNode }) {
  return (
    <li className={`flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-label font-medium text-foreground ${GLASS_CLASSES}`}>
      {children}
    </li>
  );
}

type HeroBannerProps = {
  titleId: string;
  title: string;
  image: GameImageSource;
  // Dernière image à essayer (image d'en-tête d'un jeu du catalogue)
  fallbackUrl?: string | null;
  backLink: { href: string; label: string };
  chips?: ReactNode;
  chipsLabel?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  aside?: ReactNode;
};

export default function HeroBanner({
  titleId,
  title,
  image,
  fallbackUrl = null,
  backLink,
  chips,
  chipsLabel,
  subtitle,
  actions,
  footer,
  aside,
}: HeroBannerProps) {
  return (
    <section
      aria-labelledby={titleId}
      className="relative -mx-4 -mt-6 flex min-h-80 flex-col md:-mx-7 md:-mt-8 lg:mt-0 lg:min-h-96 3xl:-mx-10"
    >
      {/* Visuel décoratif, effacé en bas (hero-fade-bottom) : aucune ligne avec la grille */}
      <div aria-hidden="true" className="hero-fade-bottom absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-accent-tint" />
        <GameImage
          game={image}
          variant="banner"
          decorative
          crossfade
          fade
          fallbackUrl={fallbackUrl}
          align="right"
          sizes="100vw"
          className="absolute inset-0"
        />
        {/* Fondus accent-tint sous le texte : en haut sur desktop (sous l'en-tête), en bas et à gauche */}
        <div className="absolute inset-x-0 top-0 hidden h-1/4 bg-linear-to-b from-accent-tint to-transparent lg:block" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-accent-tint via-accent-tint/60 to-transparent" />
        <div className="absolute inset-y-0 left-0 w-3/4 bg-linear-to-r from-accent-tint via-accent-tint/70 to-transparent" />
      </div>

      {/* Le bandeau touche les bords ; son contenu s'aligne sur la marge de la page.
          lg:pb-16 : place laissée à la grille qui chevauche le bas du bandeau */}
      <div className="relative flex w-full flex-1 flex-col justify-between gap-6 p-4 md:px-7 lg:pt-6 lg:pb-16 3xl:px-10">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={backLink.href}
            aria-label={backLink.label}
            className={`flex size-11 shrink-0 items-center justify-center rounded-full text-foreground lg:hidden ${GLASS_CLASSES} ${FOCUS_RING}`}
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="min-w-0">
            {chips && (
              <ul
                aria-label={chipsLabel}
                className="mb-3 flex flex-wrap gap-2 lg:absolute lg:top-6 lg:left-7 lg:mb-0 3xl:left-10"
              >
                {chips}
              </ul>
            )}
            <h1
              id={titleId}
              title={title}
              className="line-clamp-2 text-hero-sm leading-12 font-extrabold stretch-card wrap-break-word text-foreground lg:text-hero lg:leading-22"
            >
              {title}
            </h1>
            {subtitle && <p className="mt-2 text-sm text-foreground/75">{subtitle}</p>}
            {footer && <div className="mt-5 flex flex-wrap items-center gap-3">{footer}</div>}
          </div>

          {aside && <div className="hidden shrink-0 lg:block">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

export { GLASS_CLASSES as HERO_GLASS_CLASSES };
