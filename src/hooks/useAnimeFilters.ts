import { useMemo, useState } from "react";
import { Anime, AnimeFilters, DEFAULT_FILTERS, matchesFilters } from "../models/anime";

export function useAnimeFilters(items: Anime[]) {
  const [filters, setFilters] = useState<AnimeFilters>(DEFAULT_FILTERS);

  const updateFilters = (patch: Partial<AnimeFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  // Valeur dérivée : pas de useState pour la liste filtrée
  const filtered = useMemo(
    () => items.filter((item) => matchesFilters(item, filters)),
    [items, filters]
  );

  return { filters, updateFilters, filtered };
}