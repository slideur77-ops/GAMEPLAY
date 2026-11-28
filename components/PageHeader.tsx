import Link from "next/link";
import type { ReactNode } from "react";
import { AccountAvatarPlaceholder } from "@/components/AccountMenu";
import HeaderSearch from "@/components/HeaderSearch";
import { ArrowLeftIcon, PlusIcon } from "@/components/icons";
import MemberAccountMenu from "@/components/MemberAccountMenu";
import { buttonClassName } from "@/components/ui/Button";

// En-tête commun des pages réservées (DESIGN.md, En-tête de page ; maquettes desktop-01 et mobile-01).
// - À gauche : retour rond (backLink, sur la fiche et l'ajout), petit titre (eyebrow, 13 px)
//   et grand titre de la page (title, 26 px, h1). Le titre trop long est coupé avec « … ».
// - À droite : la recherche (T7, HeaderSearch : barre sur desktop, bouton loupe sur mobile),
//   masquée avec showSearch={false} (sur /library, « Filtrer par nom… » la remplace) ;
//   « Ajouter un jeu » à partir de 1024 px (en dessous, c'est le + de la barre du bas),
//   masqué avec showAddGame={false} ; l'avatar et le menu du compte sous 1024 px seulement
//   (sur desktop, ils sont en bas de la barre d'icônes).
// loading : version des écrans de chargement (loading.tsx). Rien n'est lu dans Supabase :
// l'avatar est un rond gris, et titlePlaceholder remplace un titre pas encore connu.
// Hauteur minimale de 52 px : petit titre et grand titre tiennent dedans, et le contenu
// de la page ne bouge pas quand le petit titre apparaît.
// titleAs="p" : le grand titre n'est pas le titre principal de la page (h1). Sur la fiche,
// « Fiche du jeu » est un simple texte : le h1 est le nom du jeu, dans le bandeau.

type PageHeaderProps = {
  eyebrow?: ReactNode;
  title?: ReactNode;
  titleAs?: "h1" | "p";
  backLink?: { href: string; label: string };
  showAddGame?: boolean;
  showSearch?: boolean;
  loading?: boolean;
  titlePlaceholder?: boolean;
};

export default function PageHeader({
  eyebrow,
  title,
  titleAs: TitleTag = "h1",
  backLink,
  showAddGame = true,
  showSearch = true,
  loading = false,
  titlePlaceholder = false,
}: PageHeaderProps) {
  return (
    // relative : le panneau de recherche mobile s'ouvre juste sous l'en-tête
    <header className="relative mb-6 flex min-h-13 items-center justify-between gap-4">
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
          {eyebrow && <p className="truncate text-label text-muted-foreground">{eyebrow}</p>}
          {titlePlaceholder ? (
            <div aria-hidden="true" className="flex h-8 items-center">
              <span className="skeleton h-6 w-56 max-w-full rounded-sm" />
            </div>
          ) : (
            title && <TitleTag className="truncate text-3xl font-bold text-foreground">{title}</TitleTag>
          )}
        </div>
      </div>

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
