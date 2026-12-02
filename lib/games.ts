import { CS2_NAMES, CS2_STEAM_APP_ID, PLATFORM_LABELS } from "@/lib/constants";
import type { LibraryGame, LibraryRow, OwnedGames, Platform } from "@/lib/types";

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
      themeHue: main.themeHue,
      themeIntensity: main.themeIntensity,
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

// ---------------------------------------------------------------------------------------------
// « Dans ta bibliothèque » (R8, Découvrir) : un jeu du catalogue Steam est-il déjà dans mes jeux ?

// Nom d'un jeu pour le comparer : sans espaces autour, en minuscules (majuscules ignorées)
export function toNameKey(name: string): string {
  return name.trim().toLocaleLowerCase("fr-FR");
}

// Mes jeux, indexés par identifiant Steam et par nom. Chaque jeu mène à la fiche de sa plateforme
// principale, comme sa jaquette dans la bibliothèque.
export function buildOwnedGames(games: LibraryGame[]): OwnedGames {
  const owned: OwnedGames = { bySteamAppId: {}, byName: {} };
  for (const game of games) {
    if (game.steamAppId !== null) owned.bySteamAppId[game.steamAppId] = game.mainEntryId;
    owned.byName[toNameKey(game.name)] = game.mainEntryId;
  }
  return owned;
}

// La fiche de ce jeu du catalogue dans ma bibliothèque (identifiant Steam d'abord, puis nom),
// ou null si je ne l'ai pas
export function findOwnedEntryId(
  game: { steamAppId: number; name: string },
  owned: OwnedGames,
): string | null {
  return owned.bySteamAppId[game.steamAppId] ?? owned.byName[toNameKey(game.name)] ?? null;
}

// Ajouter un jeu du catalogue Steam (R8) : la page d'ajout, pré-remplie avec son nom et son
// identifiant Steam (l'image). Le thème est lu sur l'image à l'arrivée, comme pour un choix d'image
// normal. Rien n'est ajouté sans « Ajouter à ma bibliothèque ».
export function catalogAddHref(game: { steamAppId: number; name: string }): string {
  const params = new URLSearchParams({ name: game.name, steam_app_id: String(game.steamAppId) });
  return `/library/new?${params.toString()}`;
}

// La fiche est-elle celle de CS2 ? (R10 : carte « Mes stats Faceit ») Identifiant Steam 730, ou nom
// « Counter-Strike 2 », « CS2 » ou « CSGO » (majuscules ignorées)
export function isCounterStrike(game: { steamAppId: number | null; name: string }): boolean {
  return game.steamAppId === CS2_STEAM_APP_ID || CS2_NAMES.includes(toNameKey(game.name));
}
