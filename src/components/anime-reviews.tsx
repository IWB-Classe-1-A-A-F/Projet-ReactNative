import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { ReviewCard } from "@/components/review-card";
import { ReviewForm } from "@/components/review-form";
import { StatusMessage } from "@/components/StatusMessage";
import { useAuth } from "@/hooks/use-auth";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useReviews } from "@/hooks/use-reviews";
import {
  averageScore,
  MAX_SCORE,
  Review,
  ReviewedAnime,
  ReviewInput,
} from "@/models/review";
import { fetchAnimeReviews, removeReview } from "@/services/review-service";
import { confirmDestructive } from "@/utils/confirm";

type AnimeReviewsProps = { anime: ReviewedAnime };

// Avis de tous les utilisateurs sur un anime, avec le CRUD de l'avis de l'utilisateur connecté
// et la suppression de n'importe quel avis pour un admin
export function AnimeReviews({ anime }: AnimeReviewsProps) {
  const { user } = useAuth();
  const isAdmin = useIsAdmin();
  const { add, update, remove } = useReviews();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      fetchAnimeReviews(anime.id)
        .then((data) => {
          setReviews(data);
          setLoadError(false);
        })
        .catch(() => setLoadError(true)),
    [anime.id],
  );

  useEffect(() => {
    load();
  }, [load]);

  if (reviews === null) {
    return loadError ? (
      <StatusMessage kind="error" message="Avis indisponibles." onRetry={load} />
    ) : (
      <StatusMessage kind="loading" />
    );
  }

  const mine = reviews.find((review) => review.userId === user?.uid);
  const others = reviews.filter((review) => review !== mine);

  const save = async (input: ReviewInput) => {
    if (mine) {
      await update(mine.id, input);
    } else {
      await add(anime, input);
    }
    setEditing(false);
    await load();
  };

  const removeMine = async () => {
    if (!mine) return;
    const ok = await confirmDestructive(
      "Supprimer mon avis ?",
      "Ton avis sera supprimé définitivement.",
    );
    if (!ok) return;
    try {
      setError("");
      await remove(mine.id); // passe par le contexte pour mettre à jour le badge « n avis »
      await load();
    } catch {
      setError("Échec de la suppression.");
    }
  };

  // Admin : supprime l'avis d'un autre utilisateur (autorisé par les règles Firestore)
  const removeOther = async (review: Review) => {
    const ok = await confirmDestructive(
      "Supprimer cet avis ?",
      `L'avis de ${review.author} sera supprimé définitivement.`,
    );
    if (!ok) return;
    try {
      setError("");
      await removeReview(review.id);
      await load();
    } catch {
      setError("Échec de la suppression.");
    }
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        Avis
        {reviews.length > 0 &&
          ` · ★ ${averageScore(reviews)}/${MAX_SCORE} (${reviews.length})`}
      </Text>

      {mine && !editing ? (
        <ReviewCard
          review={mine}
          heading="Mon avis"
          onEdit={() => setEditing(true)}
          onDelete={removeMine}
        />
      ) : (
        <ReviewForm
          key={mine?.id ?? "new"}
          initial={mine ?? null}
          onSubmit={save}
          onCancel={() => setEditing(false)}
        />
      )}
      {error !== "" && <Text style={styles.error}>{error}</Text>}

      {others.map((review) => (
        <ReviewCard
          key={review.id}
          review={review}
          heading={review.author}
          onDelete={isAdmin ? () => removeOther(review) : undefined}
        />
      ))}
      {reviews.length === 0 && (
        <Text style={styles.empty}>Personne n&apos;a encore donné son avis.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 16, gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  error: { color: "#B91C1C" },
  empty: { fontSize: 14, color: "#6B7280" },
});