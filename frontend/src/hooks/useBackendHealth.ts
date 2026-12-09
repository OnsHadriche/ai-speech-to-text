import { useEffect, useState } from "react";
import { checkHealth } from "../services/health";

/** `null` while checking, then `true`/`false`. */
export function useBackendHealth(): boolean | null {
  const [isBackendOnline, setIsBackendOnline] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    let isActive = true;

    checkHealth().then((isOnline) => {
      if (isActive) setIsBackendOnline(isOnline);
    });

    return () => {
      isActive = false;
    };
  }, []);

  return isBackendOnline;
}
