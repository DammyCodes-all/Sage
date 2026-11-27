# Sage Build Order

Single checklist for the full build. Tick items as they land. Source of truth
for behaviour is `prod_spec.md`; product constraints live in `PRODUCT.md`.

Team decisions logged here so they stick:

- Bank is Python-only (no JavaScript bank set). Pasted JS is still verified.
- Check auto-detects the language: the model names it, the matching runner verifies, the other runner retries once on total failure. No picker. TypeScript is sniffed for storage and labels.
- AI-use options match the baseline questionnaire exactly.
- Ethics contact still outstanding: notice stays generic with no names until one is confirmed.
- LLM key (`GEMINI_API_KEY`) comes later, just before Phase 2.
- No `·`, em dash or en dash anywhere in `src`.

## 0. Done

- [x] Repo, Next.js + TypeScript + Tailwind, SQLite via Drizzle
- [x] Participant code + recovery code, cookie gate, restore flow
- [x] Design system: tokens, 19 primitives, layout, styleguide (dev-only)
- [x] Landing, study notice, consent, restore, placeholder pages migrated
- [x] AI-use options set to paper wording
- [x] Separator cleanup across `src`
- [x] Public repo created, `main` pushed

## Waiting on humans (not code)

- [ ] Ethics contact confirmed (notice stays generic with no names until then)
- [x] `GEMINI_API_KEY` added, just before Generate work starts (`gemini-3.5-flash-lite`, verified cheapest live lite model)

## 1. Bank seed (do first, unblocks Phase 2)

Source: `FROM CODE GENERATION TO CODE COMPREHENSION.pdf` pp. 29-38 and
`Google_Form_Build_Guide.docx` (prompts + feedback text).

- [x] All 10 Appendix A items in `src/data/practice-bank.json` (code, 4 options, key, explanation, concept)
- [x] Answers re-checked by running each snippet
- [x] Seed script (`pnpm db:seed`) writes `snippets` + `questions` rows (`source=bank`, `verified=true`)
- [x] Placeholder items removed

Done when: `practices-bank.ts` holds exactly the 10 research items.

## 2. Quiz core (first working learner path)

- [x] `POST /api/attempts` (participant-scoped, mode + snippet)
- [x] `POST /api/responses` (validates certainty 1-4, computes `is_correct`)
- [x] `/practice` starts a bank attempt (off `ComingSoon`)
- [x] `/quiz/[attemptId]`: one question at a time, certainty before reveal, feedback + explanation
- [x] `/results/[attemptId]`: score, accuracy, avg certainty 0-100, confidence gap, missed concepts
- [x] Attempt summary math reviewed against spec (gap = avg certainty minus accuracy)

Done when: a learner finishes the bank and sees their confidence gap.

## 3. Generate + Python verify

Needs `GEMINI_API_KEY` before starting.

- [x] `/paste` form: language picker, 60-line box with counter, Check/Trace choice
- [x] `POST /api/generate`: model call, Zod-validated JSON, cache by `code_hash` + language
- [x] Pyodide worker, lazy-loaded on Python only, 5s timeout, load progress
- [x] Output questions: real output replaces model guess; discard if answer not in options, retry once
- [x] Bug questions: original vs fixed run, keep only on divergence
- [x] Fallback to bank so a learner never gets an empty quiz

Done when: a pasted Python function yields 3+ verified questions.

## 4. JavaScript + Other

- [x] JS worker with 5s timeout; TypeScript stripped before run
- [x] `toModelLanguage` used at the generate boundary (already in `src/lib/languages.ts`)
- [x] Pasted JS verified the same way as Python
- [x] `Other` stored `verified=false`, Unverified badge on every question

Done when: pasted JS verifies; Other is always labelled.

## 5. Trace, Drill, Progress

- [x] Trace: Python variable-by-variable table; JS/Other get a labelled model walkthrough
- [x] Drill: misses per concept, top 3 weak concepts, set from bank + verified questions, no model call unless empty
- [x] Progress: per-concept accuracy + confidence gap over attempts, learner-only queries
- [x] Charts via Recharts, or plain table if time runs short

Done when: Drill builds from a learner's misses; Progress shows weak concepts + trend.

## 6. Polish + deploy + test

- [x] 360px pass on every learner route, no console or network errors
- [x] Error/empty/loading states: failed generate, worker timeout, lost cookie, bad attempt ID (global `loading.tsx` removed: it turned the signed-out 307 into a 200 shell; per-route loading states stay)
- [x] Keyboard quiz flow, visible focus, contrast, reduced-motion respected
- [x] First screen under 3s on mobile data; Pyodide stays lazy
- [ ] Vercel + Turso envs (`DATABASE_URL`, `TURSO_AUTH_TOKEN`, real `RECOVERY_HASH_PEPPER`) — deferred, user deploys on their own
- [x] UAT script (sign up, practice quiz, paste Python, paste JS, read trace, run Drill, view progress) in `UAT.md`, self-pass done
- [ ] 5 testers unaided, failures logged — needs the deployed URL, runs after deploy
- [x] CSV export of responses (`GET /api/export` + Progress download), plus a documented direct DB query

Cut order if late: animated trace, progress charts, CSV, Drill. Never cut verification or the JS runner.

Done when: 5 testers finish every task unaided.

## 7. Pilot + write-up

- [ ] Recruit 25-35 LASU students who code; run unproctored
- [ ] Analyse vs baselines (6.40/10, 3.60/4, certainty 3.37 correct vs 2.21 incorrect, KR-20 0.37)
- [ ] Report verification keep/discard rate as its own result
- [ ] Paper: Ch. 1 objective/RQ, Ch. 2 tracer tools, Ch. 3 method, Ch. 4 results, Ch. 5 conclusions; state limits plainly
- [ ] Portfolio: public demo path, README problem-first, results + progress screenshots, verification case study

Done when: responses exported and analysed.

## Out of scope

Lecturer side (spec section 13). Do not start without explicit approval.
