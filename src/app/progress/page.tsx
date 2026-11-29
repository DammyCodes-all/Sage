import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getConcept } from "@/lib/concepts";
import { requireProfile, getCurrentProfile } from "@/lib/participant";
import { getProgress } from "@/lib/progress";

export const metadata: Metadata = {
  title: "Progress",
};

function gapLine(gap: number | null): string | null {
  if (gap === null) return null;
  if (gap > 0) return `Confidence ran ${gap} points above score`;
  if (gap < 0) return `Score ran ${Math.abs(gap)} points above confidence`;
  return "Confidence matched score";
}

export default async function ProgressPage() {
  await requireProfile();
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const { concepts, trend, totals } = await getProgress(profile.id);

  return (
    <Container size="measure" className="py-10 sm:py-14 lg:mx-0">
      <PageHeader
        title="Your weak concepts"
        description="Your accuracy per concept, and where your confidence runs ahead of your score. Only you can see this page."
        meta={
          <Badge tone="accent">
            {totals.correct} of {totals.answered} correct
          </Badge>
        }
      />

      {totals.answered === 0 ? (
        <Card className="mt-6 p-5 sm:p-6">
          <h2 className="text-base font-semibold">No attempts yet</h2>
          <p className="mt-1 text-small leading-6 text-muted">
            Try the practice bank or check some pasted code first. Your
            progress lands here after your first answers.
          </p>
        </Card>
      ) : (
        <>
          <Card className="mt-6 p-5 sm:p-6">
            <h2 className="text-base font-semibold">By concept</h2>
            <p className="mt-1 text-small text-muted">
              Weakest first. A positive gap means you felt surer than you
              scored.
            </p>
            <ul className="mt-4 space-y-5">
              {concepts.map((row) => (
                <li key={row.concept}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-small font-medium">
                      {getConcept(row.concept).label}
                    </span>
                    <span className="font-mono text-small whitespace-nowrap text-muted">
                      {row.correct}/{row.seen} correct
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-muted"
                    role="img"
                    aria-label={`${getConcept(row.concept).label}: ${row.accuracy}% correct`}
                  >
                    <div
                      className="calibration-fill h-full rounded-full bg-accent"
                      style={{ width: `${row.accuracy}%` }}
                    />
                  </div>
                  {gapLine(row.gap) ? (
                    <p className="mt-1 text-xs text-muted">
                      {gapLine(row.gap)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="mt-4 p-5 sm:p-6">
            <h2 className="text-base font-semibold">Over time</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[420px] text-small">
                <thead>
                  <tr className="border-b border-border text-left font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
                    <th className="py-2 pr-3">Attempt</th>
                    <th className="py-2 pr-3 text-right">Score</th>
                    <th className="py-2 text-right">Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {trend.map((row, i) => (
                    <tr key={row.attemptId} className="border-b border-border/60">
                      <td className="py-2 pr-3 font-mono text-xs">
                        #{i + 1} {row.mode}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono">
                        {row.correct}/{row.answered} ({row.accuracy}%)
                      </td>
                      <td className="py-2 text-right font-mono">
                        {row.gap === null
                          ? "-"
                          : `${row.gap > 0 ? "+" : ""}${row.gap}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="mt-4 p-5 sm:p-6">
            <h2 className="text-base font-semibold">Your data</h2>
            <p className="mt-1 text-small leading-6 text-muted">
              Download every answer you have given as a CSV file: attempt,
              concept, certainty, correctness and time per question. Only your
              rows, nothing from other learners.
            </p>
            <div className="mt-4">
              <a
                href="/api/export"
                download="sage-responses.csv"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-control border border-border bg-surface px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out-quart hover:border-accent/35 hover:bg-surface-muted focus-visible:ring-[3px] focus-visible:ring-accent/30 focus-visible:outline-none"
              >
                Download my responses (CSV)
              </a>
            </div>
          </Card>
        </>
      )}
    </Container>
  );
}
