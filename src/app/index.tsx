import { FlatList, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { AnimeCard } from "../components/AnimeCard";
import { FilterBar } from "../components/FilterBar";
import { LoadMoreFooter } from "../components/LoadMoreFooter";
import { StatusMessage } from "../components/StatusMessage";
import { useAnimeFilters } from "../hooks/useAnimeFilters";
import { useAnimes } from "../hooks/useAnimes";

export default function CatalogScreen() {
  const { width } = useWindowDimensions();
  const numColumns = width >= 900 ? 3 : width >= 600 ? 2 : 1; // grille / liste

  const { state, reload, loadMore } = useAnimes();
  const items = state.status === "success" ? state.data : [];
  const { filters, updateFilters, filtered } = useAnimeFilters(items);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>AnimeVerse</Text>
        {/* Partie C : badge « ★ n favoris » ici */}
      </View>

      <FilterBar filters={filters} onChange={updateFilters} />

      {state.status === "loading" && <StatusMessage kind="loading" />}
      {state.status === "error" && (
        <StatusMessage kind="error" message={state.message} onRetry={reload} />
      )}
      {state.status === "success" && (
        <FlatList
          key={numColumns} // obligatoire quand numColumns change
          data={filtered}
          numColumns={numColumns}
          keyExtractor={(a) => String(a.id)}
          renderItem={({ item }) => (
            <View style={{ flex: 1 / numColumns }}>
              <AnimeCard anime={item} />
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