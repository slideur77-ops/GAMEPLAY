import { PlatformIcon } from "@/components/icons";
import { PLATFORM_LABELS } from "@/lib/constants";
import type { Platform } from "@/lib/types";

// Les plateformes d'un jeu, sur sa carte (jaquette, bandeau et listes du tableau de bord).
// Chaque plateforme a son logo (DESIGN.md, Icônes).
// - Une seule plateforme : son logo et son nom, coupé avec « … » si la place manque.
// - Plusieurs : leurs logos côte à côte, dans l'ordre reçu (celui de PROJECT.md). Au-delà de 3,
//   « +2 » à la place des suivants, pour que la jaquette garde sa taille sur 2 colonnes à 375 px.
//   Tous les noms sont dans l'infobulle et lus par les lecteurs d'écran (« PC Steam, Switch ») :
//   l'information ne passe jamais par les logos seuls.
// La couleur et la taille du texte viennent du parent (className).

const MAX_LOGOS = 3;

type PlatformLogosProps = {
  platforms: Platform[];
  className?: string;
};

export default function PlatformLogos({ platforms, className = "" }: PlatformLogosProps) {
  const names = platforms.map((platform) => PLATFORM_LABELS[platform]).join(", ");

  if (platforms.length === 1) {
    return (
      <span className={`flex min-w-0 items-center gap-1 ${className}`}>
        {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
        <PlatformIcon platform={platforms[0]} className="size-3.5 shrink-0" />
        <span className="truncate">{names}</span>
      </span>
    );
  }

  const hidden = platforms.length - MAX_LOGOS;

  return (
    <span title={names} className={`flex min-w-0 items-center gap-2 ${className}`}>
      {platforms.slice(0, MAX_LOGOS).map((platform) => (
        <PlatformIcon key={platform} platform={platform} className="size-3.5 shrink-0" />
      ))}
      {hidden > 0 && (
        <span aria-hidden="true" className="shrink-0 font-mono">
          +{hidden}
        </span>
      )}
      <span className="sr-only">{names}</span>
    </span>
  );
}
