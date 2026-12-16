import { AnimeCard } from "@/components/AnimeCard";
import { FilterBar } from "@/components/FilterBar";
import { LoadMoreFooter } from "@/components/LoadMoreFooter";
import { ReviewsBadge } from "@/components/reviews-badge";
import { StatusMessage } from "@/components/StatusMessage";
import { useAuth } from "@/hooks/use-auth";
import { useAnimeFilters } from "@/hooks/useAnimeFilters";
import { useAnimes } from "@/hooks/useAnimes";
import { WatchlistStatus } from "@/models/watchlistItem";
import { getWatchlistItems } from "@/services/watchlistService";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

export default function CatalogScreen() {
  const { width } = useWindowDimensions();
  const numColumns = width >= 900 ? 3 : width >= 600 ? 2 : 1; // grille / liste

  const { filters, updateFilters } = useAnimeFilters();
  const { state, reload, loadMore } = useAnimes(filters);

  const { user } = useAuth();
  // id de l'anime → statut dans la watchlist
  const [followed, setFollowed] = useState<Map<string, WatchlistStatus>>(new Map());

  // Recharge à chaque retour sur l'accueil (après un ajout, un retrait ou un changement de statut)
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getWatchlistItems(user.uid)
        .then((items) => setFollowed(new Map(items.map((i) => [i.IdJikan, i.status]))))
        .catch(() => {});
    }, [user]),
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>AnimeVerse</Text>
        <ReviewsBadge />
      </View>

      <FilterBar filters={filters} onChange={updateFilters} />

      {state.status === "loading" && <StatusMessage kind="loading" />}
      {state.status === "error" && (
        <StatusMessage kind="error" message={state.message} onRetry={reload} />
      )}
      {state.status === "success" && (
        <FlatList
          key={numColumns} // obligatoire quand numColumns change
          data={state.data}
          extraData={followed}
          numColumns={numColumns}
          keyExtractor={(a) => String(a.id)}
          renderItem={({ item }) => (
            <View style={{ flex: 1 / numColumns }}>
              <AnimeCard
                anime={item}
                status={followed.get(String(item.id))}
                onPress={() =>
                  router.push({
                    pathname: "/anime/[id]",
                    params: { id: String(item.id) },
                  })
                }
              />
            </View>
          )}
          ListEmptyComponent={<StatusMessage kind="empty" />}
          ListFooterComponent={
            state.hasMore ? (
              <LoadMoreFooter
                loading={state.loadingMore}
                error={state.moreError}
                onPress={loadMore}
              />
            ) : undefined
          }
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  title: { fontSize: 24, fontWeight: "800", color: "#111827" },
  list: { padding: 8 },
});