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

// Image d'un jeu (R4 ; DESIGN.md, Images des jeux) : identifiant Steam (jaquette et bannière du CDN
// de Steam) OU lien collé (https://), jamais les deux. Les deux à null : le dégradé du thème.
export type GameImageFields = {
  steamAppId: number | null;
  imageUrl: string | null;
};

// Couleur d'un jeu : son thème nommé (games.theme) et, s'il y en a une, sa teinte exacte
// (games.theme_hue, R12 : 0 à 359°, en OKLCH). Absente ou null : le thème nommé s'applique
// (les jaquettes du catalogue Steam et de l'accueil n'en ont pas).
export type GameColors = {
  theme: Theme;
  themeHue?: number | null;
  // Intensité de la teinte (games.theme_intensity, R16 : 25 à 100), ou null (100)
  themeIntensity?: number | null;
};

// Ce qu'il faut pour afficher l'image d'un jeu (GameImage) : son nom (texte alternatif),
// sa couleur (dégradé de secours) et son image
export type GameImageSource = GameImageFields &
  GameColors & {
    name: string;
  };

// Couleurs lues dans une image (R6, R12) : le thème nommé le plus proche et la teinte exacte ;
// R16 : l'intensité (25 à 100, basse pour une image terne)
export type DetectedColors = {
  theme: Theme;
  hue: number;
  intensity: number;
};

// Choix fait dans le sélecteur d'image : une jaquette Steam, un lien collé, ou rien (« Retirer l'image »)
export type ImageChoice =
  | { kind: "steam"; steamAppId: number }
  | { kind: "url"; imageUrl: string }
  | { kind: "none" };

// Un résultat de la recherche dans le catalogue Steam (lib/steam.ts), vérifié champ par champ
export type SteamSearchResult = {
  steamAppId: number;
  name: string;
};

// Un jeu du catalogue Steam affiché dans Découvrir (R8), vérifié champ par champ (lib/steam.ts).
// releaseDate : la date de sortie telle que Steam l'écrit en français (« 21 aout 2012 »), ou « Bientôt »
// pour un jeu à venir sans date précise ; null si Steam n'en donne pas (résultats de recherche).
// fallbackImageUrl : l'image d'en-tête du jeu donnée par Steam (header_image, vérifiée), essayée si la
// jaquette construite à partir de l'identifiant n'existe pas (jeux récents) ; null sinon.
export type CatalogGame = {
  steamAppId: number;
  name: string;
  releaseDate: string | null;
  fallbackImageUrl: string | null;
};

// Les infos d'un jeu du catalogue Steam (appdetails), vérifiées champ par champ (R8 et R9).
// Jamais le prix, ni les liens d'achat, ni le HTML de la description longue.
export type SteamAppDetails = {
  steamAppId: number;
  // « game », « dlc », « demo », « hardware »…
  type: string;
  name: string;
  releaseDate: string | null;
  developers: string[];
  genres: string[];
  platforms: { windows: boolean; mac: boolean; linux: boolean };
  // Description courte, en texte simple
  shortDescription: string | null;
  // Image d'en-tête (image de secours de la jaquette et de la bannière), vérifiée
  headerImageUrl: string | null;
};

// Un avis public de Steam (R9), sans le nom ni l'avatar de son auteur
export type SteamReview = {
  votedUp: boolean;
  // Texte simple, balises de Steam retirées, coupé à 300 caractères au mot près
  text: string;
  isTruncated: boolean;
  // Heures de jeu de l'auteur sur ce jeu
  hoursPlayed: number;
  // Date de l'avis (texte ISO)
  createdAt: string;
};

// Un nombre d'avis positifs sur un total (avis Steam, R11)
export type ReviewTally = {
  positive: number;
  total: number;
};

// Les avis d'un mois (« 2026-01 »), pour la courbe des 12 derniers mois (R11)
export type ReviewMonth = ReviewTally & {
  month: string;
};

// L'histogramme des avis de Steam (appreviewhistogram, toutes langues) : tous les avis, les 30 derniers
// jours, et les 12 derniers mois du plus ancien au plus récent
export type SteamReviewHistory = {
  all: ReviewTally;
  recent: ReviewTally;
  months: ReviewMonth[];
};

// Les avis en français (appreviews) : libellé de Steam (« Très positives », null s'il n'est pas connu),
// totaux en français et jusqu'à 3 vrais avis
export type SteamFrenchReviews = ReviewTally & {
  scoreLabel: string | null;
  reviews: SteamReview[];
};

// La carte « Avis Steam » (R9, revue en R11) : l'histogramme (étoiles et courbe) et les avis en
// français, chacun à null si sa source n'a pas répondu (jamais les deux à la fois)
export type SteamReviews = {
  history: SteamReviewHistory | null;
  french: SteamFrenchReviews | null;
};

// Mes stats Faceit sur CS2 (R10), vérifiées champ par champ (lib/faceit.ts)
export type FaceitStats = {
  // Pseudo tel que Faceit l'écrit
  nickname: string;
  // Avatar du CDN de Faceit, en https, ou null
  avatarUrl: string | null;
  // Profil public (lien construit par l'appli, jamais celui de la réponse)
  profileUrl: string;
  // Niveau de 1 à 10 et ELO sur CS2
  level: number;
  elo: number;
  // K/D moyen (« 1,45 »), % de victoires, nombre de matchs
  kdRatio: number;
  winRate: number;
  matches: number;
  // Les 5 derniers matchs, du plus récent au plus ancien
  recentResults: ("win" | "loss")[];
};

// Ce que la carte « Mes stats Faceit » peut afficher
export type FaceitResult =
  | { status: "ok"; stats: FaceitStats }
  | { status: "not_found" }
  | { status: "unavailable" }
  | { status: "not_configured" };

// Les rangées de Découvrir (R8), dans l'ordre de DESIGN.md
export type DiscoverRowId = "new_releases" | "popular" | "coming_soon" | "maybe_played";
export type DiscoverRow = {
  id: DiscoverRowId;
  title: string;
  games: CatalogGame[];
};

// Le contenu de Découvrir (R16) : « À la une » (3 jeux populaires que je n'ai pas) puis les rangées
export type DiscoverSections = {
  featured: CatalogGame[];
  rows: DiscoverRow[];
};

// Mes jeux, pour savoir si un jeu du catalogue est « Dans ta bibliothèque » (R8) :
// identifiant Steam → ma fiche, et nom en minuscules → ma fiche (fiche de la plateforme principale)
export type OwnedGames = {
  bySteamAppId: Record<number, string>;
  byName: Record<string, string>;
};

// Réponse de la recherche d'images : les résultats, ou un message en français
export type SteamSearchState =
  | { ok: true; results: SteamSearchResult[] }
  | { ok: false; error: string };

// Une ligne de Ma bibliothèque (library_entries) : un jeu sur une plateforme, avec le nom du jeu,
// son thème de couleur (games.theme, « bleu » par défaut) et son image (R4).
// id est celui de la ligne (sa fiche : /library/[id]). Les cartes, elles, affichent des LibraryGame.
export type LibraryEntry = GameImageFields & {
  id: string;
  name: string;
  theme: Theme;
  // Teinte exacte du jeu (R12), ou null
  themeHue: number | null;
  // Intensité de la teinte (R16 : 25 à 100), ou null (100)
  themeIntensity: number | null;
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
  // Identifiant du jeu (games.id) : sert à changer son image (R4)
  gameId: string;
  genre: Genre;
  review: string | null;
  addedAt: string;
  // Date de modification de la ligne (library_entries.updated_at, texte ISO)
  updatedAt: string;
  platforms: GamePlatformEntry[];
};

// Une ligne de Ma bibliothèque lue pour la bibliothèque et le tableau de bord : la ligne (un jeu sur
// une plateforme) avec, en plus, l'identifiant et le genre du jeu, la date d'ajout de la ligne
// (library_entries.created_at) et sa date de modification (library_entries.updated_at ; elle vaut
// la date d'ajout tant que la ligne n'a pas été modifiée), en texte ISO.
// Ces lignes ne sont jamais affichées telles quelles : groupEntriesByGame (lib/games.ts) en fait des jeux.
export type LibraryRow = LibraryEntry & {
  gameId: string;
  genre: Genre;
  addedAt: string;
  updatedAt: string;
};

// Un jeu tel qu'il est affiché : UNE carte, même s'il est sur plusieurs plateformes.
// Construit une seule fois par groupEntriesByGame (lib/games.ts), pour la bibliothèque et le tableau de bord.
export type LibraryGame = GameImageFields & {
  // Identifiant du jeu (games.id)
  id: string;
  name: string;
  genre: Genre;
  theme: Theme;
  // Teinte exacte du jeu (R12), ou null
  themeHue: number | null;
  // Intensité de la teinte (R16 : 25 à 100), ou null (100)
  themeIntensity: number | null;
  // La ligne de la plateforme principale (le plus d'heures) : la carte mène à sa fiche
  // (/library/[mainEntryId]) et affiche son statut et sa note
  mainEntryId: string;
  status: Status;
  rating: Rating | null;
  // Toutes mes plateformes de ce jeu, dans l'ordre de PROJECT.md
  platforms: Platform[];
  // Heures de toutes ses plateformes additionnées
  totalHours: number;
  // En favori sur au moins une de ses plateformes
  isFavorite: boolean;
  // Date d'ajout de sa plateforme la plus récente, et date de sa ligne modifiée le plus récemment
  addedAt: string;
  updatedAt: string;
  // Ses lignes de Ma bibliothèque (une par plateforme)
  entries: LibraryRow[];
};

// Une ligne de la carte « Statuts » : nombre de jeux, pourcentage et jusqu'à 3 miniatures
export type DashboardStatusRow = {
  status: Status;
  count: number;
  percent: number;
  thumbnails: LibraryGame[];
};

// Tous les chiffres du tableau de bord, calculés une seule fois (lib/dashboard.ts), en jeux
export type DashboardData = {
  // Nombre de jeux, comme l'en-tête et la tuile « Tous » de la bibliothèque
  gameCount: number;
  totalHours: number;
  // Le jeu le plus joué (plus d'heures, toutes plateformes additionnées ; à égalité, le plus récemment
  // modifié) et sa part de mon temps. null si aucun jeu n'a d'heures.
  mostPlayed: { game: LibraryGame; percent: number } | null;
  // Heures des 6 jeux les plus joués, de la plus petite à la plus grande (mini-graphique)
  topHours: number[];
  // Nombre de jeux par plateforme, la plus fréquente en premier.
  // Un jeu sur 2 plateformes compte dans les 2 : le total peut dépasser gameCount.
  platformCounts: { platform: Platform; count: number }[];
  // Note moyenne en étoiles (0,5 à 5), null si aucun jeu n'est noté
  averageStars: number | null;
  ratedCount: number;
  // En rotation ou en cours, sans le jeu du bandeau, les plus récemment modifiés (3 au plus)
  toResume: LibraryGame[];
  // Les 5 derniers jeux ajoutés ou modifiés
  recent: LibraryGame[];
  statuses: DashboardStatusRow[];
};

// Recherche et filtres de la bibliothèque (T7), lus dans l'adresse de /library.
// query : le texte tapé ("" = pas de recherche) ; status et platform : null = tous.
export type LibraryFilters = {
  query: string;
  status: Status | null;
  platform: Platform | null;
};

// Champs du formulaire d'ajout d'un jeu. « image » : le choix de l'étape 1 (R4), envoyé dans
// deux champs cachés (steam_app_id, image_url) ; vides = aucune image choisie.
export type AddGameField = "name" | "platform" | "status" | "genre" | "image";
export type AddGameValues = Record<Exclude<AddGameField, "image">, string> & {
  steamAppId: string;
  imageUrl: string;
  // Thème tiré de l'image (R6) : vide si aucune couleur n'a été lue dans l'image
  theme: string;
  // Teinte exacte tirée de l'image (R12) : vide si aucune couleur n'a été lue
  themeHue: string;
  // Intensité tirée de l'image (R16) : vide si aucune couleur n'a été lue
  themeIntensity: string;
};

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
  // Inscription terminée, email de confirmation envoyé (R5) : la fenêtre « Vérifie ta boîte mail » s'ouvre
  emailSent?: boolean;
};

// Réponse d'une Server Action sans champ à remplir (ex. la suppression) : une erreur générale seulement
export type ActionState = {
  formError?: string;
};
