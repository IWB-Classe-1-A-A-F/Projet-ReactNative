import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from "firebase/firestore";

import { Anime } from "@/models/anime";
import { auth, db } from "@/services/firebase";
import { fetchAnimeReviews, removeReview } from "@/services/review-service";

export async function isUserAdmin(uid: string): Promise<boolean> {
  const snap = await getDoc(doc(db, "admins", uid));
  return snap.exists();
}

// Supprime un anime ajouté et tous ses avis (sinon ils resteraient orphelins)
export async function deleteCustomAnime(animeId: number): Promise<void> {
  const reviews = await fetchAnimeReviews(animeId);
  await Promise.all(reviews.map((r) => removeReview(r.id)));
  await deleteDoc(doc(db, "customAnimes", String(animeId)));
}

// Un anime Kitsu ne peut pas être supprimé : on le met sur liste noire
export async function hideAnime(anime: Pick<Anime, "id" | "title">): Promise<void> {
  await setDoc(doc(db, "hiddenAnimes", String(anime.id)), {
    animeId: anime.id,
    title: anime.title,
    hiddenBy: auth.currentUser?.uid ?? null,
    hiddenAt: Date.now(),
  });
}

export async function unhideAnime(animeId: number): Promise<void> {
  await deleteDoc(doc(db, "hiddenAnimes", String(animeId)));
}

export async function fetchHiddenAnimeIds(): Promise<Set<number>> {
  const snap = await getDocs(collection(db, "hiddenAnimes"));
  return new Set(snap.docs.map((d) => Number(d.id)));
}
// Pour savoir sur la fiche s'il faut proposer « Masquer » ou « Réafficher »
export async function isAnimeHidden(animeId: number): Promise<boolean> {
  const snap = await getDoc(doc(db, "hiddenAnimes", String(animeId)));
  return snap.exists();
}

export type HiddenAnime = { animeId: number; title: string; hiddenAt: number };

// Liste des animes masqués, les plus récents d'abord (pour l'écran admin)
export async function fetchHiddenAnimes(): Promise<HiddenAnime[]> {
  const snap = await getDocs(collection(db, "hiddenAnimes"));
  return snap.docs
    .map((d) => d.data() as HiddenAnime)
    .sort((a, b) => b.hiddenAt - a.hiddenAt);
}