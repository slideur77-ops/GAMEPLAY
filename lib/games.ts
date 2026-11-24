import type { Game } from "@/lib/types";

// Données fictives pour la page statique, en attendant Supabase.
export const games: Game[] = [
  {
    id: "1",
    name: "CS2",
    platform: "pc_steam",
    genre: "fps",
    status: "rotation",
    hoursPlayed: 850,
    rating: 9,
  },
  {
    id: "2",
    name: "Minecraft",
    platform: "pc_other",
    genre: "sandbox",
    status: "rotation",
    hoursPlayed: 300,
    rating: 8,
  },
  {
    id: "3",
    name: "Fortnite",
    platform: "pc_epic",
    genre: "battle_royale",
    status: "paused",
    hoursPlayed: 120,
    rating: 6,
  },
  {
    id: "4",
    name: "Football Manager 27",
    platform: "pc_steam",
    genre: "management_sports",
    status: "playing",
    hoursPlayed: 95,
    rating: 8,
  },
  {
    id: "5",
    name: "GeoGuessr",
    platform: "pc_steam",
    genre: "culture_quiz",
    status: "rotation",
    hoursPlayed: 40,
    rating: 7,
  },
  {
    id: "6",
    name: "GTA 6",
    platform: "ps5",
    genre: "action_adventure",
    status: "to_play",
    hoursPlayed: 0,
    rating: null,
  },
];
