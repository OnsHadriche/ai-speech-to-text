import { postJson, request } from "./api";
import type {
  AnalyzeDocumentResponse,
  CreateDocumentRequest,
  DocumentResponse,
  NextBatchResponse,
  SubmitBatchClassificationsRequest,
  SubmitBatchClassificationsResponse,
} from "../types/document";

export function createDocument(
  payload: CreateDocumentRequest
): Promise<DocumentResponse> {
  return postJson<DocumentResponse>("/api/documents/", payload);
}

export function analyzeDocument(
  documentId: string,
  batchSize: number = 4
): Promise<AnalyzeDocumentResponse> {
  return request<AnalyzeDocumentResponse>(
    `/api/documents/${documentId}/analyze?batch_size=${batchSize}`,
    { method: "POST" }
  );
}

export function getNextClassificationBatch(
  documentId: string
): Promise<NextBatchResponse> {
  return request<NextBatchResponse>(
    `/api/documents/${documentId}/batches/next`
  );
}

export function submitBatchClassifications(
  documentId: string,
  batchId: string,
  payload: SubmitBatchClassificationsRequest
): Promise<SubmitBatchClassificationsResponse> {
  return postJson<SubmitBatchClassificationsResponse>(
    `/api/documents/${documentId}/batches/${batchId}/classifications`,
    payload
  );
}

export function finalizeDocument(
  documentId: string
): Promise<{ document_id: string; status: string; message: string }> {
  return postJson<{ document_id: string; status: string; message: string }>(
    `/api/documents/${documentId}/finalize`,
    {}
  );
}

export function generateDocument(
  documentId: string
): Promise<{ message: string; document_id: string; file_path: string; file_name: string }> {
  return postJson<{
    message: string;
    document_id: string;
    file_path: string;
    file_name: string;
  }>(`/api/documents/${documentId}/generate`, {});
}

export function downloadDocumentUrl(documentId: string): string {
  return `${import.meta.env.VITE_API_URL ?? "http://localhost:8000"}/api/documents/${documentId}/download`;
}
