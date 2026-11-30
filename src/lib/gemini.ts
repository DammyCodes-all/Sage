import { z } from "zod";

import { CONCEPTS } from "./concepts";
import { getGeminiConfig } from "./env";
import { cleanLanguageName } from "./languages";

/**
 * The contract the model must satisfy. Options are always candidate
 * program outputs, so the runner can decide correctness by execution:
 * the correct option is the one that equals the real stdout.
 *
 * Most pasted code is static: it prints one fixed thing or nothing at
 * all. `harness` solves that for function code. It is a short snippet
 * appended to the code before running, so one static file yields many
 * dynamic runs: a different function call per question, or empty for a
 * plain run. `stdin` covers programs that read input. Errors count as
 * output: when the run throws, `claimed_stdout` is the error text.
 *
 * `variant_code` solves the same problem for script-style code with
 * hardcoded values. It is the FULL program as shown for that question,
 * with 1 to 2 lines changed from the paste (for example a different
 * array literal or loop bound). Empty means the question uses the pasted
 * code as shown. The quiz shows the variant block for that question, so
 * every prompt stays self-contained: the learner always sees the exact
 * code the prompt asks about.
 *
 * `scope` keeps questions readable when the run is long. "full" asks
 * about the whole output; "last-line" asks about the final line only
 * (what a new call prints or returns), with single-line options. The
 * runner still checks the FULL claimed output against the real run,
 * then takes the correct answer from the last line.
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
    scope: z.enum(["full", "last-line"]).default("full"),
    claimed_stdout: z.string().max(2000),
    variant_code: z.string().max(6000).optional(),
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
  language_name: z.string().trim().min(1).max(40).optional(),
  questions: z.array(modelQuestionSchema).min(1).max(6),
});

export type ModelQuestion = z.infer<typeof modelQuestionSchema>;

export { VAGUE_PROMPT_PATTERNS, isVaguePrompt } from "./prompt-guard";

export type DrillSet = { code: string; questions: ModelQuestion[] };

const drillResponseSchema = z.object({
  code: z.string().min(1).max(2000),
  questions: z.array(modelQuestionSchema).min(1).max(4),
});

const CONCEPT_LIST = CONCEPTS.map((c) => c.id).join(", ");

function buildPrompt(code: string, count: number): string {
  return [
    "You write short code-comprehension quizzes for undergraduates learning to read code.",
    'First, identify the language of the code: "python", "javascript" (this includes TypeScript), or "other" for anything else. Base everything that follows on that language.',
    'Also name that language in "language_name", using the name a learner would recognise: "Python", "JavaScript", "TypeScript", "Java", "C++", "Go". Never use "other", "unknown" or a file extension.',
    "The program reads input through input() or sys.stdin (Python) or through prompt(), readline() or __stdin (JavaScript), and writes output through print() or console.log(). Errors count as output: the error message is the stdout.",
    `"harness" is a short snippet appended AFTER the code, so the run prints the base output first and then the harness output. "claimed_stdout" is the FULL combined output, never just the harness part. Example: base prints 42 and harness "print(double(5))" prints 10, so claimed_stdout is "42\\n10". Use the harness to create variety: when the code defines functions but prints one fixed thing or nothing, propose a different call per question so each run prints something different. Empty string means a plain run.`,
    "Code under test:",
    "```",
    code,
    "```",
    `Write ${count} multiple-choice questions about the code above.`,
    "Rules:",
    `- Mix "output" questions (what does this run print) and "bug" questions (what does this run print, where the output exposes the bug). Bug and output prompts look the same: the bug shows in the output and the explanation, never in the prompt wording.`,
    `- Every question runs its shown code plus its harness once with its stdin. Shown code is "variant_code" when present, else the pasted code. "claimed_stdout" is that exact run's output. Never ask about edits, arguments, or values outside that run. When the program reads input, vary stdin across questions. When it defines functions, vary the harness call across questions. When it hardcodes values (for example an array literal), prefer a "variant_code" with 1 to 2 lines changed so each question runs something different.`,
    `- "variant_code" is the FULL program as shown for that question, with at most 2 lines changed from the paste and the same language and structure. Empty string means the question uses the pasted code as shown. The quiz shows the variant block for that question, so the prompt stays self-contained: ask "What does this code print?" about the shown block. Never describe the change in words.`,
    `- Prompts must ask only about code the learner can see. The quiz shows one code block per question (the variant when present, else the paste), never the harness, stdin, or fixed code. Do not describe a change in words. Banned in prompts: buggy, modified, modification, extra, strict, inequality, fixed, variant, suppose, what if, would have, should have, incorrectly, hypothetical, single element, final value, checks against, check against, when using, loop condition.`,
    `- When the harness is empty, ask plainly what the run prints, e.g. "What does this code print?" When the harness is non-empty and scope is "full", quote the harness code verbatim in backticks, e.g. "What does this code print when \`print(total([0]))\` runs after the code above?" When scope is "last-line", ask only about that snippet, e.g. "After the code above runs, what does \`print(total([0]))\` print?" A prompt with a non-empty harness and no backtick-quoted code is wrong.`,
    `- Prompts never say the word "harness" or "variant": those are internal names learners never see. Refer to the harness only as quoted code running after the code above. Never mention that a variant was changed; the shown block speaks for itself.`,
    `- If the language is "other" (anything that is not Python or JavaScript), use empty stdin, empty harness, and "full" scope only. Use "variant_code" for variety instead of harness runs, since other languages have no runner. Ask only about the code as shown, e.g. "What does this code print?"`,
    `- Every question must exercise a different run: no two questions share the same shown code, stdin and harness, and never repeat a prompt or an option set.`,
    `- Every question has exactly 4 options. "full" scope: options are candidates for the FULL run output in exactly the same shape as claimed_stdout (base output plus harness output combined, e.g. "59\\n-1"), never just the harness part. "last-line" scope: options are single lines, candidates for the final line of the run only. Each option must be plausible; errors are options too, as their message text.`,
    `- "scope" picks the question shape. Use "full" when the whole run output stays short (one or two lines). Use "last-line" when the base program already prints two or more lines: ask only about the harness snippet, never the whole run. Never mix: "full" scope needs full-output options, "last-line" scope needs single-line options.`,
    `- Exactly one concept tag per question from: ${CONCEPT_LIST}.`,
    `- "stdin" is the standard input the run gets (empty string when it reads no input).`,
    `- "harness" is appended before running (empty string for a plain run).`,
    `- Bug questions also give "fixed_code" (the corrected program for the SHOWN code) and "claimed_fixed_stdout" (its exact output for the same stdin and harness). The fixed output must differ from the shown output.`,
    "- Prompts and explanations may use light markdown (bold, italic, `inline code`) to name code precisely. No headings, no fenced code blocks, no lists, no raw HTML.",
    "- Options are exact FULL run outputs as plain text, never markdown: the runner matches them character-for-character against the real run, so a harness-only fragment never matches.",
    "- language_name must be a real, specific language name, never empty and never the word other.",
    "Return JSON only, matching this shape:",
    '{"language": "python|javascript|other", "language_name": "Java", "questions": [{"type": "output|bug", "concept": "...", "prompt": "...", "options": ["...", "...", "...", "..."], "proposed_correct": 0, "explanation": "...", "stdin": "", "harness": "", "scope": "full|last-line", "claimed_stdout": "...", "variant_code": "...", "fixed_code": "...", "claimed_fixed_stdout": "..."}]}',
  ].join("\n");
}

export async function generateQuestions(
  code: string,
  count = 5,
): Promise<{
  language: "python" | "javascript" | "other";
  languageName: string | null;
  questions: ModelQuestion[];
}> {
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
            contents: [{ parts: [{ text: buildPrompt(code, count) }] }],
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
      return {
        language: parsed.data.language,
        languageName: cleanLanguageName(parsed.data.language_name),
        questions: parsed.data.questions,
      };
    }

    lastError = "model JSON failed validation";
  }

  throw new Error(`Could not generate questions: ${lastError}`);
}

/**
 * Fresh drill material for one weak concept. The model writes a short
 * Python program exercising the concept, then questions about that
 * program under the same execution contract as pasted code: options are
 * candidate run outputs, the runner decides. Drill stays Python-only,
 * like the bank it replaces, so one runner checks everything.
 */
export async function generateDrillSet(
  concept: string,
  label: string,
  count = 2,
): Promise<DrillSet> {
  const prompt = [
    "You write short code-comprehension quizzes for undergraduates learning to read code.",
    `Write ONE short Python program, under 20 lines, using only the standard library, that exercises the concept "${concept}" (${label}). It reads input through input() only and writes output through print() only. It must print at least one line when run with empty stdin, so there is a real run to ask about.`,
    `Then write ${count} multiple-choice questions about the program.`,
    "Rules:",
    `- Mix "output" questions (what does this run print) and "bug" questions (what does this run print, where the output exposes the bug). Bug and output prompts look the same: the bug shows in the output and the explanation, never in the prompt wording.`,
    `- Every question runs its shown code plus its harness once with its stdin. Shown code is "variant_code" when present, else the program. "claimed_stdout" is that exact run's output. Never ask about edits, arguments, or values outside that run. Vary the harness call across questions so each run prints something different; when the program hardcodes values, prefer a "variant_code" with 1 to 2 lines changed instead.`,
    `- "variant_code" is the FULL program as shown for that question, with at most 2 lines changed from the program. Empty string means the question uses the program as shown. The quiz shows the variant block for that question, so the prompt stays self-contained: ask "What does this code print?" about the shown block. Never describe the change in words.`,
    `- Prompts must ask only about code the learner can see. The quiz shows one code block per question (the variant when present), never the harness, stdin, or fixed code. Do not describe a change in words. Banned in prompts: buggy, modified, modification, extra, strict, inequality, fixed, variant, suppose, what if, would have, should have, incorrectly, hypothetical, single element, final value, checks against, check against, when using, loop condition.`,
    `- When the harness is empty, ask plainly what the run prints, e.g. "What does this code print?" When the harness is non-empty and scope is "full", quote the harness code verbatim in backticks, e.g. "What does this code print when \`print(total([0]))\` runs after the code above?" When scope is "last-line", ask only about that snippet, e.g. "After the code above runs, what does \`print(total([0]))\` print?" A prompt with a non-empty harness and no backtick-quoted code is wrong.`,
    `- Prompts never say the word "harness" or "variant": those are internal names learners never see. Refer to the harness only as quoted code running after the code above. Never mention that a variant was changed; the shown block speaks for itself.`,
    `- Every question must exercise a different run: no two questions share the same shown code, stdin and harness, and never repeat a prompt or an option set.`,
    `- Every question has exactly 4 options. "full" scope: options are candidates for the FULL run output in exactly the same shape as claimed_stdout (base output plus harness output combined, e.g. "59\\n-1"), never just the harness part. "last-line" scope: options are single lines, candidates for the final line of the run only. Each option must be plausible; errors are options too, as their message text.`,
    `- "scope" picks the question shape. Use "full" when the whole run output stays short (one or two lines). Use "last-line" when the program already prints two or more lines: ask only about the harness snippet, never the whole run. Never mix: "full" scope needs full-output options, "last-line" scope needs single-line options.`,
    `- Tag every question with the concept "${concept}".`,
    `- "stdin" is the standard input the run gets (empty string when it reads no input).`,
    `- "harness" is appended before running (empty string for a plain run).`,
    `- Bug questions also give "fixed_code" (the corrected program for the SHOWN code) and "claimed_fixed_stdout" (its exact output for the same stdin and harness). The fixed output must differ from the shown output.`,
    "- Prompts and explanations may use light markdown (bold, italic, `inline code`) to name code precisely. No headings, no fenced code blocks, no lists, no raw HTML.",
    "- Options are exact FULL run outputs as plain text, never markdown: the runner matches them character-for-character against the real run, so a harness-only fragment never matches.",
    "Return JSON only, matching this shape:",
    '{"code": "...", "questions": [{"type": "output|bug", "concept": "...", "prompt": "...", "options": ["...", "...", "...", "..."], "proposed_correct": 0, "explanation": "...", "stdin": "", "harness": "", "scope": "full|last-line", "claimed_stdout": "...", "variant_code": "...", "fixed_code": "...", "claimed_fixed_stdout": "..."}]}',
  ].join("\n");

  let lastError = "unknown error";

  for (let attempt = 0; attempt < 2; attempt += 1) {
    let data: unknown;

    try {
      const { apiKey, model } = getGeminiConfig();
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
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

    const parsed = drillResponseSchema.safeParse(data);

    if (parsed.success && parsed.data.questions.length > 0) {
      return { code: parsed.data.code, questions: parsed.data.questions };
    }

    lastError = "model JSON failed validation";
  }

  throw new Error(`Could not generate drill set: ${lastError}`);
}
