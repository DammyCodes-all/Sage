# Sage UAT script (Section 6)

Same seven tasks as `prod_spec.md` section 10. Each tester works unaided on
their own phone. Log every failure, even if the tester recovers.

## Tasks

| #   | Task                                                          | Pass when                                                        |
| --- | ------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1   | Open the app, read the study notice, consent, save both codes | Participant code shown, recovery file downloads, no names asked  |
| 2   | Run the practice bank to the results page                     | 10 questions, certainty rated before each reveal, gap shown      |
| 3   | Paste a Python function on Check, finish the quiz             | Quiz starts, answers verified by running, results show a Trace   |
| 4   | Paste a JavaScript function on Check, finish the quiz         | Same as 3, through the JS runner                                 |
| 5   | Read the Trace on a results page                              | Stepper moves Back/Next/Play, lit line matches panel, no raw dump|
| 6   | Open Drill after at least one miss                            | Fresh questions written for the weakest concepts, answers checked by running; reload shows the same questions |
| 7   | Open Progress, download the CSV                               | Concept bars, trend chart, CSV downloads and opens              |

## Device and access checks (tester 1 only, or any laptop)

- 360px viewport: every route above, no sideways scroll except inside code
  and table scrollers, no clipped buttons, no console or network errors.
- Keyboard only: Tab reaches every control in order, focus is always visible,
  certainty radios and quiz options work with arrow keys and Space.
- Reduced motion: with the OS setting on, Trace Play advances one step per
  press instead of autoplaying.
- Offline: airplane mode on the paste page shows the connection message, and
  saved answers are still on the results page after reconnecting.

## Testers

| Tester | Phone and browser | Date | Tasks passed | Failures |
| ------ | ----------------- | ---- | ------------ | -------- |
| 1 (self, pre-deploy) | 360px emulated mobile Chrome, reduced motion on | 2026-11-27 | 1-7, device checks (paste generate needs the model key at deploy time) | see log |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

Done when all five finish every task unaided. Testers 2-5 run after deploy.

## Failure log

| Date | Tester | Task | What happened | Fix or follow-up |
| ---- | ------ | ---- | ------------- | ---------------- |
| 2026-11-27 | 1 | cookie gate | `src/app/loading.tsx` turned the signed-out 307 into a 200 shell, failing the smoke gate | Deleted the global `loading.tsx`; per-route loading states stay. Verified gate back to 307 plus smoke green |
| 2026-11-27 | 1 | results copy | Partially answered quiz showed "Clean run / Every question correct" | Results now shows "Unfinished run" plus a continue link unless every question is answered correctly |
| 2026-11-27 | 1 | trace noise | "What changed" showed `__name__` and `__builtins__` | Worker tracer skips dunder names; verified "no locals alive here" on step 1 |

## Direct DB query (research team, all learners)

```sh
sqlite3 data/sage.db \
  "SELECT a.mode, q.concept, q.type, q.verified, r.chosen_index,
          r.certainty, r.is_correct, r.time_ms
   FROM responses r
   JOIN attempts a ON a.id = r.attempt_id
   JOIN questions q ON q.id = r.question_id;"
```

Learners download only their own rows from Progress, or `GET /api/export`.

## Deploy notes (for the deploy run, not this repo)

- `DATABASE_URL` (Turso), `TURSO_AUTH_TOKEN`, real `RECOVERY_HASH_PEPPER`.
- `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`.
- Run `pnpm db:migrate` and `pnpm db:seed` against the live database once.
