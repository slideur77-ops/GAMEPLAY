import type {
  GENRE_LABELS,
  PLATFORM_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";

export type Platform = keyof typeof PLATFORM_LABELS;
export type Genre = keyof typeof GENRE_LABELS;
export type Status = keyof typeof STATUS_LABELS;

// Note stockée en entier de 1 à 10 (1 = une demi-étoile), affichée de 0,5 à 5 étoiles.
export type Rating = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type Game = {
  id: string;
  name: string;
  platform: Platform;
  genre: Genre;
  status: Status;
  hoursPlayed: number;
  rating: Rating | null;
};
