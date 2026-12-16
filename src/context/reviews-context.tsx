import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";

import { useAuth } from "@/hooks/use-auth";
import { Review, ReviewedAnime, ReviewInput } from "@/models/review";
import {
  addReview,
  fetchUserReviews,
  removeReview,
  updateReview,
} from "@/services/review-service";

export type ReviewsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; reviews: Review[] };

// Avis de l'utilisateur connecté (onglet "Mes avis" et badge de l'accueil)
export type ReviewsContextValue = {
  state: ReviewsState;
  reviews: Review[];
  reload: () => Promise<void>;
  add: (anime: ReviewedAnime, input: ReviewInput) => Promise<void>;
  update: (id: string, input: ReviewInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

async function loadReviews(userId?: string): Promise<ReviewsState> {
  if (!userId) return { status: "success", reviews: [] };
  try {
    return { status: "success", reviews: await fetchUserReviews(userId) };
  } catch {
    return { status: "error", message: "Avis indisponibles" };
  }
}

export const ReviewsContext = createContext<ReviewsContextValue | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.uid;
  const [state, setState] = useState<ReviewsState>({ status: "loading" });

  const reload = useCallback(async () => {
    setState(await loadReviews(userId));
  }, [userId]);

  useEffect(() => {
    let active = true; // ignore la réponse si l'utilisateur a changé entre-temps
    loadReviews(userId).then((next) => active && setState(next));
    return () => {
      active = false;
    };
  }, [userId]);

  const add = async (anime: ReviewedAnime, input: ReviewInput) => {
    if (!user) throw new Error("Utilisateur non connecté");
    await addReview(user, anime, input);
    await reload();
  };

  const update = async (id: string, input: ReviewInput) => {
    await updateReview(id, input);
    await reload();
  };

  const remove = async (id: string) => {
    await removeReview(id);
    await reload();
  };

  const reviews = state.status === "success" ? state.reviews : [];

  return (
    <ReviewsContext.Provider
      value={{ state, reviews, reload, add, update, remove }}
    >
      {children}
    </ReviewsContext.Provider>
  );
}
