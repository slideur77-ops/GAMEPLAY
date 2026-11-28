import { CheckIcon, PlatformIcon } from "@/components/icons";
import { FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";
import { PLATFORM_LABELS } from "@/lib/constants";
import type { Platform } from "@/lib/types";

// Choix en tuiles de la plateforme (DESIGN.md, Choix en tuiles) : formulaire d'ajout.
// Ce sont de vrais boutons radio (cachés à l'écran, pas aux lecteurs d'écran) :
// un seul arrêt avec Tab, puis les flèches pour changer de plateforme.
// Tuile de 64 px : logo (décoratif, le nom est écrit dessous) et nom de la plateforme.
// Tuile choisie : fond accent à 30 %, contour accent-text et petite coche ronde.
// Aucune tuile choisie au départ (décision de T4) : on choisit sa plateforme soi-même.
// 4 tuiles par ligne sur mobile, les 7 sur une ligne sur desktop.
// Le champ envoyé garde le même nom (« platform ») : mêmes règles et mêmes messages qu'avant.

type PlatformPickerProps = {
  name: string;
  legend: string;
  error?: string;
  // Légende lue seulement par les lecteurs d'écran, quand le titre d'une étape la montre déjà
  legendHidden?: boolean;
};

const PLATFORMS = Object.keys(PLATFORM_LABELS) as Platform[];

export default function PlatformPicker({
  name,
  legend,
  error,
  legendHidden = false,
}: PlatformPickerProps) {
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
        className="grid grid-cols-4 gap-2 lg:grid-cols-7"
      >
        {PLATFORMS.map((platform) => (
          <label key={platform} className="group relative">
            <input type="radio" name={name} value={platform} className="peer sr-only" />
            <span
              className={`flex h-16 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border bg-surface-2 px-1 text-center text-xs font-medium text-muted-foreground transition-[color,background-color,border-color,scale] duration-150 hover:text-foreground motion-safe:active:scale-97 peer-checked:border-accent-text peer-checked:bg-accent/30 peer-checked:font-semibold peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent-text ${
                error ? "border-danger-text" : "border-border"
              }`}
            >
              <PlatformIcon platform={platform} className="size-5 shrink-0" />
              <span className="leading-tight">{PLATFORM_LABELS[platform]}</span>
            </span>
            {/* Petite coche ronde de la tuile choisie (décorative : le bouton radio dit déjà qu'il est coché) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 right-1.5 hidden size-4 items-center justify-center rounded-full bg-accent-text text-background group-has-[:checked]:flex"
            >
              <CheckIcon className="size-3" />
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
