import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

type Props =
  | { kind: "loading" }
  | { kind: "error"; message: string; onRetry: () => void }
  | { kind: "empty" };

export function StatusMessage(props: Props) {
  return (
    <View style={styles.container}>
      {props.kind === "loading" && (
        <>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.text}>Chargement…</Text>
        </>
      )}
      {props.kind === "error" && (
        <>
          <Text style={styles.text}>⚠️ {props.message}</Text>
          <Pressable style={styles.button} onPress={props.onRetry}>
            <Text style={styles.buttonText}>Réessayer</Text>
          </Pressable>
        </>
      )}
      {props.kind === "empty" && (
        <Text style={styles.text}>Aucun anime ne correspond à ta recherche.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 32, alignItems: "center", gap: 12 },
  text: { fontSize: 16, color: "#374151", textAlign: "center" },
  button: {
    backgroundColor: "#4f46e5",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
});