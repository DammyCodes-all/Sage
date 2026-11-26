# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

LASU undergraduates who code, primarily CSC 333 students, using a phone browser. They already use AI assistants heavily — most often to debug — and need to know whether they can actually read the code they were given before they rely on it.

A secondary audience is the CSC 333 research team, which reads aggregate responses to evaluate comprehension, calibration and verification quality. Learners never see another learner's data, and there is no lecturer-facing product in this version.

## Product Purpose

Sage helps a learner understand a piece of code before trusting it. A learner pastes code an AI assistant gave them, answers a short quiz, rates how certain they are before each reveal, and sees the gap between how sure they felt and how well they actually did. Sage then traces the code and builds practice from the concepts they keep missing.

Success means a learner can predict and explain what the code does, and can see their own calibration honestly rather than relying on a feeling of confidence.

## Positioning

The language model writes the questions and explanations, but running the code decides what is correct whenever an answer can be run. For Python and JavaScript/TypeScript, the browser executes the code on test inputs and the real output replaces the model's guess. Questions whose true answer is not among the options are thrown out. Other languages are accepted, but every question is labelled unverified.

That mechanism — executed correctness plus a per-question confidence rating — is the part a neighbouring quiz app could not truthfully copy without also building the runners and the calibration record.

## Operating Context

- The learner arrives with code from an AI assistant, usually a fix or a short function of up to about 60 lines.
- Most use is on a phone. The first screen must load quickly on mobile data, and the Python runtime loads only when Python is chosen.
- Consent is read once at the start. The learner receives a participant code and a recovery code; the recovery code is the only way to restore history after clearing browser data or changing device.
- The study is voluntary and unproctored. Course grades are not affected by taking part or by score.
- The research team runs a pilot with roughly 25–35 LASU students who code, then analyses responses descriptively against the baseline study.

## Capabilities and Constraints

- Three learner modes: Check (quiz on pasted code), Trace (step-by-step explanation) and Drill (practice from missed concepts).
- Python and JavaScript/TypeScript are verified by execution; TypeScript is stripped to JavaScript before running. Any other language is accepted in a clearly labelled unverified mode. (Python verification is live via Pyodide; the JavaScript runner lands next, so pasted JS is marked unverified for now.)
- Code runs only in a browser Web Worker with a 5-second timeout. The model API key lives only on the server.
- Every question carries one concept tag from the fixed list in `src/lib/concepts.ts`: loops, conditionals, boundary, initialization, recursion, strings, lists and arrays, dictionaries and objects, functions, scope.
- Identity is a generated participant code in a cookie plus a recovery code. No names, emails, matric numbers or passwords are stored.
- Storage is SQLite through Drizzle: a local file in development, Turso in production.
- The practice bank holds the ten Appendix A research items, seeded via `pnpm db:seed` under a `SAGE-BANK` system profile (excluded from learner analyses). No JavaScript bank set, bank is Python-only by team decision.
- AI-use options match the baseline questionnaire exactly: Rarely (a few times a semester), Sometimes (about once or twice a month), Often (about once or twice a week), Very often (almost every time I code).
- Ethics contact is still outstanding; the notice stays generic (no names) until one is confirmed.
- The lecturer side is out of scope and must not be started without explicit approval.

## Brand Commitments

- The name is Sage. It is a CSC 333 research prototype at Lagos State University.
- The product speaks plainly about what it does and does not know. It never presents a model's answer as verified when it was not executed.
- Baseline statistics come from the CSC 333 study and must be attributed when shown. Do not invent testimonials, benchmarks or pilot results.

## Evidence on Hand

`prod_spec.md` is the source of truth. It records the baseline study findings that the product is built around:

- Mean confidence 3.60/4 against mean score 6.40/10, with no correlation between the two.
- Certainty averaged 3.37 on correct answers and 2.21 on incorrect ones.
- Weakest items: binary-search boundary (40%), negative initialization (50%), recursion (55%).
- Debugging was the most common AI use (17 of 20 respondents).
- 30% of respondents used JavaScript or TypeScript as their main language; the baseline test was Python only.
- 10 items with KR-20 of 0.37.

There are no real pilot results yet. The three practice-bank items are placeholders whose answers have been checked by running the code.

## Product Principles

1. **Execution decides correctness.** The model may propose, but a runner verifies whenever an answer can be run. Never mark a generated answer verified without a runner result.
2. **Make calibration visible.** Certainty is captured before the reveal, and the gap between confidence and accuracy is a first-class result, not a footnote.
3. **One concept vocabulary.** Every question is tagged from the shared list so drill and progress can compare like with like.
4. **Phone first, not phone tolerant.** Layouts, touch targets and load order are designed at 360px before they are checked on a desktop.
5. **Collect the minimum.** Participant code, answers and self-reported context only. No identity fields, no passwords, no third-party tracking.

## Accessibility & Inclusion

The known requirement is a usable phone browser experience; the baseline study recorded Android Chrome feedback. No formal accessibility standard has been agreed for the study, so the working target is WCAG 2.2 AA for learner screens, with keyboard access, visible focus, sufficient contrast and reduced-motion support. Treat that target as a design commitment to verify, not a compliance claim.
