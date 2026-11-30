import { STATUS_DISPLAY_ORDER } from "@/lib/constants";
import { comparePlatforms, sumHours } from "@/lib/games";
import { countByStatus } from "@/lib/library-filters";
import type { DashboardData, LibraryGame, Platform, Status } from "@/lib/types";

// Chiffres du tableau de bord (T8, US-07), calculés une seule fois à partir de mes jeux
// (getLibraryGames, comme la bibliothèque). Un jeu = une carte, même sur plusieurs plateformes :
// ses heures sont additionnées, son statut et sa note sont ceux de sa plateforme principale
// (groupEntriesByGame, lib/games.ts).

const RESUME_STATUSES: Status[] = ["rotation", "playing"];
const RESUME_LIMIT = 3;
// « Récemment modifiés » : 5 jeux, et jusqu'à 8 à partir de 1600 px (R6 : la colonne du milieu va
// jusqu'en bas). Les 3 derniers sont cachés en dessous de 1600 px (components/DashboardRecent.tsx).
const RECENT_LIMIT = 8;
const STATUS_THUMBNAILS = 3;
const TOP_HOURS_COUNT = 6;

// Pourcentage arrondi à l'unité (« 60 % de ton temps », « 3 jeux · 50 % »). 0 si le total est nul.
export function getPercent(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

export function buildDashboard(games: LibraryGame[]): DashboardData {
  // Le plus récemment modifié en premier (ajout ou modification d'une de ses plateformes)
  const recentFirst = [...games].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const totalHours = sumHours(games);

  // Jeu le plus joué : le plus d'heures, toutes plateformes additionnées ; à égalité, le plus récemment
  // modifié. Aucun s'il n'y a pas d'heures.
  let mostPlayed: LibraryGame | null = null;
  for (const game of recentFirst) {
    if (game.totalHours > 0 && (mostPlayed === null || game.totalHours > mostPlayed.totalHours)) {
      mostPlayed = game;
    }
  }

  const topHours = games
    .map((game) => game.totalHours)
    .sort((a, b) => b - a)
    .slice(0, TOP_HOURS_COUNT)
    .reverse();

  // Répartition par plateforme : un jeu sur 2 plateformes compte dans les 2
  const perPlatform = new Map<Platform, number>();
  for (const game of games) {
    for (const platform of game.platforms) {
      perPlatform.set(platform, (perPlatform.get(platform) ?? 0) + 1);
    }
  }
  const platformCounts = [...perPlatform.entries()]
    .map(([platform, count]) => ({ platform, count }))
    .sort((a, b) => b.count - a.count || comparePlatforms(a.platform, b.platform));

  // Note moyenne : une note par jeu, celle de sa carte (plateforme principale)
  const ratings = games.flatMap((game) => (game.rating === null ? [] : [game.rating]));
  const averageStars =
    ratings.length > 0
      ? Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length / 2) * 10) / 10
      : null;

  const counts = countByStatus(games);

  return {
    gameCount: games.length,
    totalHours,
    mostPlayed: mostPlayed
      ? { game: mostPlayed, percent: getPercent(mostPlayed.totalHours, totalHours) }
      : null,
    topHours,
    platformCounts,
    averageStars,
    ratedCount: ratings.length,
    toResume: recentFirst
      .filter((game) => RESUME_STATUSES.includes(game.status) && game.id !== mostPlayed?.id)
      .slice(0, RESUME_LIMIT),
    recent: recentFirst.slice(0, RECENT_LIMIT),
    statuses: STATUS_DISPLAY_ORDER.map((status) => ({
      status,
      count: counts[status],
      percent: getPercent(counts[status], games.length),
      thumbnails: recentFirst.filter((game) => game.status === status).slice(0, STATUS_THUMBNAILS),
    })),
  };
}
