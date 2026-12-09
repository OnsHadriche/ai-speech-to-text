export type AudioSourceType = "upload" | "microphone";

export interface JobResponse {
  id: string;
  original_name: string;
  stored_filename: string;
  content_type: string;
  size_byte: number;
  storage_path: string;
  source_type: AudioSourceType;
  duration_seconds: number | null;

  transcript_text: string | null;
  detected_language: string | null;
  language_probability: number | null;
  transcription_segments: Record<string, unknown>[] | null;

  status: string;
  error_message: string | null;

  created_at: string;
  updated_at: string | null;
}
