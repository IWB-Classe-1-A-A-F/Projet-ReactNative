import { Anime } from "@/models/anime";

export type Review = {
  id: string; // `${userId}_${animeId}` : un seul avis par utilisateur et par anime
  userId: string;
  author: string; // partie avant le @ de l'e-mail, affichée aux autres utilisateurs
  animeId: number;
  title: string; // titre de l'anime, pour l'onglet "Mes avis"
  score: number;
  comment: string;
  createdAt: number;
};

export type ReviewInput = Pick<Review, "score" | "comment">;

export type ReviewedAnime = Pick<Anime, "id" | "title">;

export const MAX_SCORE = 5;
export const MAX_COMMENT = 500;

export function isValidReview(input: ReviewInput): boolean {
  return (
    Number.isInteger(input.score) &&
    input.score >= 1 &&
    input.score <= MAX_SCORE &&
    input.comment.length <= MAX_COMMENT
  );
}

export function scoreStars(score: number): string {
  return "★".repeat(score) + "☆".repeat(MAX_SCORE - score);
}

export function averageScore(reviews: Review[]): number {
  const total = reviews.reduce((sum, review) => sum + review.score, 0);
  return Math.round((total / reviews.length) * 10) / 10;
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
