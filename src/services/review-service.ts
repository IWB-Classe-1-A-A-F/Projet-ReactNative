import { REVIEWS_TEST } from "@/data/reviews-test";
import { Review } from "@/models/review";

const reviews: Review[] = [...REVIEWS_TEST];

function wait() {
  return new Promise((resolve) => setTimeout(resolve, 500));
}

export async function fetchReviews(): Promise<Review[]> {
  await wait();
  return [...reviews].sort((a, b) => b.createdAt - a.createdAt);
}
