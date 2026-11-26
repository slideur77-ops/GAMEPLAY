import type { ReactNode } from "react";

// Icônes simples, dessinées à la main dans le même style : trait de 2 px, bouts arrondis.
// Elles prennent la couleur du texte (currentColor) et sont cachées aux lecteurs d'écran :
// le lien ou le bouton qui les contient porte toujours un libellé.

type IconProps = {
  className?: string;
};

function IconBase({
  className,
  filled = false,
  children,
}: IconProps & { filled?: boolean; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

// Maison : Accueil (tableau de bord)
export function HomeIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M4 10 12 3.5 20 10v9.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1z" />
    </IconBase>
  );
}

// Grille de 4 carrés : Bibliothèque
export function LibraryIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </IconBase>
  );
}

// Plus : Ajouter un jeu
export function PlusIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M12 5v14M5 12h14" />
    </IconBase>
  );
}

// Croix : fermer le formulaire d'ajout et revenir à la bibliothèque
export function CloseIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </IconBase>
  );
}

// Chevron vers la gauche : revenir de la fiche d'un jeu à la bibliothèque
export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m15 18-6-6 6-6" />
    </IconBase>
  );
}

// Cœur : favori. Vide quand le jeu n'est pas en favori, plein quand il l'est.
export function HeartIcon({ className, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <IconBase className={className} filled={filled}>
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z" />
    </IconBase>
  );
}

// Chevron vers le bas : menus déroulants (Select)
export function ChevronDownIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m6 9 6 6 6-6" />
    </IconBase>
  );
}

// Cercle avec un point d'exclamation : erreur de chargement
export function AlertIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </IconBase>
  );
}

// Silhouette : avatar quand le pseudo n'a pas pu être lu
export function UserIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </IconBase>
  );
}
