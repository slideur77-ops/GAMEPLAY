import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClassName } from "@/components/ui/Button";

// EmptyState de DESIGN.md : une icône, une phrase, une explication et un bouton d'action.
// Il prend toute la hauteur libre de la page et se centre dedans (maquette 07).
// Le bouton est un lien, puisqu'il change de page.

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
    <section className="flex flex-1 flex-col items-center justify-center py-12 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <h2 className="mt-6 text-xl font-semibold text-foreground">{title}</h2>
      <p className="mt-2 text-base text-muted-foreground">{description}</p>
      <Link href={action.href} className={buttonClassName("primary", "mt-6")}>
        {action.label}
      </Link>
    </section>
  );
}
