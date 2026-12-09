export const JOB_STATUS = {
  AUDIO_PROCESSED: "audio_processed",
  TRANSCRIBING: "transcribing",
  TRANSCRIBED: "transcribed",
  TRANSCRIPTION_FAILED: "transcription_failed",
  FAILED_PERMANENTLY: "failed_permanently",
} as const;

export function isJobProcessing(status: string | undefined): boolean {
  return (
    status === JOB_STATUS.AUDIO_PROCESSED ||
    status === JOB_STATUS.TRANSCRIBING
  );
}

export function isJobCompleted(status: string | undefined): boolean {
  return status === JOB_STATUS.TRANSCRIBED;
}

export function isJobFailed(status: string | undefined): boolean {
  return (
    status === JOB_STATUS.TRANSCRIPTION_FAILED ||
    status === JOB_STATUS.FAILED_PERMANENTLY
  );
}

export function isJobFinished(status: string | undefined): boolean {
  return isJobCompleted(status) || isJobFailed(status);
}
