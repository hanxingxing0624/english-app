import { NextResponse } from "next/server";
import { saveArticle, getTodayArticle } from "@/services/reading.service";
import { ARTICLE_PROMPT, pickTopic } from "@/lib/ai/article";
import { chat } from "@/lib/ai/client";

function parseArticle(text: string) {
  const title = text.match(/TITLE:\s*(.+)/i)?.[1]?.trim() || "Untitled";
  const summary = text.match(/SUMMARY:\s*(.+)/i)?.[1]?.trim() || "";
  const difficulty = text.match(/DIFFICULTY:\s*(.+)/i)?.[1]?.trim() || "intermediate";
  const vocab = text.match(/VOCAB:\s*(.+)/i)?.[1]?.trim() || "";
  const vocabularyWords = vocab ? vocab.split(/,\s*/).map(w => w.trim()).filter(Boolean) : [];

  const contentMatch = text.match(/CONTENT:\s*([\s\S]*)/i);
  const content = contentMatch?.[1]?.trim() || "";

  return { title, summary, difficulty, vocabularyWords, content };
}

export async function POST() {
  try {
    const existing = await getTodayArticle();
    if (existing) return NextResponse.json({ article: existing, cached: true });

    const topic = pickTopic();
    const prompt = ARTICLE_PROMPT.replace("{TOPIC}", topic);

    console.log("[reading/generate] Starting for topic:", topic);
    const content = await chat(
      [{ role: "user", content: prompt }],
      { maxTokens: 2048, temperature: 0.9 }
    );

    console.log("[reading/generate] Response length:", content?.length || 0);
    if (!content) return NextResponse.json({ error: "AI returned empty response" }, { status: 500 });

    const data = parseArticle(content);
    if (!data.content) {
      console.error("[reading/generate] Parse failed. Raw:", content.slice(0, 500));
      return NextResponse.json({ error: "Failed to parse article" }, { status: 500 });
    }

    const wordCount = data.content.replace(/<[^>]*>/g, "").split(/\s+/).length;

    const article = await saveArticle({
      title: data.title,
      content: data.content,
      summary: data.summary,
      topic,
      wordCount,
      difficulty: data.difficulty,
    });

    return NextResponse.json({ article });
  } catch (err: any) {
    console.error("[reading/generate] Error:", err?.message || err, err?.status, err?.cause);
    return NextResponse.json(
      { error: err?.message || "Generation failed", detail: String(err) },
      { status: 500 }
    );
  }
}
