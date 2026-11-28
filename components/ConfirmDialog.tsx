"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Button from "@/components/ui/Button";

// ConfirmDialog de DESIGN.md : fenêtre de confirmation avant une suppression (maquette 12).
// C'est la fenêtre native du navigateur (<dialog> ouvert avec showModal()) :
// - la page derrière est bloquée et le clavier reste dans la fenêtre ;
// - Échap ou un clic sur le fond grisé ferment la fenêtre, comme « Annuler » ;
// - à la fermeture, le focus revient sur le bouton qui l'avait ouverte.
// Le focus arrive d'abord sur « Annuler », l'action sans risque.
// Mobile : la fenêtre monte du bas de l'écran. À partir de md : elle est centrée.
// À l'ouverture, le fond apparaît en fondu et la fenêtre grandit légèrement (app/globals.css),
// sauf si le système demande moins d'animations.

type ConfirmDialogProps = {
  open: boolean;
  onCancel: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  // Texte du bouton de confirmation pendant l'envoi (ex. « Suppression… »)
  pendingLabel: string;
  pending: boolean;
  error?: string;
  // Le formulaire envoyé par le bouton de confirmation (Server Action)
  action: (formData: FormData) => void;
  // Champs cachés envoyés avec la confirmation (ex. l'identifiant du jeu)
  children?: ReactNode;
};

export default function ConfirmDialog({
  open,
  onCancel,
  title,
  description,
  confirmLabel,
  pendingLabel,
  pending,
  error,
  action,
  children,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Ouvrir ou fermer la fenêtre du navigateur quand « open » change
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Pendant l'envoi, on ne peut plus annuler : la suppression est déjà partie
  function cancel() {
    if (!pending) onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      // Échap : le navigateur fermerait la fenêtre tout seul ; on passe par « Annuler »
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
      // Fenêtre fermée autrement (rare) : on garde « open » à jour
      onClose={() => {
        if (open) onCancel();
      }}
      // Clic sur le fond grisé, autour de la fenêtre
      onClick={(event) => {
        if (event.target === event.currentTarget) cancel();
      }}
      className="mt-auto w-full max-w-none animate-dialog-in rounded-t-lg border-t border-border bg-surface text-foreground backdrop:animate-fade-in backdrop:bg-background/80 md:mx-auto md:mb-auto md:max-w-form md:rounded-lg md:border"
    >
      {/* Le contenu remplit la fenêtre : un clic dedans ne touche jamais le fond grisé */}
      <div className="px-4 pt-6 pb-8 md:p-6">
        <h2 id={titleId} className="text-xl font-semibold text-foreground">
          {title}
        </h2>
        <p id={descriptionId} className="mt-2 text-base text-muted-foreground">
          {description}
        </p>

        {error && (
          <p role="alert" className="mt-4 text-sm text-danger-text">
            {error}
          </p>
        )}

        <form action={action} className="mt-6 flex flex-col gap-3">
          {children}
          <Button type="submit" variant="destructive" disabled={pending} className="w-full">
            {pending ? pendingLabel : confirmLabel}
          </Button>
          <Button
            ref={cancelRef}
            variant="secondary"
            disabled={pending}
            onClick={cancel}
            className="w-full"
          >
            Annuler
          </Button>
        </form>
      </div>
    </dialog>
  );
}
