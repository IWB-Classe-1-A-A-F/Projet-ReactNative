import { useCallback, useEffect, useState } from "react";
import { Anime } from "../models/anime";
import { fetchAnimesPage, PAGE_SIZE } from "../services/animeService";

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

function toMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Erreur inconnue";
}

export function useAnimes() {
  const [state, setState] = useState<AnimesState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // Première page
  useEffect(() => {
    let cancelled = false;
    fetchAnimesPage(0)
      .then((page) => {
        if (!cancelled) {
          setState({
            status: "success",
            data: page.items,
            nextOffset: PAGE_SIZE,
            hasMore: page.hasMore,
            loadingMore: false,
            moreError: null,
          });
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: "error", message: toMessage(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  // Pages suivantes : on ajoute à la liste existante
  const loadMore = useCallback(() => {
    if (state.status !== "success" || state.loadingMore || !state.hasMore) return;
    const offset = state.nextOffset;
    setState({ ...state, loadingMore: true, moreError: null });

    fetchAnimesPage(offset)
      .then((page) => {
        setState((prev) => {
          if (prev.status !== "success") return prev;
          const known = new Set(prev.data.map((a) => a.id));
          const fresh = page.items.filter((a) => !known.has(a.id)); // évite les doublons de clé
          return {
            ...prev,
            data: [...prev.data, ...fresh],
            nextOffset: offset + PAGE_SIZE,
            hasMore: page.hasMore,
            loadingMore: false,
          };
        });
      })
      .catch((e: unknown) => {
        setState((prev) =>
          prev.status === "success"
            ? { ...prev, loadingMore: false, moreError: toMessage(e) }
            : prev
        );
      });
  }, [state]);

  return { state, reload, loadMore };
}