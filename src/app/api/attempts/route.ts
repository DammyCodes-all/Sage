import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { attempts, snippets } from "@/lib/db/schema";
import { ATTEMPT_MODE_IDS } from "@/lib/languages";
import { getCurrentProfile } from "@/lib/participant";

const attemptsSchema = z.object({
  mode: z.enum(ATTEMPT_MODE_IDS),
  snippetId: z.string().min(1).optional(),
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

  const parsed = attemptsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Expected a mode and an optional snippet." },
      { status: 400 },
    );
  }

  const { mode, snippetId } = parsed.data;

  if (snippetId) {
    const snippet = await db.query.snippets.findFirst({
      where: eq(snippets.id, snippetId),
    });

    if (
      !snippet ||
      (snippet.userId !== profile.id && snippet.source !== "bank")
    ) {
      return NextResponse.json(
        { error: "That code was not found." },
        { status: 404 },
      );
    }
  }

  const [attempt] = await db
    .insert(attempts)
    .values({
      userId: profile.id,
      mode,
      snippetId: snippetId ?? null,
    })
    .returning({ id: attempts.id });

  return NextResponse.json({ attemptId: attempt.id }, { status: 201 });
}
