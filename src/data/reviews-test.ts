import { Review } from "@/models/review";

export const REVIEWS_TEST: Review[] = [
  {
    id: "r1",
    title: "Fullmetal Alchemist: Brotherhood",
    kind: "anime",
    score: 5,
    comment: "Une fin parfaite.",
    createdAt: 1763459200000,
    animeId: 5114,
  },
  {
    id: "r2",
    title: "Shingeki no Kyojin",
    kind: "anime",
    score: 4,
    comment: "Très intense.",
    createdAt: 1763545600000,
    animeId: 16498,
  },
  {
    id: "r3",
    title: "Berserk",
    kind: "manga",
    score: 5,
    comment: "Un dessin incroyable.",
    createdAt: 1763632000000,
  },
  {
    id: "r4",
    title: "Sword Art Online",
    kind: "anime",
    score: 2,
    comment: "Bon début, puis ça s'essouffle.",
    createdAt: 1763718400000,
  },
];
