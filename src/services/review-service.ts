import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { Review, ReviewedAnime, ReviewInput } from "@/models/review";
import { AppUser } from "@/models/user";
import { db } from "@/services/firebase";

const COLLECTION = "reviews";

// L'id du document empêche un deuxième avis du même utilisateur sur le même anime
function reviewId(userId: string, animeId: number): string {
  return `${userId}_${animeId}`;
}

async function fetchReviewsWhere(
  field: "userId" | "animeId",
  value: string | number,
): Promise<Review[]> {
  const q = query(collection(db, COLLECTION), where(field, "==", value));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => d.data() as Review)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function fetchUserReviews(userId: string): Promise<Review[]> {
  return fetchReviewsWhere("userId", userId);
}

export function fetchAnimeReviews(animeId: number): Promise<Review[]> {
  return fetchReviewsWhere("animeId", animeId);
}

export async function addReview(
  user: AppUser,
  anime: ReviewedAnime,
  input: ReviewInput,
): Promise<void> {
  const id = reviewId(user.uid, anime.id);
  const review: Review = {
    id,
    userId: user.uid,
    author: user.email.split("@")[0],
    animeId: anime.id,
    title: anime.title,
    score: input.score,
    comment: input.comment,
    createdAt: Date.now(),
  };
  await setDoc(doc(db, COLLECTION, id), review);
}

export async function updateReview(id: string, input: ReviewInput): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), {
    score: input.score,
    comment: input.comment,
  });
}

export async function removeReview(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
