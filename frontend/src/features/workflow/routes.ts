export type WorkflowRoute =
  | { step: "upload" }
  | { step: "transcription" | "structuring"; jobId: string };

export const UPLOAD_PATH = "/";

/** Returns `null` for paths that don't belong to the workflow. */
export function parseRoute(path: string): WorkflowRoute | null {
  const normalizedPath = path.replace(/\/+$/, "") || "/";

  if (normalizedPath === UPLOAD_PATH) {
    return { step: "upload" };
  }

  const match = normalizedPath.match(
    /^\/(transcription|structuring)\/([^/]+)$/
  );

  if (!match) return null;

  return {
    step: match[1] as "transcription" | "structuring",
    jobId: decodeURIComponent(match[2]),
  };
}

export function transcriptionPath(jobId: string): string {
  return `/transcription/${encodeURIComponent(jobId)}`;
}

export function structuringPath(jobId: string): string {
  return `/structuring/${encodeURIComponent(jobId)}`;
}
