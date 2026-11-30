import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

import { CONCEPT_IDS } from "../concepts";
import {
  ATTEMPT_MODE_IDS,
  LANGUAGE_IDS,
  QUESTION_TYPE_IDS,
  SNIPPET_SOURCE_IDS,
} from "../languages";

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

export const profiles = sqliteTable("profiles", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  /** Human-readable code shown to the learner and kept in the session cookie. */
  participantCode: text("participant_code").notNull().unique(),
  /** SHA-256 of the recovery code plus a server-side pepper. Never the code itself. */
  recoveryCodeHash: text("recovery_code_hash").notNull().unique(),
  level: text("level"),
  course: text("course"),
  aiUseFrequency: text("ai_use_frequency").notNull(),
  consentedAt: integer("consented_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const snippets = sqliteTable(
  "snippets",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    source: text("source", { enum: SNIPPET_SOURCE_IDS }).notNull(),
    language: text("language", { enum: LANGUAGE_IDS }).notNull(),
    /** Specific name for `other` code, for example "Java". Null otherwise. */
    languageLabel: text("language_label"),
    code: text("code").notNull(),
    codeHash: text("code_hash").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index("snippets_user_id_idx").on(table.userId),
    index("snippets_code_hash_idx").on(table.codeHash),
  ],
);

export const questions = sqliteTable(
  "questions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    snippetId: text("snippet_id")
      .notNull()
      .references(() => snippets.id, { onDelete: "cascade" }),
    concept: text("concept", { enum: CONCEPT_IDS }).notNull(),
    type: text("type", { enum: QUESTION_TYPE_IDS }).notNull(),
    prompt: text("prompt").notNull(),
    options: text("options", { mode: "json" }).$type<string[]>().notNull(),
    correctIndex: integer("correct_index").notNull(),
    explanation: text("explanation").notNull(),
    verified: integer("verified", { mode: "boolean" }).notNull().default(false),
    /**
     * Full program shown for this question when it differs slightly from
     * the pasted code (1 to 2 lines). Null means show the snippet code.
     * Each question stays self-contained: the learner always sees the
     * exact code the prompt asks about.
     */
    variantCode: text("variant_code"),
  },
  (table) => [
    index("questions_snippet_id_idx").on(table.snippetId),
    index("questions_concept_idx").on(table.concept),
    check("questions_correct_index_check", sql`${table.correctIndex} >= 0`),
  ],
);

export const attempts = sqliteTable(
  "attempts",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    mode: text("mode", { enum: ATTEMPT_MODE_IDS }).notNull(),
    /** Null for Drill sets, which can span several snippets. */
    snippetId: text("snippet_id").references(() => snippets.id, {
      onDelete: "set null",
    }),
    startedAt: integer("started_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    finishedAt: integer("finished_at", { mode: "timestamp_ms" }),
  },
  (table) => [
    index("attempts_user_started_idx").on(table.userId, table.startedAt),
  ],
);

export const responses = sqliteTable(
  "responses",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    attemptId: text("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    chosenIndex: integer("chosen_index").notNull(),
    certainty: integer("certainty").notNull(),
    isCorrect: integer("is_correct", { mode: "boolean" }).notNull(),
    timeMs: integer("time_ms").notNull(),
  },
  (table) => [
    index("responses_attempt_id_idx").on(table.attemptId),
    index("responses_question_id_idx").on(table.questionId),
    check("responses_certainty_check", sql`${table.certainty} between 1 and 4`),
    check("responses_chosen_index_check", sql`${table.chosenIndex} >= 0`),
  ],
);

/**
 * Snapshot of the question set for attempts that span snippets.
 * Drill builds a set from weak concepts at creation time; the rows fix
 * that set so a reload shows the same questions even as new misses land.
 */
export const attemptQuestions = sqliteTable(
  "attempt_questions",
  {
    attemptId: text("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (table) => [
    index("attempt_questions_attempt_idx").on(table.attemptId, table.position),
  ],
);

export const profilesRelations = relations(profiles, ({ many }) => ({
  snippets: many(snippets),
  attempts: many(attempts),
}));

export const snippetsRelations = relations(snippets, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [snippets.userId],
    references: [profiles.id],
  }),
  questions: many(questions),
  attempts: many(attempts),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  snippet: one(snippets, {
    fields: [questions.snippetId],
    references: [snippets.id],
  }),
  responses: many(responses),
}));

export const attemptsRelations = relations(attempts, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [attempts.userId],
    references: [profiles.id],
  }),
  snippet: one(snippets, {
    fields: [attempts.snippetId],
    references: [snippets.id],
  }),
  responses: many(responses),
  items: many(attemptQuestions),
}));

export const responsesRelations = relations(responses, ({ one }) => ({
  attempt: one(attempts, {
    fields: [responses.attemptId],
    references: [attempts.id],
  }),
  question: one(questions, {
    fields: [responses.questionId],
    references: [questions.id],
  }),
}));

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type Snippet = typeof snippets.$inferSelect;
export type NewSnippet = typeof snippets.$inferInsert;
export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;
export type Attempt = typeof attempts.$inferSelect;
export type NewAttempt = typeof attempts.$inferInsert;
export type Response = typeof responses.$inferSelect;
export type NewResponse = typeof responses.$inferInsert;
