"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DEFAULT_THEME } from "@/lib/constants";
import { detectImageColors } from "@/lib/image-theme";
import { themeScopeProps } from "@/lib/theme-scope";
import type { DetectedColors } from "@/lib/types";

// Page d'un jeu du catalogue (R9 ; DESIGN.md, Page d'un jeu du catalogue) : toute la page prend le
// thème détecté de la jaquette du jeu (R12 : sa teinte exacte), comme une fiche (fond teinté, bandeau, bouton principal, focus).
// Le thème est lu dans le navigateur par le même calcul que l'ajout et la fiche (lib/image-theme.ts) ;
// en attendant, ou si l'image ne peut pas être lue, la page reste en bleu (thème par défaut).
// Rien n'est enregistré : ce jeu n'est pas (encore) dans ma bibliothèque.
// "use client" : la lecture des couleurs de l'image se fait dans le navigateur.

export default function DetectedThemeScope({
  steamAppId,
  className = "",
  children,
}: {
  steamAppId: number;
  className?: string;
  children: ReactNode;
}) {
  // Couleurs lues dans la jaquette (thème nommé et teinte exacte, R12) ; null : bleu en attendant
  const [colors, setColors] = useState<DetectedColors | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void detectImageColors({ steamAppId, imageUrl: null }).then((detected) => {
      if (isCurrent && detected !== null) setColors(detected);
    });
    return () => {
      isCurrent = false;
    };
  }, [steamAppId]);

  return (
    <main {...themeScopeProps(colors?.theme ?? DEFAULT_THEME, colors?.hue, colors?.intensity)} className={className}>
      {children}
    </main>
  );
}
