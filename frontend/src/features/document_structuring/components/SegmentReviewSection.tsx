import type { SegmentType } from "../../../constants/classification";
import type { NextBatchResponse } from "../../../types/document";
import type { SegmentSelections } from "../hooks/useSegmentSelections";

import EmptyBatchState from "./EmptyBatchState";
import SegmentCard from "./SegmentCard";
import SegmentReviewHeader from "./SegmentReviewHeader";

interface SegmentReviewSectionProps {
  batch: NextBatchResponse;
  selections: SegmentSelections;
  onSelectionChange: (segmentId: string, selectedType: SegmentType) => void;
}

export default function SegmentReviewSection({
  batch,
  selections,
  onSelectionChange,
}: SegmentReviewSectionProps) {
  return (
    <div className="space-y-4">
      <SegmentReviewHeader currentBatch={batch} />

      {!batch.batch && <EmptyBatchState />}

      {batch.segments.length > 0 && (
        <div className="space-y-4">
          {batch.segments.map((segment) => (
            <SegmentCard
              key={segment.id}
              segment={segment}
              selectedType={selections[segment.id]}
              onClassificationChange={onSelectionChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
