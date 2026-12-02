// Listes fixes de PROJECT.md : clé en anglais (code et base), libellé en français (écran).
// L'ordre des clés est celui de PROJECT.md et sert pour les futurs menus déroulants.

export const PLATFORM_LABELS = {
  pc_steam: "PC Steam",
  pc_epic: "PC Epic",
  pc_other: "PC (autre)",
  ps5: "PS5",
  xbox: "Xbox",
  switch: "Switch",
  mobile: "Mobile",
} as const;

export const GENRE_LABELS = {
  fps: "FPS",
  battle_royale: "Battle Royale",
  sandbox: "Bac à sable",
  management_sports: "Gestion / Sport",
  action_adventure: "Action-Aventure",
  culture_quiz: "Culture / Quiz",
  other: "Autre",
} as const;

// Comptes (data-model.md) : pseudo de 3 à 20 caractères, mot de passe de 8 caractères minimum
// (le même minimum est réglé dans Supabase).
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const PASSWORD_MIN_LENGTH = 8;

// Jeux (data-model.md) : nom de 100 caractères maximum
export const GAME_NAME_MAX_LENGTH = 100;

// Ma bibliothèque (data-model.md) : avis de 1000 caractères maximum
export const REVIEW_MAX_LENGTH = 1000;

// Heures : nombre entier, 0 ou plus. Ce maximum n'est pas une règle de l'appli :
// c'est le plus grand entier que la colonne hours_played (integer) peut garder.
// Il évite seulement une erreur de la base.
export const HOURS_PLAYED_MAX = 2_147_483_647;

export const STATUS_LABELS = {
  to_play: "À jouer",
  playing: "En cours",
  completed: "Terminé",
  rotation: "En rotation",
  paused: "En pause",
  dropped: "Abandonné",
} as const;

// Couleur de chaque statut (DESIGN.md, Couleurs des statuts) : dot pour le point, text pour le libellé.
// « Abandonné » n'a que le point en couleur : son libellé reste en muted-foreground.
// Les classes sont écrites en entier : Tailwind ne crée que les classes qu'il trouve telles quelles.
export const STATUS_COLOR_CLASSES = {
  to_play: { dot: "bg-status-backlog", text: "text-status-backlog" },
  playing: { dot: "bg-status-progress", text: "text-status-progress" },
  completed: { dot: "bg-status-done", text: "text-status-done" },
  rotation: { dot: "bg-status-rotation", text: "text-status-rotation" },
  paused: { dot: "bg-status-paused", text: "text-status-paused" },
  dropped: { dot: "bg-status-dropped", text: "text-muted-foreground" },
} as const satisfies Record<keyof typeof STATUS_LABELS, { dot: string; text: string }>;

// Ordre d'affichage des statuts dans les vues d'ensemble (DESIGN.md, Couleurs des statuts) :
// tuiles de la bibliothèque et carte « Statuts » du tableau de bord. Les formulaires gardent
// l'ordre de PROJECT.md (STATUS_LABELS, « À jouer » en premier).
export const STATUS_DISPLAY_ORDER = [
  "rotation",
  "playing",
  "paused",
  "to_play",
  "completed",
  "dropped",
] as const satisfies readonly (keyof typeof STATUS_LABELS)[];

// Paramètres de l'adresse de /library (T7) : /library?q=geo&status=to_play&platform=pc_steam.
// Les valeurs de statut et de plateforme sont les clés de STATUS_LABELS et PLATFORM_LABELS.
export const LIBRARY_SEARCH_PARAMS = {
  query: "q",
  status: "status",
  platform: "platform",
} as const;

// Thèmes de jeu (DESIGN.md) : les mêmes valeurs que la colonne games.theme et que les
// data-theme de app/globals.css. « bleu » est le thème par défaut.
export const THEMES = ["bleu", "rouge", "rose", "orange", "jaune", "vert", "cyan", "violet"] as const;
export const DEFAULT_THEME = "bleu" satisfies (typeof THEMES)[number];

// Nom lisible de chaque thème (R6, « Couleur de la fiche ») : la couleur n'est jamais la seule information
export const THEME_LABELS = {
  bleu: "Bleu",
  rouge: "Rouge",
  rose: "Rose",
  orange: "Orange",
  jaune: "Jaune",
  vert: "Vert",
  cyan: "Cyan",
  violet: "Violet",
} as const satisfies Record<(typeof THEMES)[number], string>;

// Position de départ du curseur « Teinte » (R12) quand le jeu n'a pas encore de teinte exacte :
// la teinte OKLCH proche de chaque thème nommé, en degrés (0 à 359)
export const THEME_START_HUES = {
  bleu: 264,
  rouge: 27,
  rose: 354,
  orange: 45,
  jaune: 95,
  vert: 145,
  cyan: 215,
  violet: 293,
} as const satisfies Record<(typeof THEMES)[number], number>;

// Images des jeux (R4 ; DESIGN.md, Images des jeux).
// CDN public de Steam : <base>/<identifiant>/library_600x900.jpg (jaquette), library_hero.jpg (bannière)
// et header.jpg (image de secours). shared.steamstatic.com directement : l'adresse
// shared.cloudflare.steamstatic.com y redirige (301), une requête de moins par image.
export const STEAM_IMAGE_BASE_URL = "https://shared.steamstatic.com/store_item_assets/steam/apps";

// Recherche dans le catalogue public de Steam, faite par le serveur, sans clé (lib/steam.ts).
// L'adresse est fixe : seul le texte cherché change, encodé.
export const STEAM_SEARCH_URL = "https://store.steampowered.com/api/storesearch/";
export const STEAM_SEARCH_MIN_LENGTH = 2;
export const STEAM_SEARCH_MAX_LENGTH = 100;
export const STEAM_SEARCH_MAX_RESULTS = 12;
export const STEAM_SEARCH_TIMEOUT_MS = 5000;

// Découvrir (R8 ; DESIGN.md, Découvrir) : adresses publiques de Steam, fixes, appelées par le serveur
// sans clé (lib/steam.ts). Seul l'identifiant d'un jeu (entier vérifié) change dans appdetails.
// - featuredcategories : Nouveautés (new_releases) et À venir (coming_soon), en français pour la France ;
// - GetMostPlayedGames : les jeux les plus joués sur Steam, pour Populaires (aucun rang ni nombre de
//   joueurs n'est affiché) ;
// - appdetails : nom, type (jeu, DLC, démo, matériel) et date de sortie de chaque jeu affiché.
// Les prix de ces réponses ne sont jamais lus (PROJECT.md, Hors périmètre).
export const STEAM_FEATURED_URL = "https://store.steampowered.com/api/featuredcategories";
export const STEAM_MOST_PLAYED_URL =
  "https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/";
export const STEAM_APP_DETAILS_URL = "https://store.steampowered.com/api/appdetails";
// Délai de chaque appel à Steam : 5 secondes, puis abandon
export const STEAM_TIMEOUT_MS = 5000;
// 12 jeux au plus par rangée ; « Tu y as peut-être joué ? » aussi
export const DISCOVER_ROW_MAX = 12;
// Appels à appdetails en même temps : 5 au plus (pour ne pas surcharger Steam)
export const STEAM_DETAILS_CONCURRENCY = 5;

// Page d'un jeu du catalogue et avis Steam (R9 ; DESIGN.md, Carte « Avis Steam »). Adresses fixes,
// sans clé ; seul l'identifiant du jeu (entier vérifié) change.
// - appreviews : la note globale et 3 avis en français ;
// - appreviewhistogram : le total des avis positifs et négatifs, en secours si appreviews ne répond pas
//   (Steam redirige appreviews vers sa page d'accueil depuis certaines adresses, constaté le 01/12/2026).
// - page du jeu sur Steam : liens « Voir sur Steam » et « Lire la suite sur Steam » (nouvel onglet).
export const STEAM_REVIEWS_URL = "https://store.steampowered.com/appreviews";
export const STEAM_REVIEW_HISTOGRAM_URL = "https://store.steampowered.com/appreviewhistogram";
export const STEAM_STORE_APP_URL = "https://store.steampowered.com/app";
export const STEAM_REVIEWS_SHOWN = 3;
// Texte d'un avis : coupé à 300 caractères, au mot près
export const STEAM_REVIEW_MAX_LENGTH = 300;

// Stats Faceit sur la fiche de CS2 (R10 ; DESIGN.md, Carte « Mes stats Faceit » ; PROJECT.md, Should).
// API officielle de Faceit, adresse fixe, appelée par le serveur seulement avec la clé FACEIT_API_KEY
// (variable d'environnement, jamais dans le code ni côté navigateur : lib/faceit.ts).
export const FACEIT_API_BASE_URL = "https://open.faceit.com/data/v4";
// Profil public d'un joueur sur Faceit (lien « Voir sur Faceit », nouvel onglet)
export const FACEIT_PROFILE_BASE_URL = "https://www.faceit.com/fr/players";
export const FACEIT_TIMEOUT_MS = 5000;
// Pseudo Faceit (data-model.md) : 2 à 32 caractères, lettres, chiffres, _ et -
export const FACEIT_NICKNAME_MIN_LENGTH = 2;
export const FACEIT_NICKNAME_MAX_LENGTH = 32;
export const FACEIT_NICKNAME_PATTERN = /^[A-Za-z0-9_-]+$/;
// 5 derniers résultats affichés
export const FACEIT_RECENT_RESULTS = 5;
// La carte n'apparaît que sur la fiche de CS2 : identifiant Steam 730, ou un de ces noms
// (majuscules ignorées)
export const CS2_STEAM_APP_ID = 730;
export const CS2_NAMES = ["counter-strike 2", "cs2", "csgo"];

// Lien d'image collé (data-model.md) : commence par https://, 500 caractères au plus
export const IMAGE_URL_MAX_LENGTH = 500;

// Plus grand identifiant Steam que la colonne games.steam_app_id (integer) peut garder
export const STEAM_APP_ID_MAX = 2_147_483_647;

// Jeux connus de l'accueil et des pages de connexion (illustration, projet d'école non commercial).
// Identifiants Steam vérifiés le 30/11/2026 (jaquette, bannière et header en 200).
// Le thème sert au dégradé si l'image ne charge pas.
export const SHOWCASE_GAMES = [
  { name: "Counter-Strike 2", steamAppId: 730, theme: "orange" },
  { name: "Red Dead Redemption 2", steamAppId: 1174180, theme: "rouge" },
  { name: "Cyberpunk 2077", steamAppId: 1091500, theme: "jaune" },
  { name: "Elden Ring", steamAppId: 1245620, theme: "jaune" },
  { name: "Baldur's Gate 3", steamAppId: 1086940, theme: "violet" },
  { name: "Stardew Valley", steamAppId: 413150, theme: "vert" },
  { name: "Hollow Knight", steamAppId: 367520, theme: "bleu" },
  { name: "Football Manager 2024", steamAppId: 2252570, theme: "cyan" },
] as const satisfies readonly { name: string; steamAppId: number; theme: (typeof THEMES)[number] }[];
