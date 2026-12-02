"use client";

import { useActionState, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { TrashIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import { deleteGame } from "@/lib/actions/library";
import type { ActionState, Theme } from "@/lib/types";

// Bouton qui ouvre la fenêtre de confirmation de suppression (maquette etat-07), sur la fiche.
// Deux formes :
// - "link" : lien discret « Supprimer ce jeu » en danger-text, en bas de « Mon avancement » (desktop, R5 :
//   il remplace la grande carte rouge) ; 44 px de haut pour le toucher ;
// - "icon" : la poubelle seule, dans la barre d'action fixe en bas de la fiche (mobile).
// Rien n'est envoyé tant que « Supprimer » n'est pas confirmé dans la fenêtre.
// Une fois supprimé, l'action renvoie vers /library.

type DeleteGameButtonProps = {
  entryId: string;
  gameName: string;
  platformLabel: string;
  theme: Theme;
  // Teinte exacte du jeu (R12), ou null
  themeHue?: number | null;
  // Intensité de la teinte (R16), ou null
  themeIntensity?: number | null;
  variant: "link" | "icon";
};

const initialState: ActionState = {};

export default function DeleteGameButton({
  entryId,
  gameName,
  platformLabel,
  theme,
  themeHue = null,
  themeIntensity = null,
  variant,
}: DeleteGameButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, pending] = useActionState(deleteGame, initialState);

  return (
    <>
      {variant === "icon" ? (
        // Icône seule : le libellé est donné aux lecteurs d'écran (aria-label). 48 px, comme le bouton voisin.
        <Button
          variant="danger-ghost"
          aria-label="Supprimer ce jeu"
          onClick={() => setIsOpen(true)}
          className="size-12 shrink-0"
        >
          <TrashIcon className="size-5" />
        </Button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-medium text-danger-text underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          <TrashIcon className="size-4" />
          Supprimer ce jeu
        </button>
      )}

      <ConfirmDialog
        open={isOpen}
        theme={theme}
        themeHue={themeHue}
        themeIntensity={themeIntensity}
        onCancel={() => setIsOpen(false)}
        title={`Supprimer ${gameName} ?`}
        // La plateforme est précisée : avec T6, seul ce jeu sur cette plateforme est supprimé
        description={`Tes heures, ta note et ton avis sur ${platformLabel} seront perdus.`}
        confirmLabel="Supprimer"
        pendingLabel="Suppression…"
        pending={pending}
        error={pending ? undefined : state.formError}
        action={formAction}
      >
        <input type="hidden" name="id" value={entryId} />
      </ConfirmDialog>
    </>
  );
}
