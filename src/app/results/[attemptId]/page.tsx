import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CalibrationBar } from "@/components/ui/calibration-bar";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Markdown } from "@/components/ui/markdown";
import { PageHeader } from "@/components/ui/page-header";
import { getConcept } from "@/lib/concepts";
import { highlightCodeToTokens } from "@/lib/code-highlight";
import { db } from "@/lib/db";
import { attempts, questions, responses, snippets } from "@/lib/db/schema";
import { requireProfile } from "@/lib/participant";
import {
  getAttemptQuestions,
  getAttemptSection,
  getOwnedAttempt,
} from "@/lib/quiz";
import { SetNavSection } from "@/components/app-nav";
import { cn } from "@/lib/cn";

import { TraceSection } from "./trace-section";

export const metadata: Metadata = {
  title: "Results",
};

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const profile = await requireProfile();
  const attempt = await getOwnedAttempt(attemptId, profile.id);

  if (!attempt) notFound();

  const section = await getAttemptSection(attempt);
  const items = await getAttemptQuestions(attempt);
  if (items.length === 0) notFound();

  const saved = await db.query.responses.findMany({
    where: eq(responses.attemptId, attempt.id),
  });

  if (saved.length === 0) {
    redirect(`/quiz/${attempt.id}`);
  }

  if (!attempt.finishedAt) {
    await db
      .update(attempts)
      .set({ finishedAt: new Date() })
      .where(eq(attempts.id, attempt.id));
  }

  const byQuestion = new Map(saved.map((row) => [row.questionId, row]));
  const correct = saved.filter((row) => row.isCorrect).length;
  const accuracy = Math.round((correct / items.length) * 100);
  const avgCertainty =
    saved.reduce((sum, row) => sum + row.certainty, 0) / saved.length;
  const rescaled = Math.round(((avgCertainty - 1) / 3) * 100);
  const gap = rescaled - accuracy;

  const missedConcepts = [
    ...new Set(
      items
        .filter((item) => {
          const row = byQuestion.get(item.id);
          return row && !row.isCorrect;
        })
        .map((item) => item.concept),
    ),
  ];
  const skippedCount = items.filter((item) => !byQuestion.get(item.id)).length;

  const traceRow = await db.query.questions.findFirst({
    where: eq(questions.id, items[0].id),
  });
  const traceSnippetId = traceRow?.snippetId ?? attempt.snippetId ?? "";
  // Trace always follows the pasted code, not a per-question variant,
  // so the walkthrough matches what the learner originally pasted.
  const traceSnippet = traceSnippetId
    ? await db.query.snippets.findFirst({
        where: eq(snippets.id, traceSnippetId),
      })
    : null;
  const traceCode = traceSnippet?.code ?? items[0].code;
  const traceTokens = await highlightCodeToTokens(
    traceCode,
    items[0].language,
    items[0].languageLabel,
  );

  return (
    <Container size="measure" className="py-10 sm:py-14 lg:mx-0">
      <SetNavSection section={section} />
      <PageHeader
        title="How you did"
        description="Your score, how sure you felt, and what to revisit."
        meta={
          <Badge tone={gap > 10 ? "warning" : "accent"}>
            {correct} of {items.length} correct
          </Badge>
        }
      />

      <Card className="mt-8 p-5 sm:p-7">
        <CalibrationBar confidence={rescaled} accuracy={accuracy} />
        <p className="mt-4 border-t border-border pt-3 text-small leading-6 text-foreground">
          {gap > 0
            ? `Your confidence ran ${gap} points above your score. That gap is the signal: read the explanations below.`
            : gap < 0
              ? `Your score ran ${Math.abs(gap)} points above your confidence. You knew more than you felt.`
              : "Your confidence matched your score exactly on this run."}
        </p>
      </Card>

      {missedConcepts.length > 0 ? (
        <Card className="mt-4 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Concepts to revisit</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {missedConcepts.map((id) => (
              <Badge key={id} tone="danger">
                {getConcept(id).label}
              </Badge>
            ))}
          </div>
        </Card>
      ) : skippedCount > 0 ? (
        <Card className="mt-4 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Unfinished run</h2>
          <p className="mt-1 text-small leading-6 text-muted">
            {skippedCount} of {items.length} questions still unanswered. Pick up
            where you stopped to finish the set.
          </p>
          <div className="mt-4">
            <ButtonLink href={`/quiz/${attempt.id}`} variant="secondary">
              Continue the quiz
            </ButtonLink>
          </div>
        </Card>
      ) : null}

      <div className="mt-4 space-y-3">
        {items.map((item, position) => {
          const row = byQuestion.get(item.id);
          return (
            <Card
              key={item.id}
              className={cn(
                "p-4 sm:p-5",
                row &&
                  (row.isCorrect ? "border-accent/30" : "border-danger/30"),
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
                  Question {position + 1}
                </span>
                {row ? (
                  <Badge tone={row.isCorrect ? "accent" : "danger"} dot>
                    {row.isCorrect ? "Correct" : "Missed"}
                  </Badge>
                ) : (
                  <Badge tone="neutral">Skipped</Badge>
                )}
              </div>
              <Markdown
                text={item.prompt}
                className="mt-2 text-sm font-medium"
              />
              <p className="mt-1 font-mono text-xs text-muted">
                {getConcept(item.concept).label}
                {row ? `, certainty ${row.certainty} of 4` : null}
              </p>
              {item.verified ? null : (
                <div className="mt-2">
                  <Badge tone="warning">Unverified</Badge>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/practice">Run it again</ButtonLink>
        <ButtonLink href="/progress" variant="secondary">
          View progress
        </ButtonLink>
      </div>

      <TraceSection
        snippetId={traceSnippetId}
        code={traceCode}
        tokens={traceTokens}
      />
    </Container>
  );
}
