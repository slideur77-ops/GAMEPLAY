"use client";

import { useActionState, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { CloseIcon, LinkIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { linkFaceitNickname, unlinkFaceitNickname } from "@/lib/actions/faceit";
import { DEFAULT_THEME, FACEIT_NICKNAME_MAX_LENGTH } from "@/lib/constants";
import type { ActionState, Theme } from "@/lib/types";

// Relier, changer ou retirer mon pseudo Faceit (R10 ; DESIGN.md, Carte « Mes stats Faceit »).
// - Sans pseudo relié : le champ « Ton pseudo Faceit » et « Relier ».
// - Avec un pseudo : « Changer de pseudo » ouvre le même champ (prérempli), et « Retirer ce pseudo »
//   (R15, F31 : avant « Délier », en un clic) ouvre la fenêtre de confirmation ; « Retirer » remet le
//   pseudo à vide, avec « Retrait… » pendant l'envoi. Les deux passent par des Server Actions qui
//   revérifient tout (lib/actions/faceit.ts).
// Boutons secondaires : sur la fiche, la seule action bleue (au thème du jeu) reste « Enregistrer ».
// Pendant l'envoi : bouton désactivé et « Enregistrement… » (DESIGN.md, États).
// "use client" : le champ, l'ouverture du formulaire et l'état d'envoi vivent dans le navigateur.

const initialState: ActionState = {};

type FaceitLinkFormProps = {
  nickname: string | null;
  // Couleur de la fiche, pour la bande de la fenêtre de confirmation
  cover?: { theme: Theme; themeHue: number | null; themeIntensity: number | null };
};

export default function FaceitLinkForm({ nickname, cover }: FaceitLinkFormProps) {
  const [isEditing, setIsEditing] = useState(nickname === null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [linkState, linkAction, isLinking] = useActionState(linkFaceitNickname, initialState);
  const [unlinkState, unlinkAction, isUnlinking] = useActionState(unlinkFaceitNickname, initialState);

  if (!isEditing && nickname !== null) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            Changer de pseudo
          </Button>
          <Button variant="ghost" onClick={() => setIsConfirming(true)}>
            Retirer ce pseudo
          </Button>
        </div>
        <ConfirmDialog
          open={isConfirming}
          theme={cover?.theme ?? DEFAULT_THEME}
          themeHue={cover?.themeHue ?? null}
          themeIntensity={cover?.themeIntensity ?? null}
          onCancel={() => setIsConfirming(false)}
          title="Retirer ce pseudo ?"
          description={`Tes stats Faceit (${nickname}) ne s'afficheront plus sur cette fiche. Tu pourras relier un pseudo à nouveau.`}
          confirmLabel="Retirer"
          pendingLabel="Retrait…"
          pending={isUnlinking}
          error={isUnlinking ? undefined : unlinkState.formError}
          action={unlinkAction}
          icon={CloseIcon}
        />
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
