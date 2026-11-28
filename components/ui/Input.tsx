import type { InputHTMLAttributes } from "react";
import { FIELD_CLASSES, FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";

// Input de DESIGN.md : libellé toujours visible au-dessus, aide ou erreur en dessous.
// L'erreur remplace l'aide ; elle est reliée au champ pour les lecteurs d'écran.
// hintValid : l'aide passe en vert avec une coche (« Pseudo disponible »).
type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  hint?: string;
  hintValid?: boolean;
  error?: string;
};

export default function Input({
  name,
  id = name,
  label,
  hint,
  hintValid,
  error,
  className = "",
  ...props
}: InputProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={LABEL_CLASSES}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`h-12 px-4 ${FIELD_CLASSES} ${className}`}
        {...props}
      />
      <FieldMessage id={messageId} error={error} hint={hint} hintValid={hintValid} />
    </div>
  );
}
