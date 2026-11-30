"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { UserIcon } from "@/components/icons";
import { NavTooltip } from "@/components/MemberNav";
import Button from "@/components/ui/Button";
import { signOut } from "@/lib/actions/auth";

// Où est l'avatar :
// - "header" : dans l'en-tête de page (mobile), le panneau s'ouvre en dessous, aligné à droite ;
// - "sidebar" : en bas de la barre d'icônes (desktop), le panneau s'ouvre à droite de l'avatar.
export type AccountMenuPlacement = "header" | "sidebar";

type AccountMenuProps = {
  placement: AccountMenuPlacement;
  username: string | null;
  email: string | null;
};

// Le panneau s'ouvre depuis l'avatar (DESIGN.md, Animations) : son origine est du côté du bouton
const PANEL_PLACEMENT: Record<AccountMenuPlacement, string> = {
  header: "top-full right-0 mt-2 origin-top-right",
  sidebar: "bottom-0 left-full ml-5 origin-bottom-left",
};

// Taille et forme de l'avatar : 44 px, rond (DESIGN.md, Rayons « full »)
const AVATAR_SIZE = "size-11 rounded-full";

// Rond gris à la place de l'avatar, pendant que le serveur lit qui est connecté
export function AccountAvatarPlaceholder() {
  return <div aria-hidden="true" className={`skeleton shrink-0 ${AVATAR_SIZE}`} />;
}

// Bouton d'envoi du formulaire de déconnexion : désactivé pendant l'envoi (pas de double clic)
function SignOutButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="secondary" disabled={pending} className="w-full">
      {pending ? "Déconnexion…" : "Se déconnecter"}
    </Button>
  );
}

// Avatar des pages réservées : initiale du pseudo sur un rond neutre (surface-2, anneau border) ;
// le bleu est réservé à l'élément actif de la navigation (R5, règle 60-30-10).
// Le panneau sort de l'avatar : échelle 0,96 → 1 et fondu (duration-base, ease-out),
// sortie plus courte (duration-exit, ease-in). Fermé, il est invisible : ni lu, ni atteint au clavier.
// Un clic ouvre un petit panneau : qui est connecté (pseudo, email) et le bouton pour se déconnecter.
// Échap ou un clic à côté le ferme, dans la barre d'icônes comme dans l'en-tête.
// "use client" : il faut retenir si le panneau est ouvert ou fermé.
export default function AccountMenu({ placement, username, email }: AccountMenuProps) {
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
        className={`group relative flex items-center justify-center border border-border bg-surface-2 text-base font-semibold text-foreground transition-colors hover:border-border-input focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text ${AVATAR_SIZE}`}
      >
        {initial ?? <UserIcon className="size-5" />}
        {/* Infobulle de la barre d'icônes, cachée quand le panneau est ouvert (il prend sa place) */}
        {placement === "sidebar" && !isOpen && <NavTooltip>Mon compte</NavTooltip>}
      </button>

      <div
        id={panelId}
        className={`absolute z-20 w-64 rounded-lg border border-border bg-surface p-4 text-left shadow-card-hover transition-[opacity,scale,visibility] ${PANEL_PLACEMENT[placement]} ${
          isOpen
            ? "visible scale-100 opacity-100 duration-(--duration-base) ease-out"
            : "invisible scale-96 opacity-0 duration-(--duration-exit) ease-in"
        }`}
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
