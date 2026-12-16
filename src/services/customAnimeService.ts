import { Anime, AnimeDraft, draftToAnime } from "../models/anime";

// Stockage provisoire en mémoire (perdu au rechargement) : sera remplacé par Firebase
const customAnimes: Anime[] = [];

export async function createCustomAnime(draft: AnimeDraft): Promise<Anime> {
  const anime = draftToAnime(draft, Date.now());
  customAnimes.unshift(anime);
  return anime;
}