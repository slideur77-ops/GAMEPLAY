import "server-only";
import { DISCOVER_ROW_MAX } from "@/lib/constants";
import { findOwnedEntryId } from "@/lib/games";
import { getCatalogRows, getFeaturedSteamIds, getMostPlayedSteamIds } from "@/lib/steam";
import type { CatalogGame, DiscoverRow, OwnedGames } from "@/lib/types";

// Page Découvrir (R8 ; DESIGN.md, Découvrir ; PROJECT.md, Should « page Découvrir »).
// Le catalogue public de Steam, en lecture seule : rien n'est enregistré en base.

// Les 4 rangées de Découvrir, dans l'ordre de DESIGN.md : Nouveautés, Populaires (les jeux les plus
// joués sur Steam), À venir, puis « Tu y as peut-être joué ? » (les populaires puis les nouveautés que
// je n'ai pas encore, 12 au plus). Lance une erreur si Steam ne répond pas ; une rangée peut être vide.
export async function getDiscoverRows(owned: OwnedGames): Promise<DiscoverRow[]> {
  const [featured, mostPlayed] = await Promise.all([getFeaturedSteamIds(), getMostPlayedSteamIds()]);
  const [newReleases, popular, comingSoon] = await getCatalogRows(
    [featured.newReleases, mostPlayed, featured.comingSoon],
    DISCOVER_ROW_MAX,
  );

  const maybePlayed: CatalogGame[] = [];
  for (const game of [...popular, ...newReleases]) {
    if (maybePlayed.length === DISCOVER_ROW_MAX) break;
    if (findOwnedEntryId(game, owned) !== null) continue;
    if (maybePlayed.some((other) => other.steamAppId === game.steamAppId)) continue;
    maybePlayed.push(game);
  }

  return [
    { id: "new_releases", title: "Nouveautés", games: newReleases },
    { id: "popular", title: "Populaires", games: popular },
    { id: "coming_soon", title: "À venir", games: comingSoon },
    { id: "maybe_played", title: "Tu y as peut-être joué ?", games: maybePlayed },
  ];
}
