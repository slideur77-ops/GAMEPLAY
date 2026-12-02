"use client";

import { useState } from "react";
import { MinusIcon, PlusIcon } from "@/components/icons";
import { FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";
import { HOURS_PLAYED_MAX } from "@/lib/constants";

// Compteur d'heures de DESIGN.md : bouton − et bouton + de chaque côté, chiffre en Geist Mono.
// On peut toujours taper le nombre au clavier. Les boutons font 44 px (taille minimale à toucher).
// Le champ envoyé garde le même nom (« hours ») : mêmes règles et mêmes messages qu'avant,
// vérifiés à l'écran et au serveur (lib/validation.ts).
// "use client" : les boutons changent la valeur du champ.
// R15 : value et onValueChange en option (fiche d'un jeu, brouillon GameEditDraft : le bandeau suit les
// heures tapées). Sans eux, le champ garde lui-même sa valeur, comme avant.

type HoursInputProps = {
  name: string;
  label: string;
  defaultValue: number;
  error?: string;
  value?: string;
  onValueChange?: (value: string) => void;
};

const WHOLE_NUMBER_PATTERN = /^\d+$/;

const STEP_BUTTON_CLASSES =
  "flex size-11 shrink-0 items-center justify-center rounded-nest-in [--radius-outer:var(--radius-md)] [--pad:calc(--spacing(1.5)_+_1px)] bg-surface text-foreground transition-[background-color,scale] hover:bg-border motion-safe:active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

export default function HoursInput({
  name,
  label,
  defaultValue,
  error,
  value: controlledValue,
  onValueChange,
}: HoursInputProps) {
  const [ownValue, setOwnValue] = useState(String(defaultValue));
  const value = controlledValue ?? ownValue;
  function setValue(next: string) {
    if (controlledValue === undefined) setOwnValue(next);
    onValueChange?.(next);
  }
  const messageId = `${name}-message`;

  // Les boutons partent de la valeur tapée ; un champ vide ou mal rempli compte comme 0
  const trimmed = value.trim();
  const current = WHOLE_NUMBER_PATTERN.test(trimmed) ? Number(trimmed) : 0;

  // Jamais sous 0 ni au-dessus du maximum de la colonne : à 0, « − » ne fait rien
  function step(delta: number) {
    setValue(String(Math.min(HOURS_PLAYED_MAX, Math.max(0, current + delta))));
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className={LABEL_CLASSES}>
        {label}
      </label>
      {/* Le cadre prend le style des champs : contour accent-text et halo au focus, rouge en cas d'erreur */}
      <div
        className={`flex h-14 items-center gap-2 rounded-md border bg-surface-2 px-1.5 transition-[border-color,box-shadow] has-[input:focus-visible]:ring-4 ${
          error
            ? "border-danger-text has-[input:focus-visible]:ring-danger-text/25"
            : "border-border-input has-[input:focus-visible]:border-accent-text has-[input:focus-visible]:ring-accent/35"
        }`}
      >
        <button
          type="button"
          aria-label="Une heure de moins"
          aria-controls={name}
          onClick={() => step(-1)}
          className={STEP_BUTTON_CLASSES}
        >
          <MinusIcon className="size-5" />
        </button>

        {/* Le nombre à droite de la moitié gauche, « h » à gauche de la moitié droite : « 300 h » au centre */}
        <div className="flex min-w-0 flex-1 items-baseline">
          <input
            id={name}
            name={name}
            type="number"
            inputMode="numeric"
            min={0}
            max={HOURS_PLAYED_MAX}
            step={1}
            required
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? messageId : undefined}
            className="w-0 min-w-0 flex-1 bg-transparent text-right font-mono text-lg font-semibold text-foreground outline-hidden [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span aria-hidden="true" className="flex-1 pl-1.5 font-mono text-sm text-muted-foreground">
            h
          </span>
        </div>

        <button
          type="button"
          aria-label="Une heure de plus"
          aria-controls={name}
          onClick={() => step(1)}
          className={STEP_BUTTON_CLASSES}
        >
          <PlusIcon className="size-5" />
        </button>
      </div>
      <FieldMessage id={messageId} error={error} />
    </div>
  );
}
