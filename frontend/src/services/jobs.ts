import { request } from "./api";
import type { AudioSourceType, JobResponse } from "../types/job";

export function uploadAudio(
  file: File,
  sourceType: AudioSourceType
): Promise<JobResponse> {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("source_type", sourceType);

  return request<JobResponse>("/api/jobs/upload", {
    method: "POST",
    body: formData,
  });
}

export function getJob(jobId: string): Promise<JobResponse> {
  return request<JobResponse>(`/api/jobs/${jobId}`);
}
