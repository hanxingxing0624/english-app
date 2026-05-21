"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { Send, Mic, Trash2, Loader2, MessageCircle } from "lucide-react";
import toast from "react-hot-toast";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED = [
  "Let's talk about travel",
  "What's your favorite food?",
  "Tell me about your hobbies",
  "What do you think about technology?",
];

export default function ConversationPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Load history
  useEffect(() => {
    fetch("/api/conversation")
      .then((r) => r.json())
      .then((d) => setMessages(d.messages || []));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async (text: string, audioBlob?: Blob) => {
    if (!text.trim() && !audioBlob) return;
    setInput("");
    setLoading(true);

    // Optimistic local
    const userMsg: Message = { id: Date.now(), role: "user", content: text || "(voice message)" };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const formData = new FormData();
      if (text.trim()) formData.append("message", text);
      if (audioBlob) formData.append("audio", audioBlob);
      const res = await fetch("/api/conversation/chat", { method: "POST", body: formData });
      const data = await res.json();
      if (data.reply) {
        setMessages((prev) => [...prev, { id: Date.now() + 1, role: "assistant", content: data.reply }]);
      }
    } catch {
      toast.error("Failed to send message");
    } finally {
      setLoading(false);
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        await sendMessage("", blob);
      };

      recorder.start(100);
      setIsRecording(true);
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          mediaRecorderRef.current.stop();
          setIsRecording(false);
        }
      }, 8000);
    } catch {
      toast.error("Microphone access denied");
    }
  }, [sendMessage]);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const clearChat = async () => {
    await fetch("/api/conversation", { method: "DELETE" });
    setMessages([]);
    toast.success("Chat cleared");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) sendMessage(input.trim());
  };

  return (
    <div className="min-h-full flex flex-col">
      <Header
        title="AI Conversation"
        action={
          messages.length > 0 && (
            <button onClick={clearChat} className="touch-target flex items-center justify-center text-zinc-400">
              <Trash2 size={18} />
            </button>
          )
        }
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle size={28} className="text-[var(--color-accent)]" />
            </div>
            <p className="text-zinc-900 font-semibold mb-1">Start a Conversation</p>
            <p className="text-sm text-zinc-500 mb-4">Chat with your AI language partner</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTED.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="px-3 py-1.5 bg-zinc-100 rounded-full text-xs text-zinc-600 active:bg-zinc-200 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                msg.role === "user"
                  ? "bg-[var(--color-accent)] text-white rounded-br-md"
                  : "bg-white border border-zinc-100 text-zinc-900 rounded-bl-md shadow-sm"
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-zinc-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 bg-zinc-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-zinc-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-zinc-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="sticky bottom-0 bg-white border-t border-zinc-200 p-3 safe-bottom">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex items-center justify-center w-10 h-10 rounded-full touch-target transition-colors ${
              isRecording
                ? "bg-red-500 text-white animate-pulse"
                : "bg-zinc-100 text-zinc-500"
            }`}
          >
            <Mic size={18} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isRecording ? "Recording..." : "Type a message..."}
            disabled={isRecording}
            className="flex-1 h-10 px-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-[var(--color-accent)] transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-accent)] text-white disabled:opacity-50 touch-target"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
