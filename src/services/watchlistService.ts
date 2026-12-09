import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { Anime } from "../models/anime";
import { WatchlistItem, WatchlistStatus } from "../models/watchlistItem";
import { db } from "./firebase";

const COLLECTION = "watchlist";

// Un id de document unique par (utilisateur, anime) : impossible d'ajouter un doublon
function itemDocId(userId: string, animeId: number | string): string {
  return `${userId}_${animeId}`;
}

export async function addToWatchlist(
  userId: string,
  anime: Anime,
  status: WatchlistStatus = "a voir",
): Promise<WatchlistItem> {
  const id = itemDocId(userId, anime.id);
    const item: WatchlistItem = {
    id,
    IdUser: userId,
    IdJikan: String(anime.id),
    status,
    title: anime.title,
    addDate: new Date().toISOString(),
    imageUrl: anime.imageUrl, // ← nouveau
  };
  await setDoc(doc(db, COLLECTION, id), item);
  return item;
}

export async function removeFromWatchlist(
  userId: string,
  animeId: number | string,
): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, itemDocId(userId, animeId)));
}

export async function isInWatchlist(
  userId: string,
  animeId: number | string,
): Promise<boolean> {
  const snap = await getDoc(doc(db, COLLECTION, itemDocId(userId, animeId)));
  return snap.exists();
}

export async function getWatchlistItems(userId: string): Promise<WatchlistItem[]> {
  const q = query(collection(db, COLLECTION), where("IdUser", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as WatchlistItem);
}

export async function updateWatchlistStatus(
  userId: string,
  animeId: number | string,
  status: WatchlistStatus,
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, itemDocId(userId, animeId)), { status });
}