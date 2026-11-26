import type { SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "@/components/icons";

// Select de DESIGN.md : même style que Input (libellé toujours visible au-dessus, aide ou erreur en dessous).
// L'erreur remplace l'aide ; elle est reliée au champ pour les lecteurs d'écran.
// placeholder : un premier choix vide (« Choisir… ») qui oblige à choisir soi-même ;
// avec required, il s'affiche en gris tant que rien n'est choisi (invalid:).
// scheme-dark : la liste déroulante du navigateur s'affiche aussi en sombre.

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
  error?: string;
};

export default function Select({
  name,
  id = name,
  label,
  options,
  placeholder,
  hint,
  error,
  className = "",
  ...props
}: SelectProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={`h-12 w-full appearance-none rounded-md border border-border-input bg-surface-2 pr-10 pl-4 text-base text-foreground scheme-dark invalid:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text aria-invalid:border-danger-text ${className}`}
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
      {message && (
        <p
          id={messageId}
          className={error ? "text-sm text-danger-text" : "text-xs text-muted-foreground"}
        >
          {message}
        </p>
      )}
    </div>
  );
}
