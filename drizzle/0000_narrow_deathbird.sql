CREATE TABLE `attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`mode` text NOT NULL,
	`snippet_id` text,
	`started_at` integer NOT NULL,
	`finished_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`snippet_id`) REFERENCES `snippets`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `attempts_user_started_idx` ON `attempts` (`user_id`,`started_at`);--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`participant_code` text NOT NULL,
	`recovery_code_hash` text NOT NULL,
	`level` text,
	`course` text,
	`ai_use_frequency` text NOT NULL,
	`consented_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profiles_participant_code_unique` ON `profiles` (`participant_code`);--> statement-breakpoint
CREATE UNIQUE INDEX `profiles_recovery_code_hash_unique` ON `profiles` (`recovery_code_hash`);--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`snippet_id` text NOT NULL,
	`concept` text NOT NULL,
	`type` text NOT NULL,
	`prompt` text NOT NULL,
	`options` text NOT NULL,
	`correct_index` integer NOT NULL,
	`explanation` text NOT NULL,
	`verified` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`snippet_id`) REFERENCES `snippets`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "questions_correct_index_check" CHECK("questions"."correct_index" >= 0)
);
--> statement-breakpoint
CREATE INDEX `questions_snippet_id_idx` ON `questions` (`snippet_id`);--> statement-breakpoint
CREATE INDEX `questions_concept_idx` ON `questions` (`concept`);--> statement-breakpoint
CREATE TABLE `responses` (
	`id` text PRIMARY KEY NOT NULL,
	`attempt_id` text NOT NULL,
	`question_id` text NOT NULL,
	`chosen_index` integer NOT NULL,
	`certainty` integer NOT NULL,
	`is_correct` integer NOT NULL,
	`time_ms` integer NOT NULL,
	FOREIGN KEY (`attempt_id`) REFERENCES `attempts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "responses_certainty_check" CHECK("responses"."certainty" between 1 and 4),
	CONSTRAINT "responses_chosen_index_check" CHECK("responses"."chosen_index" >= 0)
);
--> statement-breakpoint
CREATE INDEX `responses_attempt_id_idx` ON `responses` (`attempt_id`);--> statement-breakpoint
CREATE INDEX `responses_question_id_idx` ON `responses` (`question_id`);--> statement-breakpoint
CREATE TABLE `snippets` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`source` text NOT NULL,
	`language` text NOT NULL,
	`code` text NOT NULL,
	`code_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `snippets_user_id_idx` ON `snippets` (`user_id`);--> statement-breakpoint
CREATE INDEX `snippets_code_hash_idx` ON `snippets` (`code_hash`);