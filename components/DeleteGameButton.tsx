"use client";

import { useActionState, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { TrashIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import { deleteGame } from "@/lib/actions/library";
import type { ActionState, Theme } from "@/lib/types";

// Bouton qui ouvre la fenêtre de confirmation de suppression (maquette etat-07), sur la fiche.
// Deux formes :
// - "button" : « Supprimer » avec la poubelle, dans la carte « Supprimer ce jeu » (desktop) ;
// - "icon" : la poubelle seule, dans la barre d'action fixe en bas de la fiche (mobile).
// Rien n'est envoyé tant que « Supprimer » n'est pas confirmé dans la fenêtre.
// Une fois supprimé, l'action renvoie vers /library.

type DeleteGameButtonProps = {
  entryId: string;
  gameName: string;
  platformLabel: string;
  theme: Theme;
  variant: "button" | "icon";
};

const initialState: ActionState = {};

export default function DeleteGameButton({
  entryId,
  gameName,
  platformLabel,
  theme,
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
        <Button variant="danger-ghost" onClick={() => setIsOpen(true)} className="shrink-0">
          <TrashIcon className="size-4" />
          Supprimer
        </Button>
      )}

      <ConfirmDialog
        open={isOpen}
        theme={theme}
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
