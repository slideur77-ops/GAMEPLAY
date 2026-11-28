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

// Une ligne de Ma bibliothèque vue par le tableau de bord (T8) : la carte, avec en plus le genre du jeu
// et la date de modification de la ligne (library_entries.updated_at, texte ISO ; elle vaut la date
// d'ajout tant que la ligne n'a pas été modifiée)
export type DashboardEntry = LibraryEntry & {
  genre: Genre;
  updatedAt: string;
};

// Une ligne de la carte « Statuts » : nombre de cartes, pourcentage et jusqu'à 3 miniatures
export type DashboardStatusRow = {
  status: Status;
  count: number;
  percent: number;
  thumbnails: DashboardEntry[];
};

// Tous les chiffres du tableau de bord, calculés une seule fois (lib/dashboard.ts)
export type DashboardData = {
  // Nombre de cartes (un jeu sur une plateforme), comme les tuiles de la bibliothèque
  gameCount: number;
  totalHours: number;
  // Le jeu le plus joué (plus d'heures ; à égalité, le plus récemment modifié) et sa part de mon temps.
  // null si aucun jeu n'a d'heures.
  mostPlayed: { entry: DashboardEntry; percent: number } | null;
  // Heures des 6 jeux les plus joués, de la plus petite à la plus grande (mini-graphique)
  topHours: number[];
  // Nombre de cartes par plateforme, la plus fréquente en premier
  platformCounts: { platform: Platform; count: number }[];
  // Note moyenne en étoiles (0,5 à 5), null si aucun jeu n'est noté
  averageStars: number | null;
  ratedCount: number;
  // En rotation ou en cours, sans le jeu du bandeau, les plus récemment modifiés (3 au plus)
  toResume: DashboardEntry[];
  // Les 5 derniers jeux ajoutés ou modifiés
  recent: DashboardEntry[];
  statuses: DashboardStatusRow[];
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
