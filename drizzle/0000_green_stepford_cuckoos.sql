CREATE TABLE `articles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`summary` text,
	`topic` text,
	`word_count` integer NOT NULL,
	`difficulty` text DEFAULT 'intermediate',
	`published_at` integer NOT NULL,
	`is_read` integer DEFAULT 0,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `conversation_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`role` text NOT NULL,
	`content` text NOT NULL,
	`audio_url` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `practice_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`prompt` text NOT NULL,
	`expected_text` text,
	`user_transcript` text,
	`score` real,
	`feedback` text,
	`duration` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `user_progress` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`words_learned` integer DEFAULT 0,
	`practice_count` integer DEFAULT 0,
	`conversation_count` integer DEFAULT 0,
	`articles_read` integer DEFAULT 0,
	`streak_day` integer DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `word_lookups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`word` text NOT NULL,
	`translation` text,
	`article_id` integer,
	`looked_up_at` integer NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `words` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`word` text NOT NULL,
	`translation` text NOT NULL,
	`definition` text,
	`part_of_speech` text,
	`phonetic` text,
	`audio_url` text,
	`examples` text,
	`mastery_level` integer DEFAULT 0,
	`review_count` integer DEFAULT 0,
	`last_reviewed_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `word_idx` ON `words` (`word`);--> statement-breakpoint
CREATE INDEX `mastery_idx` ON `words` (`mastery_level`);