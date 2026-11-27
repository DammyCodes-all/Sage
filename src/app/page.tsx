import {
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { LandingTrace } from "@/components/landing-trace";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CalibrationBar } from "@/components/ui/calibration-bar";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { highlightCodeToHtml } from "@/lib/code-highlight";
import { getCurrentProfile } from "@/lib/participant";

const HERO_CODE = `def total(scores):
    result = -1
    for score in scores:
        result += score
    return result

print(total([10, 20, 30]))`;

const STEPS = [
  {
    name: "write",
    title: "The model writes the questions",
    body: "One call proposes questions, four options each, an explanation and a few test inputs.",
  },
  {
    name: "run",
    title: "The browser runs the code",
    body: "Python in Pyodide, JavaScript in a sandboxed worker. The real output replaces the model's guess.",
  },
  {
    name: "keep",
    title: "Mismatches are thrown out",
    body: "If the true answer is not among the options, the question is replaced. Other languages stay labelled unverified.",
  },
] as const;

export default async function HomePage() {
  const profile = await getCurrentProfile();
  const heroHtml = await highlightCodeToHtml(HERO_CODE, "python");

  return (
    <>
      <Container className="pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20">
        <div className="max-w-measure">
          <h1 className="max-w-[13ch] text-display">
            Understand the code{" "}
            <span className="text-accent">before you trust it.</span>
          </h1>
          <p className="mt-5 max-w-[48ch] text-body text-muted sm:text-lg sm:leading-8">
            Paste code an AI gave you. Answer a short quiz, see what the
            code actually does, and drill the concepts you keep missing.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={profile ? "/practice" : "/consent"} size="lg">
              {profile ? "Continue practice" : "Read the notice and start"}
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                aria-hidden
                className="size-4"
              />
            </ButtonLink>
            <ButtonLink
              href={profile ? "/progress" : "/restore"}
              variant="secondary"
              size="lg"
            >
              {profile ? "View progress" : "I have a recovery code"}
            </ButtonLink>
          </div>
        </div>

        <div className="mt-10 max-w-measure lg:mt-12">
          <LandingTrace code={HERO_CODE} html={heroHtml} />
          <p className="mt-3 text-xs text-muted">
            One real bug from the practice bank. Tap through the beats.
          </p>
        </div>
      </Container>

      <Section tone="surface">
        <Container className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-14">
          <div className="max-w-measure">
            <h2 className="text-headline">
              Confidence did not track comprehension.
            </h2>
            <p className="mt-4 text-body text-muted">
              In our baseline study, learners felt confident about code they
              could not reliably read. Confidence and accuracy did not move
              together. Sage makes that gap visible question by question, then
              uses it to decide what you should practise next.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Badge tone="outline">CSC 333 baseline study</Badge>
              <span className="text-xs text-muted">
                Mean confidence 3.60 / 4 against mean score 6.40 / 10.
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-title">The calibration gap</p>
                <p className="mt-1 text-xs text-muted">
                  Confidence rescaled to a 0 to 100 scale.
                </p>
              </div>
              <Badge tone="warning" className="self-start">
                No correlation
              </Badge>
            </div>
            <CalibrationBar
              className="mt-6"
              confidence={90}
              accuracy={64}
              confidenceLabel="How sure learners felt"
              accuracyLabel="How well they scored"
              confidenceValue="3.60 / 4"
              accuracyValue="6.40 / 10"
            />
            <p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted">
              A positive gap means learners felt surer than their answers
              justified. Sage stores the same comparison for every attempt.
            </p>
          </div>
        </Container>
      </Section>

      <Section id="how-it-works" spacing="compact">
        <Container>
          <div className="max-w-measure">
            <h2 className="text-headline">
              Correctness is not a model&apos;s opinion.
            </h2>
            <p className="mt-3 text-body text-muted">
              The language model writes the questions and explanations. Running
              the code decides what is correct whenever an answer can be run.
              Inside: check a fix, trace it line by line, or drill the
              concepts you miss.
            </p>
          </div>

          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {STEPS.map((item) => (
              <li
                key={item.name}
                className="relative border-t border-border pt-5"
              >
                <span className="font-mono text-xs text-accent">
                  {item.name}
                </span>
                <h3 className="mt-2 text-base font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-small leading-6 text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col gap-5 rounded-xl border border-accent/25 bg-accent-soft p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.015em]">
                Before you start
              </h2>
              <p className="mt-1.5 max-w-xl text-small leading-6 text-muted">
                Read the study notice, say how often you use AI assistants, and
                get a participant code. It takes under a minute.
              </p>
            </div>
            <ButtonLink
              href={profile ? "/practice" : "/consent"}
              className="shrink-0"
            >
              {profile ? "Open practice" : "Read the notice"}
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                aria-hidden
                className="size-4"
              />
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
