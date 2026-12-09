import { countWords } from "../../../utils/format";

interface TranscriptPreviewProps {
  transcript: string;
}

function TranscriptPreview({
  transcript,
}: TranscriptPreviewProps) {
  const wordCount = countWords(transcript);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-medium text-slate-900">
          Reviewed Transcript
        </h3>

        <span className="text-xs text-slate-500">
          {wordCount} words
        </span>
      </div>

      <div
        className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-700"
        dir="auto"
      >
        {transcript || "No transcript available."}
      </div>
    </div>
  );
}

export default TranscriptPreview;