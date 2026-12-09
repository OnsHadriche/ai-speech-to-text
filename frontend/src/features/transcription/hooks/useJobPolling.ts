import { useEffect, useState } from "react";

import { getJob } from "../../../services/jobs";
import type { JobResponse } from "../../../types/job";
import { isJobFinished } from "../../../constants/jobStatus";
import { getErrorMessage } from "../../../utils/errors";

interface UseJobPollingOptions {
  jobId: string | null;
  enabled?: boolean;
  interval?: number;
}

/** Polls a job until it reaches a finished status. */
export default function useJobPolling({
  jobId,
  enabled = true,
  interval = 2000,
}: UseJobPollingOptions) {
  const [job, setJob] = useState<JobResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  useEffect(() => {
    if (!jobId || !enabled) {
      return;
    }

    let isActive = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    async function poll(id: string) {
      try {
        const currentJob = await getJob(id);

        if (!isActive) return;

        setJob(currentJob);

        if (isJobFinished(currentJob.status)) {
          setIsPolling(false);
          return;
        }

        timeoutId = setTimeout(() => poll(id), interval);
      } catch (err) {
        if (!isActive) return;

        setError(getErrorMessage(err, "Unable to retrieve job status."));
        setIsPolling(false);
      }
    }

    Promise.resolve().then(() => {
      if (!isActive) return;

      setIsPolling(true);
      setError(null);
      return poll(jobId);
    });

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [jobId, enabled, interval]);

  return {
    job,
    error,
    isPolling: Boolean(jobId && enabled && isPolling),
  };
}
