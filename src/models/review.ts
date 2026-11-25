export type ReviewKind = "anime" | "manga";

export type Review = {
  id: string;
  title: string;
  kind: ReviewKind;
  score: number;
  comment: string;
  createdAt: number;
  animeId?: number;
};

export const KIND_LABELS: Record<ReviewKind, string> = {
  anime: "Anime",
  manga: "Manga",
};

export const MAX_SCORE = 5;

export function scoreStars(score: number): string {
  return "★".repeat(score) + "☆".repeat(MAX_SCORE - score);
}

export type ReviewSection = { title: string; data: Review[] };

export function groupByScore(reviews: Review[]): ReviewSection[] {
  const scores = [...new Set(reviews.map((review) => review.score))].sort(
    (a, b) => b - a,
  );
  return scores.map((score) => ({
    title: scoreStars(score),
    data: reviews.filter((review) => review.score === score),
  }));
}
