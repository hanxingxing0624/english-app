"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { Mic, MicOff, RefreshCw, Loader2, Send, Keyboard } from "lucide-react";

interface EvaluationResult {
  transcript: string;
  score: number;
  feedback: string;
  accuracy?: number;
  fluency?: number;
  corrections?: string[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare var SpeechRecognition: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare var webkitSpeechRecognition: any;

export default function PracticePage() {
  const [type, setType] = useState<"pronunciation" | "response">("pronunciation");
  const [prompt, setPrompt] = useState<string>("The weather is beautiful today");
  const [hint, setHint] = useState<string>("");
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [transcript, setTranscript] = useState("");
  const [textInput, setTextInput] = useState("");
  const [useTextInput, setUseTextInput] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = { current: null as MediaRecorder | null };
  const chunksRef = { current: [] as Blob[] };

  const fetchPrompt = useCallback(async (t: "pronunciation" | "response") => {
    try {
      const res = await fetch(`/api/practice/prompt?type=${t}`);
      const data = await res.json();
      setPrompt(data.prompt);
      setHint(data.hint || "");
      setResult(null);
      setTranscript("");
      setTextInput("");
      setError(null);
    } catch { /* ignore */ }
  }, []);

  const handleEvaluate = async (text: string) => {
    if (!text.trim()) return;
    setIsEvaluating(true);
    try {
      const formData = new FormData();
      formData.append("targetText", prompt);
      formData.append("type", type);
      formData.append("transcript", text);
      const res = await fetch("/api/practice/evaluate", { method: "POST", body: formData });
      const data = await res.json();
      setResult(data);
      setTranscript(text);
    } catch {
      setError("Evaluation failed");
    } finally {
      setIsEvaluating(false);
    }
  };

  const startRecording = useCallback(async () => {
    setError(null);
    setTranscript("");
    setResult(null);

    const SR = SpeechRecognition || webkitSpeechRecognition;
    if (SR) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec = new SR() as any;
      rec.lang = "en-US";
      rec.continuous = false;
      rec.interimResults = true;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (event: any) => {
        let final = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) final += event.results[i][0].transcript;
        }
        if (final) setTranscript((prev) => (prev ? prev + " " : "") + final);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onerror = (event: any) => {
        if (event.error !== "no-speech" && event.error !== "aborted") setError(event.error);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
        setTranscript((prev) => {
          if (prev) handleEvaluate(prev);
          return prev;
        });
      };

      rec.start();
      setIsRecording(true);
    } else {
      // Fallback: MediaRecorder (won't work without STT service, but records for UX)
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/mp4";
        const recorder = new MediaRecorder(stream, { mimeType });
        mediaRecorderRef.current = recorder;
        chunksRef.current = [];

        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
        recorder.onstop = async () => {
          setIsRecording(false);
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunksRef.current, { type: mimeType });
          const formData = new FormData();
          formData.append("audio", blob);
          formData.append("targetText", prompt);
          formData.append("type", type);
          setIsEvaluating(true);
          try {
            const res = await fetch("/api/practice/evaluate", { method: "POST", body: formData });
            const data = await res.json();
            setResult(data);
            setTranscript(data.transcript || data.feedback || "");
          } catch {
            setError("Evaluation failed");
          } finally {
            setIsEvaluating(false);
          }
        };

        recorder.start(100);
        setIsRecording(true);
        setTimeout(() => {
          if (recorder.state === "recording") recorder.stop();
        }, 5000);
      } catch {
        setError("Microphone access denied. Try text input mode instead.");
      }
    }
  }, [prompt, type]);

  const handleStop = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) handleEvaluate(textInput.trim());
  };

  return (
    <div className="min-h-full">
      <Header title="Speaking Practice" />
      <div className="p-4 space-y-4">
        {/* Type toggle */}
        <div className="flex bg-zinc-100 rounded-xl p-1">
          <button
            onClick={() => { setType("pronunciation"); fetchPrompt("pronunciation"); }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              type === "pronunciation" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
            }`}
          >
            Pronunciation
          </button>
          <button
            onClick={() => { setType("response"); fetchPrompt("response"); }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              type === "response" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
            }`}
          >
            Free Response
          </button>
        </div>

        {/* Prompt Card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-100 text-center">
          <p className="text-xs text-zinc-400 mb-2 font-medium">
            {type === "pronunciation" ? "Read aloud:" : "Answer the question:"}
          </p>
          <p className="text-xl font-semibold text-zinc-900 leading-relaxed">{prompt}</p>
          {hint && <p className="text-sm text-zinc-400 mt-2">Hint: {hint}</p>}
          <button
            onClick={() => fetchPrompt(type)}
            className="mt-3 inline-flex items-center gap-1 text-xs text-[var(--color-accent)] font-medium"
          >
            <RefreshCw size={12} /> New prompt
          </button>
        </div>

        {/* Input mode toggle */}
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setUseTextInput(false)}
            className={`text-xs px-3 py-1 rounded-full transition-colors ${
              !useTextInput ? "bg-[var(--color-accent)] text-white" : "bg-zinc-100 text-zinc-500"
            }`}
          >
            <Mic size={12} className="inline mr-1" />Voice
          </button>
          <button
            onClick={() => setUseTextInput(true)}
            className={`text-xs px-3 py-1 rounded-full transition-colors ${
              useTextInput ? "bg-[var(--color-accent)] text-white" : "bg-zinc-100 text-zinc-500"
            }`}
          >
            <Keyboard size={12} className="inline mr-1" />Type
          </button>
        </div>

        {useTextInput ? (
          /* Text input mode */
          <form onSubmit={handleTextSubmit} className="flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={type === "pronunciation" ? "Type what you read..." : "Type your answer..."}
              className="flex-1 h-10 px-3 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-[var(--color-accent)]"
            />
            <button
              type="submit"
              disabled={!textInput.trim() || isEvaluating}
              className="h-10 w-10 flex items-center justify-center bg-[var(--color-accent)] text-white rounded-xl disabled:opacity-50"
            >
              {isEvaluating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </form>
        ) : (
          /* Voice input mode */
          <div className="flex flex-col items-center gap-3 py-4">
            {isRecording ? (
              <button
                onClick={handleStop}
                className="relative w-20 h-20 rounded-full bg-[var(--color-record)] flex items-center justify-center active:scale-95 transition-transform"
              >
                <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-30" />
                <MicOff size={28} className="text-white" />
              </button>
            ) : isEvaluating ? (
              <div className="w-20 h-20 rounded-full bg-zinc-200 flex items-center justify-center">
                <Loader2 size={28} className="text-[var(--color-accent)] animate-spin" />
              </div>
            ) : (
              <button
                onClick={startRecording}
                className="w-20 h-20 rounded-full bg-[var(--color-accent)] flex items-center justify-center shadow-lg shadow-blue-200 active:scale-95 transition-transform"
              >
                <Mic size={28} className="text-white" />
              </button>
            )}
            <p className="text-sm text-zinc-500">
              {isRecording
                ? "Recording... tap to stop"
                : isEvaluating
                ? "Evaluating..."
                : "Tap to speak"}
            </p>
            <p className="text-xs text-zinc-400">Voice works best in Chrome. For other browsers, use Type mode.</p>
          </div>
        )}

        {/* Transcript */}
        {transcript && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100">
            <p className="text-xs text-zinc-400 mb-1 font-medium">You said:</p>
            <p className="text-sm text-zinc-700 italic">&ldquo;{transcript}&rdquo;</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 rounded-xl p-4 border border-red-200">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-zinc-100 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
                <span className="text-2xl font-bold text-[var(--color-accent)]">{result.score}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {result.score >= 80 ? "Excellent!" : result.score >= 60 ? "Good job!" : "Keep practicing!"}
                </p>
                <div className="flex gap-3 mt-1">
                  {result.accuracy !== undefined && (
                    <span className="text-xs text-zinc-500">Accuracy: {result.accuracy}%</span>
                  )}
                  {result.fluency !== undefined && (
                    <span className="text-xs text-zinc-500">Fluency: {result.fluency}%</span>
                  )}
                </div>
              </div>
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">{result.feedback}</p>
            {result.corrections && result.corrections.length > 0 && (
              <div>
                <p className="text-xs text-zinc-400 mb-1 font-medium">Corrections:</p>
                {result.corrections.map((c, i) => (
                  <p key={i} className="text-xs text-zinc-600">• {c}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
