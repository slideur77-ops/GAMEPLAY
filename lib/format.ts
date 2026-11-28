// Mise en forme des chiffres et des dates, à la française (DESIGN.md, Texte trop long et grands nombres).
// Une seule façon d'écrire des heures, un pourcentage ou un nombre de jeux : les chiffres concordent
// d'un bloc à l'autre du tableau de bord.

// fr-FR met une espace fine insécable (U+202F) entre les milliers : 1405 → « 1 405 »
const numberFormatter = new Intl.NumberFormat("fr-FR");

// Espace insécable : jamais de retour à la ligne entre un nombre et son unité
const NO_BREAK_SPACE = " ";
// Espace fine insécable : celle du français avant « % »
const NARROW_NO_BREAK_SPACE = " ";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

// Nombre entier avec une espace fine entre les milliers : « 1 405 », « 12 345 »
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

// Heures : « 1 405 h »
export function formatHours(hours: number): string {
  return `${formatNumber(hours)}${NO_BREAK_SPACE}h`;
}

// Pourcentage déjà arrondi à l'unité (getPercent de lib/dashboard.ts) : « 60 % »
export function formatPercent(percent: number): string {
  return `${formatNumber(percent)}${NARROW_NO_BREAK_SPACE}%`;
}

// Nombre de jeux (une carte par jeu, même sur plusieurs plateformes) : « 0 jeu », « 1 jeu », « 6 jeux »
export function formatGameCount(count: number): string {
  return `${formatNumber(count)}${NO_BREAK_SPACE}${count > 1 ? "jeux" : "jeu"}`;
}

// Depuis quand une ligne a été modifiée : « à l'instant », « il y a 5 min », « il y a 2 h »,
// « il y a 3 j », « il y a 2 mois », « il y a 1 an ». Toujours arrondi vers le bas.
// date : texte ISO lu dans Supabase ; now : l'heure de la visite (la même pour toute la page).
export function formatTimeAgo(date: string, now: Date): string {
  const elapsed = now.getTime() - Date.parse(date);

  // Moins d'une minute, ou une date un peu dans le futur (horloges décalées)
  if (!(elapsed >= MINUTE)) return "à l'instant";

  const ago = (value: number, unit: string) => `il y a ${formatNumber(value)}${NO_BREAK_SPACE}${unit}`;

  if (elapsed < HOUR) return ago(Math.floor(elapsed / MINUTE), "min");
  if (elapsed < DAY) return ago(Math.floor(elapsed / HOUR), "h");
  if (elapsed < MONTH) return ago(Math.floor(elapsed / DAY), "j");
  if (elapsed < YEAR) return ago(Math.floor(elapsed / MONTH), "mois");

  const years = Math.floor(elapsed / YEAR);
  return ago(years, years > 1 ? "ans" : "an");
}
