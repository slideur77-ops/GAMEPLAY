"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { FIELD_CLASSES, FieldMessage, LABEL_CLASSES } from "@/components/ui/Field";

// Menu déroulant fait maison (R6 ; DESIGN.md, Composants, Menu déroulant), tiré du menu des plateformes
// de R5 : plus aucune liste du navigateur (<select>) dans l'appli.
// - Un bouton de 48 px qui ressemble à un champ ouvre une liste (role listbox) en surface, rayon lg,
//   avec une ombre ; choix de 40 px, coche sur le choix actuel, survol et choix au clavier en surface-2.
// - Clavier : flèches haut et bas (aussi pour ouvrir depuis le bouton), Début et Fin, Entrée ou Espace
//   pour choisir, Échap pour fermer (le focus revient au bouton), Tab ferme. Une lettre tapée va au
//   choix suivant qui commence par elle (accents ignorés). La liste garde le focus et annonce le choix
//   actif (aria-activedescendant).
// - La liste sort de son bouton (échelle 0,96 → 1 et fondu, duration-base, ease-out ; sortie plus
//   courte, ease-in). Coupé avec prefers-reduced-motion (app/globals.css).
// - Formulaire : avec name, la valeur part dans un champ caché ; error et hint s'affichent sous le
//   bouton comme pour les autres champs (FieldMessage), et l'erreur passe le contour en danger-text
//   (data-invalid : aria-invalid n'est pas permis sur un bouton ; le message est relié par aria-describedby).
// - value + onChange : menu contrôlé (filtres) ; sinon defaultValue, et onChange prévient seulement.

export type SelectMenuOption = {
  value: string;
  label: string;
  // Petite icône décorative à gauche du choix (ex. logo de la plateforme)
  icon?: ReactNode;
  // Information à droite du choix (ex. nombre de jeux)
  meta?: ReactNode;
};

type SelectMenuProps = {
  label: string;
  labelHidden?: boolean;
  options: SelectMenuOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  // Nom du champ caché envoyé avec le formulaire
  name?: string;
  id?: string;
  // Texte du bouton quand aucun choix n'est fait (en gris)
  placeholder?: string;
  // Texte et icône du bouton, s'ils doivent différer du choix (ex. « Plateformes » pour « Toutes »)
  buttonText?: string;
  buttonIcon?: ReactNode;
  // Contour foreground : un filtre est appliqué (neutre, pas bleu ; R5)
  active?: boolean;
  // "stretch" : liste de la largeur du bouton ; "end" : à partir de 768 px, liste de 288 px calée à droite
  align?: "stretch" | "end";
  error?: string;
  hint?: string;
};

// Première lettre comparable : minuscule, sans accent (« É » = « e »)
function initialOf(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").charAt(0).toLocaleLowerCase("fr-FR");
}

export default function SelectMenu({
  label,
  labelHidden = false,
  options,
  value: controlledValue,
  defaultValue = "",
  onChange,
  name,
  id: idProp,
  placeholder,
  buttonText,
  buttonIcon,
  active = false,
  align = "stretch",
  error,
  hint,
}: SelectMenuProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const value = controlledValue ?? uncontrolledValue;
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const listId = `${id}-list`;
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const messageId = `${id}-message`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const hasMessage = Boolean(error ?? hint);

  function open(startIndex = Math.max(selectedIndex, 0)) {
    setActiveIndex(startIndex);
    setIsOpen(true);
  }

  function close(returnFocus: boolean) {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function choose(index: number) {
    const next = options[index].value;
    if (controlledValue === undefined) setUncontrolledValue(next);
    onChange?.(next);
    close(true);
  }

  // Choix suivant (après from) qui commence par la lettre tapée, en reprenant au début ; -1 sinon
  function indexForLetter(letter: string, from: number): number {
    const target = initialOf(letter);
    for (let step = 1; step <= options.length; step += 1) {
      const index = (from + step) % options.length;
      if (initialOf(options[index].label) === target) return index;
    }
    return -1;
  }

  function isLetter(event: KeyboardEvent) {
    return event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey;
  }

  // Liste ouverte : elle prend le focus ; un clic à côté la ferme
  useEffect(() => {
    if (!isOpen) return;
    listRef.current?.focus();

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && containerRef.current?.contains(event.target)) return;
      setIsOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  // Le choix actif reste visible quand on le déplace au clavier
  useEffect(() => {
    if (!isOpen) return;
    document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [id, isOpen, activeIndex]);

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    } else if (isLetter(event)) {
      const index = indexForLetter(event.key, Math.max(selectedIndex, -1));
      if (index >= 0) {
        event.preventDefault();
        open(index);
      }
    }
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const last = options.length - 1;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
      default:
        if (isLetter(event)) {
          const index = indexForLetter(event.key, activeIndex);
          if (index >= 0) {
            event.preventDefault();
            setActiveIndex(index);
          }
        }
    }
  }

  const shownText = buttonText ?? selected?.label ?? placeholder ?? "";
  const shownIcon = buttonIcon ?? selected?.icon;
  const isPlaceholder = buttonText === undefined && selected === undefined;

  return (
    <div className="flex flex-col gap-2">
      <label id={labelId} htmlFor={`${id}-button`} className={labelHidden ? "sr-only" : LABEL_CLASSES}>
        {label}
      </label>
      {name && <input type="hidden" name={name} value={value} />}

      <div ref={containerRef} className="relative">
        <button
          ref={buttonRef}
          id={`${id}-button`}
          type="button"
          data-field={name}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-labelledby={`${labelId} ${valueId}`}
          data-invalid={error ? "" : undefined}
          aria-describedby={hasMessage ? messageId : undefined}
          onClick={() => (isOpen ? close(false) : open())}
          onKeyDown={handleButtonKeyDown}
          data-active={active ? "" : undefined}
          className={`flex h-12 items-center gap-2.5 pr-3 pl-3.5 text-left hover:border-foreground data-active:border-foreground ${FIELD_CLASSES} data-invalid:border-danger-text data-invalid:focus-visible:border-danger-text data-invalid:focus-visible:ring-danger-text/25`}
        >
          {shownIcon && (
            <span aria-hidden="true" className="flex shrink-0 text-muted-foreground">
              {shownIcon}
            </span>
          )}
          <span
            id={valueId}
            className={`min-w-0 flex-1 truncate ${isPlaceholder ? "text-subtle-foreground" : ""}`}
          >
            {shownText}
          </span>
          <ChevronDownIcon
            className={`size-5 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={isOpen ? optionId(activeIndex) : undefined}
          onKeyDown={handleListKeyDown}
          className={`absolute top-full right-0 left-0 z-20 mt-2 max-h-80 overflow-y-auto rounded-nest [--radius-inner:var(--radius-md)] [--pad:calc(--spacing(1.5)_+_1px)] border border-border bg-surface p-1.5 shadow-card-hover transition-[opacity,scale,visibility] focus-visible:outline-hidden ${
            align === "end" ? "origin-top md:left-auto md:w-72 md:origin-top-right" : "origin-top"
          } ${
            isOpen
              ? "visible scale-100 opacity-100 duration-(--duration-base) ease-out"
              : "invisible scale-96 opacity-0 duration-(--duration-exit) ease-in"
          }`}
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex;
            const isActive = isOpen && index === activeIndex;
            return (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                onClick={() => choose(index)}
                onPointerMove={() => setActiveIndex(index)}
                className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-3 text-sm transition-colors ${
                  isActive ? "bg-surface-2 text-foreground" : "text-muted-foreground"
                } ${isSelected ? "font-semibold text-foreground" : ""}`}
              >
                {option.icon && (
                  <span aria-hidden="true" className="flex w-4 shrink-0 justify-center">
                    {option.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {option.meta}
                <span aria-hidden="true" className="flex w-4 shrink-0 justify-center text-accent-text">
                  {isSelected && <CheckIcon className="size-4" />}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}
