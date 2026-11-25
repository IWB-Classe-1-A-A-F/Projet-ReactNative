import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import {
  isValidReview,
  KIND_LABELS,
  MAX_COMMENT,
  MAX_SCORE,
  Review,
  ReviewInput,
  ReviewKind,
} from "@/models/review";

type ReviewFormProps = {
  initial: Review | null;
  onSubmit: (input: ReviewInput) => Promise<void>;
  onCancel: () => void;
};

const KINDS: ReviewKind[] = ["anime", "manga"];
const SCORES = Array.from({ length: MAX_SCORE }, (_, i) => i + 1);

export function ReviewForm({ initial, onSubmit, onCancel }: ReviewFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [kind, setKind] = useState<ReviewKind>(initial?.kind ?? "anime");
  const [score, setScore] = useState(initial?.score ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [message, setMessage] = useState("");

  const submit = async () => {
    const input: ReviewInput = {
      title: title.trim(),
      kind,
      score,
      comment: comment.trim(),
      ...(initial?.animeId !== undefined && { animeId: initial.animeId }),
    };
    if (!isValidReview(input)) {
      setMessage("Titre et note obligatoires.");
      return;
    }
    try {
      await onSubmit(input);
      if (!initial) {
        setTitle("");
        setScore(0);
        setComment("");
      }
      setMessage("");
    } catch {
      setMessage("Échec de l'enregistrement.");
    }
  };

  return (
    <View style={styles.box}>
      <Text style={styles.label}>
        {initial ? "Modifier l'avis" : "Nouvel avis"}
      </Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Titre"
        maxLength={200}
        style={styles.input}
      />
      <View style={styles.row}>
        {KINDS.map((k) => (
          <Pressable
            key={k}
            onPress={() => setKind(k)}
            style={[styles.chip, kind === k && styles.chipActive]}
          >
            <Text style={kind === k ? styles.chipLabelActive : undefined}>
              {KIND_LABELS[k]}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        {SCORES.map((s) => (
          <Pressable key={s} onPress={() => setScore(s)} hitSlop={6}>
            <Text style={styles.star}>{s <= score ? "★" : "☆"}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="Mon avis…"
        multiline
        maxLength={MAX_COMMENT}
        style={[styles.input, styles.comment]}
      />
      <View style={styles.row}>
        <Pressable
          onPress={submit}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Enregistrer</Text>
        </Pressable>
        {initial && (
          <Pressable onPress={onCancel} style={styles.cancel}>
            <Text style={styles.cancelLabel}>Annuler</Text>
          </Pressable>
        )}
      </View>
      {message !== "" && <Text style={styles.error}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8, marginBottom: 16 },
  label: { fontSize: 17, fontWeight: "700", color: "#111827" },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
  },
  comment: { minHeight: 80, textAlignVertical: "top" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipActive: { backgroundColor: "#B45309", borderColor: "#B45309" },
  chipLabelActive: { color: "#FFFFFF", fontWeight: "700" },
  star: { fontSize: 28, color: "#B45309" },
  button: {
    backgroundColor: "#B45309",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.7 },
  buttonLabel: { color: "#FFFFFF", fontWeight: "700" },
  cancel: { paddingVertical: 10, paddingHorizontal: 8 },
  cancelLabel: { color: "#6B7280", fontWeight: "700" },
  error: { color: "#B91C1C" },
});
