import type { InputHTMLAttributes, Ref } from "react";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { FIELD_CLASSES } from "@/components/ui/Field";

// Champ de recherche (DESIGN.md, barre de recherche : rayon md) : loupe à gauche, croix pour effacer à droite.
// Utilisé par la barre de l'en-tête (« Rechercher un jeu… ») et par la bibliothèque (« Filtrer par nom… »).
// - Le libellé est lu par les lecteurs d'écran mais caché à l'écran : la loupe et le texte d'exemple suffisent.
// - active : contour foreground quand une recherche est en cours (R5 : neutre, le bleu reste au statut choisi).
// - onClear : affiche la croix « Effacer la recherche » quand le champ n'est pas vide (champ contrôlé, value).
// 48 px de haut, comme les autres champs (Select à côté dans la bibliothèque). La croix native du
// navigateur est masquée.
// shortcut (R15, F52) : la touche « / » met le curseur dans ce champ (SearchShortcut). Le champ porte
// data-search-shortcut et aria-keyshortcuts ; sur desktop, un « / » est indiqué à droite tant que le champ
// est vide et n'a pas le focus.

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  id: string;
  label: string;
  active?: boolean;
  onClear?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  shortcut?: boolean;
};

export default function SearchInput({
  id,
  label,
  active = false,
  onClear,
  inputRef,
  shortcut = false,
  value,
  className = "",
  ...props
}: SearchInputProps) {
  const showClear = onClear !== undefined && typeof value === "string" && value !== "";

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        autoComplete="off"
        data-active={active ? "" : undefined}
        data-search-shortcut={shortcut ? "" : undefined}
        aria-keyshortcuts={shortcut ? "/" : undefined}
        className={`peer h-12 pr-12 pl-10 ${FIELD_CLASSES} data-active:border-foreground [&::-webkit-search-cancel-button]:appearance-none`}
        {...props}
      />
      {shortcut && !showClear && (
        // Indication seulement : la touche est annoncée par aria-keyshortcuts
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 hidden h-6 min-w-6 -translate-y-1/2 items-center justify-center rounded-sm border border-border-input px-1.5 font-mono text-xs text-muted-foreground peer-focus:hidden peer-[:not(:placeholder-shown)]:hidden lg:flex"
        >
          /
        </kbd>
      )}
      {showClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Effacer la recherche"
          className="absolute top-1/2 right-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-nest-in [--radius-outer:var(--radius-md)] [--pad:--spacing(0.5)] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
