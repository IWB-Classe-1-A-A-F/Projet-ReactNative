import { Anime } from "@/models/anime";
import { STATUS_CONFIG, WatchlistStatus } from "@/models/watchlistItem";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  anime: Anime;
  onPress?: () => void;
  status?: WatchlistStatus; // défini seulement si l'anime est suivi
};

export function AnimeCard({ anime, onPress, status }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View>
        <Image
          source={{ uri: anime.imageUrl }}
          style={styles.image}
          contentFit="cover"
        />
        {status && (
          <View style={[styles.badge, { backgroundColor: STATUS_CONFIG[status].color }]}>
            <Ionicons name="bookmark" size={12} color="#fff" />
            <Text style={styles.badgeText}>{STATUS_CONFIG[status].label}</Text>
          </View>
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {anime.title}
        </Text>
        <Text style={styles.meta}>
          {anime.format}
          {anime.episodes ? ` · ${anime.episodes} ép.` : ""}
          {anime.score ? ` · ★ ${anime.score}` : ""}
        </Text>
        <Text style={styles.genres} numberOfLines={1}>
          {anime.genres.join(", ")}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  pressed: { opacity: 0.7 },
  image: { width: "100%", height: 220, backgroundColor: "#f3f4f6" },
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 3,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  body: { padding: 12, gap: 4 },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
  meta: { fontSize: 13, color: "#374151" },
  genres: { fontSize: 12, color: "#4b5563" },
});