import type {
  GENRE_LABELS,
  PLATFORM_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";

export type Platform = keyof typeof PLATFORM_LABELS;
export type Genre = keyof typeof GENRE_LABELS;
export type Status = keyof typeof STATUS_LABELS;

// Note stockée en entier de 1 à 10 (1 = une demi-étoile), affichée de 0,5 à 5 étoiles.
export type Rating = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Une ligne de Ma bibliothèque (library_entries) : un jeu sur une plateforme, avec le nom du jeu.
// C'est ce qu'affiche une carte de /library ; id est celui de la ligne (future fiche /library/[id]).
export type LibraryEntry = {
  id: string;
  name: string;
  platform: Platform;
  status: Status;
  hoursPlayed: number;
  rating: Rating | null;
};

// Champs du formulaire d'ajout d'un jeu
export type AddGameField = "name" | "platform" | "status" | "genre";
export type AddGameValues = Record<AddGameField, string>;

// Champs des formulaires de compte
export type SignUpField = "username" | "email" | "password";
export type SignInField = "email" | "password";

export type SignUpValues = Record<SignUpField, string>;
export type SignInValues = Record<SignInField, string>;

// Un message d'erreur par champ (affiché sous le champ)
export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

// Réponse d'une Server Action de formulaire : erreurs par champ et erreur générale
export type FormState<Field extends string> = {
  fieldErrors: FieldErrors<Field>;
  formError?: string;
};
