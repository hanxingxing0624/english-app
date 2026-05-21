"use client";

import { useState, useRef, useCallback } from "react";

interface UseAudioRecorderReturn {
  start: () => Promise<void>;
  stop: () => Promise<Blob>;
  isRecording: boolean;
  error: string | null;
  supported: boolean;
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const resolveRef = useRef<((blob: Blob) => void) | null>(null);

  const supported = typeof window !== "undefined" && typeof navigator !== "undefined" && "mediaDevices" in navigator;

  const start = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        setIsRecording(false);
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (resolveRef.current) resolveRef.current(blob);
      };

      recorder.start(100);
      setIsRecording(true);
    } catch {
      setError("Microphone access denied");
    }
  }, []);

  const stop = useCallback((): Promise<Blob> => {
    return new Promise((resolve) => {
      if (recorderRef.current && recorderRef.current.state === "recording") {
        resolveRef.current = resolve;
        recorderRef.current.stop();
        recorderRef.current = null;
      } else {
        resolve(new Blob());
      }
    });
  }, []);

  return { start, stop, isRecording, error, supported };
}
