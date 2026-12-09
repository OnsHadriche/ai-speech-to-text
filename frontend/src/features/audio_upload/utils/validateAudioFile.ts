import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE,
  MAX_FILE_SIZE_MB,
} from "../constants";

/** Returns an error message, or `null` when the file is valid. */
export function validateAudioFile(file: File): string | null {
  const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return "Unsupported file format. Please select a supported audio file.";
  }

  if (file.size === 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_FILE_SIZE) {
    return `File size exceeds the maximum allowed size of ${MAX_FILE_SIZE_MB} MB.`;
  }

  return null;
}
