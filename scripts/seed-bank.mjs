/**
 * Seeds the practice bank into the database.
 *
 * Reads `src/data/practice-bank.json` and inserts one `snippets` row per
 * item plus one `questions` row per question. Bank snippets belong to a
 * dedicated `SAGE-BANK` profile (not a learner), so learner analyses must
 * exclude that participant code. Re-running is safe: rows are inserted with
 * OR IGNORE on their stable ids.
 *
 * Works against the local file and against Turso. Point DATABASE_URL at the
 * database you want to seed and set TURSO_AUTH_TOKEN when it is remote.
 *
 * Usage: pnpm db:seed
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createClient } from "@libsql/client";

import { loadEnvFiles } from "./load-env.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const bankPath = join(root, "src", "data", "practice-bank.json");

loadEnvFiles(root);

const databaseUrl = process.env.DATABASE_URL ?? "file:./data/sage.db";
const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

const bank = JSON.parse(readFileSync(bankPath, "utf8"));

function codeHash(code) {
  return createHash("sha256").update(code, "utf8").digest("hex");
}

const db = createClient({ url: databaseUrl, authToken });

await db.execute({
  sql: `INSERT OR IGNORE INTO profiles
        (id, participant_code, recovery_code_hash, ai_use_frequency, consented_at)
        VALUES ('00000000-0000-4000-8000-000000000001', 'SAGE-BANK', 'bank', 'often', 0)`,
  args: [],
});

let snippetCount = 0;
let questionCount = 0;

for (const item of bank) {
  const now = Date.now();
  const snippetResult = await db.execute({
    sql: `INSERT OR IGNORE INTO snippets
          (id, user_id, source, language, code, code_hash, created_at)
          VALUES (?, (SELECT id FROM profiles WHERE participant_code = 'SAGE-BANK'), 'bank', ?, ?, ?, ?)`,
    args: [item.id, item.language, item.code, codeHash(item.code), now],
  });
  snippetCount += Number(snippetResult.rowsAffected ?? 0);

  for (const question of item.questions) {
    const questionResult = await db.execute({
      sql: `INSERT OR IGNORE INTO questions
            (id, snippet_id, concept, type, prompt, options, correct_index, explanation, verified)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      args: [
        question.id,
        item.id,
        question.concept,
        question.type,
        question.prompt,
        JSON.stringify(question.options),
        question.correctIndex,
        question.explanation,
      ],
    });
    questionCount += Number(questionResult.rowsAffected ?? 0);
  }
}

console.log(
  `Seeded ${snippetCount} new snippet(s) and ${questionCount} new question(s).`,
);
db.close();
