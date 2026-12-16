import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { SectionList, StyleSheet, Text, View } from "react-native";

import { ReviewCard } from "@/components/review-card";
import { ReviewForm } from "@/components/review-form";
import { StatusMessage } from "@/components/StatusMessage";
import { useReviews } from "@/hooks/use-reviews";
import { groupByScore, Review, ReviewInput } from "@/models/review";

export default function ReviewsScreen() {
  const { state, reload, update, remove } = useReviews();
  const [editing, setEditing] = useState<Review | null>(null);
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const save = async (input: ReviewInput) => {
    if (!editing) return;
    await update(editing.id, input);
    setEditing(null);
  };

  const confirmRemove = async (id: string) => {
    try {
      setError("");
      await remove(id);
      if (editing?.id === id) setEditing(null);
    } catch {
      setError("Échec de la suppression.");
    }
  };

  if (state.status === "loading") {
    return (
      <View style={styles.screen}>
        <StatusMessage kind="loading" />
      </View>
    );
  }

  if (state.status === "error") {
    return (
      <View style={styles.screen}>
        <StatusMessage kind="error" message={state.message} onRetry={reload} />
      </View>
    );
  }

  const count = state.reviews.length;

  return (
    <SectionList
      style={styles.screen}
      sections={groupByScore(state.reviews)}
      keyExtractor={(review) => review.id}
      renderSectionHeader={({ section }) => (
        <Text style={styles.section}>{section.title}</Text>
      )}
      ListHeaderComponent={
        <>
          <View style={styles.header}>
            <Text style={styles.title}>Mes avis</Text>
            <Text style={styles.subtitle}>
              {count} avis
            </Text>
          </View>
          {editing && (
            <ReviewForm
              key={editing.id}
              initial={editing}
              onSubmit={save}
              onCancel={() => setEditing(null)}
            />
          )}
          {error !== "" && <Text style={styles.error}>{error}</Text>}
        </>
      }
      renderItem={({ item }) => (
        <ReviewCard
          review={item}
          heading={item.title}
          onPress={() =>
            router.push({
              pathname: "/anime/[id]",
              params: { id: String(item.animeId) },
            })
          }
          onEdit={() => setEditing(item)}
          onDelete={() => confirmRemove(item.id)}
        />
      )}
      ListEmptyComponent={
        <Text style={styles.empty}>
          Aucun avis pour le moment.{"\n"}Note un anime depuis sa fiche !
        </Text>
      }
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f9fafb" },
  list: { padding: 16, width: "100%", maxWidth: 800, alignSelf: "center" },
  header: { paddingTop: 40, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: "800", color: "#111827" },
  subtitle: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  section: {
    fontSize: 18,
    color: "#B45309",
    backgroundColor: "#F9FAFB",
    paddingVertical: 8,
  },
  empty: { fontSize: 16, color: "#6B7280", textAlign: "center", lineHeight: 24 },
  error: { color: "#B91C1C", marginBottom: 8 },
});
