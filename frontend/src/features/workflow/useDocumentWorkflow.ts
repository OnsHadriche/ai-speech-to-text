import { useCallback, useEffect, useState } from "react";

import type { AudioSourceType, JobResponse } from "../../types/job";
import type { ToastType } from "../../hooks/useToast";
import { useLocationPath } from "../../hooks/useLocationPath";
import { useAudioUpload } from "../audio_upload/hooks/useAudioUpload";
import {
  clearPendingAudio,
  loadPendingAudio,
  savePendingAudio,
} from "../audio_upload/services/pendingAudioStore";
import {
  parseRoute,
  structuringPath,
  transcriptionPath,
  UPLOAD_PATH,
} from "./routes";
import { clearWorkflowStorage, saveTranscript } from "./workflowStorage";

interface UseDocumentWorkflowOptions {
  isBackendOnline: boolean | null;
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
}

/**
 * Workflow-level state. The current step and job come from the URL, so a
 * page reload lands on the same step. Each step restores its own data
 * from storage (see `workflowStorage.ts`).
 */
export function useDocumentWorkflow({
  isBackendOnline,
  showToast,
  hideToast,
}: UseDocumentWorkflowOptions) {
  const { path, navigate } = useLocationPath();
  const route = parseRoute(path);
  const jobId = route && route.step !== "upload" ? route.jobId : null;

  const [selectedAudio, setSelectedAudio] = useState<File | null>(null);
  const [sourceType, setSourceType] = useState<AudioSourceType>("upload");
  const [isRestoringAudio, setIsRestoringAudio] = useState(true);

  // Changing this key remounts AudioInput, which clears its state.
  const [audioInputKey, setAudioInputKey] = useState(0);

  // Unknown paths are the only case that redirects automatically.
  const isUnknownRoute = route === null;

  useEffect(() => {
    if (isUnknownRoute) navigate(UPLOAD_PATH, { replace: true });
  }, [isUnknownRoute, navigate]);

  // Restore audio that was selected but not uploaded before a reload.
  useEffect(() => {
    let isActive = true;

    loadPendingAudio().then((pendingAudio) => {
      if (!isActive) return;

      if (pendingAudio) {
        setSelectedAudio(pendingAudio.file);
        setSourceType(pendingAudio.sourceType);
      }

      setIsRestoringAudio(false);
    });

    return () => {
      isActive = false;
    };
  }, []);

  const handleUploadSuccess = useCallback(
    (uploadedJob: JobResponse) => {
      showToast("Audio uploaded successfully.", "success");

      // The audio now lives on the backend.
      clearPendingAudio();
      navigate(transcriptionPath(uploadedJob.id));
    },
    [showToast, navigate]
  );

  const {
    upload,
    job: uploadedJob,
    error: uploadError,
    isUploading,
    reset: resetUpload,
  } = useAudioUpload({ isBackendOnline, onSuccess: handleUploadSuccess });

  const selectAudio = useCallback(
    (file: File | null, selectedSourceType: AudioSourceType) => {
      setSelectedAudio(file);
      setSourceType(selectedSourceType);

      if (file) {
        savePendingAudio(file, selectedSourceType);
      } else {
        clearPendingAudio();
      }

      resetUpload();
      hideToast();
    },
    [resetUpload, hideToast]
  );

  const uploadSelectedAudio = useCallback(async () => {
    if (!selectedAudio) {
      showToast("Please select or record an audio file first.", "warning");
      return;
    }

    await upload(selectedAudio, sourceType);
  }, [selectedAudio, sourceType, upload, showToast]);

  const continueToStructuring = useCallback(
    (reviewedTranscript: string) => {
      if (!jobId) return;

      saveTranscript(jobId, reviewedTranscript);
      navigate(structuringPath(jobId));
    },
    [jobId, navigate]
  );

  const backToTranscription = useCallback(() => {
    if (jobId) navigate(transcriptionPath(jobId));
  }, [jobId, navigate]);

  /** Used when structuring has no stored transcript (e.g. storage cleared). */
  const redirectToTranscription = useCallback(() => {
    if (jobId) navigate(transcriptionPath(jobId), { replace: true });
  }, [jobId, navigate]);

  const startNewDocument = useCallback(() => {
    clearWorkflowStorage();
    clearPendingAudio();

    setSelectedAudio(null);
    setSourceType("upload");

    resetUpload();
    hideToast();

    setAudioInputKey((previousKey) => previousKey + 1);
    navigate(UPLOAD_PATH);
  }, [resetUpload, hideToast, navigate]);

  return {
    jobId,
    // The upload response, while it still matches the job in the URL.
    initialJob: uploadedJob?.id === jobId ? uploadedJob : null,

    selectedAudio,
    sourceType,
    isRestoringAudio,
    audioInputKey,
    uploadError,
    isUploading,
    canUpload: Boolean(selectedAudio) && isBackendOnline === true,

    isUploadPhase: route?.step === "upload",
    isTranscriptionPhase: route?.step === "transcription",
    isStructuringPhase: route?.step === "structuring",

    selectAudio,
    uploadSelectedAudio,
    continueToStructuring,
    backToTranscription,
    startNewDocument,
    redirectToTranscription,
  };
}
