import { createHash, randomBytes } from "node:crypto";

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextResponse } from "next/server";

import { db } from "./db";
import { profiles, type Profile } from "./db/schema";
import { getRecoveryPepper } from "./env";

export const PARTICIPANT_COOKIE = "sage_participant";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/**
 * Crockford-style alphabet: no 0/O, 1/I/L, so a code read off a phone screen
 * and typed back in is unlikely to be mistyped.
 */
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function randomCode(length: number): string {
  const bytes = randomBytes(length);
  let code = "";

  for (let index = 0; index < length; index += 1) {
    // 256 is an exact multiple of the 32-character alphabet, so this is
    // unbiased.
    code += CODE_ALPHABET[bytes[index] % CODE_ALPHABET.length];
  }

  return code;
}

function group(code: string, size: number): string {
  return code.match(new RegExp(`.{1,${size}}`, "g"))!.join("-");
}

export function generateParticipantCode(): string {
  return `SAGE-${group(randomCode(8), 4)}`;
}

export function generateRecoveryCode(): string {
  return group(randomCode(16), 4);
}

/** Case- and separator-insensitive, so pasted codes still work. */
export function normalizeCode(code: string): string {
  return code.replace(/[^a-z0-9]/gi, "").toUpperCase();
}

export function hashRecoveryCode(code: string): string {
  return createHash("sha256")
    .update(`${getRecoveryPepper()}:${normalizeCode(code)}`)
    .digest("hex");
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const cookieStore = await cookies();
  const participantCode = cookieStore.get(PARTICIPANT_COOKIE)?.value;

  if (!participantCode) return null;

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.participantCode, participantCode),
  });

  return profile ?? null;
}

/** Use at the top of any learner page. Sends first-time visitors to consent. */
export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/consent");
  }

  return profile;
}

export function setParticipantCookie(
  response: NextResponse,
  participantCode: string,
): void {
  response.cookies.set({
    name: PARTICIPANT_COOKIE,
    value: participantCode,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
}

export function clearParticipantCookie(response: NextResponse): void {
  response.cookies.set({
    name: PARTICIPANT_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
