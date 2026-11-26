import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { questions, snippets } from "@/lib/db/schema";
import { getCurrentProfile } from "@/lib/participant";

/**
 * Records what the runners proved. The client sends one entry per kept
 * question with the execution-decided answer; everything else on the
 * snippet is deleted so unverified guesses never reach a learner.
 */
const confirmSchema = z.object({
  snippetId: z.string().min(1),
  kept: z
    .array(
      z.object({
        questionId: z.string().min(1),
        correctIndex: z.number().int().min(0).max(3),
      }),
    )
    .max(6),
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
      { error: "Expected a snippet and the verified questions." },
      { status: 400 },
    );
  }

  const { snippetId, kept } = parsed.data;

  const snippet = await db.query.snippets.findFirst({
    where: and(
      eq(snippets.id, snippetId),
      eq(snippets.userId, profile.id),
      eq(snippets.source, "pasted"),
    ),
  });

  if (!snippet) {
    return NextResponse.json(
      { error: "That code was not found." },
      { status: 404 },
    );
  }

  const rows = await db.query.questions.findMany({
    where: eq(questions.snippetId, snippetId),
  });

  const keptById = new Map(kept.map((k) => [k.questionId, k.correctIndex]));
  let verified = 0;

  for (const row of rows) {
    const decided = keptById.get(row.id);

    if (decided === undefined || row.verified) continue;

    await db
      .update(questions)
      .set({ correctIndex: decided, verified: true })
      .where(eq(questions.id, row.id));
    verified += 1;
  }

  // Drop every question the runners could not prove. A learner only ever
  // answers verified questions or labelled-unverified ones.
  const dropIds = rows
    .filter((row) => !row.verified && !keptById.has(row.id))
    .map((row) => row.id);

  if (dropIds.length > 0) {
    await db.delete(questions).where(inArray(questions.id, dropIds));
  }

  return NextResponse.json({ verified }, { status: 200 });
}
