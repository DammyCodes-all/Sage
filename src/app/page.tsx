import Link from "next/link";

import { getCurrentProfile } from "@/lib/participant";

const MODES = [
  {
    name: "Check",
    phase: "Phase 1",
    description:
      "Paste the fix an AI gave you. Answer 3 to 5 questions, rate how sure you are before each reveal, and see your confidence gap.",
  },
  {
    name: "Trace",
    phase: "Phase 4",
    description:
      "Follow what the code actually does. Python gets a variable-by-variable table; other languages get a labelled walkthrough.",
  },
  {
    name: "Drill",
    phase: "Phase 4",
    description:
      "Practice built from the concepts you miss most — boundary conditions, initialization and recursion first.",
  },
] as const;

const STATS = [
  { value: "3.60 / 4", label: "mean confidence in the baseline study" },
  { value: "6.40 / 10", label: "mean comprehension score" },
  {
    value: "No link",
    label: "between how sure learners felt and how well they scored",
  },
] as const;

export default async function HomePage() {
  const profile = await getCurrentProfile();

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 pt-12 pb-12 sm:px-6 sm:pt-20">
        <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          CSC 333 · LASU
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
          Understand the code{" "}
          <span className="text-accent">before you trust it.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
          Sage turns code an AI assistant gave you into a short quiz, shows you
          what it actually does, and builds practice around the concepts you
          keep missing.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {profile ? (
            <Link href="/practice" className="btn btn-primary">
              Continue
            </Link>
          ) : (
            <Link href="/consent" className="btn btn-primary">
              Read the notice and start
            </Link>
          )}
          <Link
            href={profile ? "/progress" : "/restore"}
            className="btn btn-secondary"
          >
            {profile ? "View progress" : "I have a recovery code"}
          </Link>
        </div>

        {profile ? (
          <p className="mt-4 text-xs text-muted">
            Signed in as{" "}
            <span className="font-mono text-foreground">
              {profile.participantCode}
            </span>
            . Keep your recovery code safe.
          </p>
        ) : (
          <p className="mt-4 text-xs text-muted">
            No name, email or matric number — just a participant code.
          </p>
        )}
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
        <h2 className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">
          Three ways in
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {MODES.map((mode) => (
            <article key={mode.name} className="card p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold">{mode.name}</h3>
                <span className="chip">{mode.phase}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted">
                {mode.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              The gap this is built around
            </h2>
            <p className="mt-4 leading-7 text-muted">
              In our baseline study, learners felt confident about code they
              could not reliably read. Confidence and accuracy did not move
              together. Sage makes that gap visible question by question, then
              uses it to decide what you should practise next.
            </p>
            <p className="mt-4 text-sm text-muted">
              Source: the CSC 333 baseline study of undergraduates who code.
            </p>
          </div>
          <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {STATS.map((stat) => (
              <div
                key={stat.value}
                className="rounded-2xl border border-border bg-background px-4 py-3"
              >
                <dt className="text-xs leading-5 text-muted">{stat.label}</dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Correctness is not a model&apos;s opinion.
        </h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted">
          The language model writes the questions and explanations. Running the
          code decides what is correct whenever an answer can be run.
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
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
              body: "If the true answer is not among the options, the question is regenerated or replaced from the practice bank. Other languages are accepted and clearly labelled unverified.",
            },
          ].map((item) => (
            <li key={item.step} className="card p-5">
              <span className="font-mono text-xs text-accent">{item.step}</span>
              <h3 className="mt-2 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="rounded-2xl border border-accent/30 bg-accent-soft p-6 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Before you start
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Read the study notice, say how often you use AI assistants, and
              get a participant code. It takes under a minute and stores no name
              or email.
            </p>
          </div>
          <div className="mt-5 shrink-0 sm:mt-0">
            <Link
              href={profile ? "/practice" : "/consent"}
              className="btn btn-primary"
            >
              {profile ? "Open practice" : "Read the notice"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
