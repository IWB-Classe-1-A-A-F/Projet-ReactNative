import { Anime } from "@/models/anime";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = { anime: Anime; onPress?: () => void };

export function AnimeCard({ anime, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image
        source={{ uri: anime.imageUrl }}
        style={styles.image}
        contentFit="cover"
      />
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
  body: { padding: 12, gap: 4 },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
  meta: { fontSize: 13, color: "#374151" },
  genres: { fontSize: 12, color: "#4b5563" },
});
