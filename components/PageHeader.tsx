import Link from "next/link";
import type { ReactNode } from "react";
import { AccountAvatarPlaceholder } from "@/components/AccountMenu";
import HeaderSearch from "@/components/HeaderSearch";
import { ArrowLeftIcon, PlusIcon } from "@/components/icons";
import MemberAccountMenu from "@/components/MemberAccountMenu";
import { buttonClassName } from "@/components/ui/Button";

// En-tête commun des pages réservées (DESIGN.md, En-tête de page ; maquettes desktop-01 et mobile-01).
// - À gauche : retour rond (backLink, sur la fiche et l'ajout) et grand titre de la page (title, 28 px,
//   h1). Le titre trop long est coupé avec « … ». R14 : plus de petit titre au-dessus du titre (la page
//   active est donnée par la navigation) ; une donnée utile (meta, 13 px) peut s'écrire dessous,
//   comme « 8 jeux · 2 229 h de jeu » sur la bibliothèque.
// - À droite : la recherche (T7, HeaderSearch : barre sur desktop, bouton loupe sur mobile),
//   masquée avec showSearch={false} (sur /library, « Filtrer par nom… » la remplace) ;
//   « Ajouter un jeu » à partir de 1024 px (en dessous, c'est le + de la barre du bas),
//   masqué avec showAddGame={false} ; l'avatar et le menu du compte sous 1024 px seulement
//   (sur desktop, ils sont en bas de la barre d'icônes).
// loading : version des écrans de chargement (loading.tsx). Rien n'est lu dans Supabase :
// l'avatar est un rond gris, et titlePlaceholder remplace un titre pas encore connu.
// Hauteur minimale de 52 px : titre et ligne meta tiennent dedans, et le contenu de la page ne bouge
// pas quand la ligne meta apparaît.
// titleAs="p" : le grand titre n'est pas le titre principal de la page (h1). Sur la fiche,
// « Fiche du jeu » est un simple texte : le h1 est le nom du jeu, dans le bandeau.
// besideTitle (R16) : un élément sur la même ligne que le titre, à sa droite (la recherche dans le
// catalogue Steam de Découvrir, environ 480 px). Sous 1024 px, il passe sous le titre, sur toute la largeur.

type PageHeaderProps = {
  meta?: ReactNode;
  title?: ReactNode;
  titleAs?: "h1" | "p";
  backLink?: { href: string; label: string };
  showAddGame?: boolean;
  showSearch?: boolean;
  loading?: boolean;
  titlePlaceholder?: boolean;
  besideTitle?: ReactNode;
};

export default function PageHeader({
  meta,
  title,
  titleAs: TitleTag = "h1",
  backLink,
  showAddGame = true,
  showSearch = true,
  loading = false,
  titlePlaceholder = false,
  besideTitle,
}: PageHeaderProps) {
  return (
    // relative : le panneau de recherche mobile s'ouvre juste sous l'en-tête
    <header
      className={`relative mb-6 flex min-h-13 items-center justify-between gap-4 ${besideTitle ? "flex-wrap gap-y-3" : ""}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        {backLink && (
          <Link
            href={backLink.href}
            aria-label={backLink.label}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text"
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
        )}

        <div className="min-w-0">
          {titlePlaceholder ? (
            <div aria-hidden="true" className="flex h-8 items-center">
              <span className="skeleton h-6 w-56 max-w-full rounded-sm" />
            </div>
          ) : (
            title && <TitleTag className="truncate text-3xl font-bold stretch-display text-foreground">{title}</TitleTag>
          )}
          {meta && <p className="mt-0.5 truncate text-label text-muted-foreground">{meta}</p>}
        </div>
      </div>

      {besideTitle && <div className="order-last w-full lg:order-none lg:mr-auto lg:ml-4 lg:w-120">{besideTitle}</div>}

      <div className="flex shrink-0 items-center gap-2 lg:gap-3">
        {showSearch && <HeaderSearch />}
        {showAddGame && (
          <div className="hidden lg:block">
            <Link href="/library/new" className={buttonClassName("primary")}>
              <PlusIcon className="size-4" />
              Ajouter un jeu
            </Link>
          </div>
        )}
        <div className="lg:hidden">
          {loading ? <AccountAvatarPlaceholder /> : <MemberAccountMenu placement="header" />}
        </div>
      </div>
    </header>
  );
}
