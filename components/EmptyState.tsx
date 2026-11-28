import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClassName } from "@/components/ui/Button";

// EmptyState de DESIGN.md (États, Vide ; maquette etat-02) : l'icône dans un carré bleu,
// un titre, une phrase et un bouton d'action, dans un panneau bordé avec un léger halo bleu.
// Il prend toute la hauteur libre de la page et se centre dedans.
// Le bouton est un lien, puisqu'il change de page. L'icône (environ 28 px) vient du parent.

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action: {
    href: string;
    label: string;
  };
};

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <section className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden rounded-lg border border-border px-6 py-16 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-radial from-accent/15 to-transparent to-60%"
      />
      <span className="flex size-16 items-center justify-center rounded-lg border border-accent/60 bg-accent-tint text-accent-text shadow-nav-active">
        {icon}
      </span>
      <h2 className="mt-6 text-xl font-bold text-foreground">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      <Link href={action.href} className={buttonClassName("primary", "mt-6")}>
        {action.label}
      </Link>
    </section>
  );
}
