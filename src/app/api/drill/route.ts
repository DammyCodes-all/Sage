import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { attemptQuestions, attempts } from "@/lib/db/schema";
import {
  buildDrillSet,
  getConceptMisses,
  pickDrillConcepts,
} from "@/lib/drill";
import { getCurrentProfile } from "@/lib/participant";

/**
 * Builds a drill set from the learner's misses. No model call: the set
 * comes from the bank plus the learner's own verified questions for the
 * three weakest concepts, snapshotted into `attempt_questions`.
 */
export async function POST() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const misses = await getConceptMisses(profile.id);
  const concepts = pickDrillConcepts(misses);

  if (concepts.length === 0) {
    return NextResponse.json(
      { error: "Answer a few quizzes first. Drill needs misses to work with." },
      { status: 400 },
    );
  }

  const set = await buildDrillSet(profile.id, concepts);

  if (set.length === 0) {
    return NextResponse.json(
      { error: "No practice material for those concepts yet." },
      { status: 404 },
    );
  }

  const [attempt] = await db
    .insert(attempts)
    .values({ userId: profile.id, mode: "drill", snippetId: null })
    .returning({ id: attempts.id });

  for (const [position, item] of set.entries()) {
    await db.insert(attemptQuestions).values({
      attemptId: attempt.id,
      questionId: item.id,
      position,
    });
  }

  return NextResponse.json(
    { attemptId: attempt.id, concepts, count: set.length },
    { status: 201 },
  );
}
