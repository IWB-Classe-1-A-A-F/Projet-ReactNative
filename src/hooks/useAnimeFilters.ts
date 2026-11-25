import { useState } from "react";
import { AnimeFilters, DEFAULT_FILTERS } from "../models/anime";

export function useAnimeFilters() {
  const [filters, setFilters] = useState<AnimeFilters>(DEFAULT_FILTERS);

  const updateFilters = (patch: Partial<AnimeFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  return { filters, updateFilters };
}