import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { useIsAdmin } from "@/hooks/use-is-admin";
import { fetchHiddenAnimes, HiddenAnime, unhideAnime } from "@/services/admin-service";

// Section admin : liste des animes masqués du catalogue, avec un bouton pour les réafficher
export function HiddenAnimesAdmin() {
  const isAdmin = useIsAdmin();
  const router = useRouter();
  const [items, setItems] = useState<HiddenAnime[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(() => {
    fetchHiddenAnimes()
      .then((data) => {
        setItems(data);
        setError("");
      })
      .catch(() => setError("Liste indisponible."));
  }, []);

  // Recharge à chaque ouverture de l'onglet (un anime a pu être masqué entre-temps)
  useFocusEffect(
    useCallback(() => {
      if (isAdmin) load();
    }, [isAdmin, load]),
  );

  if (!isAdmin) return null;

  async function restore(item: HiddenAnime) {
    setBusyId(item.animeId);
    setError("");
    try {
      await unhideAnime(item.animeId);
      setItems((prev) => prev?.filter((i) => i.animeId !== item.animeId) ?? null);
    } catch {
      setError("Impossible de réafficher cet anime.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <View style={styles.box}>
      <Text style={styles.title}>
        Administration · Animes masqués{items ? ` (${items.length})` : ""}
      </Text>

      {items === null && !error && <ActivityIndicator />}
      {items?.length === 0 && <Text style={styles.empty}>Aucun anime masqué.</Text>}

      {items?.map((item) => (
        <View key={item.animeId} style={styles.row}>
          <Text
            style={styles.name}
            numberOfLines={1}
            accessibilityRole="link"
            onPress={() =>
              router.push({
                pathname: "/anime/[id]",
                params: { id: String(item.animeId) },
              })
            }
          >
            {item.title}
          </Text>
          <Pressable
            onPress={() => restore(item)}
            disabled={busyId !== null}
            style={({ pressed }) => [
              styles.restore,
              (pressed || busyId === item.animeId) && styles.pressed,
            ]}
          >
            {busyId === item.animeId ? (
              <ActivityIndicator color="#4f46e5" />
            ) : (
              <Text style={styles.restoreText}>Réafficher</Text>
            )}
          </Pressable>
        </View>
      ))}

      {error !== "" && (
        <Text style={styles.error} onPress={load}>
          {error} Appuie pour réessayer.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: 24,
    padding: 12,
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  title: { fontSize: 15, fontWeight: "700", color: "#991b1b" },
  empty: { fontSize: 14, color: "#6B7280" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
  },
  name: { flex: 1, fontSize: 15, fontWeight: "600", color: "#4f46e5" },
  restore: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#4f46e5",
    minWidth: 100,
    alignItems: "center",
  },
  restoreText: { color: "#4f46e5", fontWeight: "700" },
  pressed: { opacity: 0.6 },
  error: { color: "#B91C1C" },
});