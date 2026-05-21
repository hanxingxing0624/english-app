import { db, schema } from "@/lib/db";
import { eq, like, and, desc, sql } from "drizzle-orm";

export interface WordInput {
  word: string;
  translation: string;
  definition?: string;
  partOfSpeech?: string;
  phonetic?: string;
  audioUrl?: string;
  examples?: string;
}

export async function listWords(params: {
  q?: string;
  mastery?: number;
  page?: number;
  limit?: number;
}) {
  const { q, mastery, page = 1, limit = 50 } = params;
  const offset = (page - 1) * limit;

  let where = undefined;
  if (q) where = like(schema.words.word, `%${q}%`);
  if (mastery !== undefined)
    where = where
      ? and(where, eq(schema.words.masteryLevel, mastery))
      : eq(schema.words.masteryLevel, mastery);

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(schema.words)
      .where(where)
      .orderBy(desc(schema.words.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(schema.words)
      .where(where),
  ]);

  return { words: items, total: countResult[0]?.count || 0 };
}

export async function getWord(id: number) {
  const [word] = await db.select().from(schema.words).where(eq(schema.words.id, id));
  return word || null;
}

export async function addWord(input: WordInput) {
  const [existing] = await db
    .select()
    .from(schema.words)
    .where(eq(schema.words.word, input.word.toLowerCase().trim()));
  if (existing) {
    const [updated] = await db
      .update(schema.words)
      .set({ reviewCount: (existing.reviewCount || 0) + 1, lastReviewedAt: Date.now() })
      .where(eq(schema.words.id, existing.id))
      .returning();
    return updated;
  }

  const [word] = await db
    .insert(schema.words)
    .values({
      word: input.word.toLowerCase().trim(),
      translation: input.translation,
      definition: input.definition || null,
      partOfSpeech: input.partOfSpeech || null,
      phonetic: input.phonetic || null,
      audioUrl: input.audioUrl || null,
      examples: input.examples || null,
      masteryLevel: 0,
      reviewCount: 1,
      lastReviewedAt: Date.now(),
      createdAt: Date.now(),
    })
    .returning();
  return word;
}

export async function deleteWord(id: number) {
  await db.delete(schema.words).where(eq(schema.words.id, id));
}
