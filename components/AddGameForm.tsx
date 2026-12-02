"use client";

import Link from "next/link";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import AddGameImageField from "@/components/AddGameImageField";
import AddGamePreview, { type AddGamePreviewValues } from "@/components/AddGamePreview";
import { PlusIcon } from "@/components/icons";
import PlatformPicker from "@/components/PlatformPicker";
import StatusPicker from "@/components/StatusPicker";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import SelectMenu from "@/components/ui/SelectMenu";
import { addGame } from "@/lib/actions/library";
import { GAME_NAME_MAX_LENGTH, GENRE_LABELS, PLATFORM_LABELS } from "@/lib/constants";
import { toNameKey } from "@/lib/games";
import { themeScopeProps } from "@/lib/theme-scope";
import type {
  AddGameField,
  FieldErrors,
  FormState,
  GameImageFields,
  Genre,
  Platform,
  Status,
} from "@/lib/types";
import {
  ADD_GAME_FIELDS,
  firstInvalidField,
  isGenre,
  isPlatform,
  isStatus,
  parseAddGameForm,
  validateAddGame,
} from "@/lib/validation";

// Formulaire d'ajout d'un jeu (DESIGN.md, Ajouter un jeu ; maquettes desktop-04 et mobile-04 ;
// refait en R5). Mêmes champs, mêmes règles et mêmes messages qu'avant.
// - Deux colonnes à partir de 1024 px : à gauche la carte en 3 étapes (ton jeu avec le nom, le genre
//   et l'image trouvée sur Steam ou un lien collé ; où tu y joues ; ton avancement), le bouton juste
//   sous la dernière étape (loi de Fitts) ; à droite un aperçu vivant de la jaquette qui reste visible
//   au défilement.
// - R6 : fond de la page neutre (background), plus de jaquette floutée. Quand une image est choisie et
//   que ses couleurs ont été lues, un halo doux de ce thème apparaît derrière l'aperçu, qui prend ce
//   thème (pastille, texte d'accent). Le genre se choisit dans le menu fait maison (SelectMenu).
// - À partir de 1600 px, la colonne de l'aperçu s'élargit jusqu'à 480 px.
// - Mobile : une colonne, l'aperçu en petit en haut, le bouton fixé en bas de l'écran (zone du pouce ;
//   la barre du bas est masquée sur l'ajout).
// Pas d'heures ni de note à l'ajout. T6 : si le jeu est déjà dans ma bibliothèque, seule la plateforme
// est ajoutée (aide sous le nom), et son image n'est remplacée que si j'en ai choisi une.
// defaultName et defaultGenre préremplissent le nom et le genre, par exemple depuis
// « Ajouter une plateforme » sur la fiche d'un jeu (/library/new?name=…&genre=…).
// R8 : defaultSteamAppId préremplit l'image Steam (« Ajouter » de Découvrir) ; l'aperçu la montre tout
// de suite, et son thème est lu par AddGameImageField comme pour un choix d'image normal.

const initialState: FormState<AddGameField> = { fieldErrors: {} };

// Statut déjà choisi au départ : « À jouer », comme la valeur par défaut de la base.
// Plateforme et genre ne sont pas choisis au départ : on les choisit soi-même.
const DEFAULT_STATUS: Status = "to_play";
const CHOOSE = "Choisir…";
const NO_IMAGE: GameImageFields = { steamAppId: null, imageUrl: null };

// Les genres de lib/constants.ts, dans l'ordre de PROJECT.md, en choix de menu
const GENRE_OPTIONS = Object.entries(GENRE_LABELS).map(([value, label]) => ({ value, label }));

// Place le curseur sur un champ en erreur
function focusField(form: HTMLFormElement | null, name: string) {
  const field = form?.elements.namedItem(name);
  // Plateforme et statut : un groupe de boutons radio. Le curseur va sur le choix coché, sinon le premier.
  if (field instanceof RadioNodeList) {
    const radios = Array.from(field).filter(
      (node): node is HTMLInputElement => node instanceof HTMLInputElement,
    );
    (radios.find((radio) => radio.checked) ?? radios[0])?.focus();
  } else if (name === "image") {
    // Image refusée (champs cachés) : le curseur va sur le bouton « Trouver l'image »
    form?.querySelector<HTMLButtonElement>("button[aria-expanded]")?.focus();
  } else if (field instanceof HTMLInputElement && field.type === "hidden") {
    // Menu fait maison (genre) : le curseur va sur son bouton
    form?.querySelector<HTMLButtonElement>(`button[data-field="${name}"]`)?.focus();
  } else if (field instanceof HTMLInputElement) {
    field.focus();
  }
}

// Une étape numérotée : son titre (h2, lu « Étape 1 : Ton jeu ») et ses champs.
// Sur desktop, les champs sont alignés sur le titre, à droite du numéro.
function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  const titleId = `add-game-step-${number}`;

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-4">
      <h2 id={titleId} className="flex items-center gap-3 text-base font-semibold text-foreground">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border-input font-mono text-label text-muted-foreground"
        >
          {number}
        </span>
        <span className="sr-only">Étape {number}&nbsp;: </span>
        {title}
      </h2>
      <div className="lg:pl-10">{children}</div>
    </section>
  );
}

type AddGameFormProps = {
  defaultName?: string;
  defaultGenre?: Genre;
  defaultSteamAppId?: number | null;
  // R15 (F36) : mes jeux, par nom (toNameKey : majuscules ignorées), avec leurs plateformes
  ownedPlatforms?: Record<string, Platform[]>;
};

const platformList = new Intl.ListFormat("fr-FR", { style: "long", type: "conjunction" });

// R15 (F36) : l'aide sous le nom n'apparaît que si ce jeu est déjà dans ma bibliothèque (même règle que
// la base : nom identique, majuscules ignorées). « Déjà sur PC Steam : on ajoutera seulement la nouvelle
// plateforme ». Sinon, pas d'aide : le cas est rare.
function ownedHint(name: string, ownedPlatforms: Record<string, Platform[]>): string | undefined {
  const platforms = ownedPlatforms[toNameKey(name)];
  if (!platforms || platforms.length === 0) return undefined;
  const labels = platformList.format(platforms.map((platform) => PLATFORM_LABELS[platform]));
  return `Déjà sur ${labels} : on ajoutera seulement la nouvelle plateforme`;
}

export default function AddGameForm({
  defaultName = "",
  defaultGenre,
  defaultSteamAppId = null,
  ownedPlatforms = {},
}: AddGameFormProps) {
  const defaultImage: GameImageFields =
    defaultSteamAppId === null ? NO_IMAGE : { steamAppId: defaultSteamAppId, imageUrl: null };
  const [state, formAction, pending] = useActionState(addGame, initialState);
  // Erreurs trouvées dans le navigateur, avant l'envoi au serveur
  const [clientErrors, setClientErrors] =
    useState<FieldErrors<AddGameField> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Ce que montre l'aperçu, mis à jour à chaque saisie
  const [preview, setPreview] = useState<AddGamePreviewValues>({
    name: defaultName,
    genre: defaultGenre ?? null,
    platform: null,
    status: DEFAULT_STATUS,
    image: defaultImage,
    colors: null,
  });

  // Si le serveur refuse un champ (ex. « Déjà dans ta bibliothèque »), le curseur y va
  useEffect(() => {
    const field = firstInvalidField(ADD_GAME_FIELDS, state.fieldErrors);
    if (field) focusField(formRef.current, field);
  }, [state]);

  // Un champ a changé : l'aperçu suit (nom, genre, plateforme, statut)
  function updatePreview() {
    const form = formRef.current;
    if (!form) return;
    const values = parseAddGameForm(new FormData(form));
    setPreview((current) => ({
      ...current,
      name: values.name,
      genre: isGenre(values.genre) ? values.genre : null,
      platform: isPlatform(values.platform) ? values.platform : null,
      status: isStatus(values.status) ? values.status : current.status,
    }));
  }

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

  // Nom déjà tapé : texte de départ de la recherche d'image
  function readName(): string {
    const field = formRef.current?.elements.namedItem("name");
    return field instanceof HTMLInputElement ? field.value.trim() : "";
  }

  // Pendant l'envoi, les anciennes erreurs du serveur sont cachées
  const errors = clientErrors ?? (pending ? {} : state.fieldErrors);
  const formError = clientErrors || pending ? undefined : state.formError;
  return (
    <>
      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        onChange={updatePreview}
        className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] 3xl:grid-cols-[minmax(0,1fr)_30rem]"
      >
        {/* Mobile : l'aperçu en petit, en haut */}
        <div className="lg:hidden">
          <AddGamePreview values={preview} variant="compact" />
        </div>

        <div className="flex min-w-0 flex-col gap-8 rounded-lg border border-border bg-surface p-4 shadow-card lg:p-7">
          <Step number={1} title="Ton jeu">
            {/* Nom et genre côte à côte sur desktop, comme sur la maquette */}
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <Input
                  name="name"
                  label="Nom du jeu"
                  placeholder="Ex. Hollow Knight"
                  autoComplete="off"
                  maxLength={GAME_NAME_MAX_LENGTH}
                  defaultValue={defaultName}
                  required
                  hint={ownedHint(preview.name, ownedPlatforms)}
                  error={errors.name}
                />
              </div>
              <SelectMenu
                name="genre"
                id="genre"
                label="Genre"
                options={GENRE_OPTIONS}
                placeholder={CHOOSE}
                defaultValue={defaultGenre ?? ""}
                error={errors.genre}
                onChange={(genre) =>
                  setPreview((current) => ({ ...current, genre: isGenre(genre) ? genre : null }))
                }
              />
            </div>
            <div className="mt-5">
              <AddGameImageField
                defaultImage={defaultImage}
                getQuery={readName}
                error={errors.image}
                onChange={(image, colors) => setPreview((current) => ({ ...current, image, colors }))}
              />
            </div>
          </Step>

          <Step number={2} title="Où tu y joues">
            <PlatformPicker name="platform" legend="Plateforme" legendHidden error={errors.platform} />
          </Step>

          <Step number={3} title="Ton avancement">
            <StatusPicker
              name="status"
              legend="Statut"
              legendHidden
              defaultValue={DEFAULT_STATUS}
              error={errors.status}
            />
          </Step>

          {/* Mobile : barre fixée en bas de l'écran. Desktop : juste sous la dernière étape, avec « Annuler ». */}
          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface/90 px-4 pt-3 pb-4 backdrop-blur-md lg:static lg:z-auto lg:-mt-2 lg:border-0 lg:bg-transparent lg:p-0 lg:pl-10 lg:backdrop-blur-none">
            <div className="mx-auto flex max-w-form flex-col gap-3 lg:mx-0 lg:max-w-none lg:flex-row lg:items-center lg:gap-4">
              {formError && (
                <p role="alert" className="text-center text-sm text-danger-text lg:order-last lg:text-left">
                  {formError}
                </p>
              )}
              <Button type="submit" disabled={pending} className="min-h-12 w-full lg:w-auto lg:px-6">
                <PlusIcon className="size-4" />
                {pending ? "Enregistrement…" : "Ajouter à ma bibliothèque"}
              </Button>
              <Link
                href="/library"
                className="hidden min-h-11 items-center rounded-md px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text lg:inline-flex"
              >
                Annuler
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop : l'aperçu reste visible au défilement. Derrière lui, un halo doux du thème lu dans
            l'image (R6), seulement quand une couleur a été trouvée ; il apparaît en fondu (décoratif). */}
        <aside className="relative hidden lg:sticky lg:top-8 lg:block">
          <div
            aria-hidden="true"
            {...(preview.colors ? themeScopeProps(preview.colors.theme, preview.colors.hue, preview.colors.intensity) : {})}
            className={`pointer-events-none absolute -inset-6 -z-10 rounded-full bg-accent/25 blur-3xl transition-opacity duration-(--duration-slow) ${
              preview.colors ? "opacity-100" : "opacity-0"
            }`}
          />
          <AddGamePreview values={preview} variant="card" />
        </aside>
      </form>
    </>
  );
}
