import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

const ACTIVE = "#0B7A70";
const INACTIVE = "#8C90B4";

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: ACTIVE,
                tabBarInactiveTintColor: INACTIVE,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Accueil",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="bookmark-outline"
                            size={size}
                            color={typeof color === "string" ? color : "#000"}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="watchlist"
                options={{
                    title: "Watchlist",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="list"
                            size={size}
                            color={typeof color === "string" ? color : "#000"}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="reviews"
                options={{
                    title: "Mes avis",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="star-outline"
                            size={size}
                            color={typeof color === "string" ? color : "#000"}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="account"
                options={{
                    title: "Compte",
                    tabBarIcon: ({ focused, size }) => (
                        <Ionicons
                            name="person-outline"
                            size={size}
                            color={focused ? ACTIVE : INACTIVE}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
