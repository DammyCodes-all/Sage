"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { ensureJS, verifyJSQuestion } from "@/lib/js-runner";
import {
  ensurePython,
  normalizeOutput,
  verifyQuestion,
} from "@/lib/python-runner";
import { isVaguePrompt } from "@/lib/prompt-guard";
import { displayLanguageName, type Language } from "@/lib/languages";

const MAX_LINES = 60;

const RUNNABLE_LABELS: Record<string, string> = {
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
};

type GeneratedQuestion = {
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
  correctIndex?: number;
};

type Stage =
  | "idle"
  | "generating"
  | "loading-python"
  | "loading-js"
  | "verifying"
  | "confirming"
  | "starting";

const STAGE_LABEL: Record<Exclude<Stage, "idle">, string> = {
  generating: "Writing your questions…",
  "loading-python": "Getting Python ready…",
  "loading-js": "Getting JavaScript ready…",
  verifying: "Running the code to check the answers…",
  confirming: "Saving your quiz…",
  starting: "Starting your quiz…",
};

type Runner = "python" | "javascript";

export function PasteForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [detected, setDetected] = useState<string | null>(null);

  const lineCount = code === "" ? 0 : code.split("\n").length;
  const overLimit = lineCount > MAX_LINES;
  const busy = stage !== "idle";
  // The line counter only matters once there is something to count.
  // An error keeps it visible too, so its recovery link never vanishes
  // while it still applies.
  const showActions = code.trim().length > 0 || error !== null;

  async function startAttempt(snippetId: string) {
    const response = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "check", snippetId }),
    });
    const data = (await response.json()) as {
      attemptId?: string;
      error?: string;
    };
    if (!response.ok || !data.attemptId) {
      throw new Error(data.error ?? "Could not start the quiz.");
    }
    router.push(`/quiz/${data.attemptId}`);
  }

  async function verifyWith(
    runner: Runner,
    jsLanguage: Language,
    snippetCode: string,
    questions: GeneratedQuestion[],
  ): Promise<{ questionId: string; correctIndex: number }[]> {
    if (runner === "python") {
      setStage("loading-python");
      await ensurePython();
    } else {
      setStage("loading-js");
      await ensureJS();
    }

    setStage("verifying");
    const kept: { questionId: string; correctIndex: number }[] = [];
    // Each question must earn its place: the four options must be four
    // distinct answers (two identical options means two keys are right),
    // no two questions may exercise the same run, or the quiz feels
    // like the same question twice, and our internal words ("harness",
    // "variant") must never reach the learner. A "last-line" question
    // earns short options only: multi-line options there mean the scope
    // was misused. Each question shows its own code block (the variant
    // when present), so the run key includes the shown code.
    const seenRuns = new Set<string>();
    for (const question of questions) {
      if (/harness/i.test(question.prompt)) continue;
      if (/variant/i.test(question.prompt)) continue;
      if (/extra line/i.test(question.prompt)) continue;
      if (/final line/i.test(question.prompt)) continue;
      if (isVaguePrompt(question.prompt, question.harness)) continue;
      if (
        question.scope === "last-line" &&
        question.options.some((option) =>
          normalizeOutput(option).includes("\n"),
        )
      )
        continue;
      const verdict =
        runner === "python"
          ? await verifyQuestion({ ...question, code: snippetCode })
          : await verifyJSQuestion({
              ...question,
              code: snippetCode,
              language: jsLanguage,
            });
      if (!verdict.keep) continue;
      const answers = question.options.map((option) => normalizeOutput(option));
      if (new Set(answers).size !== answers.length) continue;
      const shown = (question.variantCode ?? "").trim() || snippetCode.trim();
      const runKey = `${shown}\n${normalizeOutput(question.stdin)}\n${question.harness}`;
      if (seenRuns.has(runKey)) continue;
      seenRuns.add(runKey);
      kept.push({
        questionId: question.id,
        correctIndex: verdict.correctIndex,
      });
    }
    return kept;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || code.trim().length === 0 || overLimit) return;
    setError(null);
    setDetected(null);

    try {
      setStage("generating");
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await response.json()) as {
        snippetId?: string;
        cached?: boolean;
        detectedLanguage?: Language;
        detectedLanguageName?: string | null;
        questions?: GeneratedQuestion[];
        error?: string;
      };

      if (!response.ok || !data.snippetId || !data.questions) {
        throw new Error(
          data.error ?? "Could not build questions from that code. Try again.",
        );
      }

      const found = data.detectedLanguage ?? "other";
      const displayName =
        found === "other"
          ? (data.detectedLanguageName ??
            displayLanguageName(found, null, code))
          : (RUNNABLE_LABELS[found] ?? displayLanguageName(found, null, code));
      setDetected(displayName);

      // Verified cache needs no run. Other has no runner, so its
      // questions stay unverified and are labelled in the quiz.
      if (data.cached || found === "other") {
        setStage("starting");
        await startAttempt(data.snippetId);
        return;
      }

      // The model names the language; execution double-checks it. If the
      // first runner keeps nothing, try the other once before giving up,
      // in case detection was wrong. No extra model call either way.
      const order: Runner[] =
        found === "python"
          ? ["python", "javascript"]
          : ["javascript", "python"];
      let kept: { questionId: string; correctIndex: number }[] = [];
      for (const runner of order) {
        kept = await verifyWith(runner, found, code, data.questions);
        if (kept.length > 0) break;
      }

      if (kept.length === 0) {
        throw new Error(
          "That code did not produce any checkable questions. The practice bank is the safer path.",
          { cause: "bank-fallback" },
        );
      }

      setStage("confirming");
      const confirm = await fetch("/api/generate/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snippetId: data.snippetId, kept }),
      });
      if (!confirm.ok) {
        throw new Error("Could not save your quiz.");
      }

      setStage("starting");
      await startAttempt(data.snippetId);
    } catch (err) {
      const bankFallback =
        err instanceof Error && err.cause === "bank-fallback";
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setStage("idle");
      if (bankFallback) {
        router.prefetch("/practice");
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card className="mt-6">
        <CardContent className="space-y-6 pt-6">
          <Field
            id="code"
            label="Paste the code"
            hint={
              !showActions
                ? undefined
                : overLimit
                  ? `Too long: ${lineCount} of about ${MAX_LINES} lines`
                  : `${lineCount} of about ${MAX_LINES} lines`
            }
            error={
              overLimit ? `Keep it to about ${MAX_LINES} lines.` : undefined
            }
          >
            <Textarea
              id="code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Paste the function an AI assistant gave you…"
              rows={10}
              maxLength={6000}
              className="font-mono text-[13px]"
              aria-invalid={overLimit || undefined}
              aria-describedby={fieldDescribedBy("code", {
                hint: showActions
                  ? `${lineCount} of about ${MAX_LINES} lines`
                  : undefined,
                error: overLimit ? "Too long" : undefined,
              })}
            />
          </Field>

          {error ? (
            <Alert tone="danger">
              {error}{" "}
              {error.includes("practice bank") ? (
                <ButtonLink href="/practice" variant="link" className="px-0">
                  Open the practice bank
                </ButtonLink>
              ) : null}
            </Alert>
          ) : null}

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                loading={busy}
                disabled={busy || code.trim().length === 0 || overLimit}
                className="w-full sm:w-auto"
              >
                {busy
                  ? STAGE_LABEL[stage as Exclude<Stage, "idle">]
                  : "Check this code"}
              </Button>
              {detected && busy ? (
                <Badge tone="neutral">Detected {detected}</Badge>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
