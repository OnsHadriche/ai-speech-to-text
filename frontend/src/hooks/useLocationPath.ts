import { useCallback, useEffect, useState } from "react";

interface NavigateOptions {
  replace?: boolean;
}

/** Minimal history-API router: the current pathname plus `navigate()`. */
export function useLocationPath() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback(
    (nextPath: string, { replace = false }: NavigateOptions = {}) => {
      if (nextPath === window.location.pathname) return;

      if (replace) {
        window.history.replaceState(null, "", nextPath);
      } else {
        window.history.pushState(null, "", nextPath);
      }

      setPath(nextPath);
    },
    []
  );

  return { path, navigate };
}
