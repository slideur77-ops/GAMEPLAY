import type { InputHTMLAttributes } from "react";

// Input de DESIGN.md : libellé toujours visible au-dessus, aide ou erreur en dessous.
// L'erreur remplace l'aide ; elle est reliée au champ pour les lecteurs d'écran.
type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

export default function Input({
  name,
  id = name,
  label,
  hint,
  error,
  className = "",
  ...props
}: InputProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`h-12 w-full rounded-md border border-border-input bg-surface-2 px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text aria-invalid:border-danger-text ${className}`}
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
