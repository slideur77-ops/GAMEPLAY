import {
  FACEIT_NICKNAME_MAX_LENGTH,
  FACEIT_NICKNAME_MIN_LENGTH,
  FACEIT_NICKNAME_PATTERN,
  GAME_NAME_MAX_LENGTH,
  GENRE_LABELS,
  HOURS_PLAYED_MAX,
  IMAGE_URL_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PLATFORM_LABELS,
  REVIEW_MAX_LENGTH,
  STATUS_LABELS,
  STEAM_APP_ID_MAX,
  STEAM_SEARCH_MAX_LENGTH,
  STEAM_SEARCH_MIN_LENGTH,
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
  ImageChoice,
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
export const ADD_GAME_FIELDS: AddGameField[] = ["name", "genre", "image", "platform", "status"];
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

// Teinte exacte d'un jeu (colonne games.theme_hue, R12) : entier de 0 à 359 (degrés OKLCH)
export function isThemeHue(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 359;
}

// Intensité de la teinte d'un jeu (colonne games.theme_intensity, R16) : entier de 25 à 100
export function isThemeIntensity(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 25 && value <= 100;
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
    // Image choisie à l'étape 1 (R4) : champs cachés, vides si rien n'a été choisi
    steamAppId: readText(formData, "steam_app_id").trim(),
    imageUrl: readText(formData, "image_url").trim(),
    // Thème tiré de l'image (R6) : champ caché, vide si aucune couleur n'a été lue
    theme: readText(formData, "theme").trim(),
    // Teinte exacte tirée de l'image (R12) : champ caché, vide si aucune couleur n'a été lue
    themeHue: readText(formData, "theme_hue").trim(),
    // Intensité tirée de l'image (R16) : champ caché, vide si aucune couleur n'a été lue
    themeIntensity: readText(formData, "theme_intensity").trim(),
  };
}

// ---------------------------------------------------------------------------------------------
// Images des jeux (R4). Mêmes règles à l'écran et au serveur, et dans la base (migration R4).

// Identifiant Steam : entier positif (colonne games.steam_app_id, integer)
export function isSteamAppId(value: unknown): value is number {
  return (
    typeof value === "number" && Number.isInteger(value) && value > 0 && value <= STEAM_APP_ID_MAX
  );
}

// Identifiant Steam lu dans une adresse (R8 : ?steam_app_id= de l'ajout pré-rempli ; R9 : /discover/[id]) :
// seulement des chiffres, puis un entier positif valable ; sinon null
export function parseSteamAppId(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{1,10}$/.test(value)) return null;
  const id = Number(value);
  return isSteamAppId(id) ? id : null;
}

// Pseudo Faceit (R10 ; data-model.md) : 2 à 32 caractères, seulement lettres, chiffres, _ et -.
// Renvoie le message d'erreur, ou undefined si le pseudo est bon. Mêmes règles que la base.
export function validateFaceitNickname(nickname: string): string | undefined {
  if (nickname === "") return "Tape ton pseudo Faceit";
  const length = countCharacters(nickname);
  if (length < FACEIT_NICKNAME_MIN_LENGTH || length > FACEIT_NICKNAME_MAX_LENGTH) {
    return `Ton pseudo Faceit doit faire ${FACEIT_NICKNAME_MIN_LENGTH} à ${FACEIT_NICKNAME_MAX_LENGTH} caractères`;
  }
  if (!FACEIT_NICKNAME_PATTERN.test(nickname)) {
    return "Seulement des lettres, des chiffres, _ et -";
  }
  return undefined;
}

// Lien d'image collé : commence par https://, 500 caractères au plus, et c'est bien une adresse.
// Renvoie le message d'erreur, ou undefined si le lien est bon. Le lien n'est jamais chargé
// par le serveur : il est seulement affiché dans le navigateur.
export function validateImageUrl(url: string): string | undefined {
  if (url === "") return "Colle le lien d'une image";
  if (!url.startsWith("https://")) return "Le lien doit commencer par https://";
  if (countCharacters(url) > IMAGE_URL_MAX_LENGTH) {
    return `Le lien doit faire ${IMAGE_URL_MAX_LENGTH} caractères maximum`;
  }
  if (!hasHostname(url)) return "Ce lien n'est pas valide";
  return undefined;
}

// Le lien est-il une adresse complète, avec un nom de site (https://exemple.com/…) ?
function hasHostname(url: string): boolean {
  try {
    return new URL(url).hostname !== "";
  } catch {
    return false;
  }
}

// Texte cherché dans le catalogue Steam : 2 à 100 caractères
export function validateSteamSearchTerm(term: string): string | undefined {
  const length = countCharacters(term);
  if (length < STEAM_SEARCH_MIN_LENGTH) {
    return `Tape au moins ${STEAM_SEARCH_MIN_LENGTH} caractères`;
  }
  if (length > STEAM_SEARCH_MAX_LENGTH) {
    return `Ta recherche doit faire ${STEAM_SEARCH_MAX_LENGTH} caractères maximum`;
  }
  return undefined;
}

const IMAGE_CHOICE_ERROR = "Cette image n'est pas valable. Choisis-en une autre.";

// Choix d'image reçu par une Server Action (updateGameImage) : rien n'est cru sur parole.
// Renvoie le choix vérifié, ou un message d'erreur.
export function checkImageChoice(
  choice: unknown,
): { ok: true; choice: ImageChoice } | { ok: false; error: string } {
  if (typeof choice !== "object" || choice === null) return { ok: false, error: IMAGE_CHOICE_ERROR };
  const { kind } = choice as { kind?: unknown };

  if (kind === "none") return { ok: true, choice: { kind: "none" } };
  if (kind === "steam") {
    const { steamAppId } = choice as { steamAppId?: unknown };
    return isSteamAppId(steamAppId)
      ? { ok: true, choice: { kind: "steam", steamAppId } }
      : { ok: false, error: IMAGE_CHOICE_ERROR };
  }
  if (kind === "url") {
    const { imageUrl } = choice as { imageUrl?: unknown };
    if (typeof imageUrl !== "string") return { ok: false, error: IMAGE_CHOICE_ERROR };
    const error = validateImageUrl(imageUrl);
    return error ? { ok: false, error } : { ok: true, choice: { kind: "url", imageUrl } };
  }
  return { ok: false, error: IMAGE_CHOICE_ERROR };
}

// Image choisie à l'étape 1 de l'ajout (champs cachés steam_app_id et image_url) :
// - null : rien n'a été choisi, l'image actuelle du jeu (s'il existe déjà) n'est pas touchée ;
// - un choix Steam ou un lien, vérifiés ;
// - undefined : valeur refusée (les deux remplis, identifiant ou lien non valable).
export function readAddGameImage(values: AddGameValues): Exclude<ImageChoice, { kind: "none" }> | null | undefined {
  const { steamAppId, imageUrl } = values;
  if (steamAppId === "" && imageUrl === "") return null;
  if (steamAppId !== "" && imageUrl !== "") return undefined;

  if (steamAppId !== "") {
    if (!WHOLE_NUMBER_PATTERN.test(steamAppId)) return undefined;
    const id = Number(steamAppId);
    return isSteamAppId(id) ? { kind: "steam", steamAppId: id } : undefined;
  }
  return validateImageUrl(imageUrl) === undefined ? { kind: "url", imageUrl } : undefined;
}

// Thème tiré de l'image choisie à l'ajout (R6) : null si aucun (le thème du jeu ne change pas),
// undefined si la valeur n'est pas un des 8 thèmes (refusée). Sans image, il n'est pas enregistré.
export function readAddGameTheme(values: AddGameValues): Theme | null | undefined {
  if (values.theme === "") return null;
  return isTheme(values.theme) ? values.theme : undefined;
}

// Teinte exacte tirée de l'image choisie à l'ajout (R12) : null si aucune, undefined si la valeur
// n'est pas un entier de 0 à 359 (refusée). Enregistrée seulement avec une image.
export function readAddGameThemeHue(values: AddGameValues): number | null | undefined {
  if (values.themeHue === "") return null;
  if (!WHOLE_NUMBER_PATTERN.test(values.themeHue)) return undefined;
  const hue = Number(values.themeHue);
  return isThemeHue(hue) ? hue : undefined;
}

// Intensité tirée de l'image choisie à l'ajout (R16) : null si aucune, undefined si la valeur
// n'est pas un entier de 25 à 100 (refusée). Enregistrée seulement avec la teinte.
export function readAddGameThemeIntensity(values: AddGameValues): number | null | undefined {
  if (values.themeIntensity === "") return null;
  if (!WHOLE_NUMBER_PATTERN.test(values.themeIntensity)) return undefined;
  const intensity = Number(values.themeIntensity);
  return isThemeIntensity(intensity) ? intensity : undefined;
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
  if (readAddGameImage(values) === undefined) errors.image = IMAGE_CHOICE_ERROR;
  // Thème tiré de l'image (R6) : vide, ou un des 8 thèmes
  else if (readAddGameTheme(values) === undefined) errors.image = IMAGE_CHOICE_ERROR;
  // Teinte exacte (R12) : vide, ou un entier de 0 à 359
  else if (readAddGameThemeHue(values) === undefined) errors.image = IMAGE_CHOICE_ERROR;
  // Intensité (R16) : vide, ou un entier de 25 à 100
  else if (readAddGameThemeIntensity(values) === undefined) errors.image = IMAGE_CHOICE_ERROR;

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
