import { clearByPrefix, writeJson } from "../../utils/storage";

/**
 * Storage keys for workflow progress. Everything is keyed by job id, the
 * same id that appears in the URL.
 */
const WORKFLOW_PREFIX = "workflow:";

/** The reviewed/edited transcript (string). */
export function transcriptKey(jobId: string): string {
  return `${WORKFLOW_PREFIX}${jobId}:transcript`;
}

/** The created document and its analysis result. */
export function analysisKey(jobId: string): string {
  return `${WORKFLOW_PREFIX}${jobId}:analysis`;
}

/** The user's segment classification choices. */
export function selectionsKey(jobId: string): string {
  return `${WORKFLOW_PREFIX}${jobId}:selections`;
}

export function saveTranscript(jobId: string, transcript: string): void {
  writeJson(transcriptKey(jobId), transcript);
}

export function clearWorkflowStorage(): void {
  clearByPrefix(WORKFLOW_PREFIX);
}
