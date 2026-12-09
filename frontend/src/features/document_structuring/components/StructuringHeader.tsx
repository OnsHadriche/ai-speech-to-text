import { ArrowLeft } from "lucide-react";

interface StructuringHeaderProps {
  isBackDisabled: boolean;
  onBack: () => void;
}

export default function StructuringHeader({
  isBackDisabled,
  onBack,
}: StructuringHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          AI Structuring
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Analyze and organize your transcript into a structured document.
        </p>
      </div>

      <button
        type="button"
        onClick={onBack}
        disabled={isBackDisabled}
        className="
          group inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium
          text-slate-600 transition-all duration-200
          hover:bg-slate-100 hover:text-slate-900
          disabled:cursor-not-allowed disabled:opacity-40
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500
        "
      >
        <ArrowLeft
          size={16}
          className="transition-transform duration-200 group-hover:-translate-x-0.5"
        />
        Back to Transcription
      </button>
    </div>
  );
}
