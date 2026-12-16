import { AnimeReviews } from "@/components/anime-reviews";
import { useAuth } from "@/hooks/use-auth";
import { Anime } from "@/models/anime";
import { fetchAnimeById } from "@/services/animeService";
import {
  addToWatchlist,
  isInWatchlist,
  removeFromWatchlist,
} from "@/services/watchlistService";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function AnimeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [anime, setAnime] = useState<Anime | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inList, setInList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    setAnime(null);
    fetchAnimeById(Number(id))
      .then(setAnime)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  useEffect(load, [load]);

  // Est-ce que cet anime est déjà dans la watchlist ?
  useEffect(() => {
    if (!user) return;
    isInWatchlist(user.uid, id)
      .then(setInList)
      .catch(() => setInList(false));
  }, [user, id]);

  async function toggleWatchlist() {
    if (!user || !anime) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (inList) {
        await removeFromWatchlist(user.uid, anime.id);
        setInList(false);
      } else {
        await addToWatchlist(user.uid, anime);
        setInList(true);
      }
    } catch {
      setSaveError("Impossible de mettre à jour la watchlist.");
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.button} onPress={load}>
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  if (!anime) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: anime.title }} />

      <Image source={{ uri: anime.imageUrl }} style={styles.image} contentFit="cover" />

      <View style={styles.body}>
        <Text style={styles.title}>{anime.title}</Text>
        <Text style={styles.meta}>
          {anime.format}
          {anime.episodes ? ` · ${anime.episodes} ép.` : ""}
          {anime.score ? ` · ★ ${anime.score}` : ""}
        </Text>
        {anime.genres.length > 0 && (
          <Text style={styles.genres}>{anime.genres.join(", ")}</Text>
        )}

        <Pressable
          onPress={toggleWatchlist}
          disabled={saving}
          style={({ pressed }) => [
            styles.button,
            inList && styles.buttonSecondary,
            (pressed || saving) && styles.pressed,
          ]}
        >
          {saving ? (
            <ActivityIndicator color={inList ? "#4f46e5" : "#fff"} />
          ) : (
            <Text style={[styles.buttonText, inList && styles.buttonTextSecondary]}>
              {inList ? "✓ Dans ma watchlist (retirer)" : "+ Ajouter à ma watchlist"}
            </Text>
          )}
        </Pressable>
        {saveError && <Text style={styles.error}>{saveError}</Text>}

        <Text style={styles.sectionTitle}>Synopsis</Text>
        <Text style={styles.synopsis}>{anime.synopsis}</Text>

        <AnimeReviews anime={anime} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },
  content: { paddingBottom: 32 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 12 },
  image: { width: "100%", height: 320, backgroundColor: "#f3f4f6" },
  body: { padding: 16, gap: 8 },
  title: { fontSize: 22, fontWeight: "800", color: "#111827" },
  meta: { fontSize: 14, color: "#374151" },
  genres: { fontSize: 13, color: "#4b5563" },
  button: {
    marginTop: 12,
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonSecondary: { backgroundColor: "#eef2ff", borderWidth: 1, borderColor: "#4f46e5" },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  buttonTextSecondary: { color: "#4f46e5" },
  pressed: { opacity: 0.7 },
  sectionTitle: { marginTop: 16, fontSize: 16, fontWeight: "700", color: "#111827" },
  synopsis: { fontSize: 14, lineHeight: 21, color: "#374151" },
  error: { color: "#dc2626", textAlign: "center" },
});