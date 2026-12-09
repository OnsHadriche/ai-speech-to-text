import { AudioLines, CheckCircle2, FileAudio, X } from "lucide-react";

import { formatFileSize } from "../../../utils/format";
import { AudioPreview } from "./AudioPreview";

interface SelectedAudioCardProps {
  file: File;
  audioUrl: string;
  onRemove: () => void;
  onChooseAnother: () => void;
}

export default function SelectedAudioCard({
  file,
  audioUrl,
  onRemove,
  onChooseAnother,
}: SelectedAudioCardProps) {
  return (
    <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
      {/* File details */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <FileAudio size={23} />
          </div>

          <div className="min-w-0">
            <h4 className="truncate font-semibold text-slate-900">
              {file.name}
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              {formatFileSize(file.size)}
            </p>

            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle2 size={14} />
              File validated successfully
            </div>
          </div>
        </div>

        {/* Remove audio */}
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
          aria-label="Remove audio file"
        >
          <X size={18} />
        </button>
      </div>

      {/* Audio preview */}
      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-700">
          <AudioLines size={18} className="text-violet-600" />
          Audio preview
        </div>

        <div className="mt-5">
          <AudioPreview src={audioUrl} />
        </div>

        <p className="mt-2 p-4 text-xs text-slate-500">
          Listen to your original audio file before starting transcription.
        </p>
      </div>

      {/* Change audio */}
      <button
        type="button"
        onClick={onChooseAnother}
        className="mt-4 text-sm font-medium text-violet-600 transition hover:text-violet-800"
      >
        Choose another file
      </button>
    </div>
  );
}
