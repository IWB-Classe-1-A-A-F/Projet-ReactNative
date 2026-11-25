import { StyleSheet, Text, View } from "react-native";

import { KIND_LABELS, Review } from "@/models/review";

type ReviewCardProps = { review: Review };

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{review.title}</Text>
      <Text style={styles.kind}>{KIND_LABELS[review.kind]}</Text>
      {review.comment !== "" && (
        <Text style={styles.comment}>{review.comment}</Text>
      )}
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
});
