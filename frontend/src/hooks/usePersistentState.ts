import { useCallback, useState } from "react";
import type { SetStateAction } from "react";

import { readJson, removeKey, writeJson } from "../utils/storage";

/**
 * Like `useState`, but the value is also saved to localStorage under `key`
 * and restored from it on mount. Setting `null` removes the stored value.
 *
 * The key is read once on mount; give the component a React `key` if the
 * storage key can change.
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T
): [T, (value: SetStateAction<T>) => void] {
  const [value, setValue] = useState<T>(
    () => readJson<T>(key) ?? initialValue
  );

  const setPersistentValue = useCallback(
    (update: SetStateAction<T>) => {
      setValue((previous) => {
        const next =
          typeof update === "function"
            ? (update as (previous: T) => T)(previous)
            : update;

        if (next === null || next === undefined) {
          removeKey(key);
        } else {
          writeJson(key, next);
        }

        return next;
      });
    },
    [key]
  );

  return [value, setPersistentValue];
}
