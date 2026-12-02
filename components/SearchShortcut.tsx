"use client";

import { useEffect } from "react";

// Raccourci « / » des pages réservées (R15, F52 ; DESIGN.md, En-tête de page) : le curseur va dans la
// recherche de la page, sans rien rendre à l'écran.
// - La recherche visible marquée data-search-shortcut (SearchInput avec shortcut) : celle de l'en-tête
//   (ma bibliothèque), « Filtrer par nom… » sur la bibliothèque, ou celle du catalogue sur Découvrir.
// - Sous 1024 px, l'en-tête n'a qu'un bouton loupe : « / » l'ouvre (data-search-shortcut-toggle).
// Jamais pendant la saisie dans un champ, ni avec Ctrl, Cmd ou Alt, ni quand une fenêtre est ouverte.
// "use client" : écoute le clavier dans le navigateur.

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.closest("input, textarea, select, [contenteditable]") !== null;
}

// Le premier élément marqué qui est affiché (pas caché par une classe responsive)
function firstVisible(selector: string): HTMLElement | null {
  for (const element of document.querySelectorAll<HTMLElement>(selector)) {
    if (element.getClientRects().length > 0) return element;
  }
  return null;
}

export default function SearchShortcut() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(event.target) || document.querySelector("dialog[open]")) return;

      const field = firstVisible("[data-search-shortcut]");
      if (field instanceof HTMLInputElement) {
        event.preventDefault();
        field.focus();
        field.select();
        return;
      }
      const toggle = firstVisible("[data-search-shortcut-toggle]");
      if (toggle) {
        event.preventDefault();
        toggle.click();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return null;
}
