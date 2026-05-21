import { db, schema } from "@/lib/db";
import { desc, sql } from "drizzle-orm";

export async function getHistory(limit = 100) {
  const messages = await db
    .select()
    .from(schema.conversationMessages)
    .orderBy(desc(schema.conversationMessages.createdAt))
    .limit(limit);
  return messages.reverse();
}

export async function addMessage(role: "user" | "assistant", content: string, audioUrl?: string | null) {
  const [msg] = await db
    .insert(schema.conversationMessages)
    .values({ role, content, audioUrl: audioUrl || null, createdAt: Date.now() })
    .returning();
  return msg;
}

export async function clearHistory() {
  await db.delete(schema.conversationMessages);
}

export async function getContext(limit = 20) {
  const messages = await db
    .select()
    .from(schema.conversationMessages)
    .orderBy(desc(schema.conversationMessages.createdAt))
    .limit(limit);
  return messages.reverse();
}
