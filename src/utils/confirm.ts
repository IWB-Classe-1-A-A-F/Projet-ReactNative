import { Alert, Platform } from "react-native";

// Demande une confirmation avant une action destructive ; résout true si l'utilisateur accepte
export function confirmDestructive(
  title: string,
  message: string,
  confirmLabel = "Supprimer",
): Promise<boolean> {
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: "Annuler", style: "cancel", onPress: () => resolve(false) },
        { text: confirmLabel, style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}