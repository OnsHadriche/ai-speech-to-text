import type { SegmentType } from "../constants/classification";

export interface CreateDocumentRequest {
  job_id: string;
  language: string;
  reviewed_transcript: string;
}

export interface DocumentResponse {
  id: string;
  job_id: string;
  title: string | null;
  subject: string | null;
  topic: string | null;
  document_type: string | null;
  language: string;
  status: string;
  created_at: string;
  updated_at: string | null;
}

export interface ClassificationBatch {
  id: string;
  batch_number: number;
  status: string;
}

export interface AnalyzeDocumentResponse {
  message: string;
  document: Pick<
    DocumentResponse,
    | "id"
    | "title"
    | "subject"
    | "topic"
    | "document_type"
    | "language"
    | "status"
  >;
  total_segments: number;
  total_batches: number;
  batches: ClassificationBatch[];
}

export interface ReviewSegment {
  id: string;
  position: number;
  original_text: string;
  suggested_type: SegmentType | null;
  suggestion_confidence: number | null;
  suggestion_reason: string | null;
  selected_type: SegmentType | null;
  classification_status: string;
}

export interface NextBatchResponse {
  document_id: string;
  status: string;
  message?: string;
  batch: ClassificationBatch | null;
  total_segments: number;
  segments: ReviewSegment[];
}

export interface ClassificationSubmission {
  segment_id: string;
  selected_type: SegmentType;
  comment?: string | null;
}

export interface SubmitBatchClassificationsRequest {
  classifications: ClassificationSubmission[];
}

export interface SubmitBatchClassificationsResponse {
  message: string;
  document_id: string;
  batch: ClassificationBatch;
  submitted_count: number;
  confirmed_count: number;
  classifications: {
    segment_id: string;
    selected_type: SegmentType;
    classification_source: string;
    classification_status: string;
  }[];
  next_batch_index: number;
}
