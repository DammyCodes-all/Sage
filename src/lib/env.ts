/**
 * Server-only configuration.
 *
 * Nothing in this file may be imported from a client component. The model key
 * and the recovery-code pepper must never reach the browser.
 */

const DEFAULT_DATABASE_URL = "file:./data/sage.db";
const DEV_RECOVERY_PEPPER = "sage-local-development-pepper";

export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL?.trim() || DEFAULT_DATABASE_URL;
}

export function getTursoAuthToken(): string | undefined {
  return process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
}

/**
 * Mixed into recovery-code hashes so a leaked database does not let someone
 * brute-force short recovery codes offline. Required in production.
 */
export function getRecoveryPepper(): string {
  const pepper = process.env.RECOVERY_HASH_PEPPER?.trim();

  if (process.env.NODE_ENV === "production") {
    if (!pepper || pepper === "change-me" || pepper.length < 16) {
      throw new Error(
        "RECOVERY_HASH_PEPPER must be a unique secret of at least 16 characters in production. Generate one with: openssl rand -hex 32",
      );
    }

    return pepper;
  }

  return pepper || DEV_RECOVERY_PEPPER;
}

export function getGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to .env to generate questions.",
    );
  }

  return {
    apiKey,
    model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
  };
}
