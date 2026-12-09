import { useCallback, useEffect, useRef, useState } from "react";

import { getErrorMessage } from "../../../utils/errors";

const AUDIO_BITS_PER_SECOND = 128000;

// Speech-friendly microphone settings.
const MICROPHONE_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    channelCount: 1,
    sampleRate: 48000,
    sampleSize: 16,
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  },
};

function getSupportedMimeType(): string {
  if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
    return "audio/webm;codecs=opus";
  }

  if (MediaRecorder.isTypeSupported("audio/webm")) {
    return "audio/webm";
  }

  return "";
}

function createRecordedFile(chunks: Blob[], mimeType: string): File {
  const blob = new Blob(chunks, { type: mimeType || "audio/webm" });
  const extension = blob.type.includes("mp4") ? "m4a" : "webm";

  return new File([blob], `recording-${Date.now()}.${extension}`, {
    type: blob.type,
  });
}

interface UseAudioRecorderOptions {
  onRecorded: (file: File) => void;
}

/** Records audio from the microphone and returns it as a File. */
export function useAudioRecorder({ onRecorded }: UseAudioRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  // Always call the latest callback from the recorder's onstop handler.
  const onRecordedRef = useRef(onRecorded);
  useEffect(() => {
    onRecordedRef.current = onRecorded;
  }, [onRecorded]);

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Cleanup when the component unmounts.
  useEffect(() => {
    return () => {
      releaseStream();
      clearTimer();

      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
    };
  }, [releaseStream, clearTimer]);

  const stop = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    setIsRecording(false);
    clearTimer();
  }, [clearTimer]);

  const start = useCallback(async () => {
    try {
      setError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Microphone recording is not supported by this browser."
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia(
        MICROPHONE_CONSTRAINTS
      );

      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: AUDIO_BITS_PER_SECOND,
      });

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        onRecordedRef.current(
          createRecordedFile(chunksRef.current, recorder.mimeType)
        );
        releaseStream();
      };

      recorder.start();

      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = window.setInterval(() => {
        setRecordingTime((previous) => previous + 1);
      }, 1000);
    } catch (recordingError) {
      releaseStream();

      console.error("Microphone error:", recordingError);

      setError(
        getErrorMessage(recordingError, "Unable to access the microphone.")
      );
    }
  }, [releaseStream]);

  const clearError = useCallback(() => setError(""), []);

  return {
    isRecording,
    recordingTime,
    error,
    start,
    stop,
    clearError,
  };
}
