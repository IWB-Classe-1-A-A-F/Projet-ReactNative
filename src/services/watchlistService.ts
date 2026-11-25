import { WATCHLIST_TEST } from "../data/watchlistTest";
import { WatchlistItem } from "../models/watchlistItem";

export async function getWatchlistItems(
  userId: string,
): Promise<WatchlistItem[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const userWatchlist = WATCHLIST_TEST.filter(
        (item) => item.IdUser === userId,
      );
      resolve(userWatchlist);
    }, 1000);
  });
}
