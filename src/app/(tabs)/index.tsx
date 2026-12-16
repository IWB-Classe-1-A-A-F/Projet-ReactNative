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
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CatalogScreen() {
  const router = useRouter();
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
    // edges={["top"]} : évite la barre d'état ; le bas est géré par la barre d'onglets
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            AnimeVerse
          </Text>
          <ReviewsBadge />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ajouter un anime"
          onPress={() => router.push("/add")}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Text style={styles.addButtonText}>+ Ajouter</Text>
        </Pressable>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1, // laisse la place au bouton
  },
  title: { fontSize: 24, fontWeight: "800", color: "#111827", flexShrink: 1 },
  addButton: {
    backgroundColor: "#4f46e5",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  pressed: { opacity: 0.7 },
  addButtonText: { color: "#fff", fontWeight: "600" },
  list: { padding: 8 },
});