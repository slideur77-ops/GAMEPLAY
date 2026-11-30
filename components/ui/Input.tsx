import type { InputHTMLAttributes, ReactNode } from "react";
import { FIELD_CLASSES, FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";

// Input de DESIGN.md : libellé toujours visible au-dessus, aide ou erreur en dessous.
// L'erreur remplace l'aide ; elle est reliée au champ pour les lecteurs d'écran.
// hintValid : l'aide passe en vert avec une coche (« Pseudo disponible »).
// icon (R5, connexion et inscription) : petite icône décorative à gauche (personne, enveloppe,
// cadenas) ; le champ fait alors 52 px de haut. Elle passe en accent-text quand le champ a le focus.
type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  hint?: string;
  hintValid?: boolean;
  error?: string;
  icon?: ReactNode;
};

export default function Input({
  name,
  id = name,
  label,
  hint,
  hintValid,
  error,
  icon,
  className = "",
  ...props
}: InputProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  const field = (
    <input
      id={id}
      name={name}
      aria-invalid={error ? true : undefined}
      aria-describedby={message ? messageId : undefined}
      className={`${icon ? "peer h-13 pr-4 pl-11" : "h-12 px-4"} ${FIELD_CLASSES} ${className}`}
      {...props}
    />
  );

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={LABEL_CLASSES}>
        {label}
      </label>
      {icon ? (
        <div className="relative">
          {field}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 flex -translate-y-1/2 text-muted-foreground transition-colors peer-focus-visible:text-accent-text"
          >
            {icon}
          </span>
        </div>
      ) : (
        field
      )}
      <FieldMessage id={messageId} error={error} hint={hint} hintValid={hintValid} />
    </div>
  );
}
