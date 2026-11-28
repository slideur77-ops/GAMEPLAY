import type {
  GENRE_LABELS,
  PLATFORM_LABELS,
  STATUS_LABELS,
  THEMES,
} from "@/lib/constants";

export type Platform = keyof typeof PLATFORM_LABELS;
export type Genre = keyof typeof GENRE_LABELS;
export type Status = keyof typeof STATUS_LABELS;
// Thème de couleur d'un jeu : "bleu", "rouge"… (data-theme dans app/globals.css)
export type Theme = (typeof THEMES)[number];

// Note stockée en entier de 1 à 10 (1 = une demi-étoile), affichée de 0,5 à 5 étoiles.
export type Rating = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Une ligne de Ma bibliothèque (library_entries) : un jeu sur une plateforme, avec le nom du jeu
// et son thème de couleur (games.theme, « bleu » par défaut).
// C'est ce qu'affiche une carte de /library ; id est celui de la ligne (sa fiche : /library/[id]).
export type LibraryEntry = {
  id: string;
  name: string;
  theme: Theme;
  platform: Platform;
  status: Status;
  hoursPlayed: number;
  rating: Rating | null;
  isFavorite: boolean;
};

// Une plateforme du même jeu, pour la carte « Mes plateformes » de la fiche (T6) :
// une ligne de Ma bibliothèque (id = sa fiche) avec son avancement sur cette plateforme
export type GamePlatformEntry = {
  id: string;
  platform: Platform;
  status: Status;
  hoursPlayed: number;
  rating: Rating | null;
};

// La même ligne vue sur sa fiche (/library/[id]) : en plus, le genre du jeu, mon avis,
// la date d'ajout de la ligne dans Ma bibliothèque (library_entries.created_at, texte ISO)
// et toutes mes plateformes de ce jeu (celle de la fiche comprise), dans l'ordre de PLATFORM_LABELS
export type LibraryEntryDetail = LibraryEntry & {
  genre: Genre;
  review: string | null;
  addedAt: string;
  platforms: GamePlatformEntry[];
};

// Recherche et filtres de la bibliothèque (T7), lus dans l'adresse de /library.
// query : le texte tapé ("" = pas de recherche) ; status et platform : null = tous.
export type LibraryFilters = {
  query: string;
  status: Status | null;
  platform: Platform | null;
};

// Champs du formulaire d'ajout d'un jeu
export type AddGameField = "name" | "platform" | "status" | "genre";
export type AddGameValues = Record<AddGameField, string>;

// Champs du formulaire de la fiche (modifier un jeu), tels qu'envoyés par le navigateur
export type EditGameField = "favorite" | "status" | "hours" | "rating" | "review";
export type EditGameValues = Record<EditGameField, string>;

// Ce qui est enregistré dans Ma bibliothèque, une fois le formulaire de la fiche vérifié
export type EditGameData = {
  isFavorite: boolean;
  status: Status;
  hoursPlayed: number;
  rating: Rating | null;
  review: string | null;
};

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

// Réponse d'une Server Action sans champ à remplir (ex. la suppression) : une erreur générale seulement
export type ActionState = {
  formError?: string;
};
