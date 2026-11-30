import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { getConcept, isConceptId } from "@/lib/concepts";
import { db } from "@/lib/db";
import { questions, snippets } from "@/lib/db/schema";
import { generateDrillSet } from "@/lib/gemini";
import { getConceptMisses, pickDrillConcepts } from "@/lib/drill";
import { getCurrentProfile } from "@/lib/participant";

const QUESTIONS_PER_CONCEPT = 2;

/**
 * Writes a fresh drill set: one short program per weak concept plus
 * questions about it. Nothing is verified yet: the client runs each
 * question through the Python runner and confirms only what the run
 * proves, exactly like pasted code. Concepts with nothing usable fall
 * back to bank questions at confirm time.
 */
export async function POST() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const misses = await getConceptMisses(profile.id);
  const concepts = pickDrillConcepts(misses);

  if (concepts.length === 0) {
    return NextResponse.json(
      { error: "Answer a few quizzes first. Drill needs misses to work with." },
      { status: 400 },
    );
  }

  const settled = await Promise.allSettled(
    concepts.map((concept) =>
      generateDrillSet(
        concept,
        getConcept(concept).label,
        QUESTIONS_PER_CONCEPT,
      ),
    ),
  );

  const sets: {
    snippetId: string;
    concept: string;
    code: string;
    questions: {
      id: string;
      type: "output" | "bug";
      concept: string;
      prompt: string;
      options: string[];
      proposedCorrect: number;
      explanation: string;
      stdin: string;
      harness: string;
      scope?: "full" | "last-line";
      claimedStdout: string;
      variantCode: string | null;
      fixedCode: string | null;
      claimedFixedStdout: string | null;
    }[];
  }[] = [];

  for (const [i, result] of settled.entries()) {
    if (result.status !== "fulfilled") continue;
    const concept = concepts[i];
    const code = result.value.code.replace(/\s+$/, "");
    if (code.length === 0) continue;
    const usable = result.value.questions.filter(
      (q) => isConceptId(q.concept) && q.concept === concept,
    );
    if (usable.length === 0) continue;

    const [snippet] = await db
      .insert(snippets)
      .values({
        userId: profile.id,
        source: "drill",
        language: "python",
        code,
        codeHash: createHash("sha256").update(code, "utf8").digest("hex"),
      })
      .returning({ id: snippets.id });

    const generated = [];
    for (const q of usable) {
      const rawVariant = (q.variant_code ?? "").trim();
      const variantCode =
        rawVariant !== "" && rawVariant !== code.trim() ? rawVariant : null;
      const [row] = await db
        .insert(questions)
        .values({
          snippetId: snippet.id,
          concept,
          type: q.type,
          prompt: q.prompt,
          options: q.options,
          correctIndex: q.proposed_correct,
          explanation: q.explanation,
          variantCode,
          verified: false,
        })
        .returning();
      generated.push({
        id: row.id,
        type: q.type,
        concept: q.concept,
        prompt: q.prompt,
        options: q.options,
        proposedCorrect: q.proposed_correct,
        explanation: q.explanation,
        stdin: q.stdin,
        harness: q.harness,
        scope: q.scope,
        claimedStdout: q.claimed_stdout,
        variantCode,
        fixedCode: q.fixed_code ?? null,
        claimedFixedStdout: q.claimed_fixed_stdout ?? null,
      });
    }

    sets.push({ snippetId: snippet.id, concept, code, questions: generated });
  }

  if (sets.length === 0) {
    return NextResponse.json(
      {
        error:
          "Could not write fresh questions. The practice bank is the safer path.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ sets }, { status: 201 });
}
