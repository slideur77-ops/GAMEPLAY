import { CheckIcon } from "@/components/icons";
import { FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";
import { STATUS_LABELS } from "@/lib/constants";
import type { Status } from "@/lib/types";

// Choix en pastilles du statut (DESIGN.md, Choix en pastilles) : formulaire d'ajout et fiche d'un jeu.
// Ce sont de vrais boutons radio (cachés à l'écran, pas aux lecteurs d'écran) :
// un seul arrêt avec Tab, puis les flèches pour changer de statut.
// Pastille choisie : fond accent teinté, contour accent-text et coche.
// 44 px de haut : la taille minimale à toucher (DESIGN.md, Accessibilité).
// Le champ envoyé garde le même nom (« status ») : mêmes règles et mêmes messages qu'avant.
// R15 : value et onValueChange en option (fiche d'un jeu, brouillon GameEditDraft). Sans eux, les
// boutons gardent eux-mêmes leur choix (defaultValue), comme sur l'ajout.

type StatusPickerProps = {
  name: string;
  legend: string;
  defaultValue: Status;
  error?: string;
  // Légende lue seulement par les lecteurs d'écran, quand le titre d'une étape la montre déjà
  legendHidden?: boolean;
  value?: Status;
  onValueChange?: (status: Status) => void;
};

const STATUSES = Object.keys(STATUS_LABELS) as Status[];

export default function StatusPicker({
  name,
  legend,
  defaultValue,
  error,
  legendHidden = false,
  value,
  onValueChange,
}: StatusPickerProps) {
  const labelId = `${name}-label`;
  const messageId = `${name}-message`;

  return (
    <div>
      <span id={labelId} className={legendHidden ? "sr-only" : `mb-2 block ${LABEL_CLASSES}`}>
        {legend}
      </span>
      {/* Le groupe porte le libellé, l'erreur (aria-invalid) et le message qui la décrit */}
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={error ? messageId : undefined}
        aria-invalid={error ? true : undefined}
        className="flex flex-wrap gap-2"
      >
        {STATUSES.map((status) => (
          <label key={status} className="group relative">
            <input
              type="radio"
              name={name}
              value={status}
              {...(value === undefined
                ? { defaultChecked: status === defaultValue }
                : { checked: status === value, onChange: () => onValueChange?.(status) })}
              className="peer sr-only"
            />
            <span
              className={`flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border bg-surface-2 px-3.5 text-sm font-medium text-muted-foreground transition-[color,background-color,border-color,scale] hover:text-foreground motion-safe:active:scale-97 peer-checked:border-accent-text peer-checked:bg-accent/20 peer-checked:font-semibold peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent-text ${
                error ? "border-danger-text" : "border-border"
              }`}
            >
              <CheckIcon className="hidden size-4 text-accent-text group-has-[:checked]:block" />
              {STATUS_LABELS[status]}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <div className="mt-2">
          <FieldMessage id={messageId} error={error} />
        </div>
      )}
    </div>
  );
}
