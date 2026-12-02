"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CloseIcon } from "@/components/icons";

// Toast de DESIGN.md : message en bas au centre après un enregistrement (« Modifications enregistrées »,
// nom du jeu en dessous), coche verte et bouton pour fermer. Il glisse depuis le bas (animate-toast-in)
// et disparaît seul après 4 secondes. Une fois arrivé, la coche fait une légère pulsation (R5 :
// confirmer l'enregistrement, 250 ms, une seule fois).
// Lecteurs d'écran : la zone role="status" existe dès l'arrivée sur la page, et le message
// y apparaît juste après : il est bien annoncé (une zone créée avec son texte ne l'est pas toujours).
// clearSearchParam : le paramètre de l'adresse qui a demandé le message (ex. « saved ») est effacé,
// sans recharger la page : en rechargeant, le message ne revient pas.
// "use client" : le message s'affiche, se ferme et disparaît tout seul dans le navigateur.

const SHOW_DELAY_MS = 150;
const VISIBLE_MS = 4000;

type ToastProps = {
  title: string;
  description?: string;
  clearSearchParam?: string;
};

export default function Toast({ title, description, clearSearchParam }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (clearSearchParam) {
      const url = new URL(window.location.href);
      if (url.searchParams.has(clearSearchParam)) {
        url.searchParams.delete(clearSearchParam);
        // Méthode native, prise en charge par Next : l'adresse change sans nouvelle requête
        window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
      }
    }

    const showTimer = window.setTimeout(() => setIsVisible(true), SHOW_DELAY_MS);
    const hideTimer = window.setTimeout(() => setIsVisible(false), SHOW_DELAY_MS + VISIBLE_MS);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [clearSearchParam]);

  return (
    // Au-dessus de la barre du bas sur mobile ; centré dans la page (à droite de la barre d'icônes) sur desktop
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-28 z-30 flex justify-center lg:bottom-8 lg:left-20"
    >
      {isVisible && (
        <div className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-center gap-3 rounded-nest [--radius-inner:var(--radius-md)] [--pad:calc(--spacing(3)_+_1px)] border border-border bg-surface p-3 shadow-card-hover">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-md border border-success-text/40 bg-success-tint text-success-text motion-safe:animate-pulse-once motion-safe:[animation-delay:var(--duration-slow)]"
          >
            <CheckIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            {description && <p className="truncate text-xs text-muted-foreground">{description}</p>}
          </div>
          <button
            type="button"
            aria-label="Fermer le message"
            onClick={() => setIsVisible(false)}
            className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
