import { REVIEWS_TEST } from "@/data/reviews-test";
import { Review, ReviewInput } from "@/models/review";

let reviews: Review[] = [...REVIEWS_TEST];

function wait() {
  return new Promise((resolve) => setTimeout(resolve, 500));
}

export async function fetchReviews(): Promise<Review[]> {
  await wait();
  return [...reviews].sort((a, b) => b.createdAt - a.createdAt);
}

export async function addReview(input: ReviewInput) {
  await wait();
  const now = Date.now();
  reviews = [...reviews, { ...input, id: String(now), createdAt: now }];
}

export async function updateReview(id: string, input: ReviewInput) {
  await wait();
  reviews = reviews.map((review) =>
    review.id === id ? { ...review, ...input } : review,
  );
}

export async function removeReview(id: string) {
  await wait();
  reviews = reviews.filter((review) => review.id !== id);
}
