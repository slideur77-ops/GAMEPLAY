"use client";

import { useActionState, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import Button from "@/components/ui/Button";
import { deleteGame } from "@/lib/actions/library";
import type { ActionState } from "@/lib/types";

// « Supprimer ce jeu » en bas de la fiche (maquette 06), puis la fenêtre de confirmation (maquette 12).
// Rien n'est envoyé tant que « Supprimer » n'est pas confirmé dans la fenêtre.
// Une fois supprimé, l'action renvoie vers /library.

type DeleteGameButtonProps = {
  entryId: string;
  gameName: string;
  platformLabel: string;
};

const initialState: ActionState = {};

export default function DeleteGameButton({
  entryId,
  gameName,
  platformLabel,
}: DeleteGameButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, pending] = useActionState(deleteGame, initialState);

  return (
    <>
      <Button variant="danger-ghost" onClick={() => setIsOpen(true)}>
        Supprimer ce jeu
      </Button>

      <ConfirmDialog
        open={isOpen}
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
