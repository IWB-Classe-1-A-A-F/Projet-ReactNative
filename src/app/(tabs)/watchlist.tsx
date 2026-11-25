import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Pressable } from "react-native";
import { Link } from "expo-router";
import { getWatchlistItems } from "../../services/watchlistService"; // Ton service créé au TP2
import { WatchlistItem, matchStatus } from "../../models/watchlistItem";

export default function WatchlistScreen() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Chargement des données au montage du composant
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        // On passe un userId de test pour l'instant
        const data = await getWatchlistItems("user-1"); 
        setWatchlist(data);
      } catch (error) {
        console.error("Erreur de chargement de la watchlist", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2EC4B6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Ma Watchlist</Text>

      <FlatList
        data={watchlist}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          {/* Un appui sur l'élément ouvre la page de détail avec l'ID de l'animé */}
          <Link href={`/anime/${item.animeId}`} asChild>
            <Pressable style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardStatus}>Statut : {item.status}</Text>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Votre watchlist est vide.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f8f9fa" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: 24, fontWeight: "bold", marginBottom: 16, marginTop: 40 },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e1e4e8",
  },
  cardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  cardStatus: { fontSize: 14, color: "#666" },
  emptyText: { textAlign: "center", color: "#888", marginTop: 40, fontSize: 16 },
});