"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { CloseIcon, SearchIcon } from "@/components/icons";
import SearchInput from "@/components/ui/SearchInput";
import { GAME_NAME_MAX_LENGTH, LIBRARY_SEARCH_PARAMS } from "@/lib/constants";

// Barre de recherche de l'en-tête (T7 ; DESIGN.md, En-tête de page ; maquettes desktop-01 et mobile-01).
// Entrée ouvre la bibliothèque avec la recherche : /library?q=geo (là, « Filtrer par nom… » la reprend).
// - Desktop (1024 px et plus) : le champ « Rechercher dans ma bibliothèque… » (R15, F45 : la seule loupe,
//   et elle dit où elle cherche), toujours visible ; « / » y met le curseur (R15, F52, SearchShortcut).
// - Mobile : un bouton loupe rond ; il ouvre le champ dans un panneau sous l'en-tête (Échap le ferme).
//   Avec un clavier, « / » l'ouvre aussi (data-search-shortcut-toggle).
// <Form> de Next : sans JavaScript, c'est un simple formulaire GET ; avec, la page change sans tout recharger.
// Recherche vide : la bibliothèque s'ouvre sans critère (/library plutôt que /library?q=).
// "use client" : le panneau mobile s'ouvre et se ferme dans le navigateur.

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

export default function HeaderSearch() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const query = new FormData(event.currentTarget).get(LIBRARY_SEARCH_PARAMS.query);
    if (typeof query !== "string" || query.trim() === "") {
      event.preventDefault();
      router.push("/library");
    }
  }

  // Échap ferme le panneau mobile et rend le curseur au bouton loupe
  function handlePanelKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      toggleRef.current?.focus();
    }
  }

  const fieldProps = {
    name: LIBRARY_SEARCH_PARAMS.query,
    label: "Rechercher dans ma bibliothèque",
    placeholder: "Rechercher dans ma bibliothèque…",
    maxLength: GAME_NAME_MAX_LENGTH,
  };

  return (
    <>
      <Form action="/library" role="search" onSubmit={handleSubmit} className="hidden w-80 lg:block xl:w-96">
        <SearchInput id="header-search" shortcut {...fieldProps} />
      </Form>

      <button
        ref={toggleRef}
        type="button"
        aria-label={isOpen ? "Fermer la recherche" : "Rechercher dans ma bibliothèque"}
        data-search-shortcut-toggle={isOpen ? undefined : ""}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className={`flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-2 lg:hidden ${FOCUS_RING}`}
      >
        {isOpen ? <CloseIcon className="size-5" /> : <SearchIcon className="size-5" />}
      </button>

      {isOpen && (
        <Form
          id={panelId}
          action="/library"
          role="search"
          onSubmit={handleSubmit}
          onKeyDown={handlePanelKeyDown}
          className="absolute inset-x-0 top-full z-20 mt-2 rounded-nest [--radius-inner:var(--radius-md)] [--pad:calc(--spacing(3)_+_1px)] border border-border bg-surface p-3 shadow-card-hover lg:hidden"
        >
          {/* Le curseur va dans le champ dès l'ouverture : c'est ce qu'on vient de demander */}
          <SearchInput id="header-search-mobile" autoFocus {...fieldProps} />
        </Form>
      )}
    </>
  );
}
