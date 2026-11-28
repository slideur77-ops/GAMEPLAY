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
