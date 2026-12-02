import Link from "next/link";
import type { ReactNode } from "react";
import GameImage from "@/components/GameImage";
import GameLogo from "@/components/GameLogo";
import { ArrowLeftIcon } from "@/components/icons";
import type { GameImageSource } from "@/lib/types";

// Bandeau commun de la fiche d'un jeu et de la page d'un jeu du catalogue (R11, refait en R16 ; DESIGN.md,
// Images des jeux, « Bandeau d'un jeu (R16) » et « Netteté », et Écrans, Fiche et Page d'un jeu du
// catalogue). Style « Bibliothèque Steam », choisi sur maquettes en R16. Seul le contenu change d'une page
// à l'autre (GameBanner pour la fiche, CatalogGameBanner pour le catalogue).
// - Image : la bannière du jeu (library_hero.jpg) entière et nette, calée à droite, jamais agrandie
//   au-delà de sa taille réelle (GameImage). Pas de fondu en haut ni à droite, pas de voile, pas de flou.
//   Dessous, la couleur sombre du jeu (accent-tint) : visible autour d'une image plus petite (header.jpg).
// - Desktop (à partir de 1024 px) : le bandeau commence tout en haut de la page, sous l'en-tête de page
//   transparent (BANNER_UNDER_HEADER_CLASSES) ; hauteur = largeur ÷ 3,1, entre 320 et 560 px. Un seul
//   dégradé à gauche (accent-tint vers transparent, 45 % de la largeur) sous le texte, et un dégradé
//   court en bas (96 px) vers le fond teinté de la page (ThemeBackdrop) : aucune ligne avec la grille,
//   qui chevauche le bas du bandeau (HERO_OVERLAP_CLASSES). Si le contenu est plus haut que l'image (petit
//   écran large), il continue sur le fond teinté, sans bord.
// - Mobile : une bande d'image de 220 px (retour rond et actions posés dessus, en verre), puis le reste
//   dessous, sur le fond teinté de la page : un logo sur l'image ne se lirait pas à 375 px.
// - Titre : le logo officiel du jeu (GameLogo, h1 dont le texte alternatif est le nom), ou le nom en
//   texte s'il n'y a pas de logo lisible. Puis le sous-titre, le pied (boutons du catalogue) et, sur
//   desktop, le bloc de droite (chiffres de la fiche).

// À poser sur la grille qui suit le bandeau : elle chevauche le bas du bandeau sur desktop
export const HERO_OVERLAP_CLASSES = "mt-4 lg:-mt-10";

// À poser sur l'en-tête de page (desktop) qui précède le bandeau : il passe au-dessus de l'image
export const HERO_HEADER_CLASSES = "relative z-10 hidden w-full lg:block";

const GLASS_CLASSES = "border border-glass-border bg-glass backdrop-blur-md";
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

// Nom écrit en texte, quand il n'y a pas de logo lisible
const TITLE_TEXT_CLASSES =
  "line-clamp-2 text-hero-sm leading-12 font-extrabold stretch-card wrap-break-word text-foreground lg:text-hero lg:leading-22";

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
    // -mt : le bandeau remonte jusqu'en haut de la page (mobile : sous la marge ; desktop : sous l'en-tête,
    // 32 px de marge + 52 px d'en-tête + 24 px d'espace = 108 px). -mx : il touche les bords.
    <section
      aria-labelledby={titleId}
      className="relative -mx-4 -mt-6 grid grid-cols-1 md:-mx-7 md:-mt-8 lg:-mt-27 3xl:-mx-10"
    >
      {/* Image, décorative : bande de 220 px sur mobile, largeur ÷ 3,1 sur desktop (320 à 560 px) */}
      <div
        aria-hidden="true"
        className="relative col-start-1 row-start-1 h-55 self-start overflow-hidden bg-accent-tint lg:aspect-[3.1] lg:h-auto lg:max-h-140 lg:min-h-80"
      >
        <GameImage
          game={image}
          variant="banner"
          decorative
          crossfade
          fallbackUrl={fallbackUrl}
          align="right"
          sizes="100vw"
          className="absolute inset-0"
        />
        {/* Sous le texte (desktop) : un dégradé à gauche, 45 % de la largeur au plus */}
        <div className="absolute inset-y-0 left-0 hidden w-[45%] bg-linear-to-r from-accent-tint via-accent-tint/70 to-transparent lg:block" />
        {/* En bas : un dégradé court vers le fond teinté de la page */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-accent-tint to-transparent" />
      </div>

      {/* Contenu : le bandeau touche les bords, son contenu s'aligne sur la marge de la page.
          lg:pt-28 : les actions passent sous l'en-tête de page ; lg:pb-16 : place laissée à la grille qui chevauche le bas */}
      <div className="relative col-start-1 row-start-1 flex min-w-0 flex-col gap-6 p-4 md:px-7 lg:justify-between lg:pt-28 lg:pb-16 3xl:px-10">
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

        {/* Mobile : sous la bande d'image (220 px - 16 px de marge - 44 px de boutons - 24 px d'écart) */}
        <div className="mt-34 flex flex-col gap-4 lg:mt-0 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="flex min-w-0 flex-col items-start gap-3">
            {chips && (
              <ul aria-label={chipsLabel} className="flex flex-wrap gap-2">
                {chips}
              </ul>
            )}
            <GameLogo id={titleId} name={title} steamAppId={image.steamAppId} textClassName={TITLE_TEXT_CLASSES} />
            {subtitle && <p className="text-sm text-foreground/75">{subtitle}</p>}
            {footer && <div className="mt-2 flex flex-wrap items-center gap-3">{footer}</div>}
          </div>

          {aside && <div className="hidden shrink-0 lg:block">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

export { GLASS_CLASSES as HERO_GLASS_CLASSES };
