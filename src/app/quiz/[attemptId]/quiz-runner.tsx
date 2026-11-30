"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { ConfidenceScale } from "@/components/ui/confidence-scale";
import { Markdown } from "@/components/ui/markdown";
import { getConcept } from "@/lib/concepts";
import type { QuizQuestion } from "@/lib/quiz";
import { cn } from "@/lib/cn";

export type AnsweredState = {
  chosenIndex: number;
  certainty: number;
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
};

type QuizRunnerProps = {
  attemptId: string;
  items: QuizQuestion[];
  initial: Record<string, AnsweredState>;
  codeHtml: Record<string, string>;
};

const LETTERS = ["A", "B", "C", "D"];

export function QuizRunner({
  attemptId,
  items,
  initial,
  codeHtml,
}: QuizRunnerProps) {
  const router = useRouter();
  const firstOpen = items.findIndex((item) => !initial[item.id]);
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [answers, setAnswers] =
    useState<Record<string, AnsweredState>>(initial);
  const [chosen, setChosen] = useState<number | null>(null);
  const [certainty, setCertainty] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const questionStart = useRef<number>(0);

  useEffect(() => {
    questionStart.current = Date.now();
  }, [index]);

  const item = items[index];
  const answered = answers[item.id] ?? null;
  const canSubmit = chosen !== null && certainty !== null && !submitting;

  function goTo(next: number) {
    setIndex(next);
    setChosen(null);
    setCertainty(null);
    setError(null);
    questionStart.current = Date.now();
  }

  async function handleSubmit() {
    if (chosen === null || certainty === null || submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          questionId: item.id,
          chosenIndex: chosen,
          certainty,
          timeMs: Date.now() - questionStart.current,
        }),
      });

      const data = (await response.json()) as Partial<AnsweredState> & {
        error?: string;
      };

      if (
        !response.ok ||
        typeof data.isCorrect !== "boolean" ||
        typeof data.correctIndex !== "number" ||
        typeof data.explanation !== "string"
      ) {
        setError(data.error ?? "Could not save. Please try again.");
        return;
      }

      setAnswers((prev) => ({
        ...prev,
        [item.id]: {
          chosenIndex: chosen,
          certainty,
          isCorrect: data.isCorrect as boolean,
          correctIndex: data.correctIndex as number,
          explanation: data.explanation as string,
        },
      }));
    } catch {
      setError("Could not reach the server. Check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  const isLast = index === items.length - 1;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
          Question {index + 1} of {items.length}
        </span>
        <span className="flex items-center gap-2">
          {item.verified ? null : <Badge tone="warning">Unverified</Badge>}
          <Badge tone="outline" className="font-mono">
            {getConcept(item.concept).label}
          </Badge>
        </span>
      </div>

      <div className="mt-4">
        <CodeBlock
          code={item.code}
          html={codeHtml[item.id]}
          language={item.languageLabel ?? undefined}
          lineNumbers
        />
        {item.isVariant ? (
          <p className="mt-2 text-xs text-muted">
            Small change from your paste. Read this block as shown.
          </p>
        ) : null}
      </div>

      <Markdown text={item.prompt} className="mt-5 text-base font-medium" />

      <div role="group" aria-label="Answer options" className="mt-3 grid gap-2">
        {item.options.map((option, optionIndex) => {
          const selected = chosen === optionIndex;
          const revealed =
            answered !== null &&
            (optionIndex === answered.correctIndex ||
              optionIndex === answered.chosenIndex);
          const isCorrectOption =
            answered !== null && optionIndex === answered.correctIndex;
          const isWrongPick =
            answered !== null &&
            optionIndex === answered.chosenIndex &&
            !answered.isCorrect;

          return (
            <button
              key={option}
              type="button"
              disabled={answered !== null}
              onClick={() => setChosen(optionIndex)}
              aria-pressed={selected}
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 text-left text-sm transition-colors duration-150 ease-out-quart",
                "focus-visible:ring-[3px] focus-visible:ring-accent/30 focus-visible:outline-none",
                "disabled:cursor-default",
                answered === null &&
                  (selected
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-border bg-surface hover:border-accent/35 hover:bg-surface-muted"),
                answered !== null &&
                  !revealed &&
                  "border-border bg-surface text-muted opacity-70",
                isCorrectOption &&
                  "border-accent bg-accent-soft font-medium text-accent",
                isWrongPick && "border-danger bg-danger-soft text-danger",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-md font-mono text-xs font-semibold",
                  isCorrectOption && "bg-accent text-accent-contrast",
                  isWrongPick && "bg-danger text-white",
                  !isCorrectOption &&
                    !isWrongPick &&
                    "bg-surface-muted text-muted",
                )}
              >
                {LETTERS[optionIndex]}
              </span>
              <span className="min-w-0 flex-1 font-mono text-[13px] break-words">
                {option}
              </span>
            </button>
          );
        })}
      </div>

      {answered === null ? (
        <>
          <div className="mt-5 rounded-xl border border-border bg-surface p-4 sm:p-5">
            <ConfidenceScale
              legend="How sure are you? Rate before you submit."
              value={certainty}
              onChange={setCertainty}
            />
            {error ? (
              <Alert tone="danger" className="mt-3">
                {error}
              </Alert>
            ) : null}
          </div>
          <div className="mt-4 flex justify-end">
            <Button
              type="button"
              onClick={handleSubmit}
              loading={submitting}
              disabled={!canSubmit}
              className="w-full sm:w-auto"
            >
              {submitting ? "Saving…" : "Submit answer"}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div
            role="status"
            className={cn(
              "mt-5 rounded-xl border p-4 sm:p-5",
              answered.isCorrect
                ? "border-accent/30 bg-accent-soft"
                : "border-danger/30 bg-danger-soft",
            )}
          >
            <Badge tone={answered.isCorrect ? "accent" : "danger"} dot>
              {answered.isCorrect ? "Correct" : "Not quite"}
            </Badge>
            <Markdown
              text={answered.explanation}
              className="mt-3 text-sm leading-7"
            />
          </div>
          <div className="mt-4 flex justify-end">
            {isLast ? (
              <Button
                type="button"
                onClick={() => router.push(`/results/${attemptId}`)}
                className="w-full sm:w-auto"
              >
                See my results
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => goTo(index + 1)}
                className="w-full sm:w-auto"
              >
                Next question
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
