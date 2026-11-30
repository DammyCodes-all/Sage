# Sage

**Understand the code before you trust it.**

Sage is a mobile-first web app that helps learners check whether they understand code an AI assistant gave them. It quizzes them (**Check**), shows what the code actually does (**Trace**), and builds practice from the concepts they keep missing (**Drill**).

Built for the CSC 333 project _From Code Generation to Code Comprehension_ at Lagos State University. The full build plan lives in [`prod_spec.md`](./prod_spec.md).

## Why it exists

The baseline study found that learners were confident about code they could not reliably read: mean confidence was **3.60 / 4** against a mean comprehension score of **6.40 / 10**, and the two did not correlate. The weakest items were binary-search boundaries (40%), negative initialization (50%) and recursion (55%).

Sage acts on that. Every question asks for a certainty rating before the answer is revealed, and the results page shows the gap between how sure the learner felt and how often they were right.

## The design rule

> The language model writes the questions and explanations. Running the code decides what is correct whenever an answer can be run.

- **Python** runs in Pyodide inside a Web Worker.
- **JavaScript and TypeScript** run in a separate Web Worker with a 5-second timeout. TypeScript is stripped to JavaScript first.
- **Other languages** are accepted but every question is labelled **unverified**.

Generated questions are cached by a hash of the code and language, and anything that fails verification falls back to the practice bank so a learner never gets an empty quiz.

## Status

This repo is at **Phase 0 — foundation**.

- [x] Next.js 16 (App Router), TypeScript, Tailwind CSS
- [x] SQLite through Drizzle ORM with the data model from spec section 7
- [x] Consent screen, participant code, recovery code and restore flow
- [x] Shared concept list, language definitions and practice-bank types
- [x] Mobile-first shell, landing page and route structure
- [ ] Practice bank seed and quiz core — Phase 1
- [ ] Pyodide worker, `/api/generate` and verification — Phase 2
- [ ] JavaScript runner and unverified mode — Phase 3
- [ ] Trace, Drill and progress page — Phase 4

## Getting started

Requires Node 20+ and pnpm (the repo pins `pnpm@12`).

```bash
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The first visit goes through the study notice and consent; the SQLite file is created at `data/sage.db`.

If you change the schema, generate and apply a migration:

```bash
pnpm db:generate
pnpm db:migrate
```

### Environment variables

| Variable               | Required | Purpose                                                                         |
| ---------------------- | -------- | ------------------------------------------------------------------------------- |
| `DATABASE_URL`         | No       | SQLite URL. Defaults to `file:./data/sage.db`. Use a `libsql://` URL for Turso. |
| `TURSO_AUTH_TOKEN`     | No       | Only when `DATABASE_URL` points at Turso.                                       |
| `RECOVERY_HASH_PEPPER` | Prod     | Secret mixed into recovery-code hashes. Required when `NODE_ENV=production`.    |
| `GEMINI_API_KEY`       | Phase 2  | Server-only key for question generation. Never exposed to the browser.          |
| `GEMINI_MODEL`         | No       | Defaults to `gemini-2.5-flash`.                                                 |

### Scripts

| Command            | What it does                                         |
| ------------------ | ---------------------------------------------------- |
| `pnpm dev`         | Start the dev server                                 |
| `pnpm build`       | Production build                                     |
| `pnpm start`       | Serve the production build                           |
| `pnpm lint`        | ESLint                                               |
| `pnpm typecheck`   | `tsc --noEmit`                                       |
| `pnpm format`      | Prettier, including Tailwind class sorting           |
| `pnpm db:generate` | Generate SQL migrations from the Drizzle schema      |
| `pnpm db:migrate`  | Apply migrations                                     |
| `pnpm db:doctor`   | Show the database target and its schema state        |
| `pnpm db:seed`     | Load the practice bank (local file or Turso)         |
| `pnpm db:push`     | Push the schema directly (local prototyping only)    |
| `pnpm db:studio`   | Open Drizzle Studio                                  |
| `pnpm smoke`       | End-to-end identity check (needs `pnpm dev` running) |

## Project structure

```text
src/
  app/
    api/consent/        Create a participant, set the cookie, return recovery code
    api/restore/        Restore a participant from a recovery code
    consent/            Study notice + consent form + recovery-code screen
    restore/            Recovery-code entry
    practice/           Practice bank            (Phase 1)
    paste/              Paste code, Check/Trace  (Phase 2)
    drill/              Weak-concept practice    (Phase 4)
    progress/           Confidence gap over time (Phase 4)
  components/           Shell, study notice, copy button, placeholders
  data/practice-bank.ts Placeholder bank — replace with Appendix A items
  lib/
    db/schema.ts        Drizzle tables and relations
    db/index.ts         libsql client (local file or Turso)
    concepts.ts         The one fixed concept list
    languages.ts        Languages, runners, question types
    participant.ts      Codes, hashing, cookie helpers
    study.ts            Research-instrument constants
    env.ts              Server-only configuration
drizzle/                Generated SQL migrations (committed)
data/                   Local SQLite file (gitignored)
```

## Data model

| Table       | Columns                                                                                 |
| ----------- | --------------------------------------------------------------------------------------- |
| `profiles`  | id, participant_code, recovery_code_hash, level, course, ai_use_frequency, consented_at |
| `snippets`  | id, user_id, source, language, code, code_hash, created_at                              |
| `questions` | id, snippet_id, concept, type, prompt, options, correct_index, explanation, verified    |
| `attempts`  | id, user_id, mode, snippet_id, started_at, finished_at                                  |
| `responses` | id, attempt_id, question_id, chosen_index, certainty, is_correct, time_ms               |

Identity is deliberately minimal: a generated participant code in an httpOnly cookie, plus a recovery code whose SHA-256 hash (with a server-side pepper) is stored. No names, emails, matric numbers or passwords.

**Confidence gap** for an attempt = average certainty rescaled to 0–100% minus accuracy. A positive number means the learner felt surer than their answers justified.

## Concepts

Every question carries one tag from a single fixed list, so progress stays comparable across languages:

`loops`, `conditionals`, `boundary`, `initialization`, `recursion`, `strings`, `lists`, `objects`, `functions`, `scope`.

The list lives in [`src/lib/concepts.ts`](./src/lib/concepts.ts). Add a concept only by agreement — stored responses reference these ids.

## Practice bank

[`src/data/practice-bank.ts`](./src/data/practice-bank.ts) currently contains three clearly marked **placeholder** items covering boundary conditions, initialization and recursion. Replace them with the ten research items from Appendix A, plus the team-written JavaScript set, before the pilot. The seed file's shape is final; only the content changes.

## Before the pilot

- [ ] Replace the placeholder bank with the Appendix A items and the team-written JavaScript set.
- [ ] Confirm the four AI-use options and the level wording against the questionnaire (`src/lib/study.ts`).
- [ ] Add the approved ethics contact to the study notice (`src/components/study-notice.tsx`).
- [ ] Set a real `RECOVERY_HASH_PEPPER` and `GEMINI_API_KEY` in the deployment.
- [ ] Run `pnpm smoke`, then the user acceptance test script on a phone-sized viewport.

## Deploying

Local development needs no hosting or database account. For a public demo:

1. Create a Turso database: `turso db create sage`.
2. Copy `turso db show sage --url` into `DATABASE_URL` and `turso db tokens create sage` into `TURSO_AUTH_TOKEN`.
3. Set `RECOVERY_HASH_PEPPER` (for example `openssl rand -hex 32`) and `GEMINI_API_KEY` in Vercel.
4. Apply migrations against Turso: `pnpm db:migrate`.
5. Seed the practice bank into the same database: `pnpm db:seed`.
6. Deploy the repo to Vercel.

Vercel's filesystem is ephemeral, so production must use Turso; the local `file:` URL is for development only.

### "no such table: profiles" on a deployed server

The app is reaching a database that has no schema. Confirm the target, then
apply the migrations to that same database:

```bash
pnpm db:doctor   # prints the database target and any missing tables
pnpm db:migrate
pnpm db:seed     # first deploy only: loads the practice bank
```

`db:doctor` reads `.env` from the project directory. If pm2, systemd or another
manager supplies the environment instead, run the commands with the same
`DATABASE_URL` and `TURSO_AUTH_TOKEN` the service uses, then restart the app.
For pm2, `pm2 env <id>` prints the process environment.

If `DATABASE_URL` is a `file:` path, that file sits on the server's disk.
Replacing the app directory on a redeploy deletes it. Use a Turso URL unless the
server has a persistent volume.

## Roadmap

| Phase | What gets built                                                    | Done when                                                 |
| ----- | ------------------------------------------------------------------ | --------------------------------------------------------- |
| 0     | Repo, Next.js, SQLite + Drizzle, participant code                  | Consent screen and participant code work on a phone       |
| 1     | Practice bank seed, quiz UI, certainty rating, scoring, results    | A learner finishes the bank and sees their confidence gap |
| 2     | Pyodide worker, `/api/generate`, verification, fallback to bank    | A pasted Python function gives 3+ verified questions      |
| 3     | JavaScript runner, TypeScript stripping, unverified mode for Other | Pasted JavaScript is verified the same way as Python      |
| 4     | Python trace table, model walkthrough, Drill, progress page        | Drill builds a set from a learner's missed concepts       |
| 5     | Phone pass, error states, user acceptance test script              | Five testers finish every task without help               |
| 6     | Pilot with 25–35 LASU students who code                            | Responses exported and analysed                           |

If time runs short, cut in this order: animated trace, progress charts (keep a plain table), CSV export, Drill. Do not cut verification.

## Conventions

- Database access only from server components and route handlers. Never import `src/lib/db` or `src/lib/env` from a client component.
- The model API key stays on the server route. No `NEXT_PUBLIC_` secrets.
- Every database query is scoped to the participant code before it returns data.
- Mobile-first: check every screen at 360px wide.
- No names, emails or matric numbers in the schema or logs.
- Design system: import primitives from `src/components/ui`, never recreate a button or input with utilities. Tokens live in `src/app/globals.css`; documented in `DESIGN.md` with machine-readable frontmatter and `.impeccable/design.json`. Controls use 6px radius, cards 14px; interactive targets are at least 40px tall; mono is for code and measured values only. `/styleguide` is dev-only and 404s in production.
- Run `pnpm format`, `pnpm typecheck`, `pnpm lint` and `pnpm build` before opening a pull request.

---

CSC 333 · Lagos State University · Research prototype
