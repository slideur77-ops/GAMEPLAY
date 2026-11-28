import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClassName } from "@/components/ui/Button";

// EmptyState de DESIGN.md (États, Vide ; maquettes etat-02 et etat-03) : l'icône dans un carré bleu,
// un titre, une phrase et un bouton d'action, dans un panneau bordé avec un léger halo bleu.
// Il prend toute la hauteur libre de la page et se centre dedans.
// Le bouton est un lien, puisqu'il change de page. L'icône (environ 28 px) vient du parent.
// T7 (« Aucun jeu pour ce filtre ») : un bouton secondaire facultatif avant le bouton principal
// (secondaryAction, ex. « Effacer les filtres »), et une icône facultative dans le bouton principal.
// role="status" sur le texte : un message qui apparaît après une recherche est annoncé aux lecteurs d'écran.

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action: {
    href: string;
    label: string;
    icon?: ReactNode;
  };
  secondaryAction?: ReactNode;
};

export default function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <section className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden rounded-lg border border-border px-6 py-16 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-radial from-accent/15 to-transparent to-60%"
      />
      <span className="flex size-16 items-center justify-center rounded-lg border border-accent/60 bg-accent-tint text-accent-text shadow-nav-active">
        {icon}
      </span>
      <div role="status">
        <h2 className="mt-6 text-xl font-bold text-foreground">{title}</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {secondaryAction}
        <Link href={action.href} className={buttonClassName("primary")}>
          {action.icon}
          {action.label}
        </Link>
      </div>
    </section>
  );
}
