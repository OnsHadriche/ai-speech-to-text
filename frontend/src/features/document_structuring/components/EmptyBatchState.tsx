function EmptyBatchState() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
      <h3 className="font-semibold text-slate-900">
        No classification batches available
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        There are currently no segments waiting for review.
      </p>
    </div>
  );
}

export default EmptyBatchState;