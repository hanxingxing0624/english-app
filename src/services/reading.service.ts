import { db, schema } from "@/lib/db";
import { eq, desc, lt } from "drizzle-orm";

export async function getTodayArticle() {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  const [article] = await db
    .select()
    .from(schema.articles)
    .where(eq(schema.articles.publishedAt, startOfDay))
    .limit(1);
  return article || null;
}

export async function getArticle(id: number) {
  const [article] = await db.select().from(schema.articles).where(eq(schema.articles.id, id));
  if (article) {
    await db.update(schema.articles).set({ isRead: 1 }).where(eq(schema.articles.id, id));
  }
  return article || null;
}

export async function getArchive(limit = 30) {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  const articles = await db
    .select()
    .from(schema.articles)
    .where(lt(schema.articles.publishedAt, startOfDay))
    .orderBy(desc(schema.articles.publishedAt))
    .limit(limit);
  return articles;
}

export async function saveArticle(article: {
  title: string;
  content: string;
  summary?: string;
  topic?: string;
  wordCount: number;
  difficulty?: string;
}) {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  const [existing] = await db
    .select()
    .from(schema.articles)
    .where(eq(schema.articles.publishedAt, startOfDay));
  if (existing) return existing;

  const [saved] = await db
    .insert(schema.articles)
    .values({
      title: article.title,
      content: article.content,
      summary: article.summary || null,
      topic: article.topic || null,
      wordCount: article.wordCount,
      difficulty: article.difficulty || "intermediate",
      publishedAt: startOfDay,
      isRead: 0,
      createdAt: Date.now(),
    })
    .returning();
  return saved;
}

export async function lookupWordInReading(word: string, articleId?: number) {
  const { lookupWord } = await import("@/lib/dictionary/lookup");
  const result = await lookupWord(word);
  if (result) {
    await db.insert(schema.wordLookups).values({
      word: word.toLowerCase().trim(),
      translation: result.translation,
      articleId: articleId || null,
      lookedUpAt: Date.now(),
    });
  }
  return result;
}
