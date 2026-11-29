"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { CodeToken } from "@/lib/code-highlight";
import { cn } from "@/lib/cn";

type WalkStep = { line: number; code: string; what: string };

type Loaded = { kind: "walk"; steps: WalkStep[] };

/**
 * Trace that teaches instead of dumping. One step at a time: the code line
 * lights up and the panel says what that line does in one plain sentence.
 * Steps are written, not run, and the panel says to check each one
 * against the code.
 */
export function TraceSection({
  snippetId,
  code,
  tokens,
}: {
  snippetId: string;
  code: string;
  tokens?: CodeToken[][] | null;
}) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const loadingLabel = "Writing the walkthrough…";

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/trace", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ snippetId }),
        });
        const data = (await response.json()) as {
          steps?: WalkStep[];
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok || !data.steps) {
          throw new Error(data.error ?? "Could not write the walkthrough.");
        }
        setLoaded({ kind: "walk", steps: data.steps });
      } catch (error) {
        if (cancelled) return;
        setFailed(error instanceof Error ? error.message : "Trace failed to load.");
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [snippetId]);

  if (failed) {
    return (
      <Card className="mt-4 p-5 sm:p-6">
        <h2 className="text-base font-semibold">Trace</h2>
        <p className="mt-1 text-small text-muted">{failed}</p>
      </Card>
    );
  }

  if (!loaded) {
    return (
      <Card className="mt-4 p-5 sm:p-6">
        <h2 className="text-base font-semibold">Trace</h2>
        <p className="mt-1 text-small text-muted">{loadingLabel}</p>
      </Card>
    );
  }

  return (
    <Card className="mt-4 p-5 sm:p-6">
      <h2 className="text-base font-semibold">Trace</h2>
      <WalkStepper code={code} tokens={tokens} steps={loaded.steps} />
    </Card>
  );
}

function usePlay(total: number, onStep: (i: number) => void) {
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const stepRef = useRef(onStep);

  useEffect(() => {
    stepRef.current = onStep;
  }, [onStep]);

  const stop = useCallback(() => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const play = useCallback(
    (from: number) => {
      if (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        // No autoplay under reduced motion: advance exactly one step.
        stepRef.current(Math.min(from + 1, total - 1));
        return;
      }
      if (timer.current !== null) return;
      let i = from;
      setPlaying(true);
      timer.current = window.setInterval(() => {
        i += 1;
        if (i >= total) {
          if (timer.current !== null) window.clearInterval(timer.current);
          timer.current = null;
          setPlaying(false);
          return;
        }
        stepRef.current(i);
      }, 900);
    },
    [total],
  );

  return { playing, play, stop };
}

function CodePane({
  lines,
  current,
  tokens,
}: {
  lines: string[];
  current: number;
  tokens?: CodeToken[][] | null;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#0a0a0a] px-3 py-3 font-mono text-[13px] leading-6 text-[#fafafa]">
      {lines.map((line, i) => {
        const n = i + 1;
        const hot = n === current;
        const colored = tokens?.[i];
        return (
          <div
            key={n}
            className={cn(
              "grid grid-cols-[2rem_1fr] gap-2 rounded px-1",
              hot && "bg-accent/25 outline outline-1 outline-accent/50",
            )}
          >
            <span aria-hidden className={cn("text-right", hot ? "text-accent" : "text-[#737373]")}>
              {n}
            </span>
            <span className="whitespace-pre">
              {colored && colored.length > 0 ? (
                colored.map((token, t) => (
                  <span
                    key={t}
                    style={token.color ? { color: token.color } : undefined}
                    className={cn(token.bold && "font-bold", token.italic && "italic")}
                  >
                    {token.text}
                  </span>
                ))
              ) : (
                line || " "
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function WalkStepper({ code, tokens, steps }: { code: string; tokens?: CodeToken[][] | null; steps: WalkStep[] }) {
  const lines = useMemo(() => code.split("\n"), [code]);
  const [index, setIndex] = useState(0);
  const { playing, play, stop } = usePlay(steps.length, setIndex);

  const step = steps[index];

  return (
    <div>
      <p className="mt-1 text-small text-muted">
        Step {index + 1} of {steps.length}. These steps were written, not
        run, so check each one against the code above. They follow the
        order the code runs in, not top to bottom.
      </p>
      <div className="mt-4 grid gap-4">
        <CodePane lines={lines} current={step.line} tokens={tokens} />
        <div className="rounded-lg border border-border/70 px-3 py-3">
          <p className="font-mono text-xs text-muted">
            line {step.line}: {step.code}
          </p>
          <p className="mt-1 text-small leading-6">{step.what}</p>
        </div>
      </div>
      <div className="mt-4">
        <input
          type="range"
          min={1}
          max={steps.length}
          value={index + 1}
          onChange={(e) => { stop(); setIndex(Number(e.target.value) - 1); }}
          aria-label={`Step ${index + 1} of ${steps.length}`}
          className="h-10 w-full min-w-0 accent-accent"
        />
        <div className="mt-1 flex gap-2">
          <Button type="button" variant="secondary" onClick={() => { stop(); setIndex((i) => Math.max(0, i - 1)); }} disabled={index === 0} className="flex-1 sm:flex-none">
            Back
          </Button>
          <Button type="button" variant="secondary" onClick={() => { stop(); setIndex((i) => Math.min(steps.length - 1, i + 1)); }} disabled={index === steps.length - 1} className="flex-1 sm:flex-none">
            Next
          </Button>
          <Button type="button" variant="secondary" onClick={() => (playing ? stop() : play(index))} className="flex-1 sm:flex-none">
            {playing ? "Pause" : "Play"}
          </Button>
        </div>
      </div>
    </div>
  );
}
