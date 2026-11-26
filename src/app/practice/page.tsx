import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getConcept } from "@/lib/concepts";
import { requireProfile } from "@/lib/participant";
import { getBankQuestions } from "@/lib/quiz";

import { StartPracticeButton } from "./start-button";

export const metadata: Metadata = {
  title: "Practice",
};

export default async function PracticePage() {
  await requireProfile();
  const questions = await getBankQuestions();
  const concepts = [...new Set(questions.map((q) => q.concept))].map(
    (id) => getConcept(id).label,
  );

  return (
    <Container size="measure" className="py-10 sm:py-14">
      <PageHeader
        title="The practice bank"
        description="Ten Python questions from the baseline study. One question at a time, a certainty rating before every reveal, then a score and confidence gap at the end."
        meta={<Badge tone="accent">Phase 1: Quiz core</Badge>}
      />

      <Card className="mt-8 p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{questions.length} questions</Badge>
          <Badge tone="neutral">Python</Badge>
          <Badge tone="accent" dot>
            Verified
          </Badge>
        </div>
        <h2 className="mt-4 text-base font-semibold">What to expect</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-small leading-6 text-muted">
          <li>Read the code, pick the best of four options.</li>
          <li>Rate how sure you are from 1 (guessing) to 4 (very sure).</li>
          <li>See the correct answer with an explanation right away.</li>
        </ul>
        <div className="mt-5">
          <StartPracticeButton disabled={questions.length === 0} />
        </div>
        {questions.length === 0 ? (
          <p className="mt-3 text-xs text-muted">
            The question bank is not loaded yet. Run `pnpm db:seed` on the
            server, then reload this page.
          </p>
        ) : null}
      </Card>

      {concepts.length > 0 ? (
        <Card className="mt-4 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Concepts covered</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {concepts.map((label) => (
              <Badge key={label} tone="outline">
                {label}
              </Badge>
            ))}
          </div>
        </Card>
      ) : null}
    </Container>
  );
}
