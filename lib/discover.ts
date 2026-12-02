import "server-only";
import { DISCOVER_ROW_MAX } from "@/lib/constants";
import { findOwnedEntryId } from "@/lib/games";
import { getCatalogRows, getFeaturedSteamIds, getMostPlayedSteamIds } from "@/lib/steam";
import type { CatalogGame, DiscoverRow, DiscoverSections, OwnedGames } from "@/lib/types";

// Page Découvrir (R8 ; DESIGN.md, Découvrir ; PROJECT.md, Should « page Découvrir »).
// Le catalogue public de Steam, en lecture seule : rien n'est enregistré en base.

// « Tu y as peut-être joué ? » est masquée s'il lui reste moins de jeux que ça (R15, F38)
const MAYBE_PLAYED_MIN = 4;

// « À la une » (R16) : nombre de jeux populaires que je n'ai pas, en haut de la page
const FEATURED_COUNT = 3;

// Identifiants regardés par getCatalogRows pour une rangée (max, plus de quoi remplacer les retirés) :
// les suivants n'ont jamais été affichés plus haut
const ROW_CANDIDATES = DISCOVER_ROW_MAX + Math.ceil(DISCOVER_ROW_MAX / 2);

const SOON_LABEL = "Bientôt";
const TODAY_LABEL = "Aujourd'hui";

// Mois de Steam en français, sans accent ni point (« déc. » → « dec »)
const MONTHS = ["janv", "fevr", "mars", "avr", "mai", "juin", "juil", "aout", "sept", "oct", "nov", "dec"];

function monthIndex(text: string): number {
  const key = text.normalize("NFD").replace(/[̀-ͯ.]/g, "").toLowerCase();
  // « déc. », « décembre », « juil. », « juillet » : le mois complet ou son abréviation
  return MONTHS.findIndex((month) => key.startsWith(month) || (key.length >= 3 && month.startsWith(key)));
}

// La date du jour à Paris, en jour, mois (0 à 11) et année
function parisToday(now: Date): { day: number; month: number; year: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { day: read("day"), month: read("month") - 1, year: read("year") };
}

// Date d'un jeu « À venir » (R15, F41) : « Aujourd'hui » si c'est la date du jour (heure de Paris),
// « Bientôt » si elle manque ou n'a pas de jour précis (« décembre 2026 », « T1 2027 », « 2027 »),
// sinon la date de Steam telle quelle (« 12 déc. 2026 »).
export function formatUpcomingDate(text: string | null, now: Date): string {
  const match = text?.trim().match(/^(\d{1,2})\s+(\S+)\s+(\d{4})$/);
  if (!match) return SOON_LABEL;
  const month = monthIndex(match[2]);
  if (month === -1) return SOON_LABEL;
  const today = parisToday(now);
  const isToday = Number(match[1]) === today.day && month === today.month && Number(match[3]) === today.year;
  return isToday ? TODAY_LABEL : (text ?? SOON_LABEL);
}

// Le contenu de Découvrir, dans l'ordre de DESIGN.md. R16 : d'abord « À la une », les 3 premiers
// populaires que je n'ai pas (la rangée Populaires commence après eux : pas de doublon). Puis les
// rangées : Nouveautés, Populaires (les jeux les plus joués sur Steam), À venir, « Tu y as peut-être joué ? ».
// R15 (F38) : « Tu y as peut-être joué ? » prend les populaires et les nouveautés suivants (jamais
// affichés plus haut), que je n'ai pas encore, 12 au plus ; elle est retirée s'il en reste moins de 4.
// Lance une erreur si Steam ne répond pas ; une autre rangée peut être vide.
export async function getDiscoverSections(owned: OwnedGames): Promise<DiscoverSections> {
  const [featured, mostPlayed] = await Promise.all([getFeaturedSteamIds(), getMostPlayedSteamIds()]);
  const nextIds = [...mostPlayed.slice(ROW_CANDIDATES), ...featured.newReleases.slice(ROW_CANDIDATES)];
  const [newReleases, mostPlayedGames, comingSoon, nextGames] = await getCatalogRows(
    [featured.newReleases, mostPlayed, featured.comingSoon, nextIds],
    DISCOVER_ROW_MAX,
  );

  const featuredGames = mostPlayedGames
    .filter((game) => findOwnedEntryId(game, owned) === null)
    .slice(0, FEATURED_COUNT);
  const featuredIds = new Set(featuredGames.map((game) => game.steamAppId));
  const popular = mostPlayedGames.filter((game) => !featuredIds.has(game.steamAppId));

  const shownIds = new Set(
    [...featuredGames, ...newReleases, ...popular, ...comingSoon].map((game) => game.steamAppId),
  );
  const maybePlayed: CatalogGame[] = [];
  for (const game of nextGames) {
    if (maybePlayed.length === DISCOVER_ROW_MAX) break;
    if (shownIds.has(game.steamAppId) || findOwnedEntryId(game, owned) !== null) continue;
    if (maybePlayed.some((other) => other.steamAppId === game.steamAppId)) continue;
    maybePlayed.push(game);
  }

  const now = new Date();
  const rows: DiscoverRow[] = [
    { id: "new_releases", title: "Nouveautés", games: newReleases },
    { id: "popular", title: "Populaires", games: popular },
    {
      id: "coming_soon",
      title: "À venir",
      games: comingSoon.map((game) => ({ ...game, releaseDate: formatUpcomingDate(game.releaseDate, now) })),
    },
  ];
  if (maybePlayed.length >= MAYBE_PLAYED_MIN) {
    rows.push({ id: "maybe_played", title: "Tu y as peut-être joué ?", games: maybePlayed });
  }
  return { featured: featuredGames, rows };
}
