"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { addGame } from "@/lib/actions/library";
import {
  GAME_NAME_MAX_LENGTH,
  GENRE_LABELS,
  PLATFORM_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";
import type { AddGameField, FieldErrors, FormState, Status } from "@/lib/types";
import {
  ADD_GAME_FIELDS,
  firstInvalidField,
  parseAddGameForm,
  validateAddGame,
} from "@/lib/validation";

// Formulaire d'ajout d'un jeu (maquette 05) : nom, plateforme, statut, genre.
// Pas de couleur de thème : c'est un Should de PROJECT.md, pour plus tard.

const initialState: FormState<AddGameField> = { fieldErrors: {} };

// Statut déjà choisi au départ : « À jouer », comme la valeur par défaut de la base.
// Plateforme et genre commencent sur « Choisir… » : on les choisit soi-même.
const DEFAULT_STATUS: Status = "to_play";
const CHOOSE = "Choisir…";

// Les listes fixes de lib/constants.ts, dans l'ordre de PROJECT.md, en choix de menu
function toOptions(labels: Record<string, string>) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

const PLATFORM_OPTIONS = toOptions(PLATFORM_LABELS);
const STATUS_OPTIONS = toOptions(STATUS_LABELS);
const GENRE_OPTIONS = toOptions(GENRE_LABELS);

function focusField(form: HTMLFormElement | null, name: string) {
  const field = form?.elements.namedItem(name);
  if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) {
    field.focus();
  }
}

export default function AddGameForm() {
  const [state, formAction, pending] = useActionState(addGame, initialState);
  // Erreurs trouvées dans le navigateur, avant l'envoi au serveur
  const [clientErrors, setClientErrors] =
    useState<FieldErrors<AddGameField> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Si le serveur refuse un champ (ex. « Déjà dans ta bibliothèque »), le curseur y va
  useEffect(() => {
    const field = firstInvalidField(ADD_GAME_FIELDS, state.fieldErrors);
    if (field) focusField(formRef.current, field);
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // On envoie nous-mêmes le formulaire : ce que tu as saisi reste dans les champs en cas d'erreur
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const errors = validateAddGame(parseAddGameForm(formData));
    const invalidField = firstInvalidField(ADD_GAME_FIELDS, errors);
    if (invalidField) {
      setClientErrors(errors);
      focusField(form, invalidField);
      return;
    }

    setClientErrors(null);
    startTransition(() => formAction(formData));
  }

  // Pendant l'envoi, les anciennes erreurs du serveur sont cachées
  const errors = clientErrors ?? (pending ? {} : state.fieldErrors);
  const formError = clientErrors || pending ? undefined : state.formError;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full max-w-form flex-1 flex-col"
    >
      <div className="flex flex-col gap-6">
        <Input
          name="name"
          label="Nom du jeu"
          placeholder="Ex. Hollow Knight"
          autoComplete="off"
          maxLength={GAME_NAME_MAX_LENGTH}
          required
          error={errors.name}
        />
        {/* Plateforme et statut sur la même ligne, comme sur la maquette */}
        <div className="grid grid-cols-2 gap-3">
          <Select
            name="platform"
            label="Plateforme"
            options={PLATFORM_OPTIONS}
            placeholder={CHOOSE}
            defaultValue=""
            required
            error={errors.platform}
          />
          <Select
            name="status"
            label="Statut"
            options={STATUS_OPTIONS}
            defaultValue={DEFAULT_STATUS}
            required
            error={errors.status}
          />
        </div>
        <Select
          name="genre"
          label="Genre"
          options={GENRE_OPTIONS}
          placeholder={CHOOSE}
          defaultValue=""
          required
          error={errors.genre}
        />
      </div>

      {/* Mobile : le bouton reste en bas de l'écran, à portée de pouce (maquette 05) */}
      <div className="mt-auto flex flex-col gap-4 pt-8 md:mt-8">
        {formError && (
          <p role="alert" className="text-center text-sm text-danger-text">
            {formError}
          </p>
        )}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Enregistrement…" : "Ajouter"}
        </Button>
      </div>
    </form>
  );
}
