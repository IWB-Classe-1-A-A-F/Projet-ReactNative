import { Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ReviewCard } from "@/components/review-card";
import { useReviews } from "@/hooks/use-reviews";
import { groupByScore } from "@/models/review";

export default function ReviewsScreen() {
  const { state, reload } = useReviews();

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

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
        renderItem={({ item }) => <ReviewCard review={item} />}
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
  buttonLabel: { color: "#FFFFFF", fontWeight: "700" },
});
