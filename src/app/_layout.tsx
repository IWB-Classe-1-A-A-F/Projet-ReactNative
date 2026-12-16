import { AuthProvider } from "@/context/auth-context";
import { ReviewsProvider } from "@/context/reviews-context";
import { useAuth } from "@/hooks/use-auth";
import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export const unstable_settings = { anchor: "(tabs)" };


export default function RootLayout() {
    return (
        <AuthProvider>
            <ReviewsProvider>
                <RootStack />
            </ReviewsProvider>
        </AuthProvider>
    );
}

function RootStack() {
    const { user, initializing } = useAuth();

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