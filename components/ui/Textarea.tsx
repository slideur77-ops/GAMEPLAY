import type { TextareaHTMLAttributes } from "react";

// Champ de texte sur plusieurs lignes, même style que Input (DESIGN.md) :
// libellé toujours visible au-dessus, aide ou erreur en dessous.
// L'erreur remplace l'aide ; elle est reliée au champ pour les lecteurs d'écran.
type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

export default function Textarea({
  name,
  id = name,
  label,
  hint,
  error,
  className = "",
  ...props
}: TextareaProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-muted-foreground">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-28 w-full resize-y rounded-md border border-border-input bg-surface-2 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text aria-invalid:border-danger-text ${className}`}
        {...props}
      />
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
