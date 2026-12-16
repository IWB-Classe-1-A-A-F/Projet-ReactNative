export type WatchlistStatus = "a voir" | "en cours" | "terminé" | "abandonné";

export type WatchlistItem = {
  id: string;
  IdUser: string;
  IdJikan: string;
  status: WatchlistStatus;
  title: string;
  addDate: string;
  imageUrl?: string;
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
export const WATCHLIST_STATUSES: WatchlistStatus[] = [
  "a voir",
  "en cours",
  "terminé",
  "abandonné",
];

export const STATUS_CONFIG: Record<WatchlistStatus, { label: string; color: string }> = {
  "a voir": { label: "À voir", color: "#4f46e5" },
  "en cours": { label: "En cours", color: "#d97706" },
  "terminé": { label: "Terminé", color: "#059669" },
  "abandonné": { label: "Abandonné", color: "#6b7280" },
};