import { useCallback, useEffect, useMemo, useState } from "react";
import { Anime, AnimeFilters } from "../models/anime";
import { fetchAnimesPage, PAGE_SIZE } from "../services/animeService";
import { useDebouncedValue } from "./useDebouncedValue";

export type AnimesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      data: Anime[];    
      nextOffset: number;
      hasMore: boolean;
      loadingMore: boolean;
      moreError: string | null;
    };

type Settled = Exclude<AnimesState, { status: "loading" }>;

// Résultat mémorisé avec la requête (filtres + essai) qui l'a produit
type Stored = { key: string; value: Settled };

function toMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Erreur inconnue";
}

// Modifie le résultat seulement s'il correspond encore à la requête en cours
function patch(prev: Stored | null, key: string, fn: (v: Settled) => Settled): Stored | null {
  return prev && prev.key === key ? { key, value: fn(prev.value) } : prev;
}

export function useAnimes(filters: AnimeFilters) {
  const { format } = filters;
  const query = useDebouncedValue(filters.query);

  const [attempt, setAttempt] = useState(0);
  const [stored, setStored] = useState<Stored | null>(null);

  const key = `${format}|${query}|${attempt}`;

  // Si les filtres changent, le résultat mémorisé est périmé : on repasse en "loading"
  const state = useMemo<AnimesState>(
    () => (stored && stored.key === key ? stored.value : { status: "loading" }),
    [stored, key]
        );
  // Première page de la requête courante
  useEffect(() => {
    let cancelled = false;
    fetchAnimesPage({ offset: 0, query, format })
      .then((page) => {
        if (cancelled) return;
        setStored({
          key,
          value: {
            status: "success",
            data: page.items,
            nextOffset: PAGE_SIZE,
            hasMore: page.hasMore,
            loadingMore: false,
            moreError: null,
          },
        });
      })
      .catch((e: unknown) => {
        if (!cancelled) setStored({ key, value: { status: "error", message: toMessage(e) } });
      });
    return () => {
      cancelled = true;
    };
  }, [key, query, format]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  // Pages suivantes : on ajoute à la liste existante
  const loadMore = useCallback(() => {
    if (state.status !== "success" || state.loadingMore || !state.hasMore) return;
    const offset = state.nextOffset;
    const requestKey = key;

    setStored((prev) =>
      patch(prev, requestKey, (v) =>
        v.status === "success" ? { ...v, loadingMore: true, moreError: null } : v
      )
    );

    fetchAnimesPage({ offset, query, format })
      .then((page) => {
        setStored((prev) =>
          patch(prev, requestKey, (v) => {
            if (v.status !== "success") return v;
            const known = new Set(v.data.map((a) => a.id));
            const fresh = page.items.filter((a) => !known.has(a.id)); // évite les clés en double
            return {
              ...v,
              data: [...v.data, ...fresh],
              nextOffset: offset + PAGE_SIZE,
              hasMore: page.hasMore,
              loadingMore: false,
            };
          })
        );
      })
      .catch((e: unknown) => {
        setStored((prev) =>
          patch(prev, requestKey, (v) =>
            v.status === "success" ? { ...v, loadingMore: false, moreError: toMessage(e) } : v
          )
        );
      });
  }, [state, key, query, format]);

  return { state, reload, loadMore };
}