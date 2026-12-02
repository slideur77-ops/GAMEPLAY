"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { CloseIcon } from "@/components/icons";

// Fenêtre de base (R4), dans le style de ConfirmDialog (DESIGN.md, ConfirmDialog et Accessibilité) :
// fenêtre native du navigateur (<dialog> ouvert avec showModal()), centrée sur un fond assombri et flou.
// - La page derrière est bloquée et le focus reste dans la fenêtre.
// - Échap, la croix (44 px) ou un clic sur le fond assombri la ferment (onClose).
// - À l'ouverture, le focus va sur initialFocusRef (sinon sur la croix) ; à la fermeture,
//   il revient sur l'élément qui l'avait ouverte (comportement du navigateur).
// - Le fond apparaît en fondu et la fenêtre grandit légèrement, sauf si le système demande
//   moins d'animations (app/globals.css).
// Utilisée par le sélecteur d'image de la fiche (ImagePicker).

type ModalProps = {
  open: boolean;
  onClose: () => void;
  // Identifiant du titre (h2) placé dans children : il nomme la fenêtre pour les lecteurs d'écran
  labelledBy: string;
  describedBy?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  // Largeur maximale à partir de 640 px (ex. « sm:max-w-md »)
  widthClassName?: string;
  children: ReactNode;
};

export default function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  initialFocusRef,
  widthClassName = "sm:max-w-md",
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Ouvrir ou fermer la fenêtre du navigateur quand « open » change
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      (initialFocusRef?.current ?? closeRef.current)?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, initialFocusRef]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      // Échap : le navigateur fermerait la fenêtre tout seul ; on passe par onClose
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Fenêtre fermée autrement (rare) : on garde « open » à jour
      onClose={() => {
        if (open) onClose();
      }}
      // Clic sur le fond assombri, autour de la fenêtre
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-full animate-dialog-in overflow-hidden rounded-nest [--radius-inner:var(--radius-md)] [--pad:calc(--spacing(2)_+_1px)] border border-border bg-surface p-0 text-foreground shadow-card-hover backdrop:animate-fade-in backdrop:bg-background/70 backdrop:backdrop-blur-sm ${widthClassName}`}
    >
      {/* Le contenu remplit la fenêtre : un clic dedans ne touche jamais le fond assombri */}
      <div className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <button
          ref={closeRef}
          type="button"
          aria-label="Fermer"
          onClick={onClose}
          className="absolute top-2 right-2 z-10 flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          <CloseIcon className="size-5" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
