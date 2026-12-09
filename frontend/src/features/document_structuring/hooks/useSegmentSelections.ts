import { useCallback } from "react";

import type { SegmentType } from "../../../constants/classification";
import { usePersistentState } from "../../../hooks/usePersistentState";
import { selectionsKey } from "../../workflow/workflowStorage";

export type SegmentSelections = Record<string, SegmentType>;

const EMPTY_SELECTIONS: SegmentSelections = {};

/** Tracks (and persists) the classification picked for each segment. */
export function useSegmentSelections(jobId: string) {
  const [selections, setSelections] = usePersistentState<SegmentSelections>(
    selectionsKey(jobId),
    EMPTY_SELECTIONS
  );

  const select = useCallback(
    (segmentId: string, selectedType: SegmentType) => {
      setSelections((previous) => ({
        ...previous,
        [segmentId]: selectedType,
      }));
    },
    [setSelections]
  );

  const reset = useCallback(
    () => setSelections(EMPTY_SELECTIONS),
    [setSelections]
  );

  return { selections, select, reset };
}
