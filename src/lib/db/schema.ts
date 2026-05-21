import { sqliteTable, text, integer, real, index } from "drizzle-orm/sqlite-core";

export const words = sqliteTable(
  "words",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    word: text("word").notNull(),
    translation: text("translation").notNull(),
    definition: text("definition"),
    partOfSpeech: text("part_of_speech"),
    phonetic: text("phonetic"),
    audioUrl: text("audio_url"),
    examples: text("examples"),
    masteryLevel: integer("mastery_level").default(0),
    reviewCount: integer("review_count").default(0),
    lastReviewedAt: integer("last_reviewed_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("word_idx").on(table.word), index("mastery_idx").on(table.masteryLevel)]
);

export const practiceSessions = sqliteTable("practice_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type").notNull(),
  prompt: text("prompt").notNull(),
  expectedText: text("expected_text"),
  userTranscript: text("user_transcript"),
  score: real("score"),
  feedback: text("feedback"),
  duration: integer("duration"),
  createdAt: integer("created_at").notNull(),
});

export const conversationMessages = sqliteTable("conversation_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  audioUrl: text("audio_url"),
  createdAt: integer("created_at").notNull(),
});

export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  topic: text("topic"),
  wordCount: integer("word_count").notNull(),
  difficulty: text("difficulty").default("intermediate"),
  publishedAt: integer("published_at").notNull(),
  isRead: integer("is_read").default(0),
  createdAt: integer("created_at").notNull(),
});

export const wordLookups = sqliteTable("word_lookups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  word: text("word").notNull(),
  translation: text("translation"),
  articleId: integer("article_id").references(() => articles.id),
  lookedUpAt: integer("looked_up_at").notNull(),
});

export const userProgress = sqliteTable("user_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  wordsLearned: integer("words_learned").default(0),
  practiceCount: integer("practice_count").default(0),
  conversationCount: integer("conversation_count").default(0),
  articlesRead: integer("articles_read").default(0),
  streakDay: integer("streak_day").default(0),
});
