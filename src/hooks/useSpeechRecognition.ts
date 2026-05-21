"use client";

import { useState, useRef, useCallback, useEffect } from "react";

type STTMethod = "speech-api" | "media-recorder" | "none";

interface UseSpeechRecognitionReturn {
  start: () => Promise<void>;
  stop: () => void;
  transcript: string;
  interimTranscript: string;
  isRecording: boolean;
  isProcessing: boolean;
  method: STTMethod;
  error: string | null;
  supported: boolean;
}

function detectMethod(): STTMethod {
  if (typeof window === "undefined") return "none";
  if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) return "speech-api";
  if (typeof navigator !== "undefined" && "mediaDevices" in navigator) return "media-recorder";
  return "none";
}

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<STTMethod>("none");

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const resolveRef = useRef<((blob: Blob) => void) | null>(null);

  const finalTranscriptRef = useRef("");
  const interimRef = useRef("");

  useEffect(() => { setMethod(detectMethod()); }, []);

  const start = useCallback(async () => {
    setError(null);
    setTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
    interimRef.current = "";

    const detected = detectMethod();

    if (detected === "speech-api") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) return;
      const rec = new SpeechRecognition();
      recognitionRef.current = rec;
      rec.lang = "en-US";
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event: SpeechRecognitionEvent) => {
        let interim = "";
        let final = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i];
          if (r.isFinal) final += r[0].transcript;
          else interim += r[0].transcript;
        }
        if (final) {
          finalTranscriptRef.current += (finalTranscriptRef.current ? " " : "") + final;
          setTranscript(finalTranscriptRef.current);
          setInterimTranscript("");
        }
        if (interim) {
          interimRef.current = interim;
          setInterimTranscript(interim);
        }
      };

      rec.onerror = (event) => {
        if (event.error !== "no-speech" && event.error !== "aborted") {
          setError(event.error);
        }
      };

      rec.onend = () => {
        setIsRecording(false);
        if (interimRef.current) {
          finalTranscriptRef.current += (finalTranscriptRef.current ? " " : "") + interimRef.current;
          setTranscript(finalTranscriptRef.current);
          setInterimTranscript("");
        }
      };

      rec.start();
      setIsRecording(true);
    } else if (detected === "media-recorder") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/mp4";
        const recorder = new MediaRecorder(stream, { mimeType });
        mediaRecorderRef.current = recorder;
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
    }
  }, []);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
  }, []);

  const supported = method !== "none";

  return {
    start,
    stop,
    transcript,
    interimTranscript,
    isRecording,
    isProcessing,
    method,
    error,
    supported,
  };
}
