import { asc, eq } from "drizzle-orm";

import { CONCEPTS, type ConceptId } from "./concepts";
import { db } from "./db";
import { attempts, questions, responses, snippets } from "./db/schema";

export type ConceptMiss = {
  concept: ConceptId;
  label: string;
  seen: number;
  missed: number;
  accuracy: number;
};

/**
 * Misses per concept for one learner. Joins responses to their questions
 * through the learner's own attempts only, so nobody ever sees another
 * learner's weak spots.
 */
export async function getConceptMisses(userId: string): Promise<ConceptMiss[]> {
  const rows = await db
    .select({
      concept: questions.concept,
      isCorrect: responses.isCorrect,
      attemptId: responses.attemptId,
    })
    .from(responses)
    .innerJoin(questions, eq(responses.questionId, questions.id))
    .innerJoin(snippets, eq(questions.snippetId, snippets.id));

  // Filter to this learner's attempts: fetch the learner's attempt ids.
  const owned = await db
    .select({ id: attempts.id })
    .from(attempts)
    .where(eq(attempts.userId, userId));
  const ownedIds = new Set(owned.map((a) => a.id));

  const byConcept = new Map<ConceptId, { seen: number; missed: number }>();
  for (const row of rows) {
    if (!ownedIds.has(row.attemptId as string)) continue;
    const concept = row.concept as ConceptId;
    const entry = byConcept.get(concept) ?? { seen: 0, missed: 0 };
    entry.seen += 1;
    if (!row.isCorrect) entry.missed += 1;
    byConcept.set(concept, entry);
  }

  return CONCEPTS.map((c) => {
    const entry = byConcept.get(c.id) ?? { seen: 0, missed: 0 };
    return {
      concept: c.id,
      label: c.label,
      seen: entry.seen,
      missed: entry.missed,
      accuracy:
        entry.seen === 0
          ? 100
          : Math.round(((entry.seen - entry.missed) / entry.seen) * 100),
    };
  }).sort((a, b) => {
    // Weakest first: most misses, then lowest accuracy, then most seen.
    if (b.missed !== a.missed) return b.missed - a.missed;
    if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
    return b.seen - a.seen;
  });
}

export function pickDrillConcepts(misses: ConceptMiss[], count = 3): ConceptId[] {
  return misses.filter((m) => m.missed > 0).slice(0, count).map((m) => m.concept);
}

/**
 * Drill set: up to 6 questions from the bank plus the learner's own
 * verified pasted questions, covering the weak concepts. No model call.
 * Returns the rows in stable order so the snapshot is deterministic.
 */
export async function buildDrillSet(
  userId: string,
  concepts: ConceptId[],
  limit = 6,
): Promise<
  { id: string; concept: string; type: string; prompt: string }[]
> {
  if (concepts.length === 0) return [];

  const perConcept = 2;
  const picked: { id: string; concept: string; type: string; prompt: string }[] =
    [];

  for (const concept of concepts) {
    const rows = await db
      .select({
        id: questions.id,
        concept: questions.concept,
        type: questions.type,
        prompt: questions.prompt,
        snippetUserId: snippets.userId,
        snippetSource: snippets.source,
        verified: questions.verified,
      })
      .from(questions)
      .innerJoin(snippets, eq(questions.snippetId, snippets.id))
      .where(eq(questions.concept, concept))
      .orderBy(asc(questions.id))
      .limit(20);

    const usable = rows.filter(
      (r) =>
        r.snippetSource === "bank" ||
        (r.snippetUserId === userId && r.verified),
    );

    for (const row of usable.slice(0, perConcept)) {
      if (picked.length >= limit) break;
      if (picked.some((p) => p.id === row.id)) continue;
      picked.push({
        id: row.id,
        concept: row.concept,
        type: row.type,
        prompt: row.prompt,
      });
    }
  }

  return picked;
}

export type DrillPreview = {
  questionId: string;
  concept: ConceptId;
  prompt: string;
  code: string;
  language: string;
};
