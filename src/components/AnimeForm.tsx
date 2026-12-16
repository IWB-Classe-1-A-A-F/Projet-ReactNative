import {
    ActivityIndicator,
    KeyboardTypeOptions,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { ANIME_FORMATS } from "../data/formats";
import { AnimeDraft, DraftErrors } from "../models/anime";

type FieldProps = {
  label: string;
  value: string;
  error?: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  onChangeText: (text: string) => void;
};

function Field({
  label,
  value,
  error,
  placeholder,
  multiline,
  keyboardType,
  onChangeText,
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.multiline, error ? styles.inputError : null]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#6b7280"
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "url" ? "none" : "sentences"}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

type Props = {
  draft: AnimeDraft;
  errors: DraftErrors;
  submitting: boolean;
  submitError: string | null;
  onChange: (patch: Partial<AnimeDraft>) => void;
  onSubmit: () => void;
};

export function AnimeForm({ draft, errors, submitting, submitError, onChange, onSubmit }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Field
        label="Titre *"
        value={draft.title}
        error={errors.title}
        placeholder="Ex. Cowboy Bebop"
        onChangeText={(title) => onChange({ title })}
      />

      <View style={styles.field}>
        <Text style={styles.label}>Format</Text>
        <View style={styles.chips}>
          {ANIME_FORMATS.map((f) => {
            const active = draft.format === f;
            return (
              <Pressable
                key={f}
                onPress={() => onChange({ format: f })}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{f}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Field
        label="Synopsis"
        value={draft.synopsis}
        multiline
        onChangeText={(synopsis) => onChange({ synopsis })}
      />
      <Field
        label="Adresse de l'affiche (URL)"
        value={draft.imageUrl}
        error={errors.imageUrl}
        placeholder="https://…"
        keyboardType="url"
        onChangeText={(imageUrl) => onChange({ imageUrl })}
      />
      <Field
        label="Genres (séparés par des virgules)"
        value={draft.genres}
        placeholder="Action, Aventure"
        onChangeText={(genres) => onChange({ genres })}
      />
      <Field
        label="Nombre d'épisodes"
        value={draft.episodes}
        error={errors.episodes}
        keyboardType="numeric"
        onChangeText={(episodes) => onChange({ episodes })}
      />
      <Field
        label="Note (0 à 10)"
        value={draft.score}
        error={errors.score}
        keyboardType="decimal-pad"
        onChangeText={(score) => onChange({ score })}
      />

      {submitError && <Text style={styles.error}>⚠️ {submitError}</Text>}

      <Pressable
        onPress={onSubmit}
        disabled={submitting}
        style={({ pressed }) => [styles.submit, pressed && styles.pressed]}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>Ajouter l&apos;anime</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16, width: "100%", maxWidth: 640, alignSelf: "center" },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: "600", color: "#111827" },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    color: "#111827",
  },
  multiline: { minHeight: 100, textAlignVertical: "top" },
  inputError: { borderColor: "#b91c1c" },
  error: { color: "#b91c1c", fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
  },
  chipActive: { backgroundColor: "#4f46e5" },
  chipText: { color: "#111827" },
  chipTextActive: { color: "#fff", fontWeight: "600" },
  submit: {
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  pressed: { opacity: 0.7 },
  submitText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});