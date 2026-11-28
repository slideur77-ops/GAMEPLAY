import { PLATFORM_LABELS, STATUS_DISPLAY_ORDER } from "@/lib/constants";
import { countByStatus } from "@/lib/library-filters";
import type { DashboardData, DashboardEntry, Platform, Status } from "@/lib/types";

// Chiffres du tableau de bord (T8, US-07), calculés une seule fois à partir de mes lignes lues dans Supabase
// (getDashboardEntries). Un « jeu » = une carte = un jeu sur une plateforme (décision de T6).

const RESUME_STATUSES: Status[] = ["rotation", "playing"];
const RESUME_LIMIT = 3;
const RECENT_LIMIT = 5;
const STATUS_THUMBNAILS = 3;
const TOP_HOURS_COUNT = 6;
const PLATFORM_ORDER = Object.keys(PLATFORM_LABELS);

// Pourcentage arrondi à l'unité (« 60 % de ton temps », « 3 jeux · 50 % »). 0 si le total est nul.
export function getPercent(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

export function buildDashboard(entries: DashboardEntry[]): DashboardData {
  // La plus récemment modifiée en premier (ajout ou modification)
  const recentFirst = [...entries].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const totalHours = entries.reduce((sum, entry) => sum + entry.hoursPlayed, 0);

  // Jeu le plus joué : le plus d'heures ; à égalité, le plus récemment modifié. Aucun s'il n'y a pas d'heures.
  let mostPlayed: DashboardEntry | null = null;
  for (const entry of recentFirst) {
    if (entry.hoursPlayed > 0 && (mostPlayed === null || entry.hoursPlayed > mostPlayed.hoursPlayed)) {
      mostPlayed = entry;
    }
  }

  const topHours = entries
    .map((entry) => entry.hoursPlayed)
    .sort((a, b) => b - a)
    .slice(0, TOP_HOURS_COUNT)
    .reverse();

  const perPlatform = new Map<Platform, number>();
  for (const entry of entries) {
    perPlatform.set(entry.platform, (perPlatform.get(entry.platform) ?? 0) + 1);
  }
  const platformCounts = [...perPlatform.entries()]
    .map(([platform, count]) => ({ platform, count }))
    .sort(
      (a, b) =>
        b.count - a.count || PLATFORM_ORDER.indexOf(a.platform) - PLATFORM_ORDER.indexOf(b.platform),
    );

  const ratings = entries.flatMap((entry) => (entry.rating === null ? [] : [entry.rating]));
  const averageStars =
    ratings.length > 0
      ? Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length / 2) * 10) / 10
      : null;

  const counts = countByStatus(entries);

  return {
    gameCount: entries.length,
    totalHours,
    mostPlayed: mostPlayed
      ? { entry: mostPlayed, percent: getPercent(mostPlayed.hoursPlayed, totalHours) }
      : null,
    topHours,
    platformCounts,
    averageStars,
    ratedCount: ratings.length,
    toResume: recentFirst
      .filter((entry) => RESUME_STATUSES.includes(entry.status) && entry.id !== mostPlayed?.id)
      .slice(0, RESUME_LIMIT),
    recent: recentFirst.slice(0, RECENT_LIMIT),
    statuses: STATUS_DISPLAY_ORDER.map((status) => ({
      status,
      count: counts[status],
      percent: getPercent(counts[status], entries.length),
      thumbnails: recentFirst.filter((entry) => entry.status === status).slice(0, STATUS_THUMBNAILS),
    })),
  };
}
