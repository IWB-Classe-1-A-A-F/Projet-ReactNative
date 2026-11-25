import { useContext } from "react";

import { ReviewsContext, ReviewsContextValue } from "@/context/reviews-context";

export function useReviews(): ReviewsContextValue {
  const context = useContext(ReviewsContext);
  if (!context) {
    throw new Error("useReviews doit être utilisé dans un ReviewsProvider");
  }
  return context;
}
