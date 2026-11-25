import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";

import { Review } from "@/models/review";
import { fetchReviews } from "@/services/review-service";

export type ReviewsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; reviews: Review[] };

export type ReviewsContextValue = {
  state: ReviewsState;
  reviews: Review[];
  reload: () => Promise<void>;
};

export const ReviewsContext = createContext<ReviewsContextValue | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ReviewsState>({ status: "loading" });

  const reload = useCallback(async () => {
    try {
      setState({ status: "success", reviews: await fetchReviews() });
    } catch {
      setState({ status: "error", message: "Avis indisponibles" });
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const reviews = state.status === "success" ? state.reviews : [];

  return (
    <ReviewsContext.Provider value={{ state, reviews, reload }}>
      {children}
    </ReviewsContext.Provider>
  );
}
