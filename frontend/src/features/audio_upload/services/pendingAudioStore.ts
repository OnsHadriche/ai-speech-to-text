import type { AudioSourceType } from "../../../types/job";

/**
 * Keeps the selected-but-not-yet-uploaded audio file in IndexedDB so it
 * survives a page reload. localStorage can't hold binary data of this size.
 * All operations are best effort and never throw.
 */
const DB_NAME = "stt";
const DB_VERSION = 1;
const STORE_NAME = "pendingAudio";
const RECORD_KEY = "current";

export interface PendingAudio {
  file: File;
  sourceType: AudioSourceType;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB is not supported."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function runTransaction<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest
): Promise<T> {
  const database = await openDatabase();

  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode);
      const request = operation(transaction.objectStore(STORE_NAME));

      transaction.oncomplete = () => resolve(request.result as T);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export async function savePendingAudio(
  file: File,
  sourceType: AudioSourceType
): Promise<void> {
  try {
    const record: PendingAudio = { file, sourceType };
    await runTransaction("readwrite", (store) =>
      store.put(record, RECORD_KEY)
    );
  } catch (error) {
    console.warn("Could not save pending audio:", error);
  }
}

export async function loadPendingAudio(): Promise<PendingAudio | null> {
  try {
    const record = await runTransaction<PendingAudio | undefined>(
      "readonly",
      (store) => store.get(RECORD_KEY)
    );

    return record?.file instanceof File ? record : null;
  } catch {
    return null;
  }
}

export async function clearPendingAudio(): Promise<void> {
  try {
    await runTransaction("readwrite", (store) => store.delete(RECORD_KEY));
  } catch {
    // Ignore
  }
}
