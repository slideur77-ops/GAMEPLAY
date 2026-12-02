import type { ComponentProps } from "react";

// Button de DESIGN.md, avec ses cinq variantes :
// - primary : l'action principale de l'écran (fond accent, léger halo accent sous le bouton) ;
//   plus sombre au survol (accent-hover) et pressé (accent-active), jamais plus clair (R5) ;
// - secondary : une action secondaire (fond surface-2, contour border-input : visible comme un bouton,
//   3:1 au moins, R14) ;
// - ghost : une petite action sans fond, en accent-text (ex. « Effacer » la note) ;
// - destructive : confirmer une suppression (fond danger, texte on-danger) ;
// - danger-ghost : ouvrir une suppression, contour et texte danger-text (« Supprimer ce jeu »).
type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "danger-ghost";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent shadow-button hover:bg-accent-hover active:bg-accent-active",
  secondary:
    "border border-border-input bg-surface-2 text-foreground hover:border-foreground",
  ghost: "text-accent-text hover:bg-surface-2",
  destructive: "bg-danger text-on-danger hover:bg-danger/90",
  "danger-ghost": "border border-danger-text text-danger-text hover:bg-danger-text/10",
};

// Classes du bouton, aussi utilisées par les liens qui doivent ressembler à un bouton
// (ex. « Créer un compte » sur l'accueil : c'est un lien, puisqu'il change de page).
// - 44 px de haut (zone cliquable minimale), rayon md, texte de 14 px en graisse 600 ;
// - gap-2 : une icône peut être placée devant le texte ;
// - au clic, léger enfoncement (scale 0,97), seulement si le système accepte les animations ;
// - focus clavier : contour de 2 px en accent-text, décalé de 3 px (DESIGN.md, Accessibilité).
export function buttonClassName(variant: ButtonVariant = "primary", className = "") {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold transition-[color,background-color,border-color,transform] motion-safe:active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`;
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
