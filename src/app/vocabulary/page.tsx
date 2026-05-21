"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { SearchBar } from "@/components/vocabulary/SearchBar";
import { WordCard } from "@/components/vocabulary/WordCard";
import { AddWordSheet } from "@/components/vocabulary/AddWordSheet";

interface Word {
  id: number;
  word: string;
  translation: string;
  phonetic?: string | null;
  definition?: string | null;
  masteryLevel: number;
}

export default function VocabularyPage() {
  const router = useRouter();
  const [words, setWords] = useState<Word[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const fetchWords = useCallback(async (q?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      params.set("limit", "100");
      const res = await fetch(`/api/vocabulary?${params}`);
      const data = await res.json();
      setWords(data.words || []);
    } catch {
      setWords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWords(search || undefined);
  }, [search, fetchWords]);

  return (
    <div className="min-h-full">
      <Header
        title="Vocabulary"
        action={
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center justify-center touch-target text-[var(--color-accent)]"
          >
            <Plus size={20} />
          </button>
        }
      />
      <div className="p-4 space-y-3">
        <SearchBar value={search} onChange={setSearch} />

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 bg-white rounded-xl animate-pulse" />
            ))}
          </div>
        ) : words.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📚</p>
            <p className="text-zinc-500 text-sm">
              {search ? "No words found" : "No words yet"}
            </p>
            <button
              onClick={() => setShowAdd(true)}
              className="mt-3 text-sm text-[var(--color-accent)] font-medium"
            >
              Add your first word
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {words.map((word) => (
              <WordCard
                key={word.id}
                word={word.word}
                translation={word.translation}
                phonetic={word.phonetic}
                masteryLevel={word.masteryLevel}
                onClick={() => router.push(`/vocabulary/${word.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* FAB on mobile for quick add */}
      {words.length > 0 && (
        <button
          onClick={() => setShowAdd(true)}
          className="fixed bottom-20 right-4 z-40 w-12 h-12 bg-[var(--color-accent)] text-white rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-transform"
        >
          <Plus size={24} />
        </button>
      )}

      <AddWordSheet
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onAdded={() => fetchWords(search || undefined)}
      />
    </div>
  );
}
