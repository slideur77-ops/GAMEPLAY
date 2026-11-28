"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { AlertIcon, HomeIcon, RefreshIcon } from "@/components/icons";
import Button, { buttonClassName } from "@/components/ui/Button";

// ErrorState de DESIGN.md (États, Erreur ; maquette etat-05) : l'icône dans un carré rouge,
// un titre, une phrase rassurante, puis « Réessayer » et « Retour au tableau de bord »,
// dans un panneau bordé avec un léger halo rouge.
// "use client" : « Réessayer » redemande la page au serveur (router.refresh), sans recharger tout le site.
// Pendant ce temps, il affiche « Chargement… » et ne peut pas être recliqué.

type ErrorStateProps = {
  title: string;
  description: string;
  // false sur le tableau de bord : « Retour au tableau de bord » n'y servirait à rien
  showDashboardLink?: boolean;
};

export default function ErrorState({ title, description, showDashboardLink = true }: ErrorStateProps) {
  const router = useRouter();
  const [isRetrying, startTransition] = useTransition();

  return (
    <section className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden rounded-lg border border-border px-6 py-16 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-radial from-danger/10 to-transparent to-60%"
      />
      <span className="flex size-16 items-center justify-center rounded-lg border border-danger-text/40 bg-surface text-danger-text">
        <AlertIcon className="size-7" />
      </span>
      {/* role="alert" : le message est lu par les lecteurs d'écran dès qu'il apparaît */}
      <div role="alert">
        <h2 className="mt-6 text-xl font-bold text-foreground">{title}</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          disabled={isRetrying}
          onClick={() => startTransition(() => router.refresh())}
        >
          <RefreshIcon className="size-4" />
          {isRetrying ? "Chargement…" : "Réessayer"}
        </Button>
        {showDashboardLink && (
          <Link href="/dashboard" className={buttonClassName("secondary")}>
            <HomeIcon className="size-4" />
            Retour au tableau de bord
          </Link>
        )}
      </div>
    </section>
  );
}
