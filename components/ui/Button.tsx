import type { ComponentProps } from "react";

// Button de DESIGN.md, avec ses cinq variantes :
// - primary : l'action principale de l'écran (fond accent) ;
// - secondary : une action secondaire (fond surface-2) ;
// - ghost : une petite action sans fond, en accent-text (ex. « Effacer » la note) ;
// - destructive : confirmer une suppression (fond danger, texte on-danger) ;
// - danger-ghost : ouvrir une suppression sans fond, en danger-text (« Supprimer ce jeu »).
type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "danger-ghost";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent/90",
  secondary:
    "border border-border bg-surface-2 text-foreground hover:border-border-input",
  ghost: "text-accent-text hover:bg-surface-2",
  destructive: "bg-danger text-on-danger hover:bg-danger/90",
  "danger-ghost": "text-danger-text hover:bg-surface-2",
};

// Classes du bouton, aussi utilisées par les liens qui doivent ressembler à un bouton
// (ex. « Créer un compte » sur l'accueil : c'est un lien, puisqu'il change de page).
export function buttonClassName(variant: ButtonVariant = "primary", className = "") {
  return `inline-flex min-h-11 items-center justify-center rounded-md px-4 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`;
}

// ComponentProps<"button"> : tous les attributs d'un bouton, et aussi ref
// (ex. la fenêtre de confirmation place le focus sur « Annuler »).
type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
};

export default function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClassName(variant, className)} {...props} />
  );
}
