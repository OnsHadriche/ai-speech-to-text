import type { ReactNode } from "react";

import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import type { AnalyzeDocumentResponse } from "../../../types/document";
import { humanize } from "../../../utils/format";

const NOT_DETECTED = "Not detected";

function StatTile({
  label,
  children,
  valueClassName = "text-2xl",
}: {
  label: string;
  children: ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>

      <p className={`mt-2 font-semibold text-slate-900 ${valueClassName}`}>
        {children}
      </p>
    </div>
  );
}

function DetailField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="text-slate-500">{label}</p>
      {children}
    </div>
  );
}

interface AnalysisDetailsModalProps {
  result: AnalyzeDocumentResponse;
  documentId: string | undefined;
  onClose: () => void;
}

export default function AnalysisDetailsModal({
  result,
  documentId,
  onClose,
}: AnalysisDetailsModalProps) {
  const { document } = result;

  return (
    <Modal
      title="Analysis Details"
      description="Details about your analyzed document."
      closeLabel="Close analysis details"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatTile label="Total Segments">{result.total_segments}</StatTile>

        <StatTile label="Classification Batches">
          {result.total_batches}
        </StatTile>

        <StatTile label="Document Type" valueClassName="text-sm capitalize">
          {document.document_type || NOT_DETECTED}
        </StatTile>
      </div>

      {/* Document information */}
      <div className="rounded-xl border border-slate-200 p-4">
        <h3 className="font-medium text-slate-900">Document Information</h3>

        <div className="mt-4 space-y-3 text-sm">
          <DetailField label="Document ID">
            <p className="mt-1 break-all font-medium text-slate-900">
              {documentId ?? "—"}
            </p>
          </DetailField>

          <DetailField label="Title">
            <p className="mt-1 font-medium text-slate-900">
              {document.title || NOT_DETECTED}
            </p>
          </DetailField>

          <DetailField label="Subject">
            <p className="mt-1 font-medium text-slate-900">
              {document.subject || NOT_DETECTED}
            </p>
          </DetailField>

          <DetailField label="Topic">
            <p className="mt-1 font-medium text-slate-900">
              {document.topic || NOT_DETECTED}
            </p>
          </DetailField>

          <DetailField label="Status">
            <span className="mt-1 inline-flex rounded-full bg-violet-100 px-3 py-1 text-xs font-medium capitalize text-violet-700">
              {humanize(document.status)}
            </span>
          </DetailField>
        </div>
      </div>

      {/* Batch information */}
      <div className="rounded-xl border border-slate-200 p-4">
        <h3 className="font-medium text-slate-900">Classification Batches</h3>

        <div className="mt-3 space-y-2">
          {result.batches.map((batch) => (
            <div
              key={batch.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
            >
              <span className="text-sm font-medium text-slate-700">
                Batch {batch.batch_number}
              </span>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs capitalize text-slate-600">
                {humanize(batch.status)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
