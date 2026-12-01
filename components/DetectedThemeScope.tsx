"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DEFAULT_THEME } from "@/lib/constants";
import { detectImageTheme } from "@/lib/image-theme";
import type { Theme } from "@/lib/types";

// Page d'un jeu du catalogue (R9 ; DESIGN.md, Page d'un jeu du catalogue) : toute la page prend le
// thème détecté de la jaquette du jeu, comme une fiche (fond teinté, bandeau, bouton principal, focus).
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
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  useEffect(() => {
    let isCurrent = true;
    void detectImageTheme({ steamAppId, imageUrl: null }).then((detected) => {
      if (isCurrent && detected !== null) setTheme(detected);
    });
    return () => {
      isCurrent = false;
    };
  }, [steamAppId]);

  return (
    <main data-theme={theme} className={className}>
      {children}
    </main>
  );
}
