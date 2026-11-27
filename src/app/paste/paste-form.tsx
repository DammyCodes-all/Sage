"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { RadioCardGroup } from "@/components/ui/radio-card-group";
import { Textarea } from "@/components/ui/textarea";
import { LANGUAGES, type Language } from "@/lib/languages";
import { ensureJS, verifyJSQuestion } from "@/lib/js-runner";
import { ensurePython, verifyQuestion } from "@/lib/python-runner";

const MAX_LINES = 60;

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
  claimedStdout: string;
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
  generating: "Asking the model for questions…",
  "loading-python": "Loading Python (once per visit)…",
  "loading-js": "Starting the JavaScript runner…",
  verifying: "Running the code to check every answer…",
  confirming: "Saving the verified questions…",
  starting: "Starting your quiz…",
};

const LANGUAGE_OPTIONS = LANGUAGES.map((language) => ({
  id: language.id,
  label: language.label,
  description: language.verified
    ? "Answers checked by running the code"
    : "Accepted, every question marked unverified",
}));

export function PasteForm() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("python");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);

  const lineCount = code === "" ? 0 : code.split("\n").length;
  const overLimit = lineCount > MAX_LINES;
  const busy = stage !== "idle";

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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || code.trim().length === 0 || overLimit) return;
    setError(null);

    try {
      setStage("generating");
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });
      const data = (await response.json()) as {
        snippetId?: string;
        cached?: boolean;
        questions?: GeneratedQuestion[];
        error?: string;
      };

      if (!response.ok || !data.snippetId || !data.questions) {
        throw new Error(
          data.error ?? "Could not generate questions. Try again.",
        );
      }

      // Verified cache needs no run. Other has no runner, so its
      // questions stay unverified and are labelled in the quiz.
      if (data.cached || language === "other") {
        setStage("starting");
        await startAttempt(data.snippetId);
        return;
      }

      if (language === "python") {
        setStage("loading-python");
        await ensurePython();

        setStage("verifying");
        const kept: { questionId: string; correctIndex: number }[] = [];
        for (const question of data.questions) {
          const verdict = await verifyQuestion({ ...question, code });
          if (verdict.keep) {
            kept.push({
              questionId: question.id,
              correctIndex: verdict.correctIndex,
            });
          }
        }

        if (kept.length === 0) {
          throw new Error(
            "Nothing the model wrote survived execution. The practice bank is the safer path.",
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
          throw new Error("Could not save the verified questions.");
        }

        setStage("starting");
        await startAttempt(data.snippetId);
        return;
      }

      setStage("loading-js");
      await ensureJS();

      setStage("verifying");
      const kept: { questionId: string; correctIndex: number }[] = [];
      for (const question of data.questions) {
        const verdict = await verifyJSQuestion({ ...question, code, language });
        if (verdict.keep) {
          kept.push({
            questionId: question.id,
            correctIndex: verdict.correctIndex,
          });
        }
      }

      if (kept.length === 0) {
        throw new Error(
          "Nothing the model wrote survived execution. The practice bank is the safer path.",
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
        throw new Error("Could not save the verified questions.");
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
          <RadioCardGroup
            name="language"
            legend="Which language is it?"
            options={LANGUAGE_OPTIONS}
            value={language}
            onChange={(value) => setLanguage(value as Language)}
          />

          <Field
            id="code"
            label="Paste the code"
            hint={
              overLimit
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
                hint: `${lineCount} of about ${MAX_LINES} lines`,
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
            <p className="mt-2 text-xs text-muted">
              Python and JavaScript answers are verified by running the code.
              Other languages are accepted and marked unverified. Your results
              page includes a step-by-step Trace of what the code did.
            </p>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
