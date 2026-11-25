import { ANIME_FORMATS } from "@/data/formats";
import { AnimeFilters } from "@/models/anime";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Props = {
  filters: AnimeFilters;
  onChange: (patch: Partial<AnimeFilters>) => void;
};

export function FilterBar({ filters, onChange }: Props) {
  const options = ["all", ...ANIME_FORMATS] as const;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Rechercher un anime…"
        placeholderTextColor="#6b7280"
        value={filters.query}
        onChangeText={(query) => onChange({ query })}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {options.map((f) => {
          const active = filters.format === f;
          return (
            <Pressable
              key={f}
              onPress={() => onChange({ format: f })}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {f === "all" ? "Tous" : f}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, gap: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    color: "#111827",
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
    marginRight: 8,
  },
  chipActive: { backgroundColor: "#4f46e5" },
  chipText: { color: "#111827" },
  chipTextActive: { color: "#fff", fontWeight: "600" },
});
