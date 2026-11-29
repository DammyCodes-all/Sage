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

function gapSuffix(gap: number | null): string {
  if (gap === null) return "";
  return `, gap ${gap > 0 ? "+" : ""}${gap}`;
}

export default async function ProgressPage() {
  await requireProfile();
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const { concepts, trend, totals } = await getProgress(profile.id);
  const weakest = concepts.slice(0, 3);
  const rest = concepts.slice(3);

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
            <h2 className="text-base font-semibold">Weakest first</h2>
            <p className="mt-1 text-small text-muted">
              A positive gap means you felt surer than you scored. These
              three shape your next drill.
            </p>
            <ul className="mt-4 space-y-5">
              {weakest.map((row) => (
                <li key={row.concept}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-small font-medium">
                      {getConcept(row.concept).label}
                    </span>
                    <span className="font-mono text-small whitespace-nowrap text-muted">
                      {row.correct}/{row.seen} correct{gapSuffix(row.gap)}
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
                </li>
              ))}
            </ul>
            {rest.length > 0 ? (
              <ul className="mt-4 space-y-2 border-t border-border/60 pt-4">
                {rest.map((row) => (
                  <li
                    key={row.concept}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <span className="text-small text-muted">
                      {getConcept(row.concept).label}
                    </span>
                    <span className="font-mono text-small whitespace-nowrap text-muted">
                      {row.accuracy}% ({row.correct}/{row.seen})
                      {gapSuffix(row.gap)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>

          <Card className="mt-4 p-5 sm:p-6">
            <h2 className="text-base font-semibold">Over time</h2>
            <ul className="mt-2 divide-y divide-border/60">
              {trend.map((row, i) => (
                <li
                  key={row.attemptId}
                  className="flex items-baseline justify-between gap-3 py-2"
                >
                  <span className="text-small text-muted">
                    #{i + 1} {row.mode}
                  </span>
                  <span className="font-mono text-small whitespace-nowrap text-muted">
                    {row.correct}/{row.answered} ({row.accuracy}%)
                    {gapSuffix(row.gap)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="mt-4 p-5 sm:p-6">
            <h2 className="text-base font-semibold">Your data</h2>
            <p className="mt-1 text-small leading-6 text-muted">
              Every answer you have given as a CSV file. Only your rows.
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
