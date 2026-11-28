import { AlertIcon, CheckIcon } from "@/components/icons";

// Style commun des champs de formulaire (DESIGN.md : Input, Select, Textarea, erreurs et aides de champ).
// Utilisé par Input, Select, Textarea et StarRatingInput : les champs se ressemblent tous.

// Libellé au-dessus du champ : 13 px, muted-foreground
export const LABEL_CLASSES = "text-label font-medium text-muted-foreground";

// Cadre du champ : fond surface-2, contour border-input, rayon md.
// - Focus : contour accent-text et halo bleu de 4 px (ring-4).
// - Erreur (aria-invalid) : contour danger-text, et halo rouge quand le champ a le focus.
// Le texte tapé reste en 16 px : en dessous, l'iPhone zoome sur le champ quand on le touche.
export const FIELD_CLASSES =
  "w-full rounded-md border border-border-input bg-surface-2 text-base text-foreground placeholder:text-subtle-foreground transition-[border-color,box-shadow] duration-150 focus-visible:border-accent-text focus-visible:ring-4 focus-visible:ring-accent/35 focus-visible:outline-hidden aria-invalid:border-danger-text aria-invalid:focus-visible:border-danger-text aria-invalid:focus-visible:ring-danger-text/25";

type FieldMessageProps = {
  // Identifiant du message : le champ le cite dans aria-describedby
  id: string;
  error?: string;
  hint?: string;
  // L'aide confirme que c'est bon (« Pseudo disponible ») : en vert, avec une coche
  hintValid?: boolean;
};

// Message sous le champ. L'erreur remplace l'aide, comme avant :
// - erreur : icône et texte en danger-text (13 px), il dit quoi faire ;
// - aide : 12 px en subtle-foreground, ou en success-text avec une coche si hintValid.
// Rien n'est affiché s'il n'y a ni erreur ni aide.
export function FieldMessage({ id, error, hint, hintValid = false }: FieldMessageProps) {
  const message = error ?? hint;
  if (!message) return null;

  if (error !== undefined) {
    return (
      <p id={id} className="flex items-start gap-1.5 text-label text-danger-text">
        <AlertIcon className="mt-px size-4 shrink-0" />
        <span>{message}</span>
      </p>
    );
  }

  return (
    <p
      id={id}
      className={`flex items-start gap-1.5 text-xs ${
        hintValid ? "text-success-text" : "text-subtle-foreground"
      }`}
    >
      {hintValid && <CheckIcon className="size-4 shrink-0" />}
      <span>{message}</span>
    </p>
  );
}
