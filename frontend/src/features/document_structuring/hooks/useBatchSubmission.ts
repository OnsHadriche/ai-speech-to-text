import { useCallback, useMemo, useState } from "react";

import { submitBatchClassifications } from "../../../services/documents";
import type {
  NextBatchResponse,
} from "../../../types/document";
import { getErrorMessage } from "../../../utils/errors";
import type { SegmentSelections } from "./useSegmentSelections";
import type { SegmentType } from "../../../constants/classification";

interface UseBatchSubmissionOptions {
  documentId: string | null;
  currentBatch: NextBatchResponse | null;
  selections: SegmentSelections;
  onAfterSubmit: () => void;
  showToast: (message: string, type?: "success" | "error" | "warning" | "info") => void;
}

export function useBatchSubmission({
  documentId,
  currentBatch,
  selections,
  onAfterSubmit,
  showToast,
}: UseBatchSubmissionOptions) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const batch = currentBatch?.batch ?? null;
  const segments = useMemo(
    () => currentBatch?.segments ?? [],
    [currentBatch]
  );

  const resolvedTypes = useMemo<Record<string, SegmentType | undefined>>(() => {
    const result: Record<string, SegmentType | undefined> = {};
    for (const segment of segments) {
      result[segment.id] =
        selections[segment.id] ??
        (segment.selected_type as SegmentType | null) ??
        (segment.suggested_type as SegmentType | null) ??
        undefined;
    }
    return result;
  }, [segments, selections]);

  const unclassifiedCount = useMemo(
    () => segments.filter((segment) => !resolvedTypes[segment.id]).length,
    [segments, resolvedTypes]
  );

  const canSubmit =
    !!documentId &&
    !!batch &&
    segments.length > 0 &&
    unclassifiedCount === 0 &&
    !isSubmitting;

  const submit = useCallback(async () => {
    if (!documentId || !batch) return;
    if (unclassifiedCount > 0) {
      showToast(
        `Please classify all segments before submitting (${unclassifiedCount} remaining).`,
        "warning"
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const classifications = segments.map((segment) => ({
      segment_id: segment.id,
      selected_type: resolvedTypes[segment.id] as SegmentType,
    }));

    try {
      await submitBatchClassifications(documentId, batch.id, {
        classifications,
      });
      showToast("Batch submitted successfully.", "success");
      onAfterSubmit();
    } catch (error) {
      const message = getErrorMessage(error, "Failed to submit batch.");
      setSubmitError(message);
      showToast(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  }, [
    documentId,
    batch,
    segments,
    resolvedTypes,
    unclassifiedCount,
    showToast,
    onAfterSubmit,
  ]);

  return {
    isSubmitting,
    submitError,
    canSubmit,
    unclassifiedCount,
    submit,
  };
}