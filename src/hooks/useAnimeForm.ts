import { useState } from "react";
import { Anime, AnimeDraft, DraftErrors, EMPTY_DRAFT, validateDraft } from "../models/anime";
import { createCustomAnime } from "../services/customAnimeService";

export function useAnimeForm() {
  const [draft, setDraft] = useState<AnimeDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<Anime | null>(null);

  const updateDraft = (patch: Partial<AnimeDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    // l'erreur d'un champ disparaît dès qu'on le modifie
    setErrors((prev) => {
      const next = { ...prev };
      for (const field of Object.keys(patch) as (keyof AnimeDraft)[]) {
        delete next[field];
      }
      return next;
    });
  };

  const submit = async () => {
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      setCreated(await createCustomAnime(draft));
    } catch (e: unknown) {
      setSubmitError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setDraft(EMPTY_DRAFT);
    setErrors({});
    setSubmitError(null);
    setCreated(null);
  };

  return { draft, errors, submitting, submitError, created, updateDraft, submit, reset };
}