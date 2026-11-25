import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { AuthProvider } from "@/context/auth-context";
import { useAuth } from "@/hooks/use-auth";

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
    return (
        <AuthProvider>
            <RootStack />
        </AuthProvider>
    );
}

function RootStack() {
    const { user, initializing } = useAuth(); // ✅ ici on est bien dans le Provider

    if (initializing) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#0B7A70" />
            </View>
        );
    }

    return (
        <Stack screenOptions={{ headerTransparent: false }}>
            <Stack.Protected guard={user !== null}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Séjours" }} />
                <Stack.Screen name="anime/[id]" options={{ title: "Détail" }} />
            </Stack.Protected>
            <Stack.Protected guard={user === null}>
                <Stack.Screen name="(auth)/sign-in" options={{ title: "Connexion" }} />
                <Stack.Screen name="(auth)/sign-up" options={{ title: "Inscription" }} />
            </Stack.Protected>
        </Stack>
    );
}