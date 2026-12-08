/**
 * Small, failure-tolerant wrapper around localStorage.
 * Every key is namespaced and versioned so stale formats can be dropped
 * by bumping the version.
 */
const STORAGE_PREFIX = "stt:v1:";

function getStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    // Access can throw (e.g. storage disabled by the browser).
    return null;
  }
}

export function readJson<T>(key: string): T | null {
  try {
    const raw = getStorage()?.getItem(STORAGE_PREFIX + key);
    return raw === null || raw === undefined ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    getStorage()?.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage unavailable: persistence is best effort.
  }
}

export function removeKey(key: string): void {
  try {
    getStorage()?.removeItem(STORAGE_PREFIX + key);
  } catch {
    // Ignore
  }
}

/** Removes every key that starts with `prefix` (inside our namespace). */
export function clearByPrefix(prefix = ""): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    const fullPrefix = STORAGE_PREFIX + prefix;
    const keys: string[] = [];

    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key?.startsWith(fullPrefix)) keys.push(key);
    }

    keys.forEach((key) => storage.removeItem(key));
  } catch {
    // Ignore
  }
}
