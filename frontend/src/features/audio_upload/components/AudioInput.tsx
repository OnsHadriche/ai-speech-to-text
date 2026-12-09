import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import type { AudioSourceType } from "../../../types/job";
import Alert from "../../../components/ui/Alert";
import { ALLOWED_EXTENSIONS } from "../constants";
import { validateAudioFile } from "../utils/validateAudioFile";
import { useAudioPreviewUrl } from "../hooks/useAudioPreviewUrl";
import { useAudioRecorder } from "../hooks/useAudioRecorder";

import InputModeSelector, { type InputMode } from "./InputModeSelector";
import FileDropzone from "./FileDropzone";
import RecorderPanel from "./RecorderPanel";
import SelectedAudioCard from "./SelectedAudioCard";

interface AudioInputProps {
  /** A previously selected file to show on mount (e.g. after a reload). */
  initialFile?: File | null;
  initialSourceType?: AudioSourceType;
  onFileSelected?: (file: File | null, sourceType: AudioSourceType) => void;
}

/** Lets the user pick an audio file or record one, then previews it. */
export default function AudioInput({
  initialFile = null,
  initialSourceType = "upload",
  onFileSelected,
}: AudioInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [inputMode, setInputMode] = useState<InputMode>(
    initialSourceType === "microphone" ? "record" : "upload"
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(initialFile);
  const [error, setError] = useState("");

  const preview = useAudioPreviewUrl();

  // Only the file present on mount is restored; later selections go
  // through handleFile.
  const initialFileRef = useRef(initialFile);
  const { setFile: setPreviewFile } = preview;

  useEffect(() => {
    if (initialFileRef.current) {
      setPreviewFile(initialFileRef.current);
    }
  }, [setPreviewFile]);
  const recorder = useAudioRecorder({
    onRecorded: (file) => handleFile(file, "microphone"),
  });

  function handleFile(file: File, sourceType: AudioSourceType) {
    const validationError = validateAudioFile(file);

    setError(validationError ?? "");
    if (validationError) return;

    preview.setFile(file);
    setSelectedFile(file);
    recorder.clearError();

    onFileSelected?.(file, sourceType);
  }

  function handleFileInput(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) {
      handleFile(file, "upload");
    }

    // Allow selecting the same file again
    event.target.value = "";
  }

  function removeFile() {
    preview.clear();
    setSelectedFile(null);
    setError("");
    recorder.clearError();

    onFileSelected?.(null, "upload");
  }

  function startRecording() {
    setError("");
    recorder.start();
  }

  const openFileBrowser = () => fileInputRef.current?.click();

  return (
    <div className="space-y-5">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_EXTENSIONS.join(",")}
        onChange={handleFileInput}
        className="hidden"
      />

      {!selectedFile && (
        <InputModeSelector
          mode={inputMode}
          disabled={recorder.isRecording}
          onChange={setInputMode}
        />
      )}

      {!selectedFile && inputMode === "upload" && (
        <FileDropzone
          onFileDropped={(file) => handleFile(file, "upload")}
          onBrowse={openFileBrowser}
        />
      )}

      {!selectedFile && inputMode === "record" && (
        <RecorderPanel
          isRecording={recorder.isRecording}
          recordingTime={recorder.recordingTime}
          error={recorder.error}
          onStart={startRecording}
          onStop={recorder.stop}
        />
      )}

      {selectedFile && preview.url && (
        <SelectedAudioCard
          file={selectedFile}
          audioUrl={preview.url}
          onRemove={removeFile}
          onChooseAnother={openFileBrowser}
        />
      )}

      {/* File validation error */}
      {error && <Alert>{error}</Alert>}
    </div>
  );
}
