"use client";

import { useState, useEffect, useCallback, use } from "react";
import { Header } from "@/components/layout/Header";
import { Volume2, BookmarkPlus, Loader2 } from "lucide-react";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import toast from "react-hot-toast";

interface Article {
  id: number;
  title: string;
  content: string;
  summary?: string | null;
  topic?: string | null;
  wordCount: number;
  difficulty: string;
}

interface WordPopoverData {
  word: string;
  translation: string;
  phonetic?: string;
  definition?: string;
  x: number;
  y: number;
}

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { speak } = useSpeechSynthesis();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [popover, setPopover] = useState<WordPopoverData | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/reading/${id}`)
      .then((r) => r.json())
      .then((d) => setArticle(d.article))
      .finally(() => setLoading(false));
  }, [id]);

  const handleWordTap = useCallback(async (word: string, event: React.MouseEvent) => {
    const cleanWord = word.replace(/[^a-zA-Z'-]/g, "").toLowerCase();
    if (!cleanWord || cleanWord.length < 2) return;

    setSelectedWord(cleanWord);
    setLookingUp(true);

    // Position near the tapped word
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const x = Math.min(rect.left + rect.width / 2, window.innerWidth - 150);
    const y = rect.bottom + 4;

    try {
      const res = await fetch("/api/reading/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: cleanWord, articleId: Number(id) }),
      });
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setPopover({ word: cleanWord, translation: data.translation, phonetic: data.phonetic, definition: data.definition, x, y });
    } catch {
      toast.error("Translation not found");
      setPopover(null);
    } finally {
      setLookingUp(false);
    }
  }, [id]);

  const handleAddToVocab = async () => {
    if (!popover) return;
    try {
      await fetch("/api/vocabulary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: popover.word,
          translation: popover.translation,
          definition: popover.definition,
          phonetic: popover.phonetic,
        }),
      });
      toast.success(`"${popover.word}" added!`);
      setPopover(null);
    } catch {
      toast.error("Failed to add word");
    }
  };

  if (loading) {
    return (
      <div className="min-h-full">
        <Header title="Loading..." showBack />
        <div className="p-4 space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-4 bg-zinc-100 rounded animate-pulse" style={{ width: `${80 + Math.random() * 20}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-full">
        <Header title="Not Found" showBack />
        <p className="text-center text-zinc-500 mt-20">Article not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-full relative">
      <Header title="Reading" showBack />
      <div className="p-4 max-w-2xl mx-auto">
        {/* Title */}
        <h1 className="text-xl font-bold text-zinc-900 mb-1">{article.title}</h1>
        <div className="flex items-center gap-3 text-xs text-zinc-400 mb-4">
          <span>{article.wordCount} words</span>
          <span>{article.difficulty}</span>
          {article.topic && <span>{article.topic}</span>}
        </div>

        {/* Article content with tappable words */}
        <div
          className="text-sm leading-relaxed text-zinc-700 space-y-3"
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (target.dataset.word) {
              e.preventDefault();
              handleWordTap(target.dataset.word, e as unknown as React.MouseEvent);
            }
          }}
          dangerouslySetInnerHTML={{
            __html: article.content.replace(
              /\b([a-zA-Z'-]{2,})\b/g,
              (_match: string, word: string) =>
                `<span data-word="${word}" class="cursor-pointer hover:bg-blue-50 active:bg-blue-100 rounded px-0.5 transition-colors">${word}</span>`
            ),
          }}
        />

        {/* Word Popover */}
        {popover && (
          <div
            className="fixed z-50 bg-white border border-zinc-200 rounded-xl shadow-lg p-3 w-48"
            style={{ left: Math.min(popover.x - 70, window.innerWidth - 210), top: popover.y }}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold text-zinc-900">{popover.word}</p>
              <button
                onClick={() => speak(popover.word)}
                className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-[var(--color-accent)]"
              >
                <Volume2 size={14} />
              </button>
            </div>
            {popover.phonetic && <p className="text-xs text-zinc-400 mb-1">{popover.phonetic}</p>}
            <p className="text-sm text-zinc-700 font-medium mb-1">{popover.translation}</p>
            {popover.definition && (
              <p className="text-xs text-zinc-500 mb-2">{popover.definition}</p>
            )}
            <button
              onClick={handleAddToVocab}
              className="w-full flex items-center justify-center gap-1 py-1.5 bg-[var(--color-accent)] text-white rounded-lg text-xs font-medium"
            >
              <BookmarkPlus size={12} /> Add to Vocab
            </button>
            <button
              onClick={() => setPopover(null)}
              className="w-full text-center text-xs text-zinc-400 mt-1 py-0.5"
            >
              Close
            </button>
          </div>
        )}

        {/* Looking up overlay */}
        {lookingUp && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-zinc-800 text-white px-4 py-2 rounded-full text-xs flex items-center gap-2 z-40">
            <Loader2 size={12} className="animate-spin" />
            Looking up &quot;{selectedWord}&quot;...
          </div>
        )}
      </div>
    </div>
  );
}
