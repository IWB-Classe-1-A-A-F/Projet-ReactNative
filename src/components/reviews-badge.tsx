import { StyleSheet, Text } from "react-native";

import { useReviews } from "@/hooks/use-reviews";

export function ReviewsBadge() {
  const { reviews } = useReviews();
  return <Text style={styles.badge}>★ {reviews.length} avis</Text>;
}

const styles = StyleSheet.create({
  badge: { fontSize: 15, fontWeight: "700", color: "#B45309", marginRight: 12 },
});
