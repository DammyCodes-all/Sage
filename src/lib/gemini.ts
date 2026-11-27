import { z } from "zod";

import { CONCEPTS } from "./concepts";
import { getGeminiConfig } from "./env";

/**
 * The contract the model must satisfy. Options are always candidate
 * program outputs, so the runner can decide correctness by execution:
 * the correct option is the one that equals the real stdout.
 *
 * Most pasted code is static: it prints one fixed thing or nothing at
 * all. `harness` solves that. It is a short snippet appended to the code
 * before running, so one static file yields many dynamic runs:
 * a different function call per question, or empty for a plain run.
 * `stdin` covers programs that read input. Errors count as output:
 * when the run throws, `claimed_stdout` is the error text.
 */
const modelQuestionSchema = z
  .object({
    type: z.enum(["output", "bug"]),
    concept: z.string(),
    prompt: z.string().min(1).max(500),
    options: z.array(z.string().min(1).max(500)).length(4),
    proposed_correct: z.number().int().min(0).max(3),
    explanation: z.string().min(1).max(1500),
    stdin: z.string().max(500),
    harness: z.string().max(500),
    claimed_stdout: z.string().max(2000),
    fixed_code: z.string().max(6000).optional(),
    claimed_fixed_stdout: z.string().max(2000).optional(),
  })
  .refine((q) => CONCEPTS.some((c) => c.id === q.concept), {
    message: "Unknown concept tag",
  })
  .refine((q) => q.type === "output" || q.fixed_code, {
    message: "Bug questions need fixed_code",
  })
  .refine((q) => q.type === "output" || q.claimed_fixed_stdout !== undefined, {
    message: "Bug questions need claimed_fixed_stdout",
  });

const modelResponseSchema = z.object({
  language: z.enum(["python", "javascript", "other"]),
  questions: z.array(modelQuestionSchema).min(1).max(6),
});

export type ModelQuestion = z.infer<typeof modelQuestionSchema>;

const CONCEPT_LIST = CONCEPTS.map((c) => c.id).join(", ");

function buildPrompt(language: string, code: string, count: number): string {
  const ioNote =
    language === "javascript"
      ? "The program reads input through prompt(), readline() or __stdin and writes output through console.log(). Errors count as output: the error message is the stdout."
      : language === "python"
        ? "The program reads input through input() or sys.stdin and writes output through print(). Errors count as output: the error message is the stdout."
        : "The program writes its result to standard output. Errors count as output.";
  const harnessNote =
    language === "javascript"
      ? `"harness" is a short snippet appended to the code before running, e.g. "console.log(double(0))". Use it to create variety: when the code defines functions but prints one fixed thing or nothing, propose a different call per question so each run prints something different. Empty string means a plain run.`
      : `"harness" is a short snippet appended to the code before running, e.g. "print(double(0))". Use it to create variety: when the code defines functions but prints one fixed thing or nothing, propose a different call per question so each run prints something different. Empty string means a plain run.`;
  return [
    "You write short code-comprehension quizzes for undergraduates learning to read code.",
    `Language: ${language}.`,
    ioNote,
    harnessNote,
    "Code under test:",
    "```",
    code,
    "```",
    `Write ${count} multiple-choice questions about the code above.`,
    "Rules:",
    `- Mix "output" questions (what does this run print) and "bug" questions (what does the buggy run print, where the output exposes the bug).`,
    `- Every question runs base code plus its harness once with its stdin. "claimed_stdout" is that exact run's output. Never ask about edits, arguments, or values outside that run. When the program reads input, vary stdin across questions. When it defines functions, vary the harness call across questions.`,
    `- Prompts must ask about the actual run, never hypotheticals. Do not write suppose, what if, incorrectly changed, would have, should have. Ask what this run prints, what this call returns, what error this run throws.`,
    `- Every question has exactly 4 options. Options are candidate program outputs as exact text, each plausible. Errors are options too, as their message text.`,
    `- Exactly one concept tag per question from: ${CONCEPT_LIST}.`,
    `- "stdin" is the standard input the run gets (empty string when it reads no input).`,
    `- "harness" is appended before running (empty string for a plain run).`,
    `- Bug questions also give "fixed_code" (the corrected program) and "claimed_fixed_stdout" (its exact output for the same stdin and harness). The fixed output must differ from the buggy output.`,
    "- Prompts and explanations may use light markdown (bold, italic, `inline code`) to name code precisely. No headings, no fenced code blocks, no lists, no raw HTML.",
    "- Options are exact program outputs as plain text, never markdown: the runner matches them character-for-character against the real run.",
    "Return JSON only, matching this shape:",
    '{"language": "python|javascript|other", "questions": [{"type": "output|bug", "concept": "...", "prompt": "...", "options": ["...", "...", "...", "..."], "proposed_correct": 0, "explanation": "...", "stdin": "", "harness": "", "claimed_stdout": "...", "fixed_code": "...", "claimed_fixed_stdout": "..."}]}',
  ].join("\n");
}

export async function generateQuestions(
  language: "python" | "javascript" | "other",
  code: string,
  count = 5,
): Promise<ModelQuestion[]> {
  const { apiKey, model } = getGeminiConfig();

  let lastError = "unknown error";

  for (let attempt = 0; attempt < 2; attempt += 1) {
    let data: unknown;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              { parts: [{ text: buildPrompt(language, code, count) }] },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.4,
              maxOutputTokens: 4000,
            },
          }),
        },
      );

      if (!response.ok) {
        lastError = `model returned ${response.status}`;
        continue;
      }

      const json = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        lastError = "model returned no text";
        continue;
      }

      data = JSON.parse(text);
    } catch (error) {
      lastError = error instanceof Error ? error.message : "fetch failed";
      continue;
    }

    const parsed = modelResponseSchema.safeParse(data);

    if (parsed.success && parsed.data.questions.length > 0) {
      return parsed.data.questions;
    }

    lastError = "model JSON failed validation";
  }

  throw new Error(`Could not generate questions: ${lastError}`);
}
