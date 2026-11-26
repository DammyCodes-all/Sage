import { eq } from "drizzle-orm";

import type { ConceptId } from "./concepts";
import { db } from "./db";
import { attempts, questions, responses } from "./db/schema";

export type ConceptProgress = {
  concept: ConceptId;
  seen: number;
  correct: number;
  accuracy: number;
  avgCertainty: number | null;
  gap: number | null;
};

export type AttemptTrend = {
  attemptId: string;
  mode: string;
  startedAt: Date;
  answered: number;
  correct: number;
  accuracy: number;
  avgCertainty: number | null;
  gap: number | null;
};

/**
 * Learner-only stats. Every query starts from the learner's own attempts,
 * so responses are never mixed across participant codes.
 */
export async function getProgress(userId: string): Promise<{
  concepts: ConceptProgress[];
  trend: AttemptTrend[];
  totals: { answered: number; correct: number; accuracy: number };
}> {
  const ownedAttempts = await db
    .select()
    .from(attempts)
    .where(eq(attempts.userId, userId));
  const ownedIds = new Set(ownedAttempts.map((a) => a.id));

  const allResponses = await db.select().from(responses);
  const mine = allResponses.filter((r) => ownedIds.has(r.attemptId));

  const allQuestions = await db.select().from(questions);
  const questionById = new Map(allQuestions.map((q) => [q.id, q]));

  const byConcept = new Map<ConceptId, { seen: number; correct: number; certaintySum: number }>();
  for (const row of mine) {
    const q = questionById.get(row.questionId);
    if (!q) continue;
    const concept = q.concept as ConceptId;
    const entry = byConcept.get(concept) ?? { seen: 0, correct: 0, certaintySum: 0 };
    entry.seen += 1;
    if (row.isCorrect) entry.correct += 1;
    entry.certaintySum += row.certainty;
    byConcept.set(concept, entry);
  }

  const concepts: ConceptProgress[] = [...byConcept.entries()].map(
    ([concept, entry]) => {
      const accuracy = Math.round((entry.correct / entry.seen) * 100);
      const avgCertainty = entry.seen === 0 ? null : entry.certaintySum / entry.seen;
      const rescaled =
        avgCertainty === null ? null : Math.round(((avgCertainty - 1) / 3) * 100);
      return {
        concept,
        seen: entry.seen,
        correct: entry.correct,
        accuracy,
        avgCertainty,
        gap: rescaled === null ? null : rescaled - accuracy,
      };
    },
  ).sort((a, b) => a.accuracy - b.accuracy);

  const byAttempt = new Map<string, typeof mine>();
  for (const row of mine) {
    const list = byAttempt.get(row.attemptId) ?? [];
    list.push(row);
    byAttempt.set(row.attemptId, list);
  }

  const trend: AttemptTrend[] = ownedAttempts
    .filter((a) => byAttempt.has(a.id))
    .sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime())
    .map((attempt) => {
      const rows = byAttempt.get(attempt.id) ?? [];
      const correct = rows.filter((r) => r.isCorrect).length;
      const accuracy = rows.length === 0 ? 0 : Math.round((correct / rows.length) * 100);
      const avgCertainty =
        rows.length === 0
          ? null
          : rows.reduce((sum, r) => sum + r.certainty, 0) / rows.length;
      const rescaled =
        avgCertainty === null ? null : Math.round(((avgCertainty - 1) / 3) * 100);
      return {
        attemptId: attempt.id,
        mode: attempt.mode,
        startedAt: attempt.startedAt,
        answered: rows.length,
        correct,
        accuracy,
        avgCertainty,
        gap: rescaled === null ? null : rescaled - accuracy,
      };
    });

  const correct = mine.filter((r) => r.isCorrect).length;
  return {
    concepts,
    trend,
    totals: {
      answered: mine.length,
      correct,
      accuracy: mine.length === 0 ? 0 : Math.round((correct / mine.length) * 100),
    },
  };
}
