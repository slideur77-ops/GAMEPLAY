"use client";

import { useOptimistic, useState, useTransition } from "react";
import { CheckIcon } from "@/components/icons";
import { updateGameTheme } from "@/lib/actions/images";
import { THEME_LABELS, THEMES } from "@/lib/constants";
import type { Theme } from "@/lib/types";

// « Couleur de la fiche » (R6 ; DESIGN.md, Thème tiré de l'image et Fiche), dans la carte « Infos ».
// - 8 pastilles rondes, une par thème, avec leur nom écrit dessous (la couleur n'est jamais la seule
//   information). Groupe de boutons radio : flèches pour changer, Tab pour sortir.
// - La couleur de chaque pastille vient de son propre data-theme (bg-accent) : aucune couleur en dur.
// - Un choix est enregistré tout de suite (updateGameTheme : seulement le thème de ce jeu, à moi).
//   La pastille est cochée aussitôt (useOptimistic) ; la page entière prend la couleur quand le serveur
//   a répondu. « Enregistré » en success-text, ou le message d'erreur, et l'ancienne couleur revient.

type ThemePickerProps = {
  gameId: string;
  theme: Theme;
};

type SaveState = { kind: "idle" } | { kind: "saved" } | { kind: "error"; message: string };

export default function ThemePicker({ gameId, theme }: ThemePickerProps) {
  const [shownTheme, setShownTheme] = useOptimistic(theme);
  const [pending, startSaving] = useTransition();
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });

  function choose(next: Theme) {
    if (next === shownTheme) return;
    setSaveState({ kind: "idle" });
    startSaving(async () => {
      setShownTheme(next);
      const result = await updateGameTheme(gameId, next);
      setSaveState(result.formError ? { kind: "error", message: result.formError } : { kind: "saved" });
    });
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 flex w-full items-baseline justify-between gap-3 text-sm text-muted-foreground">
        Couleur de la fiche
        <span className="font-semibold text-foreground">{THEME_LABELS[shownTheme]}</span>
      </legend>

      <div className="grid grid-cols-4 gap-x-2 gap-y-3">
        {THEMES.map((option) => (
          <label key={option} className="group flex cursor-pointer flex-col items-center gap-1.5">
            <input
              type="radio"
              name="sheet-theme"
              value={option}
              checked={shownTheme === option}
              onChange={() => choose(option)}
              className="peer sr-only"
            />
            <span
              data-theme={option}
              className="flex size-8 items-center justify-center rounded-full bg-accent text-on-accent ring-offset-2 ring-offset-surface transition-[scale,box-shadow] group-hover:scale-110 peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent-text motion-safe:active:scale-95"
            >
              {shownTheme === option && <CheckIcon className="size-4 animate-pulse-once" />}
            </span>
            <span
              className={`text-xs ${shownTheme === option ? "font-semibold text-foreground" : "text-muted-foreground"}`}
            >
              {THEME_LABELS[option]}
            </span>
          </label>
        ))}
      </div>

      {/* Retour de l'enregistrement, annoncé aux lecteurs d'écran ; la hauteur est réservée */}
      <p role="status" className="flex min-h-5 items-center gap-1.5 text-xs">
        {pending ? (
          <span className="text-muted-foreground">Enregistrement…</span>
        ) : saveState.kind === "saved" ? (
          <span className="flex animate-fade-in items-center gap-1.5 text-success-text">
            <CheckIcon className="size-4" />
            Couleur enregistrée
          </span>
        ) : saveState.kind === "error" ? (
          <span className="text-danger-text">{saveState.message}</span>
        ) : null}
      </p>
    </fieldset>
  );
}
