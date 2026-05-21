"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Mic, BookOpen, MessageCircle, FileText, ArrowRight } from "lucide-react";

interface Stats {
  wordsLearned: number;
  streak: number;
  practiceToday: number;
  articlesRead: number;
  todayArticleId: number | null;
  todayArticleTitle: string | null;
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({
    wordsLearned: 0, streak: 0, practiceToday: 0, articlesRead: 0,
    todayArticleId: null, todayArticleTitle: null,
  });

  const fetchStats = useCallback(async () => {
    try {
      const [vocabRes, readingRes] = await Promise.all([
        fetch("/api/vocabulary?limit=1"),
        fetch("/api/reading"),
      ]);

      const vocabData = await vocabRes.json();
      const readingData = await readingRes.json();

      // Count articles read
      const archive = readingData.archive || [];
      const readCount = archive.filter((a: { isRead: number }) => a.isRead === 1).length + (readingData.today?.isRead === 1 ? 1 : 0);

      setStats({
        wordsLearned: vocabData.total || 0,
        streak: 0,
        practiceToday: 0,
        articlesRead: readCount,
        todayArticleId: readingData.today?.id || null,
        todayArticleTitle: readingData.today?.title || null,
      });
    } catch { /* */ }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  return (
    <div className="min-h-full">
      <Header title="EnglishBoost" />
      <div className="p-4 space-y-4">
        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/vocabulary"
            className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100 active:scale-[0.98] transition-transform"
          >
            <BookOpen size={20} className="text-[var(--color-accent)] mb-2" />
            <p className="text-2xl font-bold text-[var(--color-accent)]">{stats.wordsLearned}</p>
            <p className="text-xs text-zinc-500 mt-1">Words Learned</p>
          </Link>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100">
            <p className="text-2xl mb-2">🔥</p>
            <p className="text-2xl font-bold text-[var(--color-warning)]">{stats.streak}</p>
            <p className="text-xs text-zinc-500 mt-1">Day Streak</p>
          </div>
          <Link
            href="/practice"
            className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100 active:scale-[0.98] transition-transform"
          >
            <Mic size={20} className="text-[var(--color-success)] mb-2" />
            <p className="text-2xl font-bold text-[var(--color-success)]">{stats.practiceToday}</p>
            <p className="text-xs text-zinc-500 mt-1">Practice Today</p>
          </Link>
          <Link
            href="/reading"
            className="bg-white rounded-xl p-4 shadow-sm border border-zinc-100 active:scale-[0.98] transition-transform"
          >
            <FileText size={20} className="text-purple-500 mb-2" />
            <p className="text-2xl font-bold text-purple-500">{stats.articlesRead}</p>
            <p className="text-xs text-zinc-500 mt-1">Articles Read</p>
          </Link>
        </div>

        {/* Today's reading highlight */}
        {stats.todayArticleId && (
          <Link
            href={`/reading/${stats.todayArticleId}`}
            className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-zinc-100 active:bg-zinc-50 transition-colors"
          >
            <span className="text-2xl">📰</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-zinc-900 truncate">
                {stats.todayArticleTitle}
              </p>
              <p className="text-xs text-zinc-400">Today&apos;s article is ready</p>
            </div>
            <ArrowRight size={16} className="text-zinc-300" />
          </Link>
        )}

        {/* Quick actions */}
        <div className="space-y-3">
          <Link
            href="/practice"
            className="flex items-center gap-3 bg-[var(--color-accent)] text-white rounded-xl p-4 shadow-sm active:scale-[0.98] transition-transform"
          >
            <span className="text-2xl">🎤</span>
            <div>
              <p className="font-semibold">Start Practice</p>
              <p className="text-sm opacity-80">Improve your pronunciation</p>
            </div>
          </Link>
          <Link
            href="/reading"
            className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-zinc-100 active:scale-[0.98] transition-transform"
          >
            <span className="text-2xl">📖</span>
            <div>
              <p className="font-semibold text-zinc-900">Daily Reading</p>
              <p className="text-sm text-zinc-500">Read today&apos;s article</p>
            </div>
          </Link>
          <Link
            href="/conversation"
            className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-zinc-100 active:scale-[0.98] transition-transform"
          >
            <span className="text-2xl">💬</span>
            <div>
              <p className="font-semibold text-zinc-900">AI Conversation</p>
              <p className="text-sm text-zinc-500">Chat with a language partner</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
