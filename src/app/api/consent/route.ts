import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import {
  generateParticipantCode,
  generateRecoveryCode,
  hashRecoveryCode,
  setParticipantCookie,
} from "@/lib/participant";
import { AI_USE_IDS, LEVEL_IDS } from "@/lib/study";

const consentSchema = z.object({
  consent: z.literal(true),
  aiUseFrequency: z.enum(AI_USE_IDS),
  level: z.enum(LEVEL_IDS),
  course: z.string().trim().min(1).max(80),
});

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Expected a JSON request body." },
      { status: 400 },
    );
  }

  const parsed = consentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Tell us your level, your course and how often you use AI assistants, then confirm that you have read the study notice.",
      },
      { status: 400 },
    );
  }

  const { aiUseFrequency, level, course } = parsed.data;

  // A collision is astronomically unlikely, but a retry is cheaper than a
  // failed consent screen.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const participantCode = generateParticipantCode();
    const recoveryCode = generateRecoveryCode();

    try {
      await db.insert(profiles).values({
        participantCode,
        recoveryCodeHash: hashRecoveryCode(recoveryCode),
        aiUseFrequency,
        level,
        course,
      });

      const response = NextResponse.json(
        { participantCode, recoveryCode },
        { status: 201 },
      );
      setParticipantCookie(response, participantCode);

      return response;
    } catch (error) {
      if (!isUniqueViolation(error)) {
        console.error("Could not create participant", error);
        return NextResponse.json(
          {
            error: "Could not create your participant code. Please try again.",
          },
          { status: 500 },
        );
      }
    }
  }

  return NextResponse.json(
    { error: "Could not create your participant code. Please try again." },
    { status: 500 },
  );
}

function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const code = (error as { code?: unknown }).code;

  return (
    error.message.includes("UNIQUE constraint failed") ||
    String(code).includes("CONSTRAINT_UNIQUE")
  );
}
