"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useGameEditDraft } from "@/components/GameEditDraft";
import HoursInput from "@/components/HoursInput";
import { CheckIcon } from "@/components/icons";
import StarRatingInput from "@/components/StarRatingInput";
import StatusPicker from "@/components/StatusPicker";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { updateGame } from "@/lib/actions/library";
import { REVIEW_MAX_LENGTH } from "@/lib/constants";
import type {
  EditGameField,
  FieldErrors,
  FormState,
  LibraryEntryDetail,
} from "@/lib/types";
import {
  countCharacters,
  EDIT_GAME_FIELDS,
  firstInvalidField,
  parseEditGameForm,
  validateEditGame,
} from "@/lib/validation";

// Carte « Mon avancement » de la fiche d'un jeu (DESIGN.md, Fiche ; maquettes desktop-03 et mobile-03) :
// statut en pastilles, compteur d'heures, note en étoiles et avis.
// Le cœur Favori est dans le bandeau (GameFavoriteToggle) : il est relié à ce formulaire par l'attribut
// form (formId), donc « Enregistrer » le garde toujours, avec le reste.
// Un seul bouton « Enregistrer » garde tout ; ensuite, retour à /library avec le message
// « Modifications enregistrées ».
// R15 (F23, F25, F28, F52) : les champs et le cœur forment le brouillon de la fiche (GameEditDraft).
// - Dès qu'un champ change : « Modifications non enregistrées » à côté d'Enregistrer (desktop), une
//   pastille sur le bouton de la barre mobile, et l'annonce pour les lecteurs d'écran.
// - « Annuler les modifications » (type="reset") remet le formulaire et le cœur comme avant ; il reste
//   désactivé tant que rien n'a changé. Il ne quitte plus la page.
// - Ctrl+Entrée (Cmd+Entrée) enregistre (écouté par GameEditDraft).
// Desktop (R5) : la carte se termine par un lien discret « Supprimer ce jeu » (deleteLink), placé hors du
// <form> mais dans la carte ; la carte prend toute la hauteur de sa rangée (pas de trou à côté).
// Mobile : barre d'action fixée en bas de l'écran (la barre du bas est masquée sur la fiche),
// avec « Enregistrer » et la poubelle (deleteButton). Elle est en dehors du <form> :
// la fenêtre de suppression contient son propre formulaire, et deux formulaires ne s'emboîtent pas.
// Son bouton « Enregistrer » est relié au formulaire par l'attribut form.

const initialState: FormState<EditGameField> = { fieldErrors: {} };

// Place le curseur sur un champ en erreur
function focusField(form: HTMLFormElement | null, field: EditGameField) {
  // La note n'est pas un champ classique : le curseur va sur les étoiles (id « rating »)
  if (field === "rating") {
    document.getElementById("rating")?.focus();
    return;
  }
  const element = form?.elements.namedItem(field);
  // Statut : un groupe de boutons radio. Le curseur va sur le statut coché, sinon sur le premier.
  if (element instanceof RadioNodeList) {
    const radios = Array.from(element).filter(
      (node): node is HTMLInputElement => node instanceof HTMLInputElement,
    );
    (radios.find((radio) => radio.checked) ?? radios[0])?.focus();
  } else if (element instanceof HTMLElement) {
    element.focus();
  }
}

type EditGameFormProps = {
  entry: LibraryEntryDetail;
  // Identifiant du formulaire : le cœur du bandeau et le bouton de la barre mobile s'y relient
  formId: string;
  // Bouton poubelle de la barre d'action mobile (DeleteGameButton)
  deleteButton: ReactNode;
  // Lien « Supprimer ce jeu » en bas de la carte, sur desktop (DeleteGameButton)
  deleteLink: ReactNode;
};

export default function EditGameForm({
  entry,
  formId,
  deleteButton,
  deleteLink,
}: EditGameFormProps) {
  const [state, formAction, pending] = useActionState(updateGame, initialState);
  // Erreurs trouvées dans le navigateur, avant l'envoi au serveur
  const [clientErrors, setClientErrors] =
    useState<FieldErrors<EditGameField> | null>(null);
  const { draft, isDirty, setField, reset, setSubmitting } = useGameEditDraft();
  const formRef = useRef<HTMLFormElement>(null);

  // Pendant l'envoi, quitter la page n'est plus bloqué : l'enregistrement renvoie vers la bibliothèque
  useEffect(() => {
    setSubmitting(pending);
  }, [pending, setSubmitting]);

  // Si le serveur refuse un champ, le curseur y va
  useEffect(() => {
    const field = firstInvalidField(EDIT_GAME_FIELDS, state.fieldErrors);
    if (field) focusField(formRef.current, field);
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // On envoie nous-mêmes le formulaire : ce que tu as saisi reste dans les champs en cas d'erreur
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const check = validateEditGame(parseEditGameForm(formData));
    if (!check.ok) {
      setClientErrors(check.fieldErrors);
      const field = firstInvalidField(EDIT_GAME_FIELDS, check.fieldErrors);
      if (field) focusField(form, field);
      return;
    }

    setClientErrors(null);
    startTransition(() => formAction(formData));
  }

  // Pendant l'envoi, les anciennes erreurs du serveur sont cachées
  const errors = clientErrors ?? (pending ? {} : state.fieldErrors);
  const formError = clientErrors || pending ? undefined : state.formError;

  const submitLabel = pending ? "Enregistrement…" : "Enregistrer";
  const reviewLength = countCharacters(draft.review);

  // « Annuler les modifications » : le brouillon revient aux valeurs enregistrées (pas le reset du
  // navigateur, qui ne connaît pas les heures, la note ni le cœur du bandeau)
  function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientErrors(null);
    reset();
  }

  return (
    <>
      <div className="flex h-full flex-col rounded-lg border border-border bg-surface p-4 shadow-card lg:p-6">
      <form
        id={formId}
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        onReset={handleReset}
        aria-labelledby={`${formId}-title`}
        className="flex flex-col gap-6 lg:flex-1"
      >
        {/* La ligne de Ma bibliothèque à modifier ; le serveur vérifie qu'elle est bien à moi */}
        <input type="hidden" name="id" value={entry.id} />

        <h2 id={`${formId}-title`} className="text-lg font-semibold text-foreground">
          Mon avancement
        </h2>

        <StatusPicker
          name="status"
          legend="Statut"
          defaultValue={entry.status}
          value={draft.status}
          onValueChange={(status) => setField("status", status)}
          error={errors.status}
        />

        {/* Heures et note côte à côte à partir de 768 px, comme sur la maquette */}
        <div className="grid gap-6 md:grid-cols-5 md:gap-4">
          <div className="md:col-span-2">
            <HoursInput
              name="hours"
              label="Heures jouées"
              defaultValue={entry.hoursPlayed}
              value={draft.hours}
              onValueChange={(hours) => setField("hours", hours)}
              error={errors.hours}
            />
          </div>
          <div className="md:col-span-3">
            <StarRatingInput
              name="rating"
              label="Ma note"
              defaultValue={entry.rating}
              value={draft.rating}
              onValueChange={(rating) => setField("rating", rating)}
              error={errors.rating}
            />
          </div>
        </div>

        <Textarea
          name="review"
          label="Mon avis"
          placeholder="Ce que tu en penses (facultatif)"
          rows={4}
          value={draft.review}
          maxLength={REVIEW_MAX_LENGTH}
          onChange={(event) => setField("review", event.target.value)}
          hint={`${reviewLength} / ${REVIEW_MAX_LENGTH} caractères`}
          error={errors.review}
        />

        {formError && (
          <p role="alert" className="text-sm text-danger-text">
            {formError}
          </p>
        )}

        {/* Annonce pour les lecteurs d'écran (desktop et mobile) ; à l'écran, le texte ou la pastille */}
        <p role="status" className="sr-only">
          {isDirty ? "Modifications non enregistrées" : ""}
        </p>

        {/* Desktop : « Enregistrer », « Annuler les modifications » et l'état, en bas de la carte */}
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-2 lg:flex">
          <Button
            type="submit"
            disabled={pending}
            aria-keyshortcuts="Control+Enter Meta+Enter"
            className="min-h-12 px-6"
          >
            <CheckIcon className="size-4" />
            {submitLabel}
          </Button>
          <Button type="reset" variant="ghost" disabled={!isDirty || pending}>
            Annuler les modifications
          </Button>
          {isDirty && (
            <p aria-hidden="true" className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="size-2 shrink-0 rounded-full bg-accent-text" />
              Modifications non enregistrées
            </p>
          )}
        </div>
      </form>

      {/* Desktop : « Supprimer ce jeu », discret, tout en bas de la carte */}
      <div className="mt-auto hidden pt-6 lg:block">
        <div className="border-t border-border pt-3">{deleteLink}</div>
      </div>
      </div>

      {/* Mobile : barre d'action fixée en bas de l'écran, hors du formulaire (voir plus haut) */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface/90 px-4 pt-3 pb-4 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-form items-center gap-3">
          <Button type="submit" form={formId} disabled={pending} className="relative min-h-12 flex-1">
            <CheckIcon className="size-4" />
            {submitLabel}
            {/* Pastille : des modifications attendent (annoncées par le message role="status") */}
            {isDirty && (
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 size-3.5 rounded-full border-2 border-surface bg-accent-text"
              />
            )}
          </Button>
          {deleteButton}
        </div>
      </div>
    </>
  );
}
