"use client";

import { useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { AttemptTrend } from "@/lib/progress";

type Point = {
  name: string;
  score: number;
  confidence: number | null;
  label: string;
};

function TrendTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: Point }[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-control border border-border bg-surface px-3 py-2 font-mono text-xs">
      <p className="font-semibold">{point.label}</p>
      <p className="mt-1 text-accent">Score {point.score}%</p>
      {point.confidence === null ? null : (
        <p className="text-warning">Confidence {point.confidence}%</p>
      )}
    </div>
  );
}

/**
 * Score and confidence across attempts on the same 0 to 100 scale as
 * the calibration bars. Sage for measured score, amber dashed for
 * felt confidence. Animation switches off under reduced motion.
 */
export function TrendChart({ trend }: { trend: AttemptTrend[] }) {
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );

  const data: Point[] = trend.map((row, i) => ({
    name: `#${i + 1}`,
    score: row.accuracy,
    confidence: row.gap === null ? null : row.accuracy + row.gap,
    label: `Attempt ${i + 1}: ${row.correct} of ${row.answered} correct`,
  }));

  const summary = trend
    .map(
      (row, i) =>
        `#${i + 1} ${row.accuracy}%${row.gap === null ? "" : `, gap ${row.gap > 0 ? "+" : ""}${row.gap}`}`,
    )
    .join("; ");

  return (
    <figure>
      <div
        role="img"
        aria-label={`Score and confidence over ${trend.length} ${trend.length === 1 ? "attempt" : "attempts"}: ${summary}`}
      >
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={12}
              tickMargin={8}
              tick={{
                fill: "var(--muted)",
                fontSize: 11,
                fontFamily: "var(--font-mono)",
              }}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              width={44}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `${v}%`}
              tickMargin={4}
              tick={{
                fill: "var(--muted)",
                fontSize: 11,
                fontFamily: "var(--font-mono)",
              }}
            />
            <Tooltip content={<TrendTooltip />} />
            <Area
              type="linear"
              dataKey="score"
              stroke="none"
              fill="var(--accent)"
              fillOpacity={0.1}
              isAnimationActive={!reducedMotion}
            />
            <Line
              type="linear"
              dataKey="confidence"
              stroke="var(--warning)"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={{ r: 3, fill: "var(--warning)", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
              connectNulls
              isAnimationActive={!reducedMotion}
            />
            <Line
              type="linear"
              dataKey="score"
              stroke="var(--accent)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--accent)", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
              isAnimationActive={!reducedMotion}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 flex items-center gap-4 font-mono text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="inline-block h-2 w-2 rounded-full bg-accent"
          />
          Score
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="inline-block h-2 w-2 rounded-full bg-warning"
          />
          Confidence
        </span>
      </figcaption>
    </figure>
  );
}
