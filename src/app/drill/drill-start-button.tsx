"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { ensurePython, normalizeOutput, verifyQuestion } from "@/lib/python-runner";
import { isVaguePrompt } from "@/lib/prompt-guard";

type DrillQuestion = {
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

type DrillSet = {
  snippetId: string;
  concept: string;
  code: string;
  questions: DrillQuestion[];
};

type Stage = "idle" | "generating" | "verifying" | "confirming" | "starting";

const STAGE_LABEL: Record<Exclude<Stage, "idle">, string> = {
  generating: "Writing fresh questions…",
  verifying: "Running the code to check the answers…",
  confirming: "Saving your drill…",
  starting: "Starting your drill…",
};

export function DrillStartButton() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const busy = stage !== "idle";

  async function start() {
    if (busy) return;
    setError(null);

    try {
      setStage("generating");
      const response = await fetch("/api/drill", { method: "POST" });
      const data = (await response.json()) as {
        sets?: DrillSet[];
        error?: string;
      };

      if (!response.ok || !data.sets) {
        throw new Error(
          data.error ?? "Could not build the drill set.",
          response.status === 502 ? { cause: "bank-fallback" } : undefined,
        );
      }

      setStage("verifying");
      await ensurePython();

      const confirmed: {
        snippetId: string;
        concept: string;
        kept: { questionId: string; correctIndex: number }[];
      }[] = [];

      for (const set of data.sets) {
        const kept: { questionId: string; correctIndex: number }[] = [];
        // Same bar as pasted code: distinct options, one question per
        // run, no internal wording in prompts, short options only for
        // single-line questions. Each question shows its own code block,
        // so the run key includes the shown code.
        const seenRuns = new Set<string>();
        for (const question of set.questions) {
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
          const verdict = await verifyQuestion({
            ...question,
            code: set.code,
          });
          if (!verdict.keep) continue;
          const answers = question.options.map((option) =>
            normalizeOutput(option),
          );
          if (new Set(answers).size !== answers.length) continue;
          const shown = (question.variantCode ?? "").trim() || set.code.trim();
          const runKey = `${shown}\n${normalizeOutput(question.stdin)}\n${question.harness}`;
          if (seenRuns.has(runKey)) continue;
          seenRuns.add(runKey);
          kept.push({
            questionId: question.id,
            correctIndex: verdict.correctIndex,
          });
        }
        confirmed.push({
          snippetId: set.snippetId,
          concept: set.concept,
          kept,
        });
      }

      setStage("confirming");
      const confirm = await fetch("/api/drill/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sets: confirmed }),
      });
      const saved = (await confirm.json()) as {
        attemptId?: string;
        error?: string;
      };
      if (!confirm.ok || !saved.attemptId) {
        throw new Error(saved.error ?? "Could not save your drill.");
      }

      setStage("starting");
      router.push(`/quiz/${saved.attemptId}`);
    } catch (err) {
      const bankFallback =
        err instanceof Error && err.cause === "bank-fallback";
      setError(
        err instanceof Error ? err.message : "Could not start drill.",
      );
      setStage("idle");
      if (bankFallback) {
        router.prefetch("/practice");
      }
    }
  }

  return (
    <div>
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
      <Button
        type="button"
        onClick={start}
        loading={busy}
        disabled={busy}
        className="w-full sm:w-auto"
      >
        {busy ? STAGE_LABEL[stage as Exclude<Stage, "idle">] : "Start drill"}
      </Button>
    </div>
  );
}
