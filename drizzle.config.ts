import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit loads `.env` automatically. Local development points at a
 * SQLite file; production points at Turso. The schema and the migration
 * folder are the same for both, so only the URL and token change.
 */
const url = process.env.DATABASE_URL ?? "file:./data/sage.db";
const isRemote = url.startsWith("libsql://") || url.startsWith("https://");

const shared = {
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  strict: true,
  verbose: true,
} as const;

export default isRemote
  ? defineConfig({
      ...shared,
      dialect: "turso",
      dbCredentials: {
        url,
        authToken: process.env.TURSO_AUTH_TOKEN,
      },
    })
  : defineConfig({
      ...shared,
      dialect: "sqlite",
      dbCredentials: { url },
    });
