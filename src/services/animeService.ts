import { ANIME_FORMATS } from "../data/formats";
import { Anime, AnimeFormat } from "../models/anime";
import { fetchHiddenAnimeIds } from "./admin-service";
import { fetchCustomAnimeById, fetchCustomAnimes } from "./customAnimeService";

export const PAGE_SIZE = 20; // maximum accepté par Kitsu

const BASE_URL = "https://kitsu.app/api/edge/anime";

export type PageRequest = {
  offset: number;
  query: string;
  format: AnimeFormat | "all";
};

// Valeur attendue par Kitsu pour chaque format du modèle
const SUBTYPE_PARAM: Record<AnimeFormat, string> = {
  TV: "TV",
  Movie: "movie",
  OVA: "OVA",
  ONA: "ONA",
  Special: "special",
  Other: "music",
};

function buildUrl({ offset, query, format }: PageRequest): string {
  const parts = [
    `page%5Blimit%5D=${PAGE_SIZE}`,
    `page%5Boffset%5D=${offset}`,
    "include=genres",
  ];
  const text = query.trim();
  if (text) {
    parts.push(`filter%5Btext%5D=${encodeURIComponent(text)}`);
  } else {
    parts.push("sort=popularityRank");
  }
  if (format !== "all") {
    parts.push(`filter%5Bsubtype%5D=${SUBTYPE_PARAM[format]}`);
  }
  return `${BASE_URL}?${parts.join("&")}`;
}

// Types de la réponse Kitsu (format JSON:API) : uniquement les champs utilisés
type KitsuAnime = {
  id: string;
  attributes: {
    canonicalTitle: string;
    titles: { en?: string | null };
    synopsis: string | null;
    subtype: string | null;
    episodeCount: number | null;
    averageRating: string | null;
    posterImage: { small?: string; medium?: string } | null;
  };
  relationships: { genres?: { data: { id: string }[] } };
};

type KitsuIncluded = { id: string; type: string; attributes: { name?: string } };

type KitsuResponse = {
  data: KitsuAnime[];
  included?: KitsuIncluded[];
  links?: { next?: string }; // absent sur la dernière page
};

export type AnimePage = { items: Anime[]; hasMore: boolean };

function toFormat(value: string | null): AnimeFormat {
  const found = ANIME_FORMATS.find((f) => f.toLowerCase() === (value ?? "").toLowerCase());
  return found ?? "Other";
}

function toAnime(dto: KitsuAnime, genreNames: Map<string, string>): Anime {
  const a = dto.attributes;
  const rating = a.averageRating ? Number(a.averageRating) / 10 : undefined;

  return {
    id: Number(dto.id),
    title: a.titles.en ?? a.canonicalTitle,
    format: toFormat(a.subtype),
    synopsis: a.synopsis ?? "Pas de synopsis disponible.",
    imageUrl: a.posterImage?.medium ?? a.posterImage?.small ?? "",
    genres: (dto.relationships.genres?.data ?? [])
      .map((g) => genreNames.get(g.id))
      .filter((name): name is string => name !== undefined),
    episodes: a.episodeCount ?? undefined,
    score: rating !== undefined ? Math.round(rating * 10) / 10 : undefined,
  };
}

function buildGenreMap(included: KitsuIncluded[] = []): Map<string, string> {
  const genreNames = new Map<string, string>();
  for (const item of included) {
    if (item.type === "genres" && item.attributes.name) {
      genreNames.set(item.id, item.attributes.name);
    }
  }
  return genreNames;
}

async function fetchKitsuPage(request: PageRequest): Promise<AnimePage> {
  let response: Response;
  try {
    response = await fetch(buildUrl(request), {
      headers: { Accept: "application/vnd.api+json" },
    });
  } catch {
    throw new Error("Impossible de joindre l'API Kitsu. Vérifie ta connexion.");
  }
  if (!response.ok) {
    throw new Error(`Erreur API Kitsu (${response.status})`);
  }
  const body = (await response.json()) as KitsuResponse;

  return {
    items: body.data.map((dto) => toAnime(dto, buildGenreMap(body.included))),
    hasMore: Boolean(body.links?.next),
  };
}

// Catalogue = animes ajoutés (Firestore) en tête de la 1re page, puis Kitsu, sans les animes masqués
export async function fetchAnimesPage(request: PageRequest): Promise<AnimePage> {
  const [kitsuPage, customs, hidden] = await Promise.all([
    fetchKitsuPage(request),
    request.offset === 0
      ? fetchCustomAnimes(request).catch(() => [] as Anime[]) // Firestore en panne ≠ catalogue cassé
      : Promise.resolve([] as Anime[]),
    fetchHiddenAnimeIds().catch(() => new Set<number>()),
  ]);
  const items = [...customs, ...kitsuPage.items].filter((a) => !hidden.has(a.id));
  return { items, hasMore: kitsuPage.hasMore };
}

type KitsuSingleResponse = {
  data: KitsuAnime;
  included?: KitsuIncluded[];
};

export async function fetchAnimeById(id: number): Promise<Anime> {
  // Un anime ajouté n'existe pas chez Kitsu : on regarde d'abord dans Firestore
  const custom = await fetchCustomAnimeById(id).catch(() => null);
  if (custom) return custom;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/${id}?include=genres`, {
      headers: { Accept: "application/vnd.api+json" },
    });
  } catch {
    throw new Error("Impossible de joindre l'API Kitsu. Vérifie ta connexion.");
  }
  if (response.status === 404) {
    throw new Error("Cet anime est introuvable.");
  }
  if (!response.ok) {
    throw new Error(`Erreur API Kitsu (${response.status})`);
  }
  const body = (await response.json()) as KitsuSingleResponse;
  return toAnime(body.data, buildGenreMap(body.included));
}