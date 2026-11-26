import {
  GAME_NAME_MAX_LENGTH,
  GENRE_LABELS,
  PASSWORD_MIN_LENGTH,
  PLATFORM_LABELS,
  STATUS_LABELS,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "@/lib/constants";
import type {
  AddGameField,
  AddGameValues,
  FieldErrors,
  Genre,
  Platform,
  Rating,
  SignInField,
  SignInValues,
  SignUpField,
  SignUpValues,
  Status,
} from "@/lib/types";

// Règles des formulaires, écrites une seule fois et utilisées deux fois :
// dans le navigateur (message immédiat) et dans la Server Action (on ne fait jamais confiance au navigateur).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Ordre des champs à l'écran : sert à placer le curseur sur la première erreur
export const SIGN_UP_FIELDS: SignUpField[] = ["username", "email", "password"];
export const SIGN_IN_FIELDS: SignInField[] = ["email", "password"];
export const ADD_GAME_FIELDS: AddGameField[] = ["name", "platform", "status", "genre"];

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

// Premier champ en erreur dans l'ordre de l'écran, ou undefined s'il n'y a pas d'erreur
export function firstInvalidField<Field extends string>(
  fields: Field[],
  errors: FieldErrors<Field>,
): Field | undefined {
  return fields.find((field) => errors[field] !== undefined);
}
