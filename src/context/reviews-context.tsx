import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";

import { Review, ReviewInput } from "@/models/review";
import {
  addReview,
  fetchReviews,
  removeReview,
  updateReview,
} from "@/services/review-service";

export type ReviewsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; reviews: Review[] };

export type ReviewsContextValue = {
  state: ReviewsState;
  reviews: Review[];
  reload: () => Promise<void>;
  add: (input: ReviewInput) => Promise<void>;
  update: (id: string, input: ReviewInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

async function loadReviews(): Promise<ReviewsState> {
  try {
    return { status: "success", reviews: await fetchReviews() };
  } catch {
    return { status: "error", message: "Avis indisponibles" };
  }
}

export const ReviewsContext = createContext<ReviewsContextValue | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ReviewsState>({ status: "loading" });

  const reload = useCallback(async () => {
    setState(await loadReviews());
  }, []);

  useEffect(() => {
    loadReviews().then(setState);
  }, []);

  const add = async (input: ReviewInput) => {
    await addReview(input);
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
