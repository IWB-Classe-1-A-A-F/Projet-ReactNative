export type WatchlistStatus = "a voir" | "en cours" | "terminé" | "abandonné";

export type WatchlistItem = {
  id: string;
  IdUser: string;
  IdJikan: string;
  status: WatchlistStatus;
  title: string;
  addDate: string;
};

export type WatchlistFilters = {
  search: string;
  status: WatchlistStatus | "tous";
};

export const DEFAULT_FILTERS: WatchlistFilters = {
  search: "",
  status: "tous",
};

export function matchStatus(
  item: WatchlistItem,
  itemStatus: WatchlistFilters,
): boolean {
  const query = itemStatus.search.trim().toLowerCase();
  const matchSearch = query === "" || item.title.toLowerCase().includes(query);
  const matchStatus =
    itemStatus.status === "tous" || item.status === itemStatus.status;
  return matchSearch && matchStatus;
}
