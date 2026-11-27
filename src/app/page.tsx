import {
  ArrowRight02Icon,
  RepeatIcon,
  Route02Icon,
  ScanSearchIcon,
  ShieldCheckIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CalibrationBar } from "@/components/ui/calibration-bar";
import { Card } from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { highlightCodeToHtml } from "@/lib/code-highlight";
import { shortParticipantCode } from "@/lib/identity";
import { getCurrentProfile } from "@/lib/participant";

const HERO_CODE = `def total(scores):
    result = -1
    for score in scores:
        result += score
    return result

print(total([10, 20, 30]))`;

const MODES = [
  {
    name: "Check",
    phase: "Phase 1",
    icon: ScanSearchIcon,
    description:
      "Paste the fix an AI gave you. Answer 3 to 5 questions, rate how sure you are before each reveal, and see your confidence gap.",
    points: [
      "Paste the code you were given",
      "Answer and rate your certainty",
      "See what you missed and why",
    ],
    featured: true,
  },
  {
    name: "Trace",
    phase: "Phase 4",
    icon: Route02Icon,
    description:
      "Follow what the code actually does. Python gets a variable-by-variable table; other languages get a labelled walkthrough.",
    featured: false,
  },
  {
    name: "Drill",
    phase: "Phase 4",
    icon: RepeatIcon,
    description:
      "Practice built from the concepts you miss most: boundary conditions, initialization and recursion first.",
    featured: false,
  },
] as const;

const PIPELINE = [
  {
    step: "01",
    title: "The model writes the questions",
    body: "One API call proposes questions, four options each, an explanation and a few test inputs.",
  },
  {
    step: "02",
    title: "The browser runs the code",
    body: "Python in Pyodide, JavaScript in a sandboxed Web Worker with a 5-second timeout. The real output replaces the model's guess.",
  },
  {
    step: "03",
    title: "Mismatches are thrown out",
    body: "If the true answer is not among the options, the question is regenerated or replaced from the practice bank. Other languages are accepted and labelled unverified.",
  },
] as const;

export default async function HomePage() {
  const profile = await getCurrentProfile();
  const heroHtml = await highlightCodeToHtml(HERO_CODE, "python");

  return (
    <>
      <Container className="grid gap-10 pt-10 pb-12 sm:pt-16 sm:pb-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14 lg:pt-20 lg:pb-20">
        <div className="min-w-0">
          <h1 className="max-w-[13ch] text-display">
            Understand the code{" "}
            <span className="text-accent">before you trust it.</span>
          </h1>
          <p className="mt-5 max-w-[48ch] text-body text-muted sm:text-lg sm:leading-8">
            Sage turns code an AI assistant gave you into a short quiz, shows
            you what it actually does, and builds practice around the concepts
            you keep missing.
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

          {profile ? (
            <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
              Signed in as
              <Badge
                tone="neutral"
                title={profile.participantCode}
                className="font-mono text-[10px]"
              >
                {shortParticipantCode(profile.participantCode)}
              </Badge>
              Keep your recovery code safe.
            </p>
          ) : (
            <p className="mt-5 flex items-center gap-2 text-xs text-muted">
              <HugeiconsIcon
                icon={ShieldCheckIcon}
                aria-hidden
                className="size-4 text-accent"
              />
              No name, email or matric number. Just a participant code.
            </p>
          )}
        </div>

        <div className="min-w-0">
          <Card className="overflow-hidden">
            <CodeBlock
              code={HERO_CODE}
              html={heroHtml}
              language="python"
              lineNumbers
              className="rounded-none border-0 border-b border-white/10"
              headerAction={
                <Badge tone="accent" dot>
                  Verified
                </Badge>
              }
            />

            <div className="px-4 py-4 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
                  Question 1 of 3
                </span>
                <span className="font-mono text-[11px] text-muted">
                  initialization
                </span>
              </div>
              <p className="mt-2 text-sm font-medium">
                What does this program print?
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between gap-2 rounded-md border border-accent bg-accent-soft px-3 py-2 text-sm font-medium text-accent">
                  <span className="font-mono">59</span>
                  <HugeiconsIcon
                    icon={Tick02Icon}
                    aria-hidden
                    className="size-3.5"
                  />
                </div>
                <div className="rounded-md border border-border px-3 py-2 font-mono text-sm text-muted">
                  60
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-3">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4].map((tick) => (
                    <span
                      key={tick}
                      className={
                        tick <= 3
                          ? "h-4 w-6 rounded-sm bg-accent"
                          : "h-4 w-6 rounded-sm bg-surface-muted"
                      }
                    />
                  ))}
                </div>
                <span className="text-[11px] text-muted">Confidence 3 / 4</span>
              </div>
            </div>
          </Card>
          <p className="mt-3 text-center text-xs text-muted">
            The real output was computed by running the code.
          </p>
        </div>
      </Container>

      <Section tone="surface">
        <Container>
          <div className="max-w-measure">
            <h2 className="text-headline">Three ways in</h2>
            <p className="mt-3 text-body text-muted">
              Start with the code in front of you. Sage handles the explanation,
              the practice and the record of what you have actually understood.
            </p>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[1.12fr_0.88fr]">
            {MODES.filter((mode) => mode.featured).map((mode) => {
              return (
                <Card key={mode.name} className="p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-11 place-items-center rounded-lg bg-accent-soft text-accent">
                      <HugeiconsIcon
                        icon={mode.icon}
                        aria-hidden
                        className="size-5"
                      />
                    </span>
                    <Badge tone="accent">{mode.phase}</Badge>
                  </div>
                  <h3 className="mt-5 text-2xl font-semibold tracking-[-0.02em]">
                    {mode.name}
                  </h3>
                  <p className="mt-2 max-w-[48ch] text-small leading-6 text-muted">
                    {mode.description}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {mode.points?.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm"
                      >
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          aria-hidden
                          className="mt-0.5 size-4 shrink-0 text-accent"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#verification"
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
                  >
                    How verification works
                    <HugeiconsIcon
                      icon={ArrowRight02Icon}
                      aria-hidden
                      className="size-3.5"
                    />
                  </a>
                </Card>
              );
            })}

            <div className="grid gap-4">
              {MODES.filter((mode) => !mode.featured).map((mode) => {
                return (
                  <Card key={mode.name} className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-lg bg-surface-muted text-muted">
                          <HugeiconsIcon
                            icon={mode.icon}
                            aria-hidden
                            className="size-4"
                          />
                        </span>
                        <h3 className="text-lg font-semibold tracking-[-0.015em]">
                          {mode.name}
                        </h3>
                      </div>
                      <Badge tone="neutral">{mode.phase}</Badge>
                    </div>
                    <p className="mt-3 text-small leading-6 text-muted">
                      {mode.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </Container>
      </Section>

      <Section>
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

          <Card className="p-6 sm:p-8">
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
              confidenceValue="3.60 / 4"
              accuracyValue="6.40 / 10"
            />
            <p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted">
              A positive gap means learners felt surer than their answers
              justified. Sage stores the same comparison for every attempt.
            </p>
          </Card>
        </Container>
      </Section>

      <Section id="verification" tone="surface">
        <Container>
          <div className="max-w-measure">
            <h2 className="text-headline">
              Correctness is not a model&apos;s opinion.
            </h2>
            <p className="mt-3 text-body text-muted">
              The language model writes the questions and explanations. Running
              the code decides what is correct whenever an answer can be run.
            </p>
          </div>

          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {PIPELINE.map((item) => (
              <li
                key={item.step}
                className="relative border-t border-border pt-5"
              >
                <span
                  aria-hidden
                  className="absolute -top-1 left-0 size-2 rounded-full bg-accent"
                />
                <span className="font-mono text-xs text-accent">
                  {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-small leading-6 text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section spacing="compact">
        <Container>
          <div className="flex flex-col gap-5 rounded-xl border border-accent/25 bg-accent-soft p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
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
