<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Sage project notes

Read `prod_spec.md` before changing product behaviour; it is the source of truth.

- Commands: `pnpm dev`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm db:generate`, `pnpm db:migrate`.
- Every question is tagged with a `ConceptId` from `src/lib/concepts.ts`. Never invent concept strings.
- Import `src/lib/db`, `src/lib/env` and `src/lib/participant.ts` only from server components or route handlers.
- The model writes questions; running the code decides correctness. Never mark a generated answer verified without a runner result.
- Learners are identified by the `sage_participant` cookie plus a recovery code. Never add names, emails or matric numbers to the schema.
- Mobile-first: verify screens at 360px wide.
- Learner-facing copy speaks to the learner, never about the app. No pipeline words (model, runner, harness, verified-as-process, baseline study) in UI strings; say what to do or what they are looking at. Run the humanize-writing passes on new copy: concrete words, varied rhythm, no AI tells, no significance inflation, no hedging. The Real run / Unverified honesty badges stay on quiz questions. Trace carries no badge; its panel says in plain words that the steps were written, not run. No `·`, no em dash or en dash anywhere in `src`.
- Design system: tokens in `src/app/globals.css`, primitives in `src/components/ui`, living docs in `DESIGN.md` + `/styleguide` (dev-only). Controls 6px radius, cards 14px, targets ≥40px tall, mono for code/measured values only.
- Do not start the lecturer side (spec section 13) without explicit approval.
