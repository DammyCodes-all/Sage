import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { hashRecoveryCode, setParticipantCookie } from "@/lib/participant";

const restoreSchema = z.object({
  recoveryCode: z.string().trim().min(8).max(64),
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

  const parsed = restoreSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter the recovery code you saved when you started." },
      { status: 400 },
    );
  }

  const profile = await db.query.profiles.findFirst({
    where: eq(
      profiles.recoveryCodeHash,
      hashRecoveryCode(parsed.data.recoveryCode),
    ),
  });

  if (!profile) {
    return NextResponse.json(
      { error: "That recovery code does not match any saved history." },
      { status: 404 },
    );
  }

  const response = NextResponse.json({
    participantCode: profile.participantCode,
  });
  setParticipantCookie(response, profile.participantCode);

  return response;
}
