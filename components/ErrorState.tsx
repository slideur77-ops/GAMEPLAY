"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { AlertIcon } from "@/components/icons";
import Button from "@/components/ui/Button";

// ErrorState de DESIGN.md : un message en danger-text et un bouton « Réessayer » (maquette 09).
// "use client" : le bouton redemande la page au serveur (router.refresh), sans recharger tout le site.
// Pendant ce temps, il affiche « Chargement… » et ne peut pas être recliqué.

type ErrorStateProps = {
  title: string;
  description: string;
};

export default function ErrorState({ title, description }: ErrorStateProps) {
  const router = useRouter();
  const [isRetrying, startTransition] = useTransition();

  return (
    <section className="flex flex-1 flex-col items-center justify-center py-12 text-center">
      <AlertIcon className="size-12 text-danger-text" />
      {/* role="alert" : le message est lu par les lecteurs d'écran dès qu'il apparaît */}
      <div role="alert">
        <h2 className="mt-6 text-xl font-semibold text-danger-text">{title}</h2>
        <p className="mt-2 text-base text-muted-foreground">{description}</p>
      </div>
      <Button
        variant="secondary"
        className="mt-6"
        disabled={isRetrying}
        onClick={() => startTransition(() => router.refresh())}
      >
        {isRetrying ? "Chargement…" : "Réessayer"}
      </Button>
    </section>
  );
}
