import { Stack, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AnimeCard } from "../components/AnimeCard";
import { AnimeForm } from "../components/AnimeForm";
import { useAnimeForm } from "../hooks/useAnimeForm";

export default function AddAnimeScreen() {
  const router = useRouter();
  const form = useAnimeForm();

  if (form.created) {
    return (
      <View style={styles.success}>
        <Stack.Screen options={{ title: "Anime ajouté" }} />
        <Text style={styles.successTitle}>Anime ajouté ✓</Text>
        <View style={styles.preview}>
          <AnimeCard anime={form.created} />
        </View>
        <Pressable
          onPress={form.reset}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
        >
          <Text style={styles.primaryText}>Ajouter un autre anime</Text>
        </Pressable>
        <Pressable
          onPress={() => router.replace("/")}
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>Retour au catalogue</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Ajouter un anime" }} />
      <AnimeForm
        draft={form.draft}
        errors={form.errors}
        submitting={form.submitting}
        submitError={form.submitError}
        onChange={form.updateDraft}
        onSubmit={form.submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },
  success: {
    flex: 1,
    backgroundColor: "#f9fafb",
    padding: 16,
    gap: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: { fontSize: 22, fontWeight: "800", color: "#111827" },
  preview: { width: "100%", maxWidth: 360 },
  primary: {
    backgroundColor: "#4f46e5",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  primaryText: { color: "#fff", fontWeight: "600" },
  secondary: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#4f46e5",
  },
  secondaryText: { color: "#4f46e5", fontWeight: "600" },
  pressed: { opacity: 0.7 },
});