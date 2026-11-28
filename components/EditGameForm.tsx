"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { HeartIcon, PlatformIcon } from "@/components/icons";
import StarRatingInput from "@/components/StarRatingInput";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { updateGame } from "@/lib/actions/library";
import {
  GENRE_LABELS,
  PLATFORM_LABELS,
  REVIEW_MAX_LENGTH,
  STATUS_LABELS,
} from "@/lib/constants";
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

// Formulaire de la fiche d'un jeu (maquette 06) : favori, statut, heures, note et avis.
// Le nom, la plateforme et le genre sont affichés, mais ne se modifient pas.
// Un seul bouton « Enregistrer » garde tout, y compris le cœur. Ensuite, retour à /library.

const initialState: FormState<EditGameField> = { fieldErrors: {} };

const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

function focusField(form: HTMLFormElement | null, field: EditGameField) {
  // La note n'est pas un champ classique : le curseur va sur les étoiles (id « rating »)
  const element =
    field === "rating" ? document.getElementById("rating") : form?.elements.namedItem(field);
  if (element instanceof HTMLElement) element.focus();
}

export default function EditGameForm({ entry }: { entry: LibraryEntryDetail }) {
  const [state, formAction, pending] = useActionState(updateGame, initialState);
  // Erreurs trouvées dans le navigateur, avant l'envoi au serveur
  const [clientErrors, setClientErrors] =
    useState<FieldErrors<EditGameField> | null>(null);
  // Le cœur change tout de suite à l'écran ; il n'est gardé qu'avec « Enregistrer »
  const [isFavorite, setIsFavorite] = useState(entry.isFavorite);
  const [reviewLength, setReviewLength] = useState(countCharacters(entry.review ?? ""));
  const formRef = useRef<HTMLFormElement>(null);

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

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full flex-1 flex-col"
    >
      {/* La ligne de Ma bibliothèque à modifier ; le serveur vérifie qu'elle est bien à moi */}
      <input type="hidden" name="id" value={entry.id} />
      <input type="hidden" name="favorite" value={isFavorite ? "true" : "false"} />

      {/* Bandeau : nom du jeu, plateforme et genre, favori */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold wrap-break-word text-foreground">{entry.name}</h1>
          <p className="mt-1 text-base text-muted-foreground">
            {/* Logo décoratif : le nom de la plateforme est écrit à côté */}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <PlatformIcon platform={entry.platform} className="size-4 shrink-0" />
              {PLATFORM_LABELS[entry.platform]}
            </span>{" "}
            · {GENRE_LABELS[entry.genre]}
          </p>
        </div>
        {/* Bouton bascule : les lecteurs d'écran annoncent « activé » ou « désactivé » */}
        <button
          type="button"
          aria-label="Mettre en favori"
          aria-pressed={isFavorite}
          onClick={() => setIsFavorite((favorite) => !favorite)}
          className={`-mr-2.5 flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text ${
            isFavorite ? "text-accent-text" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <HeartIcon filled={isFavorite} className="size-7" />
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {/* Statut et heures sur la même ligne, comme sur la maquette */}
        <div className="grid grid-cols-5 items-start gap-3">
          <div className="col-span-3">
            <Select
              name="status"
              label="Statut"
              options={STATUS_OPTIONS}
              defaultValue={entry.status}
              required
              error={errors.status}
            />
          </div>
          <div className="col-span-2">
            <Input
              name="hours"
              label="Heures"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={entry.hoursPlayed}
              required
              error={errors.hours}
            />
          </div>
        </div>

        <StarRatingInput
          name="rating"
          label="Ma note"
          defaultValue={entry.rating}
          error={errors.rating}
        />

        <Textarea
          name="review"
          label="Mon avis"
          placeholder="Ce que tu en penses (facultatif)"
          rows={4}
          defaultValue={entry.review ?? ""}
          maxLength={REVIEW_MAX_LENGTH}
          onChange={(event) => setReviewLength(countCharacters(event.target.value))}
          hint={`${reviewLength} / ${REVIEW_MAX_LENGTH} caractères`}
          error={errors.review}
        />
      </div>

      {/* Mobile : le bouton reste en bas de l'écran, à portée de pouce (maquette 06) */}
      <div className="mt-auto flex flex-col gap-4 pt-8 md:mt-8">
        {formError && (
          <p role="alert" className="text-center text-sm text-danger-text">
            {formError}
          </p>
        )}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
