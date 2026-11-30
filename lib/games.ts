import { PLATFORM_LABELS } from "@/lib/constants";
import type { LibraryGame, LibraryRow, Platform } from "@/lib/types";

// Une carte par jeu : à l'écran, un jeu est UNE seule carte, même s'il est sur plusieurs plateformes.
// Mes lignes de Ma bibliothèque (une par plateforme) sont regroupées en jeux ici, et seulement ici.
// La bibliothèque (en-tête, tuiles de statut, filtres, jaquettes) et le tableau de bord partent de
// ces mêmes jeux : leurs chiffres concordent (DESIGN.md, Principes).

// Ordre des plateformes de PROJECT.md (PC Steam, PC Epic, PC (autre), PS5, Xbox, Switch, Mobile)
const PLATFORM_ORDER = Object.keys(PLATFORM_LABELS);

export function comparePlatforms(a: Platform, b: Platform): number {
  return PLATFORM_ORDER.indexOf(a) - PLATFORM_ORDER.indexOf(b);
}

// Négatif si a passe avant b pour être la plateforme principale : le plus d'heures ;
// à égalité, la plus récemment modifiée ; puis l'ordre de PROJECT.md.
function compareMainPlatform(a: LibraryRow, b: LibraryRow): number {
  return (
    b.hoursPlayed - a.hoursPlayed ||
    Date.parse(b.updatedAt) - Date.parse(a.updatedAt) ||
    comparePlatforms(a.platform, b.platform)
  );
}

// La date la plus récente d'une liste de dates ISO (jamais vide)
function latestDate(dates: string[]): string {
  return dates.reduce((latest, date) => (Date.parse(date) > Date.parse(latest) ? date : latest));
}

// Total d'heures de mes jeux (toutes plateformes) : en-tête de la bibliothèque et tableau de bord
export function sumHours(games: LibraryGame[]): number {
  return games.reduce((sum, game) => sum + game.totalHours, 0);
}

// Mes lignes regroupées en jeux, une carte par jeu :
// - statut, note et fiche : ceux de la plateforme principale ;
// - heures : toutes les plateformes additionnées ;
// - favori : si une des plateformes est en favori ;
// - plateformes : toutes, dans l'ordre de PROJECT.md.
// Le jeu qui a reçu une plateforme le plus récemment passe en premier (ordre de la bibliothèque) :
// ajouter Minecraft sur Switch remonte Minecraft en haut de la liste.
export function groupEntriesByGame(rows: LibraryRow[]): LibraryGame[] {
  const rowsByGame = new Map<string, LibraryRow[]>();
  for (const row of rows) {
    const gameRows = rowsByGame.get(row.gameId);
    if (gameRows) {
      gameRows.push(row);
    } else {
      rowsByGame.set(row.gameId, [row]);
    }
  }

  const games: LibraryGame[] = [];
  for (const [id, gameRows] of rowsByGame) {
    const main = gameRows.reduce((best, row) => (compareMainPlatform(row, best) < 0 ? row : best));

    games.push({
      id,
      // Nom, genre et thème viennent du jeu (games) : les mêmes sur chaque ligne
      name: main.name,
      genre: main.genre,
      theme: main.theme,
      // Image du jeu (R4) : la même sur chaque ligne
      steamAppId: main.steamAppId,
      imageUrl: main.imageUrl,
      mainEntryId: main.id,
      status: main.status,
      rating: main.rating,
      platforms: gameRows.map((row) => row.platform).sort(comparePlatforms),
      totalHours: gameRows.reduce((sum, row) => sum + row.hoursPlayed, 0),
      isFavorite: gameRows.some((row) => row.isFavorite),
      addedAt: latestDate(gameRows.map((row) => row.addedAt)),
      updatedAt: latestDate(gameRows.map((row) => row.updatedAt)),
      entries: gameRows,
    });
  }

  return games.sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt));
}
