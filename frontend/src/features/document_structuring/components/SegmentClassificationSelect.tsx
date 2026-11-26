import {
  CLASSIFICATION_OPTIONS,
  type SegmentType,
} from "../../../constants/classification";

interface SegmentClassificationSelectProps {
  segmentId: string;
  value: SegmentType | "";
  onChange: (segmentId: string, selectedType: SegmentType) => void;
  disabled?: boolean;
}

function SegmentClassificationSelect({
  segmentId,
  value,
  onChange,
  disabled = false,
}: SegmentClassificationSelectProps) {
  return (
    <div className="rounded-lg border border-slate-100 p-3">
      <label
        htmlFor={`classification-${segmentId}`}
        className="text-xs font-medium text-slate-500"
      >
        Classification
      </label>

      <select
        id={`classification-${segmentId}`}
        value={value}
        disabled={disabled}
        onChange={(event) =>
          onChange(segmentId, event.target.value as SegmentType)
        }
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="" disabled>
          Select classification
        </option>

        {CLASSIFICATION_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <p className="mt-2 text-xs text-slate-400">
        Review the AI suggestion or choose another classification.
      </p>
    </div>
  );
}

export default SegmentClassificationSelect;