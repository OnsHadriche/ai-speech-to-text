import { FileText, RotateCcw } from "lucide-react";

import type { JobResponse } from "../../../types/job";
import { usePersistentState } from "../../../hooks/usePersistentState";
import { transcriptKey } from "../../workflow/workflowStorage";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import {
  isJobCompleted,
  isJobFailed,
  isJobProcessing,
} from "../../../constants/jobStatus";
import { countWords } from "../../../utils/format";
import useJobPolling from "../hooks/useJobPolling";

import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import TranscriptionLoadingState from "./TranscriptionLoadingState";
import TranscriptionSummary from "./TranscriptionSummary";
import TranscriptEditor from "./TranscriptEditor";
import NextStepCard from "./NextStepCard";

interface TranscriptionPanelProps {
  jobId: string;
  /** The upload response, if available, so details show before polling. */
  initialJob?: JobResponse | null;
  onStartNewDocument: () => void;
  onContinueToStructuring: (transcript: string) => void;
}

function TranscriptionErrorAlert({ message }: { message: string }) {
  return (
    <Alert title="Transcription failed" className="mt-4 gap-3 p-4">
      {message}
    </Alert>
  );
}

/** Expects to be keyed by `jobId` so persisted edits match the job. */
export default function TranscriptionPanel({
  jobId,
  initialJob = null,
  onStartNewDocument,
  onContinueToStructuring,
}: TranscriptionPanelProps) {
  const { job: currentJob, error: pollingError } = useJobPolling({ jobId });
  const job = currentJob ?? initialJob;

  // The user's edits, persisted so they survive a reload.
  const [transcriptEdit, setTranscriptEdit] = usePersistentState<
    string | null
  >(transcriptKey(jobId), null);

  const transcriptText = transcriptEdit ?? job?.transcript_text ?? "";

  const wordCount = countWords(transcriptText);

  const status = currentJob?.status;
  const isProcessing = isJobProcessing(status);
  const isCompleted = isJobCompleted(status);
  const isFailed = isJobFailed(status);

  const errorMessage =
    currentJob?.error_message ??
    pollingError ??
    "An unexpected error occurred during transcription.";

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FileText size={22} className="text-violet-600" />

            <h2 className="text-xl font-semibold text-slate-900">
              Transcription
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Convert your audio into editable text.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={onStartNewDocument}
          icon={<RotateCcw size={16} />}
        >
          Start New Document
        </Button>
      </div>

      {/* Audio information */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100">
            <FileText size={20} className="text-violet-600" />
          </div>

          <div className="min-w-0 flex-1">
            {job ? (
              <>
                <p className="truncate font-medium text-slate-900">
                  {job.original_name}
                </p>

                <p className="text-sm text-slate-500">
                  Audio successfully uploaded
                </p>
              </>
            ) : (
              <LoadingSpinner size={16} text="Loading audio details..." />
            )}
          </div>
        </div>
      </div>

      {/* Processing state */}
      {isProcessing && <TranscriptionLoadingState />}

      {/* Polling error */}
      {pollingError && !isCompleted && !isFailed && (
        <TranscriptionErrorAlert message={pollingError} />
      )}

      {/* Transcription error */}
      {isFailed && <TranscriptionErrorAlert message={errorMessage} />}

      {/* Completed state */}
      {isCompleted && currentJob && (
        <div className="space-y-5">
          <TranscriptionSummary
            language={currentJob.detected_language}
            duration={currentJob.duration_seconds}
            wordCount={wordCount}
          />

          <TranscriptEditor
            transcript={transcriptText}
            onTranscriptChange={setTranscriptEdit}
            wordCount={wordCount}
          />

          <NextStepCard
            onContinue={() => onContinueToStructuring(transcriptText)}
          />
        </div>
      )}

      {/* Status fallback (once the job is known) */}
      {job && !isProcessing && !isCompleted && !isFailed && !pollingError && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">
            Current status:
            <span className="ml-2 font-medium text-slate-700">
              {status ?? job.status}
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
