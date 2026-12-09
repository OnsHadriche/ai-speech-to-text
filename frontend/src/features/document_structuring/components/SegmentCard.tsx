import type { ReviewSegment } from "../../../types/document";
import type { SegmentType } from "../../../constants/classification";
import { humanize } from "../../../utils/format";

import AIConfidence from "./AIConfidence";
import SegmentClassificationSelect from "./SegmentClassificationSelect";

interface SegmentCardProps {
  segment: ReviewSegment;
  selectedType?: SegmentType;
  onClassificationChange: (
    segmentId: string,
    selectedType: SegmentType
  ) => void;
}

function SegmentCard({
  segment,
  selectedType,
  onClassificationChange,
}: SegmentCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Segment header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-sm font-semibold text-violet-700">
            {segment.position}
          </span>

          <div>
            <p className="text-sm font-medium text-slate-900">
              Segment {segment.position}
            </p>

            <p className="text-xs capitalize text-slate-500">
              {humanize(segment.classification_status)}
            </p>
          </div>
        </div>

        {segment.suggested_type && (
          <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-medium text-violet-700">
            AI:{" "}
            {humanize(segment.suggested_type)}
          </span>
        )}
      </div>

      {/* Segment content */}
      <div className="space-y-4 p-4">
        {/* Original text */}
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            Segment Content
          </p>

          <div
            className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm leading-8 text-slate-800"
            dir="auto"
          >
            {segment.original_text}
          </div>
        </div>

        {/* Confidence and classification */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AIConfidence
            confidence={segment.suggestion_confidence}
          />

          <SegmentClassificationSelect
            segmentId={segment.id}
            value={
              selectedType ??
              segment.selected_type ??
              segment.suggested_type ??
              ""
            }
            onChange={onClassificationChange}
          />
        </div>

        {/* AI reasoning */}
        {segment.suggestion_reason && (
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
            <p className="text-xs font-medium text-blue-800">
              AI Reasoning
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-700">
              {segment.suggestion_reason}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SegmentCard;