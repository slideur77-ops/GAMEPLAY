"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { UserIcon } from "@/components/icons";
import Button from "@/components/ui/Button";
import { signOut } from "@/lib/actions/auth";

type AccountMenuProps = {
  username: string | null;
  email: string | null;
};

// Bouton d'envoi du formulaire de déconnexion : désactivé pendant l'envoi (pas de double clic)
function SignOutButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="secondary" disabled={pending} className="w-full">
      {pending ? "Déconnexion…" : "Se déconnecter"}
    </Button>
  );
}

// Avatar en haut à droite des pages réservées. Un clic ouvre un petit panneau :
// qui est connecté (pseudo, email) et le bouton pour se déconnecter.
// "use client" : il faut retenir si le panneau est ouvert ou fermé.
export default function AccountMenu({ username, email }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Panneau ouvert : il se ferme avec Échap (le focus revient sur l'avatar) ou par un clic à côté
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && containerRef.current?.contains(event.target)) {
        return;
      }
      setIsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Première lettre du pseudo, en majuscule (Array.from garde les accents et les emojis entiers)
  const initial = username ? Array.from(username)[0]?.toLocaleUpperCase("fr-FR") : undefined;

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Mon compte"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="flex size-11 items-center justify-center rounded-full border border-border bg-surface-2 text-base font-semibold text-foreground transition-colors hover:border-border-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
      >
        {initial ?? <UserIcon className="size-5" />}
      </button>

      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-20 mt-2 w-64 rounded-lg border border-border bg-surface p-4"
      >
        <p className="text-sm text-muted-foreground">Ton compte</p>
        {username && (
          <p className="mt-1 truncate text-base font-semibold text-foreground">{username}</p>
        )}
        {email && <p className="truncate text-sm text-muted-foreground">{email}</p>}
        <form action={signOut} className="mt-4">
          <SignOutButton />
        </form>
      </div>
    </div>
  );
}
