import { useEffect } from "react";

import { useBatchSubmission } from "../hooks/useBatchSubmission";
import { useDocumentFinalization } from "../hooks/useDocumentFinalization";

import type { ToastType } from "../../../hooks/useToast";
import { usePersistentState } from "../../../hooks/usePersistentState";
import { transcriptKey } from "../../workflow/workflowStorage";
import { useDocumentAnalysis } from "../hooks/useDocumentAnalysis";
import { useSegmentSelections } from "../hooks/useSegmentSelections";

import Button from "../../../components/ui/Button";
import StructuringHeader from "./StructuringHeader";
import TranscriptPreview from "./TranscriptPreview";
import AnalysisPrompt from "./AnalysisPrompt";
import BatchLoadingState from "./BatchLoadingState";
import BatchErrorState from "./BatchErrorState";
import SegmentReviewSection from "./SegmentReviewSection";

interface StructuringStepProps {
  jobId: string;
  onBack: () => void;
  /** Called when no reviewed transcript is stored for this job. */
  onTranscriptMissing: () => void;
  showToast: (message: string, type?: ToastType) => void;
}

/**
 * The AI structuring step. Its progress (analysis, segment choices) is
 * persisted per job, so it survives reloads. Expects to be keyed by `jobId`.
 */
export default function StructuringStep({
  jobId,
  onBack,
  onTranscriptMissing,
  showToast,
}: StructuringStepProps) {
  const [storedTranscript] = usePersistentState<string | null>(
    transcriptKey(jobId),
    null
  );
  const transcript = storedTranscript ?? "";
  const isTranscriptMissing = storedTranscript === null;

  useEffect(() => {
    if (isTranscriptMissing) onTranscriptMissing();
  }, [isTranscriptMissing, onTranscriptMissing]);

  useEffect(() => {
    showToast("Transcript received successfully. Your reviewed transcript is ready for AI analysis.", "success");
  }, [jobId]); // eslint-disable-line react-hooks/exhaustive-deps

  const {
    document,
    analysisResult,
    currentBatch,
    isAnalyzing,
    isLoadingBatch,
    analysisError,
    batchError,
    analyze,
    loadBatch,
  } = useDocumentAnalysis({ jobId, transcript });

  const {
    selections,
    select: selectSegmentType,
    reset: resetSelections,
  } = useSegmentSelections(jobId);

  const { isSubmitting, canSubmit, unclassifiedCount, submit } =
    useBatchSubmission({
      documentId: document?.id ?? null,
      currentBatch,
      selections,
      onAfterSubmit: () => {
        resetSelections();
        if (document) loadBatch(document.id);
      },
      showToast,
    });

  const {
    isFinalizing,
    isGenerating,
    status: finalizationStatus,
    downloadUrl,
    finalizeAndGenerate,
  } = useDocumentFinalization({
    documentId: document?.id ?? null,
    showToast,
  });


  if (isTranscriptMissing) return null;

  async function handleAnalyze() {
    if (!transcript.trim()) {
      showToast("The transcript is empty.", "warning");
      return;
    }

    resetSelections();

    const result = await analyze();

    if (typeof result === "string" && result) {
      showToast(result, "error");
    } else if (result && typeof result === "object") {
      showToast(
        `Analysis completed: ${result.total_segments} segments analyzed · ${result.total_batches} batches created`,
        "success"
      );
    } else {
      showToast("AI analysis completed successfully.", "success");
    }
  }

  function handleRetryBatch() {
    if (!document) {
      showToast("Document not found.", "error");
      return;
    }

    loadBatch(document.id);
  }

  return (
    <section className="space-y-5">
      <StructuringHeader isBackDisabled={isAnalyzing} onBack={onBack} />


      <TranscriptPreview transcript={transcript} />

      <div className="space-y-4">
        {!analysisResult && (
          <AnalysisPrompt
            error={analysisError}
            isAnalyzing={isAnalyzing}
            onAnalyze={handleAnalyze}
          />
        )}

        {analysisResult && (
          <>
            {isLoadingBatch && <BatchLoadingState />}

            {batchError && (
              <BatchErrorState error={batchError} onRetry={handleRetryBatch} />
            )}

            {currentBatch && !isLoadingBatch && currentBatch.batch && (
              <>
                <SegmentReviewSection
                  batch={currentBatch}
                  selections={selections}
                  onSelectionChange={selectSegmentType}
                />

                {currentBatch.segments.length > 0 && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-sm text-slate-600">
                      {unclassifiedCount > 0
                        ? `${unclassifiedCount} segment(s) still need a classification.`
                        : "All segments are classified."}
                    </p>

                    <Button
                      loading={isSubmitting}
                      disabled={!canSubmit}
                      onClick={submit}
                    >
                      Submit classifications
                    </Button>
                  </div>
                )}
              </>
            )}

            {currentBatch && !isLoadingBatch && !currentBatch.batch && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-4">
                <div>
                  <h3 className="font-semibold text-emerald-900">
                    All batches completed
                  </h3>
                  <p className="mt-2 text-sm text-emerald-700">
                    {currentBatch.message ||
                      "Every segment has been classified. You can finalize the document."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    loading={isFinalizing || isGenerating}
                    disabled={
                      isFinalizing ||
                      isGenerating ||
                      finalizationStatus !== "classification_completed"
                    }
                    onClick={finalizeAndGenerate}
                  >
                    Finalize &amp; Generate DOCX
                  </Button>
                </div>

                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    className="inline-block text-sm font-medium text-violet-700 underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download generated DOCX
                  </a>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
