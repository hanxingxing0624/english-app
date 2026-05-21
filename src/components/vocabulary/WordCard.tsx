"use client";

import { Volume2 } from "lucide-react";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";

interface WordCardProps {
  word: string;
  translation: string;
  phonetic?: string | null;
  masteryLevel?: number;
  onClick?: () => void;
}

export function WordCard({ word, translation, phonetic, masteryLevel = 0, onClick }: WordCardProps) {
  const { speak } = useSpeechSynthesis();

  const masteryDots = [0, 1, 2, 3].map((i) => i < masteryLevel);

  return (
    <div
      onClick={onClick}
      className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-sm border border-zinc-100 active:bg-zinc-50 transition-colors cursor-pointer"
    >
      <button
        onClick={(e) => { e.stopPropagation(); speak(word); }}
        className="flex items-center justify-center min-w-10 h-10 rounded-full bg-blue-50 text-[var(--color-accent)] active:scale-90 transition-transform"
      >
        <Volume2 size={18} />
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-zinc-900 truncate">{word}</p>
        {phonetic && <p className="text-xs text-zinc-400">{phonetic}</p>}
        <p className="text-xs text-zinc-500 truncate">{translation}</p>
      </div>
      <div className="flex items-center gap-0.5">
        {masteryDots.map((filled, i) => (
          <div
            key={i}
            className={`w-1.5 h-1.5 rounded-full ${
              filled ? "bg-[var(--color-accent)]" : "bg-zinc-200"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
