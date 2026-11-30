import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { SetNavSection } from "@/components/app-nav";
import { highlightCodeToHtml } from "@/lib/code-highlight";
import { db } from "@/lib/db";
import { responses } from "@/lib/db/schema";
import { requireProfile } from "@/lib/participant";
import {
  getAttemptQuestions,
  getAttemptSection,
  getOwnedAttempt,
  type QuizQuestion,
} from "@/lib/quiz";

import { QuizRunner, type AnsweredState } from "./quiz-runner";

export const metadata: Metadata = {
  title: "Quiz",
};

export default async function QuizPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const profile = await requireProfile();
  const attempt = await getOwnedAttempt(attemptId, profile.id);

  if (!attempt) notFound();

  const section = await getAttemptSection(attempt);
  const items: QuizQuestion[] = await getAttemptQuestions(attempt);
  if (items.length === 0) notFound();

  const saved = await db.query.responses.findMany({
    where: eq(responses.attemptId, attempt.id),
    with: { question: true },
  });

  const initial: Record<string, AnsweredState> = {};
  for (const row of saved) {
    initial[row.questionId] = {
      chosenIndex: row.chosenIndex,
      certainty: row.certainty,
      isCorrect: row.isCorrect,
      correctIndex: row.question.correctIndex,
      explanation: row.question.explanation,
    };
  }

  if (saved.length >= items.length) {
    redirect(`/results/${attempt.id}`);
  }

  const codeHtml: Record<string, string> = {};
  await Promise.all(
    items.map(async (item) => {
      codeHtml[item.id] = await highlightCodeToHtml(
        item.code,
        item.language,
        item.languageLabel,
      );
    }),
  );

  return (
    <Container size="measure" className="py-10 sm:py-14 lg:mx-0">
      <SetNavSection section={section} />
      <PageHeader
        title="Check your understanding"
        description="Answer, then say how sure you are before you see the answer."
      />
      <div className="mt-8">
        <QuizRunner
          attemptId={attempt.id}
          items={items}
          initial={initial}
          codeHtml={codeHtml}
        />
      </div>
    </Container>
  );
}
