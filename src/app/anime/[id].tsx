import { AnimeReviews } from "@/components/anime-reviews";
import { useAuth } from "@/hooks/use-auth";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { Anime } from "@/models/anime";
import {
  deleteCustomAnime,
  hideAnime,
  isAnimeHidden,
  unhideAnime,
} from "@/services/admin-service";
import { fetchAnimeById } from "@/services/animeService";
import { isCustomAnimeId } from "@/services/customAnimeService";
import {
  addToWatchlist,
  isInWatchlist,
  removeFromWatchlist,
} from "@/services/watchlistService";
import { confirmDestructive } from "@/utils/confirm";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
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
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = useIsAdmin();

  const [anime, setAnime] = useState<Anime | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inList, setInList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Administration
  const [hidden, setHidden] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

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

  // Admin : un anime Kitsu est-il masqué du catalogue ?
  const animeId = anime?.id;
  useEffect(() => {
    if (!isAdmin || animeId === undefined || isCustomAnimeId(animeId)) return;
    isAnimeHidden(animeId)
      .then(setHidden)
      .catch(() => setHidden(false));
  }, [isAdmin, animeId]);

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

  // Admin : supprime un anime ajouté (et ses avis), puis revient au catalogue
  async function deleteAnime() {
    if (!anime) return;
    const ok = await confirmDestructive(
      "Supprimer cet anime ?",
      `« ${anime.title} » et tous ses avis seront supprimés définitivement.`,
    );
    if (!ok) return;
    setAdminBusy(true);
    setAdminError(null);
    try {
      await deleteCustomAnime(anime.id);
      router.back(); // le catalogue se recharge au retour
    } catch {
      setAdminError("Suppression impossible.");
      setAdminBusy(false);
    }
  }

  // Admin : masque ou réaffiche un anime Kitsu dans le catalogue
  async function toggleHidden() {
    if (!anime) return;
    if (!hidden) {
      const ok = await confirmDestructive(
        "Masquer cet anime ?",
        `« ${anime.title} » n'apparaîtra plus dans le catalogue. Tu pourras le réafficher depuis cette fiche.`,
        "Masquer",
      );
      if (!ok) return;
    }
    setAdminBusy(true);
    setAdminError(null);
    try {
      if (hidden) {
        await unhideAnime(anime.id);
      } else {
        await hideAnime(anime);
      }
      setHidden(!hidden);
    } catch {
      setAdminError("Action impossible.");
    } finally {
      setAdminBusy(false);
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

  const isCustom = isCustomAnimeId(anime.id);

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

        {isAdmin && (
          <View style={styles.adminBox}>
            <Text style={styles.adminTitle}>Administration</Text>
            {hidden && (
              <Text style={styles.adminNote}>Cet anime est masqué du catalogue.</Text>
            )}

            <Pressable
              onPress={isCustom ? deleteAnime : toggleHidden}
              disabled={adminBusy}
              style={({ pressed }) => [
                hidden ? styles.restoreButton : styles.dangerButton,
                (pressed || adminBusy) && styles.pressed,
              ]}
            >
              {adminBusy ? (
                <ActivityIndicator color={hidden ? "#4f46e5" : "#fff"} />
              ) : (
                <Text style={hidden ? styles.restoreText : styles.dangerText}>
                  {isCustom
                    ? "Supprimer l'anime"
                    : hidden
                      ? "Réafficher dans le catalogue"
                      : "Masquer du catalogue"}
                </Text>
              )}
            </Pressable>
            {adminError && <Text style={styles.error}>{adminError}</Text>}
          </View>
        )}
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
  adminBox: {
    marginTop: 24,
    padding: 12,
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  adminTitle: { fontSize: 15, fontWeight: "700", color: "#991b1b" },
  adminNote: { fontSize: 13, color: "#991b1b" },
  dangerButton: {
    backgroundColor: "#dc2626",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  dangerText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  restoreButton: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#4f46e5",
  },
  restoreText: { color: "#4f46e5", fontSize: 15, fontWeight: "700" },
});