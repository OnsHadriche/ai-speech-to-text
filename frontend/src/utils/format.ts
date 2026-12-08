/** "list_item" -> "list item" */
export function humanize(value: string): string {
  return value.replaceAll("_", " ");
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function formatFileSize(size: number): string {
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

/** Formats seconds as m:ss, or mm:ss when `padMinutes` is set. */
export function formatClock(
  seconds: number,
  padMinutes = false
): string {
  const safeSeconds = Number.isFinite(seconds) ? seconds : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = Math.floor(safeSeconds % 60);

  const minutesText = padMinutes
    ? String(minutes).padStart(2, "0")
    : String(minutes);

  return `${minutesText}:${String(remainingSeconds).padStart(2, "0")}`;
}
