import { and, asc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { isConceptId, type ConceptId } from "@/lib/concepts";
import { db } from "@/lib/db";
import {
  attemptQuestions,
  attempts,
  questions,
  snippets,
} from "@/lib/db/schema";
import { getCurrentProfile } from "@/lib/participant";

const FALLBACK_PER_CONCEPT = 2;

/**
 * Records what the runners proved for a fresh drill set. The client
 * sends one entry per kept question with the execution-decided answer;
 * everything else on the drill snippet is deleted. Concepts with
 * nothing kept fall back to bank questions so the set stays whole.
 */
const confirmSchema = z.object({
  sets: z
    .array(
      z.object({
        snippetId: z.string().min(1),
        concept: z.string().min(1),
        kept: z
          .array(
            z.object({
              questionId: z.string().min(1),
              correctIndex: z.number().int().min(0).max(3),
            }),
          )
          .max(4),
      }),
    )
    .min(1)
    .max(3),
});

export async function POST(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Expected a JSON request body." },
      { status: 400 },
    );
  }

  const parsed = confirmSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Expected the drill sets and the verified questions." },
      { status: 400 },
    );
  }

  const keptIds: string[] = [];
  const emptyConcepts: ConceptId[] = [];

  for (const set of parsed.data.sets) {
    const concept = set.concept;
    if (!isConceptId(concept)) continue;

    const snippet = await db.query.snippets.findFirst({
      where: and(
        eq(snippets.id, set.snippetId),
        eq(snippets.userId, profile.id),
        eq(snippets.source, "drill"),
      ),
    });

    if (!snippet) continue;

    const rows = await db.query.questions.findMany({
      where: eq(questions.snippetId, set.snippetId),
    });

    const keptById = new Map(
      set.kept.map((k) => [k.questionId, k.correctIndex]),
    );

    for (const row of rows) {
      const decided = keptById.get(row.id);
      if (decided === undefined || row.verified) continue;
      await db
        .update(questions)
        .set({ correctIndex: decided, verified: true })
        .where(eq(questions.id, row.id));
      keptIds.push(row.id);
    }

    const dropIds = rows
      .filter((row) => !row.verified && !keptById.has(row.id))
      .map((row) => row.id);

    if (dropIds.length > 0) {
      await db.delete(questions).where(inArray(questions.id, dropIds));
    }

    if (keptById.size === 0) emptyConcepts.push(concept);
  }

  for (const concept of emptyConcepts) {
    const fallback = await db
      .select({ id: questions.id })
      .from(questions)
      .innerJoin(snippets, eq(questions.snippetId, snippets.id))
      .where(and(eq(questions.concept, concept), eq(snippets.source, "bank")))
      .orderBy(asc(questions.id))
      .limit(FALLBACK_PER_CONCEPT);
    for (const row of fallback) keptIds.push(row.id);
  }

  if (keptIds.length === 0) {
    return NextResponse.json(
      { error: "No practice material for those concepts yet." },
      { status: 404 },
    );
  }

  const [attempt] = await db
    .insert(attempts)
    .values({ userId: profile.id, mode: "drill", snippetId: null })
    .returning({ id: attempts.id });

  for (const [position, questionId] of keptIds.entries()) {
    await db.insert(attemptQuestions).values({
      attemptId: attempt.id,
      questionId,
      position,
    });
  }

  return NextResponse.json({ attemptId: attempt.id }, { status: 201 });
}
