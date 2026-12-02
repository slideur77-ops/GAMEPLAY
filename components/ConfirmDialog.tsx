"use client";

import { useEffect, useId, useRef, type ComponentType, type ReactNode } from "react";
import GameCover from "@/components/GameCover";
import { TrashIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import type { Theme } from "@/lib/types";

// ConfirmDialog de DESIGN.md : fenêtre de confirmation avant une suppression (maquette etat-07).
// C'est la fenêtre native du navigateur (<dialog> ouvert avec showModal()) :
// - la page derrière est bloquée et le focus reste dans la fenêtre ;
// - Échap ou un clic sur le fond assombri ferment la fenêtre, comme « Annuler » ;
// - à la fermeture, le focus revient sur le bouton qui l'avait ouverte.
// Le focus arrive d'abord sur « Annuler », l'action sans risque, placé avant « Supprimer ».
// Fenêtre centrée, sur un fond assombri et flou ; petite bande du visuel du jeu en haut (thème du jeu),
// icône poubelle rouge, titre, phrase qui dit ce qui sera perdu, puis « Annuler » et « Supprimer ».
// À l'ouverture, le fond apparaît en fondu et la fenêtre grandit légèrement (app/globals.css),
// sauf si le système demande moins d'animations.
// R15 : la même fenêtre sert aussi à « Retirer ce pseudo » (Faceit) et à « Quitter sans enregistrer ? »
// (fiche) : icon remplace la poubelle (en haut et sur le bouton), cancelLabel remplace « Annuler ».

type ConfirmDialogProps = {
  open: boolean;
  // Thème du jeu, pour la bande de visuel en haut de la fenêtre
  theme: Theme;
  // Teinte exacte du jeu (R12), ou null
  themeHue?: number | null;
  // Intensité de la teinte (R16), ou null
  themeIntensity?: number | null;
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
  // Icône de la fenêtre et du bouton de confirmation (la poubelle par défaut)
  icon?: ComponentType<{ className?: string }>;
  // Texte du bouton qui ferme sans rien faire (« Annuler » par défaut)
  cancelLabel?: string;
};

export default function ConfirmDialog({
  open,
  theme,
  themeHue = null,
  themeIntensity = null,
  onCancel,
  title,
  description,
  confirmLabel,
  pendingLabel,
  pending,
  error,
  action,
  children,
  icon: Icon = TrashIcon,
  cancelLabel = "Annuler",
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
      // Clic sur le fond assombri, autour de la fenêtre
      onClick={(event) => {
        if (event.target === event.currentTarget) cancel();
      }}
      // Largeur : tout l'écran moins une marge sur mobile (max-width du navigateur), 448 px dès 640 px
      className="m-auto w-full animate-dialog-in overflow-hidden rounded-lg border border-border bg-surface p-0 text-foreground shadow-card-hover backdrop:animate-fade-in backdrop:bg-background/70 backdrop:backdrop-blur-sm sm:max-w-md"
    >
      {/* Le contenu remplit la fenêtre : un clic dedans ne touche jamais le fond assombri */}
      <GameCover theme={theme} hue={themeHue} intensity={themeIntensity} className="h-20 w-full" />
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <span
          aria-hidden="true"
          className="relative -mt-6 flex size-12 items-center justify-center rounded-md border border-danger-text/40 bg-surface text-danger-text shadow-card"
        >
          <Icon className="size-5" />
        </span>
        <h2 id={titleId} className="mt-4 text-xl font-bold wrap-break-word text-foreground">
          {title}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm text-muted-foreground">
          {description}
        </p>

        {error && (
          <p role="alert" className="mt-4 text-sm text-danger-text">
            {error}
          </p>
        )}

        <form action={action} className="mt-6 grid grid-cols-2 gap-3">
          {children}
          <Button
            ref={cancelRef}
            variant="secondary"
            disabled={pending}
            onClick={cancel}
            className="w-full"
          >
            {cancelLabel}
          </Button>
          <Button type="submit" variant="destructive" disabled={pending} className="w-full">
            <Icon className="size-4" />
            {pending ? pendingLabel : confirmLabel}
          </Button>
        </form>
      </div>
    </dialog>
  );
}
