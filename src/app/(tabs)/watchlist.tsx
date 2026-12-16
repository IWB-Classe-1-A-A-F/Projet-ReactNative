import { StatusMessage } from "@/components/StatusMessage";
import { useAuth } from "@/hooks/use-auth";
import {
  DEFAULT_FILTERS,
  matchStatus,
  STATUS_CONFIG,
  WATCHLIST_STATUSES as STATUSES,
  WatchlistFilters,
  WatchlistItem,
  WatchlistStatus,
} from "@/models/watchlistItem";
import {
  getWatchlistItems,
  removeFromWatchlist,
  updateWatchlistStatus,
} from "@/services/watchlistService";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const FILTER_OPTIONS: (WatchlistStatus | "tous")[] = ["tous", ...STATUSES];

export default function WatchlistScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<WatchlistFilters>(DEFAULT_FILTERS);

  const load = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      const data = await getWatchlistItems(user.uid);
      data.sort((a, b) => b.addDate.localeCompare(a.addDate));
      setItems(data);
    } catch {
      setError("Impossible de charger ta watchlist.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  // Liste filtrée (recherche + statut)
  const visibleItems = useMemo(
    () => items.filter((item) => matchStatus(item, filters)),
    [items, filters],
  );

  // Nombre d'animes par statut, pour les compteurs des filtres
  const counts = useMemo(() => {
    const result: Record<string, number> = { tous: items.length };
    for (const s of STATUSES) result[s] = items.filter((i) => i.status === s).length;
    return result;
  }, [items]);

  async function changeStatus(item: WatchlistItem, status: WatchlistStatus) {
    if (!user || item.status === status) return;
    const previous = items;
    setItems((current) =>
      current.map((i) => (i.id === item.id ? { ...i, status } : i)),
    );
    try {
      await updateWatchlistStatus(user.uid, item.IdJikan, status);
    } catch {
      setItems(previous);
      Alert.alert("Erreur", "Le statut n'a pas pu être modifié.");
    }
  }

  async function remove(item: WatchlistItem) {
    if (!user) return;
    const previous = items;
    setItems((current) => current.filter((i) => i.id !== item.id));
    try {
      await removeFromWatchlist(user.uid, item.IdJikan);
    } catch {
      setItems(previous);
      Alert.alert("Erreur", "L'anime n'a pas pu être retiré.");
    }
  }

  function confirmRemove(item: WatchlistItem) {
    Alert.alert("Retirer de la watchlist", `Retirer « ${item.title} » ?`, [
      { text: "Annuler", style: "cancel" },
      { text: "Retirer", style: "destructive", onPress: () => remove(item) },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.screen}>
        <StatusMessage kind="loading" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.screen}>
        <StatusMessage kind="error" message={error} onRetry={load} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.title}>Ma Watchlist</Text>
        <Text style={styles.subtitle}>
          {items.length} anime{items.length > 1 ? "s" : ""}
        </Text>
      </View>

      {/* Recherche */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#9ca3af" />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher dans ma watchlist…"
          placeholderTextColor="#9ca3af"
          value={filters.search}
          onChangeText={(search) => setFilters((f) => ({ ...f, search }))}
        />
        {filters.search !== "" && (
          <Pressable onPress={() => setFilters((f) => ({ ...f, search: "" }))} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color="#9ca3af" />
          </Pressable>
        )}
      </View>

      {/* Filtres par statut */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filters}
      >
        {FILTER_OPTIONS.map((option) => {
          const active = filters.status === option;
          const label = option === "tous" ? "Tous" : STATUS_CONFIG[option].label;
          return (
            <Pressable
              key={option}
              onPress={() => setFilters((f) => ({ ...f, status: option }))}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {label}
              </Text>
              <View style={[styles.countBadge, active && styles.countBadgeActive]}>
                <Text style={[styles.countText, active && styles.countTextActive]}>
                  {counts[option]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Liste */}
      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              style={styles.cardTop}
              onPress={() =>
                router.push({ pathname: "/anime/[id]", params: { id: item.IdJikan } })
              }
            >
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.poster} contentFit="cover" />
              ) : (
                <View style={[styles.poster, styles.posterPlaceholder]}>
                  <Ionicons name="image-outline" size={24} color="#9ca3af" />
                </View>
              )}

              <View style={styles.info}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.cardDate}>
                  Ajouté le {new Date(item.addDate).toLocaleDateString("fr-FR")}
                </Text>
              </View>

              <Pressable onPress={() => confirmRemove(item)} hitSlop={12} style={styles.trash}>
                <Ionicons name="trash-outline" size={20} color="#9ca3af" />
              </Pressable>
            </Pressable>

            {/* Sélecteur de statut */}
            <View style={styles.segment}>
              {STATUSES.map((s) => {
                const active = item.status === s;
                const cfg = STATUS_CONFIG[s];
                return (
                  <Pressable
                    key={s}
                    onPress={() => changeStatus(item, s)}
                    style={[styles.segmentItem, active && { backgroundColor: cfg.color }]}
                  >
                    <Text
                      numberOfLines={1}
                      style={[styles.segmentText, active && styles.segmentTextActive]}
                    >
                      {cfg.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="film-outline" size={48} color="#d1d5db" />
            <Text style={styles.emptyText}>
              {items.length === 0
                ? "Ta watchlist est vide.\nAjoute des animes depuis leur page détail !"
                : "Aucun anime ne correspond à ce filtre."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },

  header: { paddingHorizontal: 16, paddingTop: 56, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: "800", color: "#111827" },
  subtitle: { fontSize: 14, color: "#6b7280", marginTop: 2 },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 15, color: "#111827" },

  filtersScroll: { flexGrow: 0 },
  filters: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
  },
  filterChipActive: { backgroundColor: "#4f46e5" },
  filterText: { fontSize: 14, color: "#374151", fontWeight: "500" },
  filterTextActive: { color: "#fff", fontWeight: "700" },
  countBadge: {
    minWidth: 20,
    paddingHorizontal: 6,
    borderRadius: 999,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  countBadgeActive: { backgroundColor: "rgba(255,255,255,0.25)" },
  countText: { fontSize: 12, color: "#374151", fontWeight: "600" },
  countTextActive: { color: "#fff" },

  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardTop: { flexDirection: "row", gap: 12 },
  poster: { width: 64, height: 92, borderRadius: 8, backgroundColor: "#f3f4f6" },
  posterPlaceholder: { justifyContent: "center", alignItems: "center" },
  info: { flex: 1, justifyContent: "center", gap: 4 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  cardDate: { fontSize: 12, color: "#9ca3af" },
  trash: { padding: 4, alignSelf: "flex-start" },

  segment: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderRadius: 10,
    padding: 3,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center",
  },
  segmentText: { fontSize: 12, color: "#6b7280", fontWeight: "500" },
  segmentTextActive: { color: "#fff", fontWeight: "700" },

  empty: { alignItems: "center", marginTop: 48, gap: 12 },
  emptyText: { textAlign: "center", color: "#6b7280", fontSize: 15, lineHeight: 22 },
});