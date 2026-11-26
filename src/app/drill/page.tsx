import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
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
  const withMisses = misses.filter((m) => m.missed > 0).slice(0, 5);

  return (
    <Container size="measure" className="py-10 sm:py-14">
      <PageHeader
        title="Practice what you miss"
        description="A set built from the concepts you miss most. No model call, just your bank and verified questions."
        meta={<Badge tone="accent">Phase 5: Drill</Badge>}
      />

      {concepts.length === 0 ? (
        <Card className="mt-6 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Nothing to drill yet</h2>
          <p className="mt-1 text-small leading-6 text-muted">
            Answer a few quizzes first. Drill needs misses to work with, and
            right now every answered question is correct or nothing is answered
            yet.
          </p>
        </Card>
      ) : (
        <>
          <Card className="mt-6 p-5 sm:p-6">
            <h2 className="text-base font-semibold">Your weakest concepts</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {concepts.map((id) => (
                <Badge key={id} tone="danger">
                  {misses.find((m) => m.concept === id)?.label ?? id}
                </Badge>
              ))}
            </div>
            {withMisses.length > 0 ? (
              <dl className="mt-4 space-y-2 text-small">
                {withMisses.map((m) => (
                  <div
                    key={m.concept}
                    className="flex items-center justify-between gap-3 font-mono text-xs"
                  >
                    <dt className="text-muted">{m.label}</dt>
                    <dd>
                      {m.seen - m.missed}/{m.seen} correct
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Card>
          <div className="mt-4">
            <DrillStartButton />
          </div>
        </>
      )}
    </Container>
  );
}
