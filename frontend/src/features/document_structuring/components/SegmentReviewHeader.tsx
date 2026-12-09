import type { NextBatchResponse } from "../../../types/document";

interface SegmentReviewHeaderProps {
  currentBatch: NextBatchResponse;
}

function SegmentReviewHeader({
  currentBatch,
}: SegmentReviewHeaderProps) {
  return (
    <div className="rounded-xl border border-violet-200 bg-violet-50 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-violet-900">
            Segment Review
          </h3>

          <p className="mt-1 text-sm text-violet-700">
            Review the AI suggestions for each segment.
          </p>
        </div>

        {currentBatch.batch && (
          <span className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-violet-700">
            Batch {currentBatch.batch.batch_number}
          </span>
        )}
      </div>

      {currentBatch.batch && (
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="rounded-lg bg-white px-3 py-2 text-sm text-slate-700">
            {currentBatch.segments.length} segments
          </span>

          <span className="rounded-lg bg-white px-3 py-2 text-sm text-slate-700">
            Status: {currentBatch.batch.status}
          </span>
        </div>
      )}
    </div>
  );
}

export default SegmentReviewHeader;