"use client";

import { useState } from "react";
import { X, Loader2, BookmarkPlus } from "lucide-react";
import toast from "react-hot-toast";

interface DictResult {
  word: string;
  phonetic?: string;
  definition?: string;
  partOfSpeech?: string;
  translation: string;
  examples: string[];
}

interface AddWordSheetProps {
  open: boolean;
  onClose: () => void;
  onAdded: () => void;
}

export function AddWordSheet({ open, onClose, onAdded }: AddWordSheetProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DictResult | null>(null);
  const [saving, setSaving] = useState(false);

  const handleLookup = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: query.trim() }),
      });
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setResult(data);
    } catch {
      toast.error("Word not found");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!result) return;
    setSaving(true);
    try {
      const res = await fetch("/api/vocabulary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: result.word,
          translation: result.translation,
          definition: result.definition,
          partOfSpeech: result.partOfSpeech,
          phonetic: result.phonetic,
          examples: JSON.stringify(result.examples),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Word added!");
      setQuery("");
      setResult(null);
      onAdded();
      onClose();
    } catch {
      toast.error("Failed to add word");
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={onClose}>
      <div
        className="w-full bg-white rounded-t-2xl p-4 safe-bottom max-h-[70vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-zinc-900">Add Word</h2>
          <button onClick={onClose} className="touch-target flex items-center justify-center text-zinc-400">
            <X size={20} />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLookup()}
            placeholder="Type a word..."
            className="flex-1 h-10 px-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-[var(--color-accent)]"
          />
          <button
            onClick={handleLookup}
            disabled={loading || !query.trim()}
            className="h-10 px-4 bg-[var(--color-accent)] text-white text-sm font-medium rounded-xl disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Lookup"}
          </button>
        </div>

        {result && (
          <div className="bg-zinc-50 rounded-xl p-4 space-y-3">
            <div>
              <p className="text-lg font-bold text-zinc-900">{result.word}</p>
              {result.phonetic && <p className="text-sm text-zinc-400">{result.phonetic}</p>}
              {result.partOfSpeech && (
                <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  {result.partOfSpeech}
                </span>
              )}
            </div>
            <div>
              <p className="text-xs text-zinc-400 mb-1">Translation</p>
              <p className="text-sm text-zinc-900 font-medium">{result.translation}</p>
            </div>
            {result.definition && (
              <div>
                <p className="text-xs text-zinc-400 mb-1">Definition</p>
                <p className="text-sm text-zinc-700">{result.definition}</p>
              </div>
            )}
            {result.examples.length > 0 && (
              <div>
                <p className="text-xs text-zinc-400 mb-1">Examples</p>
                {result.examples.map((ex, i) => (
                  <p key={i} className="text-xs text-zinc-600 italic mb-0.5">&ldquo;{ex}&rdquo;</p>
                ))}
              </div>
            )}
            <button
              onClick={handleAdd}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 h-10 bg-[var(--color-accent)] text-white rounded-xl text-sm font-medium active:scale-[0.98] transition-transform"
            >
              <BookmarkPlus size={16} />
              {saving ? "Adding..." : "Add to Vocabulary"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
