function BatchLoadingState() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />

        <div>
          <h3 className="font-medium text-slate-900">
            Loading classification batch
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Preparing segments for review...
          </p>
        </div>
      </div>
    </div>
  );
}

export default BatchLoadingState;