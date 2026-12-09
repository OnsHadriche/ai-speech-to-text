import { useCallback, useEffect, useRef, useState } from "react";

/** Manages an object URL for previewing a local audio file. */
export function useAudioPreviewUrl() {
  const urlRef = useRef<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  const revoke = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const setFile = useCallback(
    (file: File) => {
      revoke();

      const newUrl = URL.createObjectURL(file);
      urlRef.current = newUrl;
      setUrl(newUrl);
    },
    [revoke]
  );

  const clear = useCallback(() => {
    revoke();
    setUrl(null);
  }, [revoke]);

  // Release the URL when the component unmounts.
  useEffect(() => revoke, [revoke]);

  return { url, setFile, clear };
}
