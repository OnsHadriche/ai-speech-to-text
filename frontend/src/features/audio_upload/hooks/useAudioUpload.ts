import { useCallback, useState } from "react";

import { uploadAudio } from "../../../services/jobs";
import type { AudioSourceType, JobResponse } from "../../../types/job";
import { getErrorMessage } from "../../../utils/errors";

interface UseAudioUploadOptions {
  isBackendOnline: boolean | null;
  onSuccess?: (job: JobResponse) => void;
  onError?: (message: string) => void;
}

export function useAudioUpload({
  isBackendOnline,
  onSuccess,
  onError,
}: UseAudioUploadOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [job, setJob] = useState<JobResponse | null>(null);

  const fail = useCallback(
    (message: string) => {
      setError(message);
      onError?.(message);
      return null;
    },
    [onError]
  );

  const upload = useCallback(
    async (file: File, sourceType: AudioSourceType) => {
      if (isBackendOnline !== true) {
        return fail(
          "The backend server is unavailable. Please check that the backend is running."
        );
      }

      try {
        setIsUploading(true);
        setError(null);

        const uploadedJob = await uploadAudio(file, sourceType);

        setJob(uploadedJob);
        onSuccess?.(uploadedJob);

        return uploadedJob;
      } catch (uploadError) {
        return fail(getErrorMessage(uploadError, "Failed to upload audio."));
      } finally {
        setIsUploading(false);
      }
    },
    [isBackendOnline, onSuccess, fail]
  );

  const reset = useCallback(() => {
    setJob(null);
    setError(null);
    setIsUploading(false);
  }, []);

  return {
    upload,
    job,
    error,
    isUploading,
    reset,
  };
}
