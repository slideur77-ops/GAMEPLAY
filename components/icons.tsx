import type { ReactNode } from "react";
import type { Platform } from "@/lib/types";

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

// Chevron vers la droite : rangée suivante (Découvrir, R8)
export function ChevronRightIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m9 18 6-6-6-6" />
    </IconBase>
  );
}

// Boussole : Découvrir (R8 ; DESIGN.md, navigations)
export function CompassIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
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

// Flèche vers la gauche : bouton retour rond (en-tête de page, connexion et inscription sur mobile)
export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </IconBase>
  );
}

// Flèche vers la droite : bouton « Créer un compte » de l'accueil
export function ArrowRightIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </IconBase>
  );
}

// Horloge : carte « Où tu en es » de l'accueil
export function ClockIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </IconBase>
  );
}

// Loupe : recherche (en-tête, « Filtrer par nom… », « Aucun jeu pour ce filtre »)
export function SearchIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </IconBase>
  );
}

// Moins : retirer une heure (compteur d'heures)
export function MinusIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M5 12h14" />
    </IconBase>
  );
}

// Poubelle : supprimer un jeu (carte « Supprimer ce jeu », barre d'action, fenêtre de confirmation)
export function TrashIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 12.5a1 1 0 0 0 1 .9h8a1 1 0 0 0 1-.9L18 7M10 11v5.5M14 11v5.5" />
    </IconBase>
  );
}

// Flèche en cercle : « Réessayer » (état d'erreur)
export function RefreshIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" />
    </IconBase>
  );
}

// Coche : aide de champ validée (« Pseudo disponible »)
export function CheckIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </IconBase>
  );
}

// Triangle de lecture : statut « En cours » (carte « Statuts » du tableau de bord)
export function PlayIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.2-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z" />
    </IconBase>
  );
}

// Deux barres : statut « En pause » (carte « Statuts » du tableau de bord)
export function PauseIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M9 5v14M15 5v14" />
    </IconBase>
  );
}

// Signet : statut « À jouer » (carte « Statuts » du tableau de bord)
export function BookmarkIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" />
    </IconBase>
  );
}

// Image : « Trouver l'image » et « Changer l'image » (R4)
export function ImageIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="9.5" r="1.5" />
      <path d="m21 16-5-5-9 9" />
    </IconBase>
  );
}

// Enveloppe : champ Email et fenêtre « Vérifie ta boîte mail » (R5)
export function MailIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6 8.5-6" />
    </IconBase>
  );
}

// Cadenas : champ Mot de passe (R5)
export function LockIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </IconBase>
  );
}

// Œil ouvert : « Afficher le mot de passe » (R15)
export function EyeIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </IconBase>
  );
}

// Œil barré : « Masquer le mot de passe » (R15)
export function EyeOffIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M10.6 5.6A9.9 9.9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.3 17.3 0 0 1-2.6 3.4M6.4 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5a9.4 9.4 0 0 0 4.6-1.2" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m3 3 18 18" />
    </IconBase>
  );
}

// Maillon de chaîne : « Colle le lien d'une image » (R4)
export function LinkIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </IconBase>
  );
}

// Pouce en haut et pouce en bas : avis Steam positif ou négatif (R9). Toujours avec un texte à côté
// ou un libellé : jamais la couleur ni l'icône seules.
export function ThumbUpIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z" />
      <path d="M7 10l4-7a2.5 2.5 0 0 1 2.5 2.5V9h5.3a2 2 0 0 1 2 2.3l-1.2 8A2 2 0 0 1 17.6 21H7" />
    </IconBase>
  );
}
export function ThumbDownIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M17 14V3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1z" />
      <path d="M17 14l-4 7a2.5 2.5 0 0 1-2.5-2.5V15H5.2a2 2 0 0 1-2-2.3l1.2-8A2 2 0 0 1 6.4 3H17" />
    </IconBase>
  );
}

// Flèche qui sort d'un carré : lien qui s'ouvre dans un nouvel onglet (Steam, Faceit)
export function ExternalLinkIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </IconBase>
  );
}

// ---------------------------------------------------------------------------------------------
// Plateformes (DESIGN.md, Icônes) : un logo pour chacune des 7 plateformes.
// - PC Steam, PC Epic, PS5 et Switch : logos officiels en une couleur. Les tracés sont recopiés
//   tels quels depuis docs/brand/platforms/ (Simple Icons, CC0) ; seule la couleur change
//   (currentColor). Ces logos appartiennent à leurs marques et indiquent seulement la plateforme.
// - Xbox : manette générique (pas de logo libre). PC (autre) : écran. Mobile : téléphone.
// Décoratives : le nom de la plateforme est toujours écrit à côté.

type BrandPlatform = "pc_steam" | "pc_epic" | "ps5" | "switch";

const BRAND_PATHS: Record<BrandPlatform, string> = {
  // docs/brand/platforms/steam.svg
  pc_steam:
    "M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z",
  // docs/brand/platforms/epic-games.svg
  pc_epic:
    "M3.537 0C2.165 0 1.66.506 1.66 1.879V18.44a4.262 4.262 0 00.02.433c.031.3.037.59.316.92.027.033.311.245.311.245.153.075.258.13.43.2l8.335 3.491c.433.199.614.276.928.27h.002c.314.006.495-.071.928-.27l8.335-3.492c.172-.07.277-.124.43-.2 0 0 .284-.211.311-.243.28-.33.285-.621.316-.92a4.261 4.261 0 00.02-.434V1.879c0-1.373-.506-1.88-1.878-1.88zm13.366 3.11h.68c1.138 0 1.688.553 1.688 1.696v1.88h-1.374v-1.8c0-.369-.17-.54-.523-.54h-.235c-.367 0-.537.17-.537.539v5.81c0 .369.17.54.537.54h.262c.353 0 .523-.171.523-.54V8.619h1.373v2.143c0 1.144-.562 1.71-1.7 1.71h-.694c-1.138 0-1.7-.566-1.7-1.71V4.82c0-1.144.562-1.709 1.7-1.709zm-12.186.08h3.114v1.274H6.117v2.603h1.648v1.275H6.117v2.774h1.74v1.275h-3.14zm3.816 0h2.198c1.138 0 1.7.564 1.7 1.708v2.445c0 1.144-.562 1.71-1.7 1.71h-.799v3.338h-1.4zm4.53 0h1.4v9.201h-1.4zm-3.13 1.235v3.392h.575c.354 0 .523-.171.523-.54V4.965c0-.368-.17-.54-.523-.54zm-3.74 10.147a1.708 1.708 0 01.591.108 1.745 1.745 0 01.49.299l-.452.546a1.247 1.247 0 00-.308-.195.91.91 0 00-.363-.068.658.658 0 00-.28.06.703.703 0 00-.224.163.783.783 0 00-.151.243.799.799 0 00-.056.299v.008a.852.852 0 00.056.31.7.7 0 00.157.245.736.736 0 00.238.16.774.774 0 00.303.058.79.79 0 00.445-.116v-.339h-.548v-.565H7.37v1.255a2.019 2.019 0 01-.524.307 1.789 1.789 0 01-.683.123 1.642 1.642 0 01-.602-.107 1.46 1.46 0 01-.478-.3 1.371 1.371 0 01-.318-.455 1.438 1.438 0 01-.115-.58v-.008a1.426 1.426 0 01.113-.57 1.449 1.449 0 01.312-.46 1.418 1.418 0 01.474-.309 1.58 1.58 0 01.598-.111 1.708 1.708 0 01.045 0zm11.963.008a2.006 2.006 0 01.612.094 1.61 1.61 0 01.507.277l-.386.546a1.562 1.562 0 00-.39-.205 1.178 1.178 0 00-.388-.07.347.347 0 00-.208.052.154.154 0 00-.07.127v.008a.158.158 0 00.022.084.198.198 0 00.076.066.831.831 0 00.147.06c.062.02.14.04.236.061a3.389 3.389 0 01.43.122 1.292 1.292 0 01.328.17.678.678 0 01.207.24.739.739 0 01.071.337v.008a.865.865 0 01-.081.382.82.82 0 01-.229.285 1.032 1.032 0 01-.353.18 1.606 1.606 0 01-.46.061 2.16 2.16 0 01-.71-.116 1.718 1.718 0 01-.593-.346l.43-.514c.277.223.578.335.9.335a.457.457 0 00.236-.05.157.157 0 00.082-.142v-.008a.15.15 0 00-.02-.077.204.204 0 00-.073-.066.753.753 0 00-.143-.062 2.45 2.45 0 00-.233-.062 5.036 5.036 0 01-.413-.113 1.26 1.26 0 01-.331-.16.72.72 0 01-.222-.243.73.73 0 01-.082-.36v-.008a.863.863 0 01.074-.359.794.794 0 01.214-.283 1.007 1.007 0 01.34-.185 1.423 1.423 0 01.448-.066 2.006 2.006 0 01.025 0zm-9.358.025h.742l1.183 2.81h-.825l-.203-.499H8.623l-.198.498h-.81zm2.197.02h.814l.663 1.08.663-1.08h.814v2.79h-.766v-1.602l-.711 1.091h-.016l-.707-1.083v1.593h-.754zm3.469 0h2.235v.658h-1.473v.422h1.334v.61h-1.334v.442h1.493v.658h-2.255zm-5.3.897l-.315.793h.624zm-1.145 5.19h8.014l-4.09 1.348z",
  // docs/brand/platforms/playstation.svg
  ps5: "M8.984 2.596v17.547l3.915 1.261V6.688c0-.69.304-1.151.794-.991.636.18.76.814.76 1.505v5.875c2.441 1.193 4.362-.002 4.362-3.152 0-3.237-1.126-4.675-4.438-5.827-1.307-.448-3.728-1.186-5.39-1.502zm4.656 16.241l6.296-2.275c.715-.258.826-.625.246-.818-.586-.192-1.637-.139-2.357.123l-4.205 1.5V14.98l.24-.085s1.201-.42 2.913-.615c1.696-.18 3.785.03 5.437.661 1.848.601 2.04 1.472 1.576 2.072-.465.6-1.622 1.036-1.622 1.036l-8.544 3.107V18.86zM1.807 18.6c-1.9-.545-2.214-1.668-1.352-2.32.801-.586 2.16-1.052 2.16-1.052l5.615-2.013v2.313L4.205 17c-.705.271-.825.632-.239.826.586.195 1.637.15 2.343-.12L8.247 17v2.074c-.12.03-.256.044-.39.073-1.939.331-3.996.196-6.038-.479z",
  // docs/brand/platforms/nintendo-switch.svg
  switch:
    "M14.176 24h3.674c3.376 0 6.15-2.774 6.15-6.15V6.15C24 2.775 21.226 0 17.85 0H14.1c-.074 0-.15.074-.15.15v23.7c-.001.076.075.15.226.15zm4.574-13.199c1.351 0 2.399 1.125 2.399 2.398 0 1.352-1.125 2.4-2.399 2.4-1.35 0-2.4-1.049-2.4-2.4-.075-1.349 1.05-2.398 2.4-2.398zM11.4 0H6.15C2.775 0 0 2.775 0 6.15v11.7C0 21.226 2.775 24 6.15 24h5.25c.074 0 .15-.074.15-.149V.15c.001-.076-.075-.15-.15-.15zM9.676 22.051H6.15c-2.326 0-4.201-1.875-4.201-4.201V6.15c0-2.326 1.875-4.201 4.201-4.201H9.6l.076 20.102zM3.75 7.199c0 1.275.975 2.25 2.25 2.25s2.25-.975 2.25-2.25c0-1.273-.975-2.25-2.25-2.25s-2.25.977-2.25 2.25z",
};

// Logo de marque, plein. Le cadre est un peu plus grand que le logo (viewBox -2 -2 28 28) :
// le logo garde ses formes et paraît de la même taille que les icônes au trait à côté.
function BrandIcon({ d, className }: IconProps & { d: string }) {
  return (
    <svg viewBox="-2 -2 28 28" aria-hidden="true" fill="currentColor" className={className}>
      <path d={d} />
    </svg>
  );
}

// Écran : PC (autre). Exportée : elle illustre aussi la carte « Toutes tes plateformes » de l'accueil.
export function MonitorIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </IconBase>
  );
}

// Manette générique : Xbox (la seule manette de l'appli, DESIGN.md)
function GamepadIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M7 7h10a4.5 4.5 0 0 1 4.4 5.5l-.9 4a2.3 2.3 0 0 1-4 1L14.8 16H9.2l-1.7 1.5a2.3 2.3 0 0 1-4-1l-.9-4A4.5 4.5 0 0 1 7 7z" />
      <path d="M8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01" />
    </IconBase>
  );
}

// Téléphone : Mobile
function PhoneIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M11 18h2" />
    </IconBase>
  );
}

// Le logo d'une plateforme : <PlatformIcon platform="pc_steam" className="size-4" />
export function PlatformIcon({ platform, className }: IconProps & { platform: Platform }) {
  switch (platform) {
    case "pc_steam":
    case "pc_epic":
    case "ps5":
    case "switch":
      return <BrandIcon d={BRAND_PATHS[platform]} className={className} />;
    case "pc_other":
      return <MonitorIcon className={className} />;
    case "xbox":
      return <GamepadIcon className={className} />;
    case "mobile":
      return <PhoneIcon className={className} />;
  }
}
