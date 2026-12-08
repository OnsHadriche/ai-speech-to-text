interface AIConfidenceProps {
  confidence: number | null | undefined;
}

function AIConfidence({ confidence }: AIConfidenceProps) {
  if (confidence === null || confidence === undefined) {
    return null;
  }

  const percentage = Math.round(confidence * 100);

  const progressWidth = Math.max(
    0,
    Math.min(100, confidence * 100)
  );

  return (
    <div className="rounded-lg border border-slate-100 p-3">
      <p className="text-xs text-slate-500">
        AI Confidence
      </p>

      <p className="mt-1 font-semibold text-slate-900">
        {percentage}%
      </p>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-violet-500"
          style={{ width: `${progressWidth}%` }}
        />
      </div>
    </div>
  );
}

export default AIConfidence;