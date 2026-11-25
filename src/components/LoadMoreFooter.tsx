import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  loading: boolean;
  error: string | null;
  onPress: () => void;
};

export function LoadMoreFooter({ loading, error, onPress }: Props) {
  return (
    <View style={styles.container}>
      {error && <Text style={styles.error}>⚠️ {error}</Text>}
      {loading ? (
        <ActivityIndicator color="#4f46e5" />
      ) : (
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>{error ? "Réessayer" : "Charger plus"}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, alignItems: "center", gap: 12 },
  error: { color: "#b91c1c", textAlign: "center" },
  button: {
    backgroundColor: "#4f46e5",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  pressed: { opacity: 0.7 },
  buttonText: { color: "#fff", fontWeight: "600" },
});