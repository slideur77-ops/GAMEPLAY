"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { CheckIcon, ChevronDownIcon, MonitorIcon, PlatformIcon } from "@/components/icons";
import { PLATFORM_LABELS } from "@/lib/constants";
import type { Platform } from "@/lib/types";

// Menu des plateformes de la bibliothèque (R5 ; DESIGN.md, Bibliothèque) : un vrai menu de l'appli,
// à la place de la liste du navigateur.
// - Un bouton (« Toutes les plateformes » ou la plateforme choisie) ouvre une liste (role listbox) :
//   chaque plateforme avec son logo et son nombre de jeux.
// - Clavier : flèches haut et bas (aussi pour ouvrir depuis le bouton), Début et Fin, Entrée ou Espace
//   pour choisir, Échap pour fermer ; le focus revient alors sur le bouton. Tab ferme la liste.
//   La liste garde le focus et annonce l'option active (aria-activedescendant).
// - La liste sort de son bouton (échelle 0,96 → 1 et fondu, duration-base, ease-out ; sortie plus courte).
// - Bouton neutre : contour foreground quand une plateforme est choisie (le bleu reste au statut choisi).
// Chaque option fait au moins 44 px de haut (zone à toucher).

type PlatformMenuProps = {
  value: Platform | null;
  // Nombre de jeux par plateforme et nombre total de jeux (« Toutes les plateformes »)
  counts: Record<Platform, number>;
  total: number;
  onChange: (platform: Platform | null) => void;
};

const ALL_LABEL = "Toutes les plateformes";
// Libellé court du bouton quand aucune plateforme n'est choisie : il tient sans « … »
const BUTTON_ALL_LABEL = "Plateformes";
const OPTIONS: (Platform | null)[] = [null, ...(Object.keys(PLATFORM_LABELS) as Platform[])];

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

export default function PlatformMenu({ value, counts, total, onChange }: PlatformMenuProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const listId = `${id}-list`;
  const labelId = `${id}-label`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const selectedIndex = OPTIONS.indexOf(value);

  function open() {
    setActiveIndex(Math.max(selectedIndex, 0));
    setIsOpen(true);
  }

  function close(returnFocus: boolean) {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function choose(index: number) {
    onChange(OPTIONS[index]);
    close(true);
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

  // L'option active reste visible quand on la déplace au clavier
  useEffect(() => {
    if (!isOpen) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" });
    // optionId ne dépend que de id, qui ne change pas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeIndex]);

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    }
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const last = OPTIONS.length - 1;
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
    }
  }

  const buttonLabel = value ? PLATFORM_LABELS[value] : BUTTON_ALL_LABEL;

  return (
    <div ref={containerRef} className="relative">
      <span id={labelId} className="sr-only">
        Plateforme
      </span>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}-value`}
        onClick={() => (isOpen ? close(false) : open())}
        onKeyDown={handleButtonKeyDown}
        className={`flex h-12 w-full items-center gap-2.5 rounded-md border bg-surface-2 pr-3 pl-3.5 text-left text-base text-foreground transition-colors hover:border-foreground ${FOCUS_RING} ${
          value ? "border-foreground" : "border-border-input"
        }`}
      >
        <span aria-hidden="true" className="flex shrink-0 text-muted-foreground">
          {value ? <PlatformIcon platform={value} className="size-4" /> : <MonitorIcon className="size-4" />}
        </span>
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate">
          {buttonLabel}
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
        className={`absolute top-full right-0 left-0 z-20 mt-2 max-h-96 origin-top overflow-y-auto rounded-lg border border-border bg-surface p-1.5 shadow-card-hover transition-[opacity,scale,visibility] focus-visible:outline-hidden md:left-auto md:w-72 md:origin-top-right ${
          isOpen
            ? "visible scale-100 opacity-100 duration-(--duration-base) ease-out"
            : "invisible scale-96 opacity-0 duration-(--duration-exit) ease-in"
        }`}
      >
        {OPTIONS.map((platform, index) => {
          const isSelected = index === selectedIndex;
          const isActive = isOpen && index === activeIndex;
          const count = platform ? counts[platform] : total;
          return (
            <li
              key={platform ?? "all"}
              id={optionId(index)}
              role="option"
              aria-selected={isSelected}
              onClick={() => choose(index)}
              onPointerMove={() => setActiveIndex(index)}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm transition-colors ${
                isActive ? "bg-surface-2 text-foreground" : "text-muted-foreground"
              } ${isSelected ? "font-semibold text-foreground" : ""}`}
            >
              <span aria-hidden="true" className="flex w-4 shrink-0 justify-center">
                {platform ? <PlatformIcon platform={platform} className="size-4" /> : <MonitorIcon className="size-4" />}
              </span>
              <span className="min-w-0 flex-1 truncate">{platform ? PLATFORM_LABELS[platform] : ALL_LABEL}</span>
              <span className={`font-mono text-xs ${count === 0 ? "text-subtle-foreground" : "text-muted-foreground"}`}>
                {count}
                <span className="sr-only"> {count > 1 ? "jeux" : "jeu"}</span>
              </span>
              <span aria-hidden="true" className="flex w-4 shrink-0 justify-center text-accent-text">
                {isSelected && <CheckIcon className="size-4" />}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
