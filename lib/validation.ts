import {
  GAME_NAME_MAX_LENGTH,
  GENRE_LABELS,
  HOURS_PLAYED_MAX,
  PASSWORD_MIN_LENGTH,
  PLATFORM_LABELS,
  REVIEW_MAX_LENGTH,
  STATUS_LABELS,
  THEMES,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "@/lib/constants";
import type {
  AddGameField,
  AddGameValues,
  EditGameData,
  EditGameField,
  EditGameValues,
  FieldErrors,
  Genre,
  Platform,
  Rating,
  SignInField,
  SignInValues,
  SignUpField,
  SignUpValues,
  Status,
  Theme,
} from "@/lib/types";

// Règles des formulaires, écrites une seule fois et utilisées deux fois :
// dans le navigateur (message immédiat) et dans la Server Action (on ne fait jamais confiance au navigateur).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Ordre des champs à l'écran : sert à placer le curseur sur la première erreur
export const SIGN_UP_FIELDS: SignUpField[] = ["username", "email", "password"];
export const SIGN_IN_FIELDS: SignInField[] = ["email", "password"];
export const ADD_GAME_FIELDS: AddGameField[] = ["name", "genre", "platform", "status"];
export const EDIT_GAME_FIELDS: EditGameField[] = ["favorite", "status", "hours", "rating", "review"];

// Une valeur fait-elle partie d'une liste fixe de lib/constants.ts ?
// Object.hasOwn et pas « in » : « in » accepterait aussi des noms cachés comme "toString".
// Utilisé pour le formulaire d'ajout ET pour vérifier les lignes reçues de Supabase.
export function isPlatform(value: unknown): value is Platform {
  return typeof value === "string" && Object.hasOwn(PLATFORM_LABELS, value);
}

export function isGenre(value: unknown): value is Genre {
  return typeof value === "string" && Object.hasOwn(GENRE_LABELS, value);
}

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && Object.hasOwn(STATUS_LABELS, value);
}

// Thème de couleur d'un jeu (colonne games.theme) : une des 8 valeurs de THEMES
export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

// Note stockée en entier de 1 à 10
export function isRating(value: unknown): value is Rating {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 10;
}

function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export function parseSignUpForm(formData: FormData): SignUpValues {
  return {
    username: readText(formData, "username").trim(),
    email: readText(formData, "email").trim(),
    // Le mot de passe est gardé tel quel : un espace peut en faire partie
    password: readText(formData, "password"),
  };
}

export function parseSignInForm(formData: FormData): SignInValues {
  return {
    email: readText(formData, "email").trim(),
    password: readText(formData, "password"),
  };
}

function validateEmail(email: string): string | undefined {
  if (email === "") return "Indique ton email";
  if (!EMAIL_PATTERN.test(email)) return "Cet email n'est pas valide";
  return undefined;
}

export function validateSignUp(values: SignUpValues): FieldErrors<SignUpField> {
  const errors: FieldErrors<SignUpField> = {};

  // Compté comme dans Postgres (char_length) : un emoji = un caractère
  const usernameLength = Array.from(values.username).length;

  if (values.username === "") {
    errors.username = "Choisis un pseudo";
  } else if (
    usernameLength < USERNAME_MIN_LENGTH ||
    usernameLength > USERNAME_MAX_LENGTH
  ) {
    errors.username = `Le pseudo doit faire entre ${USERNAME_MIN_LENGTH} et ${USERNAME_MAX_LENGTH} caractères`;
  }

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  if (values.password === "") {
    errors.password = "Choisis un mot de passe";
  } else if (values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Le mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères`;
  }

  return errors;
}

export function validateSignIn(values: SignInValues): FieldErrors<SignInField> {
  const errors: FieldErrors<SignInField> = {};

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  if (values.password === "") errors.password = "Indique ton mot de passe";

  return errors;
}

export function parseAddGameForm(formData: FormData): AddGameValues {
  return {
    name: readText(formData, "name").trim(),
    platform: readText(formData, "platform"),
    status: readText(formData, "status"),
    genre: readText(formData, "genre"),
  };
}

export function validateAddGame(values: AddGameValues): FieldErrors<AddGameField> {
  const errors: FieldErrors<AddGameField> = {};

  // Compté comme dans Postgres (char_length) : un emoji = un caractère
  const nameLength = Array.from(values.name).length;

  if (values.name === "") {
    errors.name = "Indique le nom du jeu";
  } else if (nameLength > GAME_NAME_MAX_LENGTH) {
    errors.name = `Le nom doit faire ${GAME_NAME_MAX_LENGTH} caractères maximum`;
  }

  if (!isPlatform(values.platform)) errors.platform = "Choisis une plateforme";
  if (!isStatus(values.status)) errors.status = "Choisis un statut";
  if (!isGenre(values.genre)) errors.genre = "Choisis un genre";

  return errors;
}

// Nombre de caractères compté comme dans Postgres (char_length) : un emoji = un caractère
export function countCharacters(text: string): number {
  return Array.from(text).length;
}

// Identifiant d'une ligne (uuid de Postgres), ex. 3f2b8c1e-5d4a-4b6e-9c1f-2a7d8e9b0c3d.
// Une adresse /library/abc est refusée avant même d'interroger la base.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

// La ligne de Ma bibliothèque visée par un formulaire de la fiche (champ caché « id »).
// null si l'identifiant est absent ou mal formé.
export function readEntryId(formData: FormData): string | null {
  const id = readText(formData, "id");
  return isUuid(id) ? id : null;
}

export function parseEditGameForm(formData: FormData): EditGameValues {
  return {
    favorite: readText(formData, "favorite"),
    status: readText(formData, "status"),
    hours: readText(formData, "hours").trim(),
    rating: readText(formData, "rating"),
    // Le navigateur peut envoyer un retour à la ligne en deux caractères (\r\n) :
    // on le ramène à un seul, comme le compteur à l'écran. Sinon, la base pourrait refuser
    // un avis de 1000 caractères que l'écran acceptait.
    review: readText(formData, "review").replace(/\r\n?/g, "\n").trim(),
  };
}

const WHOLE_NUMBER_PATTERN = /^\d+$/;

// Heures : un nombre entier, 0 ou plus. Renvoie le message d'erreur, ou undefined si c'est bon.
function getHoursError(hours: string): string | undefined {
  if (hours === "") return "Indique tes heures de jeu";
  if (hours.startsWith("-")) return "Les heures ne peuvent pas être négatives";
  if (!WHOLE_NUMBER_PATTERN.test(hours)) return "Indique un nombre entier d'heures";
  if (Number(hours) > HOURS_PLAYED_MAX) return "Ce nombre d'heures est trop grand";
  return undefined;
}

// Note : vide (pas de note) ou un entier de 1 à 10.
// Renvoie null pour « pas de note », et undefined si la valeur n'est pas valable.
function parseRating(rating: string): Rating | null | undefined {
  if (rating === "") return null;
  if (!WHOLE_NUMBER_PATTERN.test(rating)) return undefined;
  const value = Number(rating);
  return isRating(value) ? value : undefined;
}

type EditGameCheck =
  | { ok: true; data: EditGameData }
  | { ok: false; fieldErrors: FieldErrors<EditGameField> };

// Vérifie le formulaire de la fiche. Si tout est bon, renvoie aussi les valeurs prêtes
// à enregistrer (heures en nombre, note de 1 à 10 ou vide, avis vide = pas d'avis).
// Le nom et le genre ne font pas partie du formulaire : ils ne se modifient pas.
export function validateEditGame(values: EditGameValues): EditGameCheck {
  const { favorite, status, hours, rating: ratingText, review } = values;
  const fieldErrors: FieldErrors<EditGameField> = {};

  if (!isStatus(status)) fieldErrors.status = "Choisis un statut";

  const hoursError = getHoursError(hours);
  if (hoursError) fieldErrors.hours = hoursError;

  const rating = parseRating(ratingText);
  if (rating === undefined) fieldErrors.rating = "Choisis une note entre 0,5 et 5 étoiles";

  if (countCharacters(review) > REVIEW_MAX_LENGTH) {
    fieldErrors.review = `Ton avis doit faire ${REVIEW_MAX_LENGTH} caractères maximum`;
  }

  if (!isStatus(status) || rating === undefined || Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    data: {
      // Le cœur envoie « true » ou « false » : toute autre valeur compte comme « pas favori »
      isFavorite: favorite === "true",
      status,
      hoursPlayed: Number(hours),
      rating,
      review: review === "" ? null : review,
    },
  };
}

// Premier champ en erreur dans l'ordre de l'écran, ou undefined s'il n'y a pas d'erreur
export function firstInvalidField<Field extends string>(
  fields: Field[],
  errors: FieldErrors<Field>,
): Field | undefined {
  return fields.find((field) => errors[field] !== undefined);
}
