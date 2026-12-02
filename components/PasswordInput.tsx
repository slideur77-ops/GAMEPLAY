"use client";

import { useState, type ComponentProps } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/icons";
import Input from "@/components/ui/Input";

// Champ « Mot de passe » de la connexion et de l'inscription (R15, F8 ; DESIGN.md, Connexion et inscription).
// Le même Input (cadenas à gauche, 52 px), avec un bouton œil de 44 px à droite dans le champ :
// - « Afficher le mot de passe » / « Masquer le mot de passe » (aria-label), aria-pressed = affiché ;
// - le mot de passe passe en texte clair, puis revient caché ; le curseur reste dans le champ si on y était.
// Le champ garde son nom (« password ») : mêmes règles et mêmes messages qu'avant.
// "use client" : le bouton change l'affichage du champ.

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type" | "icon" | "trailing">;

export default function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Masquer le mot de passe" : "Afficher le mot de passe";

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      icon={<LockIcon className="size-5" />}
      trailing={
        <button
          type="button"
          aria-label={label}
          aria-pressed={visible}
          aria-controls={props.id ?? props.name}
          onClick={() => setVisible((shown) => !shown)}
          className="flex size-11 items-center justify-center rounded-nest-in [--radius-outer:var(--radius-md)] [--pad:--spacing(1)] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          {visible ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
        </button>
      }
    />
  );
}
