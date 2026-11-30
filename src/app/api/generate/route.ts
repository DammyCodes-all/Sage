import { createHash } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { questions, snippets } from "@/lib/db/schema";
import { generateQuestions, type ModelQuestion } from "@/lib/gemini";
import { isConceptId } from "@/lib/concepts";
import { isVaguePrompt } from "@/lib/prompt-guard";
import {
  cleanLanguageName,
  displayLanguageName,
  guessOtherLanguage,
  sniffTypeScript,
  type Language,
} from "@/lib/languages";
import { getCurrentProfile } from "@/lib/participant";

const MAX_CHARS = 6000;
const MAX_LINES = 60;
const REQUEST_COUNT = 5;

const generateSchema = z.object({
  code: z.string().min(1).max(MAX_CHARS),
});

export type GeneratedQuestion = {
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
};

function toGenerated(row: {
  id: string;
  type: string;
  concept: string;
  prompt: string;
  options: unknown;
  correctIndex: number;
  explanation: string;
}): GeneratedQuestion {
  return {
    id: row.id,
    type: row.type as "output" | "bug",
    concept: row.concept,
    prompt: row.prompt,
    options: row.options as string[],
    proposedCorrect: row.correctIndex,
    explanation: row.explanation,
    stdin: "",
    harness: "",
    claimedStdout: "",
    variantCode: null,
    fixedCode: null,
    claimedFixedStdout: null,
  };
}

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

  const parsed = generateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Paste some code first." },
      { status: 400 },
    );
  }

  const code = parsed.data.code.replace(/\s+$/, "");

  if (code.length === 0) {
    return NextResponse.json(
      { error: "Paste some code first." },
      { status: 400 },
    );
  }

  if (code.split("\n").length > MAX_LINES) {
    return NextResponse.json(
      { error: `Keep it to about ${MAX_LINES} lines.` },
      { status: 400 },
    );
  }

  const codeHash = createHash("sha256").update(code, "utf8").digest("hex");

  // Cache: the same code from any learner reuses verified questions.
  // Rows are copied onto a fresh user-owned snippet, so nobody ever reads
  // another learner's record. The detected language travels with the cache.
  const cached = await db.query.snippets.findFirst({
    where: and(eq(snippets.codeHash, codeHash), eq(snippets.source, "pasted")),
    with: { questions: true },
  });

  const cachedVerified = cached?.questions.filter((q) => q.verified) ?? [];

  if (cached && cachedVerified.length >= 3) {
    const language = cached.language as Language;
    const cachedLabel = displayLanguageName(
      cached.language,
      cached.languageLabel,
      code,
    );
    const [copy] = await db
      .insert(snippets)
      .values({
        userId: profile.id,
        source: "pasted",
        language,
        languageLabel: cached.languageLabel,
        code,
        codeHash,
      })
      .returning({ id: snippets.id });

    for (const q of cachedVerified.slice(0, 5)) {
      await db.insert(questions).values({
        snippetId: copy.id,
        concept: q.concept,
        type: q.type,
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        verified: true,
      });
    }

    // Verified rows carry the decided answer, so the client can skip the run.
    const withAnswers = await db.query.questions.findMany({
      where: eq(questions.snippetId, copy.id),
    });

    return NextResponse.json(
      {
        snippetId: copy.id,
        cached: true,
        detectedLanguage: language,
        detectedLanguageName: cachedLabel,
        questions: withAnswers.map((q) => ({
          ...toGenerated(q),
          correctIndex: q.correctIndex,
        })),
      },
      { status: 200 },
    );
  }

  let modelQuestions: ModelQuestion[];
  let detected: "python" | "javascript" | "other";
  let reportedName: string | null = null;

  try {
    const result = await generateQuestions(code, REQUEST_COUNT);
    modelQuestions = result.questions;
    detected = result.language;
    reportedName = result.languageName;
  } catch (error) {
    console.error("Question generation failed", error);
    return NextResponse.json(
      {
        error:
          "The model did not return usable questions. Try the practice bank instead.",
      },
      { status: 502 },
    );
  }

  // The model reports TypeScript as JavaScript; sniff so storage and labels
  // can say TypeScript. The same runner checks both either way.
  const language: Language =
    detected === "javascript" && sniffTypeScript(code)
      ? "typescript"
      : detected;

  // Other code keeps the specific name the model reported so the header
  // can say Java instead of Other. Older rows without a name fall back to
  // a guess from the code shape.
  const languageLabel =
    detected === "other"
      ? (cleanLanguageName(reportedName) ??
        guessOtherLanguage(code)?.label ??
        null)
      : null;

  const [snippet] = await db
    .insert(snippets)
    .values({
      userId: profile.id,
      source: "pasted",
      language,
      languageLabel,
      code,
      codeHash,
    })
    .returning({ id: snippets.id });

  // Other languages have no runner. Each question must be self-contained:
  // the quiz shows the variant block when present, else the paste. Drop
  // vague prompts and harness runs here, before saving, since the client
  // starts Other quizzes without a verification pass. Variants stay
  // allowed: unlike harness runs, the learner sees them.
  if (detected === "other") {
    modelQuestions = modelQuestions.filter(
      (q) =>
        (q.stdin ?? "").trim() === "" &&
        (q.harness ?? "").trim() === "" &&
        q.scope !== "last-line" &&
        !isVaguePrompt(q.prompt, ""),
    );
    if (modelQuestions.length < 3) {
      await db.delete(snippets).where(eq(snippets.id, snippet.id));
      return NextResponse.json(
        {
          error:
            "The model did not return usable questions. Try the practice bank instead.",
        },
        { status: 502 },
      );
    }
  }

  const generated: GeneratedQuestion[] = [];

  for (const q of modelQuestions) {
    if (!isConceptId(q.concept)) continue;

    const rawVariant = (q.variant_code ?? "").trim();
    const variantCode =
      rawVariant !== "" && rawVariant !== code.trim() ? rawVariant : null;

    const [row] = await db
      .insert(questions)
      .values({
        snippetId: snippet.id,
        concept: q.concept,
        type: q.type,
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.proposed_correct,
        explanation: q.explanation,
        verified: false,
        variantCode,
      })
      .returning();

    generated.push({
      ...toGenerated(row),
      stdin: q.stdin,
      harness: q.harness,
      scope: q.scope,
      claimedStdout: q.claimed_stdout,
      variantCode,
      fixedCode: q.fixed_code ?? null,
      claimedFixedStdout: q.claimed_fixed_stdout ?? null,
    });
  }

  return NextResponse.json(
    {
      snippetId: snippet.id,
      cached: false,
      detectedLanguage: language,
      detectedLanguageName:
        displayLanguageName(language, languageLabel, code) ?? languageLabel,
      questions: generated,
    },
    { status: 201 },
  );
}
