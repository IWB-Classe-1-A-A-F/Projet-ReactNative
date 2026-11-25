import { Stack, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ReviewCard } from "@/components/review-card";
import { ReviewForm } from "@/components/review-form";
import { useReviews } from "@/hooks/use-reviews";
import { groupByScore, Review, ReviewInput } from "@/models/review";

export default function ReviewsScreen() {
  const { state, reload, add, update, remove } = useReviews();
  const [editing, setEditing] = useState<Review | null>(null);
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const save = async (input: ReviewInput) => {
    if (editing) {
      await update(editing.id, input);
      setEditing(null);
    } else {
      await add(input);
    }
  };

  const confirmRemove = async (id: string) => {
    try {
      setError("");
      await remove(id);
    } catch {
      setError("Échec de la suppression.");
    }
  };

  if (state.status === "loading") {
    return <ActivityIndicator style={styles.center} size="large" />;
  }

  if (state.status === "error") {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>{state.message}</Text>
        <Pressable
          onPress={reload}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "Mes avis" }} />
      <SectionList
        sections={groupByScore(state.reviews)}
        keyExtractor={(review) => review.id}
        renderSectionHeader={({ section }) => (
          <Text style={styles.section}>{section.title}</Text>
        )}
        ListHeaderComponent={
          <>
            <ReviewForm
              key={editing?.id ?? "new"}
              initial={editing}
              onSubmit={save}
              onCancel={() => setEditing(null)}
            />
            {error !== "" && <Text style={styles.error}>{error}</Text>}
          </>
        }
        renderItem={({ item }) => (
          <ReviewCard
            review={item}
            onEdit={() => setEditing(item)}
            onDelete={() => confirmRemove(item.id)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucun avis pour le moment.</Text>
        }
        contentContainerStyle={styles.list}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  list: { padding: 16, width: "100%", maxWidth: 800, alignSelf: "center" },
  section: {
    fontSize: 18,
    color: "#B45309",
    backgroundColor: "#F9FAFB",
    paddingVertical: 8,
  },
  empty: { fontSize: 16, color: "#6B7280", textAlign: "center" },
  button: {
    backgroundColor: "#B45309",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.7 },
  error: { color: "#B91C1C", marginBottom: 8 },
  buttonLabel: { color: "#FFFFFF", fontWeight: "700" },
});
