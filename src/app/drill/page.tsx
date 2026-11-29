import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { buildDrillSet, getConceptMisses, pickDrillConcepts } from "@/lib/drill";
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

  const preview = await buildDrillSet(profile.id, concepts);
  const perConcept = new Map<string, number>();
  for (const item of preview) {
    perConcept.set(item.concept, (perConcept.get(item.concept) ?? 0) + 1);
  }
  const rows = concepts.flatMap((id) => {
    const found = misses.find((m) => m.concept === id);
    return found ? [found] : [];
  });
  const questionWord = preview.length === 1 ? "question" : "questions";
  const conceptWord = concepts.length === 1 ? "concept" : "concepts";

  return (
    <Container size="measure" className="py-10 sm:py-14 lg:mx-0">
      <PageHeader
        title="Practice what you miss"
        description="Questions picked from what you have missed. Every answer checked by running the code."
      />

      <Card className="mt-6 p-5 sm:p-6">
        <h2 className="text-base font-semibold">Your drill set</h2>
        <p className="mt-1 font-mono text-small text-muted">
          {preview.length} {questionWord} across {concepts.length}{" "}
          {conceptWord}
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
              <p className="mt-1 text-xs text-muted">
                {perConcept.get(m.concept) ?? 0}{" "}
                {(perConcept.get(m.concept) ?? 0) === 1
                  ? "question"
                  : "questions"}{" "}
                in this set
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <DrillStartButton />
        </div>
      </Card>

      <Card className="mt-4 p-5 sm:p-6">
        <h2 className="text-base font-semibold">How the set is built</h2>
        <ul className="mt-2 space-y-2 text-small leading-6 text-muted">
          <li>
            Weakest concepts first, two questions each, drawn from the
            practice bank and the pasted code you already checked.
          </li>
          <li>
            Nothing new is written for drill, so every question in the set
            has already survived a run.
          </li>
          <li>
            Your answers here update your weak concepts and shape the next
            set.
          </li>
        </ul>
      </Card>
    </Container>
  );
}
