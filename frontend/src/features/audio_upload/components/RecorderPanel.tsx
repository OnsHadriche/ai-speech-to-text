import { Mic, StopCircle } from "lucide-react";

import Alert from "../../../components/ui/Alert";
import { formatClock } from "../../../utils/format";

interface RecorderPanelProps {
  isRecording: boolean;
  recordingTime: number;
  error: string;
  onStart: () => void;
  onStop: () => void;
}

export default function RecorderPanel({
  isRecording,
  recordingTime,
  error,
  onStart,
  onStop,
}: RecorderPanelProps) {
  return (
    <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50/70 to-blue-50/70 p-8 md:p-12">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <div
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm ${
            isRecording ? "text-red-500" : "text-violet-600"
          }`}
        >
          <Mic size={28} />
        </div>

        <h3 className="text-xl font-semibold text-slate-900">
          {isRecording ? "Recording in progress" : "Record your audio"}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {isRecording
            ? "Speak clearly. Stop recording when you are finished."
            : "Record directly from your microphone."}
        </p>

        {/* Recording timer */}
        {isRecording && (
          <div className="mt-6 flex items-center gap-3 rounded-full border border-red-100 bg-white px-5 py-3">
            <span className="h-3 w-3 animate-pulse rounded-full bg-red-500" />

            <span className="font-mono text-lg font-semibold text-red-600">
              {formatClock(recordingTime, true)}
            </span>
          </div>
        )}

        {/* Start / Stop */}
        {!isRecording ? (
          <button
            type="button"
            onClick={onStart}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            <Mic size={18} />
            Start recording
          </button>
        ) : (
          <button
            type="button"
            onClick={onStop}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-500 px-6 py-3 font-semibold text-white shadow-lg shadow-red-200 transition hover:bg-red-600"
          >
            <StopCircle size={18} />
            Stop recording
          </button>
        )}

        {/* Recording error */}
        {error && <Alert className="mt-5 gap-2 p-3">{error}</Alert>}
      </div>
    </div>
  );
}
