"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Volume2, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import toast from "react-hot-toast";

interface WordDetail {
  id: number;
  word: string;
  translation: string;
  definition?: string | null;
  partOfSpeech?: string | null;
  phonetic?: string | null;
  examples?: string | null;
  masteryLevel: number;
  reviewCount: number;
}

export default function WordDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { speak } = useSpeechSynthesis();
  const [word, setWord] = useState<WordDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/vocabulary/${params.id}`)
      .then((r) => r.json())
      .then((d) => setWord(d.word))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleDelete = async () => {
    if (!word || !confirm("Delete this word?")) return;
    await fetch(`/api/vocabulary/${word.id}`, { method: "DELETE" });
    toast.success("Word deleted");
    router.push("/vocabulary");
  };

  if (loading) {
    return (
      <div className="min-h-full">
        <Header title="Loading..." showBack />
        <div className="p-4 space-y-4">
          <div className="h-8 bg-zinc-100 rounded w-32 animate-pulse" />
          <div className="h-20 bg-zinc-100 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!word) {
    return (
      <div className="min-h-full">
        <Header title="Not Found" showBack />
        <p className="text-center text-zinc-500 mt-20">Word not found</p>
      </div>
    );
  }

  const examples: string[] = (() => {
    try { return JSON.parse(word.examples || "[]"); } catch { return []; }
  })();

  const masteryLabel = ["New", "Learning", "Review", "Mastered"][word.masteryLevel] || "New";

  return (
    <div className="min-h-full">
      <Header
        title="Word Detail"
        showBack
        action={
          <button onClick={handleDelete} className="touch-target flex items-center justify-center text-zinc-400">
            <Trash2 size={18} />
          </button>
        }
      />
      <div className="p-4 space-y-4">
        {/* Word header */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-zinc-100">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl font-bold text-zinc-900">{word.word}</h1>
            <button
              onClick={() => speak(word.word)}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 text-[var(--color-accent)] active:scale-90 transition-transform"
            >
              <Volume2 size={20} />
            </button>
          </div>
          {word.phonetic && <p className="text-sm text-zinc-400 mb-2">{word.phonetic}</p>}
          <p className="text-base text-zinc-900 font-medium">{word.translation}</p>
          {word.partOfSpeech && (
            <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
              {word.partOfSpeech}
            </span>
          )}
        </div>

        {/* Definition */}
        {word.definition && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100">
            <p className="text-xs text-zinc-400 mb-1 font-medium">Definition</p>
            <p className="text-sm text-zinc-700">{word.definition}</p>
          </div>
        )}

        {/* Examples */}
        {examples.length > 0 && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100">
            <p className="text-xs text-zinc-400 mb-2 font-medium">Examples</p>
            {examples.map((ex, i) => (
              <p key={i} className="text-sm text-zinc-600 italic mb-1.5">&ldquo;{ex}&rdquo;</p>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100">
          <p className="text-xs text-zinc-400 mb-2 font-medium">Progress</p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-lg font-bold text-[var(--color-accent)]">{word.reviewCount}</p>
              <p className="text-xs text-zinc-400">Reviews</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[var(--color-success)]">{masteryLabel}</p>
              <p className="text-xs text-zinc-400">Mastery</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
