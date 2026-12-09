import { useCallback, useState } from "react";

import { finalizeDocument, generateDocument } from "../../../services/documents";
import { getErrorMessage } from "../../../utils/errors";

interface UseDocumentFinalizationOptions {
  documentId: string | null;
  showToast: (message: string, type?: "success" | "error" | "warning" | "info") => void;
}

export function useDocumentFinalization({
  documentId,
  showToast,
}: UseDocumentFinalizationOptions) {
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState<string | null>("classification_completed");
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const finalizeAndGenerate = useCallback(async () => {
    if (!documentId) return;
    setIsFinalizing(true);
    setError(null);
    try {
      const finalizeResult = await finalizeDocument(documentId);
      setStatus(finalizeResult.status);
      showToast(finalizeResult.message || "Document finalized.", "success");

      setIsGenerating(true);
      const generateResult = await generateDocument(documentId);
      setStatus("generated");
      setDownloadUrl(
        `${import.meta.env.VITE_API_URL ?? "http://localhost:8000"}/api/documents/${documentId}/download`
      );
      showToast(generateResult.message || "DOCX generated.", "success");
    } catch (err) {
      const message = getErrorMessage(err, "Failed to finalize or generate document.");
      setError(message);
      showToast(message, "error");
    } finally {
      setIsFinalizing(false);
      setIsGenerating(false);
    }
  }, [documentId, showToast]);

  return {
    isFinalizing,
    isGenerating,
    status,
    error,
    downloadUrl,
    finalizeAndGenerate,
  };
}