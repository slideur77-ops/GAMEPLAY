import type { ReactNode, SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { FIELD_CLASSES, FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";

// Select de DESIGN.md : même style que Input (libellé toujours visible au-dessus, aide ou erreur en dessous).
// L'erreur remplace l'aide ; elle est reliée au champ pour les lecteurs d'écran.
// placeholder : un premier choix vide (« Choisir… ») qui oblige à choisir soi-même ;
// avec required, il s'affiche en gris tant que rien n'est choisi (invalid:).
// scheme-dark : la liste déroulante du navigateur s'affiche aussi en sombre.
// hintValid : l'aide passe en vert avec une coche.
// Pour les filtres de la bibliothèque (T7) :
// - labelHidden : libellé lu par les lecteurs d'écran, caché à l'écran ;
// - icon : petite icône décorative à gauche du choix (ex. le logo de la plateforme choisie) ;
// - active : contour foreground quand un filtre est appliqué (R5 : neutre, pas bleu).

type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  name: string;
  label: string;
  options: SelectOption[];
  placeholder?: string;
  hint?: string;
  hintValid?: boolean;
  error?: string;
  labelHidden?: boolean;
  icon?: ReactNode;
  active?: boolean;
};

export default function Select({
  name,
  id = name,
  label,
  options,
  placeholder,
  hint,
  hintValid,
  error,
  labelHidden = false,
  icon,
  active = false,
  className = "",
  ...props
}: SelectProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelHidden ? "sr-only" : LABEL_CLASSES}>
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 text-muted-foreground">
            {icon}
          </span>
        )}
        <select
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          data-active={active ? "" : undefined}
          className={`h-12 appearance-none pr-10 scheme-dark invalid:text-subtle-foreground data-active:border-foreground ${icon ? "pl-10" : "pl-4"} ${FIELD_CLASSES} ${className}`}
          {...props}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} className="text-foreground">
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted-foreground" />
      </div>
      <FieldMessage id={messageId} error={error} hint={hint} hintValid={hintValid} />
    </div>
  );
}
