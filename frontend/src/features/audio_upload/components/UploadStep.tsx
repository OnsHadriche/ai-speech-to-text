import { UploadCloud } from "lucide-react";

import type { AudioSourceType } from "../../../types/job";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import AudioInput from "./AudioInput";

interface UploadStepProps {
  audioInputKey: number;
  selectedAudio: File | null;
  sourceType: AudioSourceType;
  uploadError: string | null;
  isUploading: boolean;
  canUpload: boolean;
  onAudioSelected: (file: File | null, sourceType: AudioSourceType) => void;
  onUpload: () => void;
}

export default function UploadStep({
  audioInputKey,
  selectedAudio,
  sourceType,
  uploadError,
  isUploading,
  canUpload,
  onAudioSelected,
  onUpload,
}: UploadStepProps) {
  return (
    <>
      <AudioInput
        key={audioInputKey}
        initialFile={selectedAudio}
        initialSourceType={sourceType}
        onFileSelected={onAudioSelected}
      />

      {uploadError && <Alert title="Upload failed">{uploadError}</Alert>}

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <Button
          loading={isUploading}
          loadingText="Uploading audio..."
          icon={<UploadCloud size={17} />}
          disabled={!canUpload || isUploading}
          onClick={onUpload}
        >
          Upload & Continue
        </Button>
      </div>
    </>
  );
}
