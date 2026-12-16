import { Pressable, StyleSheet, Text, View } from "react-native";

import { Review, scoreStars } from "@/models/review";

type ReviewCardProps = {
  review: Review;
  heading: string; // titre de l'anime, auteur ou "Mon avis" selon l'écran
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function ReviewCard({
  review,
  heading,
  onPress,
  onEdit,
  onDelete,
}: ReviewCardProps) {
  return (
    <View style={styles.card}>
      <Text
        style={[styles.title, onPress && styles.link]}
        onPress={onPress}
        accessibilityRole={onPress ? "link" : undefined}
      >
        {heading}
      </Text>
      <Text style={styles.meta}>
        <Text style={styles.stars}>{scoreStars(review.score)}</Text>
        {"  "}
        {new Date(review.createdAt).toLocaleDateString("fr-FR")}
      </Text>
      {review.comment !== "" && (
        <Text style={styles.comment}>{review.comment}</Text>
      )}
      {(onEdit || onDelete) && (
        <View style={styles.actions}>
          {onEdit && (
            <Pressable
              onPress={onEdit}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Text style={styles.edit}>Modifier</Text>
            </Pressable>
          )}
          {onDelete && (
            <Pressable
              onPress={onDelete}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Text style={styles.delete}>Supprimer</Text>
            </Pressable>
          )}
        </View>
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
  link: { color: "#4f46e5" },
  meta: { fontSize: 13, color: "#6B7280" },
  stars: { color: "#B45309", fontSize: 15 },
  comment: { fontSize: 15, color: "#374151" },
  actions: { flexDirection: "row", gap: 16, marginTop: 4 },
  pressed: { opacity: 0.6 },
  edit: { color: "#B45309", fontWeight: "700" },
  delete: { color: "#B91C1C", fontWeight: "700" },
});
