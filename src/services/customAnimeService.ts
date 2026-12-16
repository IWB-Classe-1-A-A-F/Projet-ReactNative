import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";

import { Anime, AnimeDraft, AnimeFormat, draftToAnime } from "@/models/anime";
import { auth, db } from "@/services/firebase";

const COLLECTION = "customAnimes";

// Ce qui est stocké dans Firestore : l'anime + qui l'a ajouté et quand
type StoredAnime = Anime & { createdBy: string | null; createdAt: number };

// Firestore refuse les champs à undefined (ex. episodes ou score non renseignés)
function withoutUndefined<T extends object>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined),
  ) as T;
}

export async function createCustomAnime(draft: AnimeDraft): Promise<Anime> {
  const createdAt = Date.now();
  const anime = draftToAnime(draft, createdAt); // id = timestamp, ne croise pas les id Kitsu
  const stored: StoredAnime = {
    ...anime,
    createdBy: auth.currentUser?.uid ?? null,
    createdAt,
  };
  await setDoc(doc(db, COLLECTION, String(anime.id)), withoutUndefined(stored));
  return anime;
}

export type CustomAnimeFilter = { query: string; format: AnimeFormat | "all" };

// Animes ajoutés, filtrés comme le catalogue (recherche texte + format), plus récents d'abord
export async function fetchCustomAnimes({ query, format }: CustomAnimeFilter): Promise<Anime[]> {
  const snap = await getDocs(collection(db, COLLECTION));
  const text = query.trim().toLowerCase();
  return snap.docs
    .map((d) => d.data() as StoredAnime)
    .filter((a) => format === "all" || a.format === format)
    .filter((a) => !text || a.title.toLowerCase().includes(text))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function fetchCustomAnimeById(id: number): Promise<Anime | null> {
  const snap = await getDoc(doc(db, COLLECTION, String(id)));
  return snap.exists() ? (snap.data() as Anime) : null;
}

// Les animes ajoutés ont un id = timestamp (13 chiffres), les id Kitsu sont bien plus petits
export function isCustomAnimeId(id: number): boolean {
  return id >= 1_000_000_000_000;
}