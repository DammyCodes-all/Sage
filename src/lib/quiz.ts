import { and, asc, eq } from "drizzle-orm";

import { isConceptId, type ConceptId } from "./concepts";
import { db } from "./db";
import {
  attemptQuestions,
  attempts,
  questions,
  snippets,
  type Attempt,
} from "./db/schema";
import { displayLanguageName, type QuestionType } from "./languages";

export type QuizQuestion = {
  id: string;
  concept: ConceptId;
  type: QuestionType;
  prompt: string;
  options: string[];
  code: string;
  language: string;
  /** Display name for the code header, for example "Java" for other code. */
  languageLabel: string | null;
  /** True when the shown code is a small change from the pasted code. */
  isVariant: boolean;
  verified: boolean;
};

function toQuizQuestion(row: {
  id: string;
  concept: string;
  type: string;
  prompt: string;
  options: unknown;
  code: string;
  variantCode: string | null;
  language: string;
  languageLabel: string | null;
  verified: boolean;
}): QuizQuestion | null {
  if (!isConceptId(row.concept)) return null;
  if (!Array.isArray(row.options) || row.options.length !== 4) return null;
  if (row.type !== "output" && row.type !== "bug" && row.type !== "explain") {
    return null;
  }
  const code =
    row.variantCode && row.variantCode.trim() !== ""
      ? row.variantCode
      : row.code;
  return {
    id: row.id,
    concept: row.concept,
    type: row.type,
    prompt: row.prompt,
    options: row.options as string[],
    code,
    language: row.language,
    languageLabel: displayLanguageName(row.language, row.languageLabel, code),
    isVariant:
      !!row.variantCode &&
      row.variantCode.trim() !== "" &&
      row.variantCode.trim() !== row.code.trim(),
    verified: row.verified,
  };
}

/** The full Appendix A bank run, in stable id order. */
export async function getBankQuestions(): Promise<QuizQuestion[]> {
  const rows = await db
    .select({
      id: questions.id,
      concept: questions.concept,
      type: questions.type,
      prompt: questions.prompt,
      options: questions.options,
      code: snippets.code,
      variantCode: questions.variantCode,
      language: snippets.language,
      languageLabel: snippets.languageLabel,
      verified: questions.verified,
    })
    .from(questions)
    .innerJoin(snippets, eq(questions.snippetId, snippets.id))
    .where(eq(snippets.source, "bank"))
    .orderBy(asc(questions.id));

  return rows.flatMap((row) => {
    const question = toQuizQuestion(row);
    return question ? [question] : [];
  });
}

export async function getOwnedAttempt(
  attemptId: string,
  userId: string,
): Promise<Attempt | null> {
  const attempt = await db.query.attempts.findFirst({
    where: and(eq(attempts.id, attemptId), eq(attempts.userId, userId)),
  });
  return attempt ?? null;
}

/**
 * Which sidebar home an attempt belongs to. Drill sets say drill, bank
 * runs say practice, and anything from pasted code says check (Trace
 * has no tab of its own, and it always starts from a paste).
 */
export async function getAttemptSection(
  attempt: Attempt,
): Promise<"practice" | "check" | "drill"> {
  if (attempt.mode === "drill") return "drill";
  if (!attempt.snippetId) return "practice";
  const snippet = await db.query.snippets.findFirst({
    where: eq(snippets.id, attempt.snippetId),
    columns: { source: true },
  });
  return snippet?.source === "pasted" ? "check" : "practice";
}

/**
 * Questions in scope for an attempt. A drill attempt carries its own
 * snapshot in `attempt_questions` so a reload shows the same set. A
 * pasted-code attempt covers that snippet only; a bank run (null snippet)
 * covers the whole bank.
 */
export async function getAttemptQuestions(
  attempt: Attempt,
): Promise<QuizQuestion[]> {
  const drillItems = await db
    .select({
      id: questions.id,
      concept: questions.concept,
      type: questions.type,
      prompt: questions.prompt,
      options: questions.options,
      code: snippets.code,
      variantCode: questions.variantCode,
      language: snippets.language,
      languageLabel: snippets.languageLabel,
      verified: questions.verified,
    })
    .from(attemptQuestions)
    .innerJoin(questions, eq(attemptQuestions.questionId, questions.id))
    .innerJoin(snippets, eq(questions.snippetId, snippets.id))
    .where(eq(attemptQuestions.attemptId, attempt.id))
    .orderBy(asc(attemptQuestions.position));

  if (drillItems.length > 0) {
    return drillItems.flatMap((row) => {
      const question = toQuizQuestion(row);
      return question ? [question] : [];
    });
  }

  if (attempt.snippetId) {
    const rows = await db
      .select({
        id: questions.id,
        concept: questions.concept,
        type: questions.type,
        prompt: questions.prompt,
        options: questions.options,
        code: snippets.code,
        variantCode: questions.variantCode,
        language: snippets.language,
        languageLabel: snippets.languageLabel,
        verified: questions.verified,
      })
      .from(questions)
      .innerJoin(snippets, eq(questions.snippetId, snippets.id))
      .where(eq(questions.snippetId, attempt.snippetId))
      .orderBy(asc(questions.id));

    return rows.flatMap((row) => {
      const question = toQuizQuestion(row);
      return question ? [question] : [];
    });
  }

  return getBankQuestions();
}
