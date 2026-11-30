/**
 * Prints which database the app will use and whether it has the schema.
 *
 * Run this on the deployed machine, in the same directory and with the same
 * environment as `pnpm start`:
 *
 *   pnpm db:doctor
 *
 * A "no such table: profiles" error from the app almost always means the
 * database is reachable but empty: the migrations were never applied to it,
 * or the app is opening a different file than the one you migrated.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { createClient } from "@libsql/client";

import { loadEnvFiles } from "./load-env.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

loadEnvFiles(root);

const databaseUrl = process.env.DATABASE_URL?.trim() || "file:./data/sage.db";
const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

const EXPECTED_TABLES = [
  "profiles",
  "snippets",
  "questions",
  "attempts",
  "attempt_questions",
  "responses",
];

function describeTarget(url) {
  if (url.startsWith("file:")) {
    const path = url.slice("file:".length);
    const absolute = path.startsWith(":") ? path : resolve(root, path);
    return {
      kind: "local file",
      target: absolute,
      exists: existsSync(absolute),
    };
  }

  if (url.startsWith("libsql://") || url.startsWith("https://")) {
    const parsed = new URL(url.replace(/^libsql:\/\//, "https://"));
    return { kind: "remote libsql", target: parsed.host, exists: true };
  }

  return { kind: "unknown", target: url, exists: true };
}

function journalEntryCount() {
  try {
    const journal = JSON.parse(
      readFileSync(join(root, "drizzle", "meta", "_journal.json"), "utf8"),
    );
    return journal.entries.length;
  } catch {
    return 0;
  }
}

function printFixHint(schemaState) {
  console.error("");
  console.error("What to do next:");

  if (schemaState === "empty") {
    console.error("  Apply the migrations to this database:");
    console.error("    pnpm db:migrate");
    console.error("");
    console.error("  Then restart the app so it opens the migrated database.");
  } else if (schemaState === "partial") {
    console.error(
      "  Some tables are missing. Apply the pending migrations, then restart:",
    );
    console.error("    pnpm db:migrate");
  } else if (schemaState === "migrations-only") {
    console.error(
      "  The migrations record exists but the tables do not. This usually means",
    );
    console.error(
      "  the migration run and the app are pointing at different databases.",
    );
    console.error(
      "  Compare DATABASE_URL in this shell with the app service's environment.",
    );
  }
}

function redactUrl(url) {
  if (url.startsWith("file:")) return url;
  return url.replace(/\/\/([^@/]+@)?([^/?#]+).*/, "//$2");
}

const target = describeTarget(databaseUrl);

console.log(`Database URL: ${redactUrl(databaseUrl)}`);
console.log(`Kind:         ${target.kind}`);
console.log(`Target:       ${target.target}`);
console.log(`File exists:  ${target.exists}`);
console.log(`Auth token:   ${authToken ? "set" : "not set"}`);
console.log("");

const client = createClient({ url: databaseUrl, authToken });

try {
  const tableResult = await client.execute(
    "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
  );
  const tables = new Set(tableResult.rows.map((row) => String(row.name)));
  const present = EXPECTED_TABLES.filter((name) => tables.has(name));
  const missing = EXPECTED_TABLES.filter((name) => !tables.has(name));

  const journalCount = journalEntryCount();
  let appliedCount = 0;

  if (tables.has("__drizzle_migrations")) {
    const migrations = await client.execute(
      "SELECT COUNT(*) AS count FROM __drizzle_migrations",
    );
    appliedCount = Number(migrations.rows[0]?.count ?? 0);
  }

  console.log(`Schema tables: ${present.length ? present.join(", ") : "none"}`);
  console.log(
    `Missing tables: ${missing.length ? missing.join(", ") : "none"}`,
  );
  console.log(`Migrations applied: ${appliedCount} of ${journalCount}`);
  console.log("");

  if (tables.has("profiles")) {
    const counts = await client.execute(
      "SELECT (SELECT COUNT(*) FROM profiles) AS profiles, (SELECT COUNT(*) FROM snippets) AS snippets, (SELECT COUNT(*) FROM questions) AS questions",
    );
    const row = counts.rows[0] ?? {};
    console.log(
      `Rows: profiles=${row.profiles}, snippets=${row.snippets}, questions=${row.questions}`,
    );
  }

  const complete = missing.length === 0;
  let schemaState = "ok";

  if (tables.has("__drizzle_migrations") && present.length === 0) {
    schemaState = "migrations-only";
  } else if (present.length === 0) {
    schemaState = "empty";
  } else if (!complete) {
    schemaState = "partial";
  }

  if (schemaState !== "ok") {
    printFixHint(schemaState);
    process.exitCode = 1;
  } else if (target.kind === "local file") {
    console.log("");
    console.log(
      "This is a local file. It works on a VPS, but a redeploy that replaces the",
    );
    console.log(
      "app directory will wipe it. Use a Turso libsql:// URL if the host is ephemeral.",
    );
  }
} catch (error) {
  console.error(`Could not inspect the database: ${error.message}`);
  console.error("");
  console.error(
    "Check DATABASE_URL and TURSO_AUTH_TOKEN in the app service's environment.",
  );
  process.exitCode = 1;
} finally {
  client.close();
}
