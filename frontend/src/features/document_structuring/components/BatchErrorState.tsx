interface BatchErrorStateProps {
  error: string;
  onRetry: () => void;
}

function BatchErrorState({
  error,
  onRetry,
}: BatchErrorStateProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
          !
        </div>

        <div className="flex-1">
          <h3 className="font-semibold text-red-900">
            Unable to load classification batch
          </h3>

          <p className="mt-1 text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    </div>
  );
}

export default BatchErrorState;