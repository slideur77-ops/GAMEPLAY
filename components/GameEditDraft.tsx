"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { AlertIcon } from "@/components/icons";
import type { Status, Theme } from "@/lib/types";

// Brouillon de la fiche d'un jeu (R15 : F23, F25, F28, F52 ; DESIGN.md, Fiche d'un jeu).
// « Mon avancement » (EditGameForm), le cœur Favori (GameFavoriteToggle) et le bloc de chiffres du
// bandeau (LiveFigureBlock) partagent ici ce qui est tapé, avant « Enregistrer » :
// - isDirty : un champ a changé (cœur compris) → « Modifications non enregistrées » ;
// - reset : « Annuler les modifications » remet tout comme à l'ouverture de la fiche ;
// - le bloc de chiffres du bandeau suit le statut, les heures et la note tapés.
// Quitter la fiche avec des changements demande confirmation :
// - fermer l'onglet, recharger, aller sur un autre site : l'alerte du navigateur (beforeunload) ;
// - un lien de l'appli ou la recherche de l'en-tête : la fenêtre « Quitter sans enregistrer ? »
//   (« Rester » ou « Quitter », qui annule les modifications puis ouvre la page demandée).
//   Le bouton « Précédent » du navigateur n'est pas intercepté (Next.js ne le permet pas proprement).
// Ctrl+Entrée (Cmd+Entrée sur Mac) enregistre, depuis n'importe où sur la fiche (sauf une fenêtre ouverte).
// Pendant l'envoi (submitting), rien n'est bloqué : l'enregistrement renvoie vers la bibliothèque.
// La couleur de la fiche (ThemePicker) s'enregistre toute seule : elle ne fait pas partie du brouillon.
// "use client" : le brouillon vit dans le navigateur.

// Valeurs du formulaire « Mon avancement » : les heures telles que tapées, la note de 0 (pas de note)
// à 10, comme dans HoursInput et StarRatingInput
export type GameDraft = {
  status: Status;
  hours: string;
  rating: number;
  review: string;
  favorite: boolean;
};

type GameEditDraftValue = {
  formId: string;
  draft: GameDraft;
  initial: GameDraft;
  isDirty: boolean;
  setField: <Key extends keyof GameDraft>(key: Key, value: GameDraft[Key]) => void;
  reset: () => void;
  setSubmitting: (submitting: boolean) => void;
};

const GameEditDraftContext = createContext<GameEditDraftValue | null>(null);

export function useGameEditDraft(): GameEditDraftValue {
  const value = useContext(GameEditDraftContext);
  if (!value) throw new Error("useGameEditDraft doit être utilisé dans GameEditDraftProvider");
  return value;
}

function isDraftDirty(draft: GameDraft, initial: GameDraft): boolean {
  return (Object.keys(initial) as (keyof GameDraft)[]).some((key) => draft[key] !== initial[key]);
}

// Le lien cliqué, s'il ouvre une autre page de l'appli dans cet onglet ; sinon null
function internalHref(event: MouseEvent): string | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download")) return null;
  if (link.target !== "" && link.target !== "_self") return null;
  const url = new URL(link.href, window.location.href);
  // Autre site : l'alerte du navigateur (beforeunload) s'en charge
  if (url.origin !== window.location.origin) return null;
  if (url.pathname === window.location.pathname && url.search === window.location.search) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

// La page ouverte par une recherche de l'en-tête (formulaire role="search", HeaderSearch) :
// /library?q=… ou /library si le champ est vide
function searchHref(form: HTMLFormElement): string {
  const url = new URL(form.action, window.location.href);
  const params = new URLSearchParams();
  for (const [name, value] of new FormData(form)) {
    if (typeof value === "string" && value.trim() !== "") params.append(name, value);
  }
  const query = params.toString();
  return query === "" ? url.pathname : `${url.pathname}?${query}`;
}

type GameEditDraftProviderProps = {
  formId: string;
  gameName: string;
  theme: Theme;
  themeHue: number | null;
  themeIntensity: number | null;
  initial: GameDraft;
  children: ReactNode;
};

export default function GameEditDraftProvider({
  formId,
  gameName,
  theme,
  themeHue,
  themeIntensity,
  initial,
  children,
}: GameEditDraftProviderProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<GameDraft>(initial);
  const [submitting, setSubmitting] = useState(false);
  // Page demandée pendant que des modifications attendent : la fenêtre de confirmation est ouverte
  const [leaveHref, setLeaveHref] = useState<string | null>(null);

  const isDirty = isDraftDirty(draft, initial);
  const guard = isDirty && !submitting;

  const setField = useCallback(<Key extends keyof GameDraft>(key: Key, value: GameDraft[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  }, []);
  const reset = useCallback(() => setDraft(initial), [initial]);

  // Fermer l'onglet, recharger ou aller sur un autre site : l'alerte du navigateur
  useEffect(() => {
    if (!guard) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      // Anciens navigateurs : l'alerte n'apparaît que si returnValue est rempli
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [guard]);

  // Liens de l'appli et recherche de l'en-tête : la fenêtre « Quitter sans enregistrer ? ».
  // Écoutés avant tout le reste (phase de capture), pour arrêter la navigation de Next.
  useEffect(() => {
    if (!guard) return;
    function stop(event: Event, href: string) {
      event.preventDefault();
      event.stopPropagation();
      setLeaveHref(href);
    }
    function handleClick(event: MouseEvent) {
      const href = internalHref(event);
      if (href !== null) stop(event, href);
    }
    function handleSubmit(event: SubmitEvent) {
      const form = event.target;
      if (form instanceof HTMLFormElement && form.getAttribute("role") === "search") {
        stop(event, searchHref(form));
      }
    }
    document.addEventListener("click", handleClick, true);
    document.addEventListener("submit", handleSubmit, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("submit", handleSubmit, true);
    };
  }, [guard]);

  // Ctrl+Entrée ou Cmd+Entrée : enregistre (même depuis « Mon avis »)
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey) || event.repeat) return;
      if (event.isComposing || document.querySelector("dialog[open]")) return;
      const form = document.getElementById(formId);
      if (!(form instanceof HTMLFormElement)) return;
      event.preventDefault();
      form.requestSubmit();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [formId]);

  const value = useMemo<GameEditDraftValue>(
    () => ({ formId, draft, initial, isDirty, setField, reset, setSubmitting }),
    [formId, draft, initial, isDirty, setField, reset],
  );

  function leave() {
    if (leaveHref === null) return;
    const href = leaveHref;
    // La page peut rester gardée en mémoire par Next : au retour, la fiche repart des valeurs enregistrées
    setLeaveHref(null);
    reset();
    router.push(href);
  }

  return (
    <GameEditDraftContext.Provider value={value}>
      {children}
      <ConfirmDialog
        open={leaveHref !== null}
        theme={theme}
        themeHue={themeHue}
        themeIntensity={themeIntensity}
        onCancel={() => setLeaveHref(null)}
        title="Quitter sans enregistrer ?"
        description={`Tes modifications de ${gameName} (statut, heures, note, avis ou favori) seront perdues.`}
        confirmLabel="Quitter"
        cancelLabel="Rester"
        pendingLabel="Quitter"
        pending={false}
        action={leave}
        icon={AlertIcon}
      />
    </GameEditDraftContext.Provider>
  );
}
