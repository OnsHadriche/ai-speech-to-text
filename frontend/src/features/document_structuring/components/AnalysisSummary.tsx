import { CheckCircle2 } from "lucide-react";

import Button from "../../../components/ui/Button";
import type { AnalyzeDocumentResponse } from "../../../types/document";

interface AnalysisSummaryProps {
  result: AnalyzeDocumentResponse;
  onViewDetails: () => void;
}

export default function AnalysisSummary({
  result,
  onViewDetails,
}: AnalysisSummaryProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 size={20} />
        </div>

        <div>
          <h3 className="font-semibold text-emerald-900">
            Analysis completed
          </h3>

          <p className="mt-1 text-sm text-emerald-700">
            {result.total_segments} segments analyzed ·{" "}
            {result.total_batches} batches created
          </p>
        </div>
      </div>

      <Button variant="secondary" onClick={onViewDetails}>
        View Details
      </Button>
    </div>
  );
}
