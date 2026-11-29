import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getConceptMisses, pickDrillConcepts } from "@/lib/drill";
import { getCurrentProfile, requireProfile } from "@/lib/participant";

import { DrillStartButton } from "./drill-start-button";

export const metadata: Metadata = {
  title: "Drill",
};

export default async function DrillPage() {
  await requireProfile();
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const misses = await getConceptMisses(profile.id);
  const concepts = pickDrillConcepts(misses);

  if (concepts.length === 0) {
    return (
      <Container size="measure" className="py-10 sm:py-14 lg:mx-0">
        <PageHeader
          title="Practice what you miss"
          description="Questions picked from what you have missed. Every answer checked by running the code."
        />
        <Card className="mt-6 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Nothing to drill yet</h2>
          <p className="mt-1 text-small leading-6 text-muted">
            Answer some questions first. Drill builds on the ones you miss,
            and you have not missed any yet.
          </p>
          <div className="mt-4">
            <ButtonLink href="/practice" className="w-full sm:w-auto">
              Open the practice bank
            </ButtonLink>
          </div>
        </Card>
      </Container>
    );
  }

  const rows = concepts.flatMap((id) => {
    const found = misses.find((m) => m.concept === id);
    return found ? [found] : [];
  });
  const conceptWord = concepts.length === 1 ? "concept" : "concepts";

  return (
    <Container size="measure" className="py-10 sm:py-14 lg:mx-0">
      <PageHeader
        title="Practice what you miss"
        description="Questions picked from what you have missed. Every answer checked by running the code."
      />

      <Card className="mt-6 p-5 sm:p-6">
        <h2 className="text-base font-semibold">Your drill set</h2>
        <p className="mt-1 text-small text-muted">
          Fresh questions for your {concepts.length} weakest {conceptWord},
          written when you start. Every answer checked by running the code.
        </p>
        <ul className="mt-4 space-y-5">
          {rows.map((m) => (
            <li key={m.concept}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-small font-medium">{m.label}</span>
                <span className="font-mono text-small whitespace-nowrap text-muted">
                  {m.seen - m.missed}/{m.seen} correct
                </span>
              </div>
              <div
                className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-muted"
                role="img"
                aria-label={`${m.label}: ${m.accuracy}% correct`}
              >
                <div
                  className="calibration-fill h-full rounded-full bg-accent"
                  style={{ width: `${m.accuracy}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <DrillStartButton />
        </div>
      </Card>
    </Container>
  );
}
