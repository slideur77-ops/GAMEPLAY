import type { ButtonHTMLAttributes } from "react";

// Button de DESIGN.md. Les autres variantes (ghost, destructive) viendront quand on en aura besoin.
type ButtonVariant = "primary" | "secondary";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent/90",
  secondary:
    "border border-border bg-surface-2 text-foreground hover:border-border-input",
};

// Classes du bouton, aussi utilisées par les liens qui doivent ressembler à un bouton
// (ex. « Créer un compte » sur l'accueil : c'est un lien, puisqu'il change de page).
export function buttonClassName(variant: ButtonVariant = "primary", className = "") {
  return `inline-flex min-h-11 items-center justify-center rounded-md px-4 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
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
