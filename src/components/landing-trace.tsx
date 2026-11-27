"use client";

import { useState } from "react";

import { Card } from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/cn";

type BeatRow = { key: string; value: string };

type Beat = {
  label: string;
  lineRef: string;
  title: string;
  body: string;
  rows: BeatRow[];
  verdict?: { tempting: string; computed: string };
};

const BEATS: Beat[] = [
  {
    label: "Setup",
    lineRef: "line 2",
    title: "The setup lies",
    body: "result starts at −1, not 0. The bug is on the board before the loop runs once.",
    rows: [{ key: "result", value: "−1" }],
  },
  {
    label: "Run",
    lineRef: "lines 3–4",
    title: "Watch it run",
    body: "Three passes, one addition each. Nothing looks wrong until you add it up.",
    rows: [
      { key: "pass 1 · +10", value: "9" },
      { key: "pass 2 · +20", value: "29" },
      { key: "pass 3 · +30", value: "59" },
    ],
  },
  {
    label: "Verdict",
    lineRef: "line 7",
    title: "The runner decides",
    body: "The tempting answer is 60. Run the code and you get 59 — in the quiz, the run wins.",
    rows: [{ key: "printed", value: "59" }],
    verdict: { tempting: "60", computed: "59" },
  },
];

/**
 * Landing exhibit: the total() initialization bug interrogated in three
 * beats, like a lecturer marking up a whiteboard. Sage margin notes in
 * mono; measured values only.
 */
export function LandingTrace({ code, html }: { code: string; html: string }) {
  const [active, setActive] = useState(0);
  const beat = BEATS[active];

  return (
    <Card className="overflow-hidden p-0">
      <CodeBlock
        code={code}
        html={html}
        language="python"
        lineNumbers
        className="rounded-none border-0 border-b border-white/10"
      />

      <div className="p-4 sm:p-6">
        <div
          role="group"
          aria-label="Trace beats"
          className="grid grid-cols-3 gap-2"
        >
          {BEATS.map((candidate, index) => (
            <button
              key={candidate.label}
              type="button"
              onClick={() => setActive(index)}
              aria-current={index === active ? "step" : undefined}
              className={cn(
                "flex min-h-11 flex-col items-start justify-center gap-0.5 rounded-control px-3 py-1.5 text-left transition-colors duration-150 ease-out-quart focus-visible:ring-[3px] focus-visible:ring-accent/30 focus-visible:outline-none",
                index === active
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:bg-surface-muted hover:text-foreground",
              )}
            >
              <span className="font-mono text-[11px] font-semibold">
                {index + 1}
              </span>
              <span className="text-sm font-medium">{candidate.label}</span>
            </button>
          ))}
        </div>

        <div aria-live="polite" className="mt-4 min-h-40 sm:min-h-36">
          <p className="flex items-center gap-2">
            <span className="rounded-sm bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-muted">
              {beat.lineRef}
            </span>
            <span className="text-base font-semibold">{beat.title}</span>
          </p>
          <p className="mt-1.5 max-w-[52ch] text-sm leading-6 text-muted">
            {beat.body}
          </p>

          <dl className="mt-3 divide-y divide-border rounded-md border border-border">
            {beat.rows.map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 px-3 py-1.5"
              >
                <dt className="text-xs text-muted">{row.key}</dt>
                <dd className="font-mono text-sm font-semibold tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          {beat.verdict ? (
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="text-muted">
                Tempting answer{" "}
                <span className="font-mono font-semibold line-through">
                  {beat.verdict.tempting}
                </span>
              </span>
              <span className="font-medium text-accent">
                Runner computed{" "}
                <span className="font-mono font-semibold">
                  {beat.verdict.computed}
                </span>
              </span>
            </p>
          ) : null}
        </div>

        <p className="mt-2 border-t border-border pt-3 text-xs leading-5 text-muted">
          In the quiz this runs in your browser before any answer counts.{" "}
          <a
            href="#how-it-works"
            className="font-medium text-accent underline-offset-4 hover:underline"
          >
            How verification works
          </a>
        </p>
      </div>
    </Card>
  );
}
