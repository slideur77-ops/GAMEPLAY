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

export const STATUS_LABELS = {
  to_play: "À jouer",
  playing: "En cours",
  completed: "Terminé",
  rotation: "En rotation",
  paused: "En pause",
  dropped: "Abandonné",
} as const;
