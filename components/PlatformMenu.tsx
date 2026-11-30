"use client";

import { MonitorIcon, PlatformIcon } from "@/components/icons";
import SelectMenu, { type SelectMenuOption } from "@/components/ui/SelectMenu";
import { PLATFORM_LABELS } from "@/lib/constants";
import type { Platform } from "@/lib/types";
import { isPlatform } from "@/lib/validation";

// Menu des plateformes de la bibliothèque (R5 ; DESIGN.md, Bibliothèque) : un vrai menu de l'appli,
// à la place de la liste du navigateur. Depuis R6, c'est le menu déroulant commun (ui/SelectMenu) :
// même clavier, même animation que le menu du genre.
// - Chaque plateforme avec son logo et son nombre de jeux ; « Toutes les plateformes » en premier.
// - Sans plateforme choisie, le bouton affiche « Plateformes » (il tient sans « … »).
// - Bouton neutre : contour foreground quand une plateforme est choisie (le bleu reste au statut choisi).
// - À partir de 768 px, la liste fait 288 px et se cale à droite du bouton.

type PlatformMenuProps = {
  value: Platform | null;
  // Nombre de jeux par plateforme et nombre total de jeux (« Toutes les plateformes »)
  counts: Record<Platform, number>;
  total: number;
  onChange: (platform: Platform | null) => void;
};

// Valeur de « Toutes les plateformes » dans le menu
const ALL = "";

function Count({ count }: { count: number }) {
  return (
    <span className={`font-mono text-xs ${count === 0 ? "text-subtle-foreground" : "text-muted-foreground"}`}>
      {count}
      <span className="sr-only"> {count > 1 ? "jeux" : "jeu"}</span>
    </span>
  );
}

export default function PlatformMenu({ value, counts, total, onChange }: PlatformMenuProps) {
  const options: SelectMenuOption[] = [
    {
      value: ALL,
      label: "Toutes les plateformes",
      icon: <MonitorIcon className="size-4" />,
      meta: <Count count={total} />,
    },
    ...(Object.keys(PLATFORM_LABELS) as Platform[]).map((platform) => ({
      value: platform,
      label: PLATFORM_LABELS[platform],
      icon: <PlatformIcon platform={platform} className="size-4" />,
      meta: <Count count={counts[platform]} />,
    })),
  ];

  return (
    <SelectMenu
      label="Plateforme"
      labelHidden
      options={options}
      value={value ?? ALL}
      onChange={(next) => onChange(isPlatform(next) ? next : null)}
      buttonText={value ? undefined : "Plateformes"}
      buttonIcon={value ? undefined : <MonitorIcon className="size-4" />}
      active={value !== null}
      align="end"
    />
  );
}
