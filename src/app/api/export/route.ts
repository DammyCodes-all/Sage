import { db } from "@/lib/db";
import { getCurrentProfile } from "@/lib/participant";

/**
 * CSV export of the signed-in learner's own responses. Learner-only: every
 * row belongs to the participant code in the session cookie.
 *
 * Direct DB equivalent for the research team (same rows, all learners):
 *
 *   sqlite3 data/sage.db
 *     "SELECT a.mode, q.concept, q.type, q.verified, r.chosen_index,
 *             r.certainty, r.is_correct, r.time_ms
 *      FROM responses r
 *      JOIN attempts a ON a.id = r.attempt_id
 *      JOIN questions q ON q.id = r.question_id;"
 */

function cell(value: string | number | boolean | null): string {
  if (value === null) return "";
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return new Response("Sign in first.", { status: 401 });
  }

  const rows = await db.query.responses.findMany({
    with: {
      attempt: true,
      question: { with: { snippet: true } },
    },
  });

  const mine = rows.filter((row) => row.attempt.userId === profile.id);

  const header = [
    "attempt_id",
    "mode",
    "started_at",
    "question_id",
    "concept",
    "type",
    "language",
    "verified",
    "chosen_index",
    "certainty",
    "is_correct",
    "time_ms",
  ];

  const lines = [
    header.join(","),
    ...mine.map((row) =>
      [
        row.attemptId,
        row.attempt.mode,
        row.attempt.startedAt.toISOString(),
        row.questionId,
        row.question.concept,
        row.question.type,
        row.question.snippet.language,
        row.question.verified ? "true" : "false",
        row.chosenIndex,
        row.certainty,
        row.isCorrect ? "true" : "false",
        row.timeMs,
      ]
        .map(cell)
        .join(","),
    ),
  ];

  return new Response(`${lines.join("\n")}\n`, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sage-responses.csv"',
    },
  });
}
