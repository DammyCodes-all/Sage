import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { attempts, questions, responses } from "@/lib/db/schema";
import { getCurrentProfile } from "@/lib/participant";

const responsesSchema = z.object({
  attemptId: z.string().min(1),
  questionId: z.string().min(1),
  chosenIndex: z.number().int().min(0).max(3),
  certainty: z.number().int().min(1).max(4),
  timeMs: z.number().int().min(0).max(3_600_000),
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

  const parsed = responsesSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Pick an option and rate your certainty from 1 to 4." },
      { status: 400 },
    );
  }

  const { attemptId, questionId, chosenIndex, certainty, timeMs } = parsed.data;

  const attempt = await db.query.attempts.findFirst({
    where: and(eq(attempts.id, attemptId), eq(attempts.userId, profile.id)),
  });

  if (!attempt) {
    return NextResponse.json(
      { error: "That attempt was not found." },
      { status: 404 },
    );
  }

  if (attempt.finishedAt) {
    return NextResponse.json(
      { error: "That attempt is already finished." },
      { status: 409 },
    );
  }

  const question = await db.query.questions.findFirst({
    where: eq(questions.id, questionId),
    with: { snippet: true },
  });

  if (!question) {
    return NextResponse.json(
      { error: "That question was not found." },
      { status: 404 },
    );
  }

  const inScope = attempt.snippetId
    ? question.snippetId === attempt.snippetId
    : question.snippet.source === "bank";

  if (!inScope) {
    return NextResponse.json(
      { error: "That question is not part of this attempt." },
      { status: 400 },
    );
  }

  const existing = await db.query.responses.findFirst({
    where: and(
      eq(responses.attemptId, attemptId),
      eq(responses.questionId, questionId),
    ),
  });

  if (existing) {
    return NextResponse.json(
      { error: "That question is already answered." },
      { status: 409 },
    );
  }

  const isCorrect = chosenIndex === question.correctIndex;

  await db.insert(responses).values({
    attemptId,
    questionId,
    chosenIndex,
    certainty,
    isCorrect,
    timeMs,
  });

  return NextResponse.json(
    {
      isCorrect,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
    },
    { status: 201 },
  );
}
