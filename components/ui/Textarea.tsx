import type { TextareaHTMLAttributes } from "react";
import { FIELD_CLASSES, FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";

// Champ de texte sur plusieurs lignes, même style que Input (DESIGN.md) :
// libellé toujours visible au-dessus, aide ou erreur en dessous.
// L'erreur remplace l'aide ; elle est reliée au champ pour les lecteurs d'écran.
// hintValid : l'aide passe en vert avec une coche.
// containerClassName : classes du bloc entier (ex. « lg:flex-1 » pour qu'il remplisse une carte, R6).
type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  name: string;
  label: string;
  hint?: string;
  hintValid?: boolean;
  error?: string;
  containerClassName?: string;
};

export default function Textarea({
  name,
  id = name,
  label,
  hint,
  hintValid,
  error,
  className = "",
  containerClassName = "",
  ...props
}: TextareaProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className={`flex flex-col gap-2 ${containerClassName}`}>
      <label htmlFor={id} className={LABEL_CLASSES}>
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-28 resize-y px-4 py-3 ${FIELD_CLASSES} ${className}`}
        {...props}
      />
      <FieldMessage id={messageId} error={error} hint={hint} hintValid={hintValid} />
    </div>
  );
}
