"use client";

import { useState } from "react";

import { Card } from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/cn";

const OPTIONS = ["59", "60"] as const;
const CORRECT = "59";

/**
 * Landing try card: one real function from the practice set,
 * one question, two answers. Tap to see where you land.
 */
export function LandingTry({ code, html }: { code: string; html: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const right = picked === CORRECT;

  return (
    <Card className="overflow-hidden p-0 text-left">
      <CodeBlock
        code={code}
        html={html}
        language="python"
        className="rounded-none border-0 border-y border-white/10"
      />

      <div className="p-4 sm:p-6">
        <p className="text-base font-semibold">What does this print?</p>
        <div
          role="group"
          aria-label="Pick an answer"
          className="mt-3 grid grid-cols-2 gap-2"
        >
          {OPTIONS.map((option) => {
            const isPicked = picked === option;
            const isAnswer = picked !== null && option === CORRECT;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setPicked(option)}
                aria-pressed={isPicked}
                className={cn(
                  "min-h-11 rounded-control border border-border bg-surface px-4 py-2.5 font-mono text-base font-semibold tabular-nums transition-colors duration-150 ease-out-quart",
                  "hover:border-accent/50 hover:bg-surface-muted",
                  "focus-visible:ring-[3px] focus-visible:ring-accent/30 focus-visible:outline-none",
                  isAnswer &&
                    "border-accent/60 bg-accent-soft text-accent",
                  isPicked &&
                    !isAnswer &&
                    "border-danger/50 bg-danger-soft text-danger",
                )}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-3 min-h-10">
          {picked === null ? (
            <p className="text-sm text-muted">
              Three passes through the loop. Tap an answer.
            </p>
          ) : right ? (
            <p className="text-sm">
              <span className="font-semibold text-accent">Yes. It prints 59.</span>{" "}
              <span className="text-muted">Line 2 starts at minus 1.</span>
            </p>
          ) : (
            <p className="text-sm">
              <span className="font-semibold text-accent">It prints 59, not 60.</span>{" "}
              <span className="text-muted">Line 2 starts at minus 1.</span>
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
