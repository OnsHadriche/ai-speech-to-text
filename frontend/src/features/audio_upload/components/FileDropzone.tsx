import { useState } from "react";
import type { DragEvent } from "react";
import { Upload } from "lucide-react";

import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB } from "../constants";

interface FileDropzoneProps {
  onFileDropped: (file: File) => void;
  onBrowse: () => void;
}

export default function FileDropzone({
  onFileDropped,
  onBrowse,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      onFileDropped(file);
    }
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border-2 border-dashed p-8 transition-all md:p-12 ${
        isDragging
          ? "border-violet-500 bg-violet-100/70"
          : "border-violet-200 bg-gradient-to-br from-violet-50/70 to-blue-50/70"
      }`}
    >
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
          <Upload size={28} />
        </div>

        <h3 className="text-xl font-semibold text-slate-900">
          Upload your audio
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Drag and drop your audio file here, or browse your computer.
        </p>

        <button
          type="button"
          onClick={onBrowse}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          <Upload size={17} />
          Browse files
        </button>

        {/* Supported formats */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {ALLOWED_EXTENSIONS.map((extension) => (
            <span
              key={extension}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-500"
            >
              {extension}
            </span>
          ))}
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Maximum file size: {MAX_FILE_SIZE_MB} MB
        </p>
      </div>
    </div>
  );
}
