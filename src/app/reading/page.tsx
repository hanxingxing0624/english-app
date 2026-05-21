"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { BookOpen, Clock, Loader2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

interface Article {
  id: number;
  title: string;
  summary?: string | null;
  topic?: string | null;
  wordCount: number;
  difficulty: string;
  isRead: number;
  publishedAt: number;
}

export default function ReadingPage() {
  const router = useRouter();
  const [today, setToday] = useState<Article | null>(null);
  const [archive, setArchive] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reading");
      const data = await res.json();
      setToday(data.today);
      setArchive(data.archive || []);
    } catch { /* */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/reading/generate", { method: "POST" });
      if (!res.ok) throw new Error("Failed");
      toast.success("Article generated!");
      fetchData();
    } catch {
      toast.error("Generation failed. Ensure OpenAI API key is set.");
    } finally {
      setGenerating(false);
    }
  };

  const todayDate = new Date();
  const dateStr = todayDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  if (loading) {
    return (
      <div className="min-h-full">
        <Header title="Daily Reading" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <Header title="Daily Reading" />
      <div className="p-4 space-y-4">
        {/* Today's article */}
        {today ? (
          <div
            onClick={() => router.push(`/reading/${today.id}`)}
            className="bg-white rounded-xl p-4 shadow-sm border border-blue-200 cursor-pointer active:bg-zinc-50"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                Today
              </span>
              {today.topic && (
                <span className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full">
                  {today.topic}
                </span>
              )}
              {today.isRead === 0 && (
                <span className="w-2 h-2 bg-[var(--color-accent)] rounded-full" />
              )}
            </div>
            <h2 className="text-base font-semibold text-zinc-900 mb-1">{today.title}</h2>
            {today.summary && (
              <p className="text-xs text-zinc-500 line-clamp-2 mb-2">{today.summary}</p>
            )}
            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <span>{today.wordCount} words</span>
              <span>{today.difficulty}</span>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-100 text-center">
            <BookOpen size={32} className="text-zinc-300 mx-auto mb-3" />
            <p className="text-sm text-zinc-500 mb-4">No article for today yet</p>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-accent)] text-white rounded-xl text-sm font-medium active:scale-95 transition-transform disabled:opacity-50"
            >
              {generating ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Sparkles size={16} />
              )}
              {generating ? "Generating..." : "Generate Today's Article"}
            </button>
            <p className="text-xs text-zinc-400 mt-2">Requires OpenAI API key</p>
          </div>
        )}

        {/* Date header */}
        <p className="text-xs text-zinc-400 font-medium">{dateStr}</p>

        {/* Archive */}
        {archive.length > 0 && (
          <div className="space-y-2">
            {archive.map((article) => (
              <div
                key={article.id}
                onClick={() => router.push(`/reading/${article.id}`)}
                className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100 cursor-pointer active:bg-zinc-50"
              >
                <div className="flex items-center gap-2 mb-1">
                  {article.topic && (
                    <span className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full">
                      {article.topic}
                    </span>
                  )}
                  {article.isRead === 1 && (
                    <span className="text-xs text-zinc-400 flex items-center gap-1">
                      <Clock size={10} /> Read
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-zinc-900">{article.title}</h3>
                <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                  <span>{article.wordCount} words</span>
                  <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
