"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { MailIcon } from "@/components/icons";
import { buttonClassName } from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

// Fenêtre « Vérifie ta boîte mail » après « Créer mon compte » (R5 ; DESIGN.md, Connexion et inscription).
// Même style que la fenêtre de suppression (Modal) : fond assombri, focus gardé dans la fenêtre,
// Échap ou la croix pour fermer. Le focus arrive d'abord sur « Aller à la connexion ».
// Le texte est le même que l'adresse soit nouvelle ou déjà inscrite (audit de sécurité : on ne révèle
// pas si un email a un compte). Jamais en rouge : c'est un succès.
// L'adresse tapée vient du formulaire et reste en mémoire React seulement (ni localStorage ni
// sessionStorage). L'enveloppe fait une seule pulsation à l'ouverture (moment important et rare).

type EmailSentDialogProps = {
  open: boolean;
  email: string;
  onClose: () => void;
};

export default function EmailSentDialog({ open, email, onClose }: EmailSentDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const loginRef = useRef<HTMLAnchorElement>(null);

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      initialFocusRef={loginRef}
    >
      <div className="flex flex-col items-center px-6 pt-10 pb-6 text-center sm:px-8">
        <span
          aria-hidden="true"
          className="flex size-16 items-center justify-center rounded-lg bg-accent text-on-accent shadow-button motion-safe:animate-pulse-once motion-safe:[animation-delay:var(--duration-slow)]"
        >
          <MailIcon className="size-8" />
        </span>
        <h2 id={titleId} className="mt-5 text-2xl font-bold text-foreground">
          Vérifie ta boîte mail
        </h2>
        <p id={descriptionId} className="mt-2 text-sm text-muted-foreground">
          On t&apos;a envoyé un lien de confirmation à{" "}
          <span className="font-semibold wrap-break-word text-foreground">{email}</span>. Clique dessus, puis
          connecte-toi.
        </p>
        <p className="mt-3 text-xs text-subtle-foreground">
          Rien reçu&nbsp;? Regarde dans les spams, l&apos;email peut mettre une minute.
        </p>
        <Link ref={loginRef} href="/login" className={buttonClassName("primary", "mt-6 min-h-12 w-full")}>
          Aller à la connexion
        </Link>
      </div>
    </Modal>
  );
}
