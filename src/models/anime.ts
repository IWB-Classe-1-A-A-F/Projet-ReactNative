import { ANIME_FORMATS } from "../data/formats";

export type AnimeFormat = (typeof ANIME_FORMATS)[number];

export type Anime = {
  id: number;
  title: string;
  format: AnimeFormat;
  synopsis: string;
  imageUrl: string;
  genres: string[];
  episodes?: number; // facultatif : inconnu pour les séries en cours
  score?: number; // facultatif : absent pour les animes non notés
};

export type AnimeFilters = {
  query: string;
  format: AnimeFormat | "all";
};

export const DEFAULT_FILTERS: AnimeFilters = { query: "", format: "all" };

export function matchesFilters(item: Anime, filters: AnimeFilters): boolean {
  const q = filters.query.trim().toLowerCase();
  const matchesQuery = q === "" || item.title.toLowerCase().includes(q);
  const matchesFormat = filters.format === "all" || item.format === filters.format;
  return matchesQuery && matchesFormat;
}

// Brouillon saisi dans le formulaire : tous les champs sont du texte
export type AnimeDraft = {
  title: string;
  format: AnimeFormat;
  synopsis: string;
  imageUrl: string;
  genres: string; // séparés par des virgules
  episodes: string;
  score: string;
};

export const EMPTY_DRAFT: AnimeDraft = {
  title: "",
  format: "TV",
  synopsis: "",
  imageUrl: "",
  genres: "",
  episodes: "",
  score: "",
};

export type DraftErrors = Partial<Record<keyof AnimeDraft, string>>;

export function validateDraft(draft: AnimeDraft): DraftErrors {
  const errors: DraftErrors = {};

  if (draft.title.trim() === "") {
    errors.title = "Le titre est obligatoire.";
  }

  const imageUrl = draft.imageUrl.trim();
  if (imageUrl !== "" && !/^https?:\/\/\S+$/.test(imageUrl)) {
    errors.imageUrl = "L'adresse doit commencer par http:// ou https://.";
  }

  const episodes = draft.episodes.trim();
  if (episodes !== "" && !/^[1-9]\d*$/.test(episodes)) {
    errors.episodes = "Entre un nombre entier positif.";
  }

  const score = draft.score.trim().replace(",", ".");
  if (score !== "" && (Number.isNaN(Number(score)) || Number(score) < 0 || Number(score) > 10)) {
    errors.score = "La note doit être comprise entre 0 et 10.";
  }

  return errors;
}

// Conversion du brouillon (texte) vers un Anime du modèle (à appeler après validateDraft)
export function draftToAnime(draft: AnimeDraft, id: number): Anime {
  const episodes = draft.episodes.trim();
  const score = draft.score.trim().replace(",", ".");

  return {
    id,
    title: draft.title.trim(),
    format: draft.format,
    synopsis: draft.synopsis.trim() || "Pas de synopsis disponible.",
    imageUrl: draft.imageUrl.trim(),
    genres: draft.genres
      .split(",")
      .map((g) => g.trim())
      .filter((g) => g !== ""),
    episodes: episodes !== "" ? Number(episodes) : undefined,
    score: score !== "" ? Number(score) : undefined,
  };
}