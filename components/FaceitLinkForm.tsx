"use client";

import { useActionState, useState } from "react";
import { LinkIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { linkFaceitNickname, unlinkFaceitNickname } from "@/lib/actions/faceit";
import { FACEIT_NICKNAME_MAX_LENGTH } from "@/lib/constants";
import type { ActionState } from "@/lib/types";

// Relier, changer ou délier mon pseudo Faceit (R10 ; DESIGN.md, Carte « Mes stats Faceit »).
// - Sans pseudo relié : le champ « Ton pseudo Faceit » et « Relier ».
// - Avec un pseudo : « Changer de pseudo » ouvre le même champ (prérempli), et « Délier » remet le
//   pseudo à vide. Les deux passent par des Server Actions qui revérifient tout (lib/actions/faceit.ts).
// Boutons secondaires : sur la fiche, la seule action bleue (au thème du jeu) reste « Enregistrer ».
// Pendant l'envoi : bouton désactivé et « Enregistrement… » (DESIGN.md, États).
// "use client" : le champ, l'ouverture du formulaire et l'état d'envoi vivent dans le navigateur.

const initialState: ActionState = {};

export default function FaceitLinkForm({ nickname }: { nickname: string | null }) {
  const [isEditing, setIsEditing] = useState(nickname === null);
  const [linkState, linkAction, isLinking] = useActionState(linkFaceitNickname, initialState);
  const [unlinkState, unlinkAction, isUnlinking] = useActionState(unlinkFaceitNickname, initialState);

  if (!isEditing && nickname !== null) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            Changer de pseudo
          </Button>
          <form action={unlinkAction}>
            <Button type="submit" variant="ghost" disabled={isUnlinking}>
              {isUnlinking ? "Enregistrement…" : "Délier"}
            </Button>
          </form>
        </div>
        {unlinkState.formError && (
          <p role="alert" className="text-sm text-danger-text">
            {unlinkState.formError}
          </p>
        )}
      </div>
    );
  }

  return (
    <form action={linkAction} className="flex flex-col gap-3" noValidate>
      <Input
        name="faceit_nickname"
        label="Ton pseudo Faceit"
        defaultValue={nickname ?? ""}
        // Ouvert par « Changer de pseudo » : le bouton disparaît, le curseur va dans le champ
        // (le clavier et les lecteurs d'écran ne perdent pas leur place)
        autoFocus={nickname !== null}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={FACEIT_NICKNAME_MAX_LENGTH}
        hint="Lettres, chiffres, _ et -, comme sur ton profil Faceit."
        error={linkState.formError}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="secondary" disabled={isLinking}>
          <LinkIcon className="size-4" />
          {isLinking ? "Enregistrement…" : "Relier"}
        </Button>
        {nickname !== null && (
          <Button variant="ghost" onClick={() => setIsEditing(false)}>
            Annuler
          </Button>
        )}
      </div>
    </form>
  );
}
