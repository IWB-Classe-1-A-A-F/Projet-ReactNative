import { Pressable, StyleSheet, Text, View } from "react-native";

import { KIND_LABELS, Review } from "@/models/review";

type ReviewCardProps = {
  review: Review;
  onEdit: () => void;
  onDelete: () => void;
};

export function ReviewCard({ review, onEdit, onDelete }: ReviewCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{review.title}</Text>
      <Text style={styles.kind}>{KIND_LABELS[review.kind]}</Text>
      {review.comment !== "" && (
        <Text style={styles.comment}>{review.comment}</Text>
      )}
      <View style={styles.actions}>
        <Pressable
          onPress={onEdit}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.edit}>Modifier</Text>
        </Pressable>
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.delete}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    gap: 4,
  },
  title: { fontSize: 17, fontWeight: "700", color: "#111827" },
  kind: { fontSize: 13, color: "#6B7280" },
  comment: { fontSize: 15, color: "#374151" },
  actions: { flexDirection: "row", gap: 16, marginTop: 4 },
  pressed: { opacity: 0.6 },
  edit: { color: "#B45309", fontWeight: "700" },
  delete: { color: "#B91C1C", fontWeight: "700" },
});
