"use client";

import { useCallback, useRef } from "react";

export function useSpeechSynthesis() {
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const speak = useCallback((text: string, rate: number = 0.9) => {
    if (typeof window === "undefined") return;

    const synth = window.speechSynthesis;
    synthRef.current = synth;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.pitch = 1;

    synth.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if (synthRef.current) synthRef.current.cancel();
  }, []);

  return { speak, stop };
}
