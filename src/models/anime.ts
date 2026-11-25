import { ANIME_FORMATS } from "../data/formats";

export type AnimeFormat = (typeof ANIME_FORMATS)[number];

export type Anime = {
  id: number;
  title: string;
  format: AnimeFormat;
  synopsis: string;
  imageUrl: string;
  genres: string[];
  episodes?: number; // facultatif : inconnu pour les séries en cours
  score?: number; // facultatif : absent pour les animes non notés
};

export type AnimeFilters = {
  query: string;
  format: AnimeFormat | "all";
};

export const DEFAULT_FILTERS: AnimeFilters = { query: "", format: "all" };

export function matchesFilters(item: Anime, filters: AnimeFilters): boolean {
  const q = filters.query.trim().toLowerCase();
  const matchesQuery = q === "" || item.title.toLowerCase().includes(q);
  const matchesFormat = filters.format === "all" || item.format === filters.format;
  return matchesQuery && matchesFormat;
}