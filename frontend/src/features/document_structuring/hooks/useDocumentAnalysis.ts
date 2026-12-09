import { useCallback, useEffect, useRef, useState } from "react";

import {
  analyzeDocument,
  createDocument,
  getNextClassificationBatch,
} from "../../../services/documents";
import type {
  AnalyzeDocumentResponse,
  DocumentResponse,
  NextBatchResponse,
} from "../../../types/document";
import { usePersistentState } from "../../../hooks/usePersistentState";
import { getErrorMessage } from "../../../utils/errors";
import { analysisKey } from "../../workflow/workflowStorage";

const DOCUMENT_LANGUAGE = "ar";
const BATCH_SIZE = 4;

/** What is persisted after a successful analysis. */
interface StoredAnalysis {
  /** The transcript the analysis was made from. */
  transcript: string;
  document: DocumentResponse;
  analysisResult: AnalyzeDocumentResponse;
}

interface UseDocumentAnalysisOptions {
  jobId: string;
  transcript: string;
}

/**
 * Creates a document from a reviewed transcript, runs AI analysis on it,
 * and loads its classification batches.
 *
 * The analysis is persisted per job (the backend has no endpoint to read
 * it back), so a reload restores it and re-fetches the current batch
 * instead of creating a duplicate document. A stored analysis is ignored
 * if the transcript has changed since.
 */
export function useDocumentAnalysis({
  jobId,
  transcript,
}: UseDocumentAnalysisOptions) {
  const [storedAnalysis, setStoredAnalysis] =
    usePersistentState<StoredAnalysis | null>(analysisKey(jobId), null);

  const analysis =
    storedAnalysis?.transcript === transcript ? storedAnalysis : null;

  const [currentBatch, setCurrentBatch] =
    useState<NextBatchResponse | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingBatch, setIsLoadingBatch] = useState(false);

  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);

  const loadBatch = useCallback(async (documentId: string) => {
    setIsLoadingBatch(true);
    setBatchError(null);

    try {
      const batch = await getNextClassificationBatch(documentId);

      setCurrentBatch(batch);
      return batch;
    } catch (error) {
      setBatchError(
        getErrorMessage(error, "Failed to load classification batch.")
      );
      return null;
    } finally {
      setIsLoadingBatch(false);
    }
  }, []);

  // After a reload, restore the batch for the persisted document once.
  const restoredDocumentId = useRef<string | null>(null);
  const persistedDocumentId = analysis?.document.id ?? null;

  useEffect(() => {
    if (
      persistedDocumentId &&
      restoredDocumentId.current === null
    ) {
      restoredDocumentId.current = persistedDocumentId;
      loadBatch(persistedDocumentId);
    }
  }, [persistedDocumentId, loadBatch]);

  /** Returns an error message on failure, or the analysis result on success. */
  const analyze = useCallback(async (): Promise<string | AnalyzeDocumentResponse | null> => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setBatchError(null);
    setStoredAnalysis(null);
    setCurrentBatch(null);

    try {
      const createdDocument = await createDocument({
        job_id: jobId,
        language: DOCUMENT_LANGUAGE,
        reviewed_transcript: transcript,
      });

      const result = await analyzeDocument(createdDocument.id, BATCH_SIZE);

      // Prevent the restore effect from loading the batch a second time.
      restoredDocumentId.current = createdDocument.id;
      setStoredAnalysis({
        transcript,
        document: createdDocument,
        analysisResult: result,
      });

      await loadBatch(createdDocument.id);

      return result;
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Failed to analyze transcript."
      );

      setAnalysisError(message);
      return message;
    } finally {
      setIsAnalyzing(false);
    }
  }, [jobId, transcript, setStoredAnalysis, loadBatch]);

  return {
    document: analysis?.document ?? null,
    analysisResult: analysis?.analysisResult ?? null,
    currentBatch,
    isAnalyzing,
    isLoadingBatch,
    analysisError,
    batchError,
    analyze,
    loadBatch,
  };
}
