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
