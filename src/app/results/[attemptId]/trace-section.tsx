"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { CodeToken } from "@/lib/code-highlight";
import { ensurePython, tracePython, type TraceStep } from "@/lib/python-runner";
import { cn } from "@/lib/cn";

type WalkStep = { line: number; code: string; what: string };

type Loaded =
  | { kind: "python"; steps: TraceStep[]; output: string }
  | { kind: "walk"; steps: WalkStep[] };

/**
 * Trace that teaches instead of dumping. One step at a time: the code line
 * lights up, the panel shows only what changed, and a slider moves through
 * the run. Values always come from a real run for Python; words on top are
 * AI help and labelled as such.
 */
export function TraceSection({
  snippetId,
  code,
  language,
  tokens,
}: {
  snippetId: string;
  code: string;
  language: string;
  tokens?: CodeToken[][] | null;
}) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [loadingLabel, setLoadingLabel] = useState("Preparing the trace…");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (language === "python") {
        setLoadingLabel("Tracing each line…");
        try {
          await ensurePython();
          const result = await tracePython(code, "");
          if (cancelled) return;
          if (result.ok && result.steps.length > 0) {
            setLoaded({ kind: "python", steps: result.steps, output: result.output });
            return;
          }
        } catch {
          // Fall through to the walkthrough below.
        }
        if (cancelled) return;
      }

      setLoadingLabel("Writing the walkthrough…");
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
  }, [snippetId, code, language]);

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
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Trace</h2>
        {loaded.kind === "python" ? (
          <Badge tone="accent">Real run</Badge>
        ) : (
          <Badge tone="warning">Unverified</Badge>
        )}
      </div>
      {loaded.kind === "python" ? (
        <PythonStepper code={code} tokens={tokens} steps={loaded.steps} output={loaded.output} snippetId={snippetId} />
      ) : (
        <WalkStepper code={code} tokens={tokens} steps={loaded.steps} />
      )}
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

function PythonStepper({
  code,
  tokens,
  steps,
  output,
  snippetId,
}: {
  code: string;
  tokens?: CodeToken[][] | null;
  steps: TraceStep[];
  output: string;
  snippetId: string;
}) {
  const lines = useMemo(() => code.split("\n"), [code]);
  const [index, setIndex] = useState(0);
  const [story, setStory] = useState<WalkStep[] | null>(null);
  const [storyBusy, setStoryBusy] = useState(false);
  const { playing, play, stop } = usePlay(steps.length, setIndex);

  const step = steps[index];
  const prev = index > 0 ? steps[index - 1] : null;
  const changed = useMemo(() => {
    const out = new Set<string>();
    for (const k of Object.keys(step.vars)) {
      if (!prev || prev.vars[k] !== step.vars[k]) out.add(k);
    }
    return out;
  }, [step, prev]);

  const visits = useMemo(() => {
    const counts = new Map<number, number>();
    for (const s of steps) counts.set(s.line, (counts.get(s.line) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [steps]);

  async function explain() {
    if (storyBusy || story) return;
    setStoryBusy(true);
    try {
      const response = await fetch("/api/trace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snippetId }),
      });
      const data = (await response.json()) as { steps?: WalkStep[] };
      if (data.steps) setStory(data.steps.slice(0, 6));
    } finally {
      setStoryBusy(false);
    }
  }

  return (
    <div>
      <p className="mt-1 text-small text-muted">
        Step {index + 1} of {steps.length}. Follow the highlighted line.
        Bold names are the ones that just changed.
      </p>

      <div className="mt-4 grid gap-4">
        <CodePane lines={lines} current={step.line} tokens={tokens} />

        <div className="rounded-lg border border-border/70 px-3 py-3">
          <p className="font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
            What changed
          </p>
          {Object.keys(step.vars).length === 0 ? (
            <p className="mt-1 font-mono text-xs text-muted">No variables here yet</p>
          ) : (
            <ul className="mt-1 space-y-1 font-mono text-xs leading-5">
              {Object.entries(step.vars).slice(0, 8).map(([k, v]) => (
                <li key={k} className={cn(changed.has(k) && "font-semibold text-accent")}>
                  {k} = {v}
                </li>
              ))}
            </ul>
          )}
          {output ? (
            <p className="mt-3 border-t border-border/60 pt-2 font-mono text-xs">
              <span className="text-muted">program printed: </span>
              {output.split("\n")[0]?.slice(0, 80) ?? ""}
            </p>
          ) : null}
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

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[280px] text-small">
          <thead>
            <tr className="border-b border-border text-left font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
              <th className="py-1 pr-3">Most visited lines</th>
              <th className="py-1 text-right">Times run</th>
            </tr>
          </thead>
          <tbody>
            {visits.map(([line, count]) => (
              <tr key={line} className="border-b border-border/60">
                <td className="py-1 pr-3 font-mono text-xs">line {line}</td>
                <td className="py-1 text-right font-mono text-xs">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1 text-xs text-muted">
          Loops show up here as one line with a big count. Recursion shows up as
          growing depth in the steps.
        </p>
      </div>

      <div className="mt-4 border-t border-border/60 pt-3">
        {story ? (
          <div>
            <p className="font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
              In plain words <span className="ml-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-600">Generated wording, real numbers</span>
            </p>
            <ol className="mt-2 space-y-1 text-small leading-6">
              {story.map((s, i) => (
                <li key={i}>Line {s.line}: {s.what}</li>
              ))}
            </ol>
          </div>
        ) : (
          <Button type="button" variant="secondary" onClick={explain} loading={storyBusy} disabled={storyBusy}>
            {storyBusy ? "Explaining…" : "Explain in plain words"}
          </Button>
        )}
      </div>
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
