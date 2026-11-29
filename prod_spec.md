# Sage: Build Breakdown (v5)

Software build plan for the CSC 333 project, _From Code Generation to Code Comprehension_ (LASU).

## 1. The short version for your supervisor

Our study found that students use AI assistants heavily, mostly for debugging, and that their confidence did not track how well they could read code. The weakest areas were boundary conditions, initialization and recursion. The study could only measure this. Sage is the follow-up that acts on it.

A learner pastes code an AI gave them, in Python or JavaScript or TypeScript. Sage checks their understanding with a short quiz, walks through what the code does, and builds practice around the concepts they keep missing. We will test it with LASU undergraduates who code and report what happens.

## 2. What we are building

Sage is a mobile-friendly web app that helps someone understand code before they rely on it. It has three modes and works for any learner on their own.

| Mode  | What it does                                                                                    |
| ----- | ----------------------------------------------------------------------------------------------- |
| Check | Turns pasted code into a short quiz. The learner rates certainty before each answer is revealed |
| Trace | Explains the code step by step so the learner sees what actually happens                        |
| Drill | Builds a practice set from the concepts the learner has missed most                             |

Scope choices:

- Two languages, Python and JavaScript/TypeScript, both verified by actually running the code. The study found 30% of respondents used JavaScript or TypeScript as their main language, and the paper itself flagged a Python-only test as a limit.
- Any other language (Java, C++, PHP and so on) is accepted in a clearly labelled "unverified" mode, so nobody is turned away.
- Learners only. The lecturer side is a stretch goal (section 13) and is not part of the core build.

One design rule matters more than the rest. The language model writes the questions and explanations, but running the code decides what is correct whenever an answer can be run. Our own literature review cites work showing ChatGPT programming answers can be wrong, so the tool cannot trust a model for correctness.

## 3. How it follows from the research

| Finding in the paper                                                                                | What the software does about it                                                                                       |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Debugging was the most common AI use (17 of 20)                                                     | The main entry point is "paste the fix the AI gave you"                                                               |
| Weakest items: binary-search boundary (40%), negative initialization (50%), recursion (55%)         | Every question is tagged by concept. Drill mode and question generation favour boundary, initialization and recursion |
| Mean confidence 3.60/4 against mean score 6.40/10; baseline confidence and score had no correlation | Learners rate certainty before each reveal, and the results page shows the gap between confidence and accuracy        |
| Certainty averaged 3.37 on correct answers and 2.21 on incorrect ones                               | Per-question certainty is stored for every learner, giving a bigger version of that calibration view                  |
| 30% of respondents used JavaScript or TypeScript; the test was Python only                          | JavaScript and TypeScript are supported with the same verification                                                    |
| AI-use frequency had a negative but non-significant link with score (p = 0.0501)                    | Sign-up records self-reported AI use, so the same relationship can be checked again on new data                       |
| 10 items and KR-20 of 0.37                                                                          | The question bank grows and per-item stats are saved, so reliability can be recomputed                                |

## 4. Learner flow

1. Open the app, read the study notice and give consent. A participant code is created automatically and the learner is shown a recovery code to save.
2. Pick a mode: Check, Trace or Drill.
3. For Check and Trace, choose the language and paste up to about 60 lines of code.
4. In Check, answer each question and rate certainty from 1 (guessing) to 4 (very sure).
5. See the correct answer with an explanation. For Python, this includes a variable-by-variable trace table.
6. See an attempt summary: score, confidence against accuracy, and the concepts missed.
7. Open the progress page any time to see weak concepts and how the confidence gap changes over attempts.
8. Open Drill any time. It picks practice from the weakest concepts.

## 5. Requirements

### Functional

| ID  | Requirement                                                                                                                                       | Priority |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| F1  | Consent screen on first visit; each learner gets a generated participant code and a recovery code, with no name, matric number, email or password | Must     |
| F2  | Paste code (about 60 lines) and choose the language: Python, JavaScript/TypeScript, or Other                                                      | Must     |
| F3  | Generate 3 to 5 multiple-choice questions from the pasted code (output prediction and bug spotting)                                               | Must     |
| F4  | For Python and JavaScript/TypeScript, compute the correct answer by running the code in the browser                                               | Must     |
| F5  | For Other languages, generate questions marked "unverified" and show that label on every one                                                      | Must     |
| F6  | Preloaded practice bank: the ten research items, plus a JavaScript set written by the team                                                        | Must     |
| F7  | Certainty rating (1 to 4) captured before the answer is revealed                                                                                  | Must     |
| F8  | Feedback screen with the correct answer and explanation; trace table for Python                                                                   | Must     |
| F9  | Attempt summary with score and confidence gap                                                                                                     | Must     |
| F10 | Concept tag on every question from one shared concept list                                                                                        | Must     |
| F11 | Trace mode: step-by-step explanation of pasted code                                                                                               | Should   |
| F12 | Drill mode: practice set built from the learner's most-missed concepts                                                                            | Should   |
| F13 | Progress page: weak concepts and confidence gap over time, visible only to the learner                                                            | Should   |
| F14 | Self-reported AI-use question at sign-up (the same four options as the study)                                                                     | Should   |
| F15 | CSV export of responses for the research team, or a direct query on the database                                                                  | Could    |
| F16 | Animated step-through of code execution                                                                                                           | Could    |

### Non-functional

- Works on a phone browser first. Most respondents used phones, and the paper already recorded Android Chrome feedback.
- Code from learners runs only inside a browser Web Worker with a 5-second timeout, so infinite loops cannot freeze the page.
- The model API key lives only on the server route, never in the browser.
- No names, matric numbers or emails are stored with responses. Every database call goes through server routes that check the participant code, so learners only ever read their own data.
- The first screen loads in under three seconds on mobile data. The Python runtime loads only when someone picks Python.

### Out of scope for this version

Verified execution for compiled languages (Java, C++), an IDE or browser plugin, automatic grading of written explanations, proctoring, real-time features, any payment or subscription features, and the lecturer side (see section 13).

## 6. How it works

### Stack

| Layer              | Choice                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| App                | Next.js (App Router), TypeScript, Tailwind CSS, deployed on Vercel                                              |
| Database           | SQLite through Drizzle ORM. A plain local file while developing, Turso (hosted SQLite, free tier) once deployed |
| Identity           | No accounts. A generated participant code kept in a cookie, plus a recovery code the learner can save           |
| Running Python     | Pyodide (Python in WebAssembly) inside a Web Worker                                                             |
| Running JavaScript | A separate Web Worker with a timeout. TypeScript is stripped to JavaScript before running                       |
| Question writing   | One LLM API called from a Next.js route handler, using whichever provider you can get free credit for           |
| Charts             | Recharts for the progress page                                                                                  |

For the presentation you can run everything on your laptop with the local SQLite file, so no hosting or database account is needed. Deploying to Vercel with Turso is the same code with a different connection string.

Each language gets a small "runner" with the same interface: `run(code, input) -> result or error`. Adding a language later means writing one more runner, not changing the app.

### Scaling up later

The project is deliberately small. If it grows, the upgrade path is short: Drizzle lets you move from SQLite to Postgres by changing the driver and connection string, and real accounts (Auth.js, for example) can replace the participant code. Nothing in the app depends on either choice.

### Generating and verifying questions

1. The learner pastes code and picks a language. The browser sends it to `/api/generate`.
2. The model returns JSON with questions, four options each, its proposed correct option, an explanation, a concept tag and two or three test inputs.
3. For Python and JavaScript/TypeScript, the browser runs the original code on the test inputs through that language's runner. For output questions, the real result replaces the model's answer. If the real result is not among the options, the question is thrown out and regenerated.
4. For bug questions, the model also returns a fixed version of the code. The browser runs both versions on the test inputs. A question is kept only if at least one input gives different results, and that input becomes the correct answer.
5. For Other languages there is nothing to run, so questions are saved with `verified = false` and shown with an "unverified" label.
6. Anything that fails verification twice falls back to the practice bank so a learner is never left with an empty quiz.
7. Generated results are cached by a hash of the code and language, which saves API calls when many learners paste the same code.

Explain-the-code questions have no executable ground truth, so they come only from the practice bank or Trace mode, never from the generated quiz.

### Trace mode

For Python, the runner uses Python's built-in tracing hook to record variable values line by line, and the app shows them as a table next to the code. For JavaScript and other languages, Trace shows a model-written walkthrough with an "unverified" label. Say this plainly in the write-up. A real JavaScript tracer is a good future-work item, not part of this version.

### Drill mode

The app counts the learner's misses per concept, then writes a fresh set for the top three weak concepts: one short Python program per concept plus questions about it. Every fresh question is checked by running the code before it reaches the learner, exactly like pasted code; concepts with nothing proven fall back to bank questions. Drill stays Python-only, like the bank.

### Shape of the model response

```json
{
  "language": "python | javascript | other",
  "questions": [
    {
      "type": "output | bug",
      "concept": "boundary | initialization | recursion | ...",
      "prompt": "What does f(3) return?",
      "options": ["...", "...", "...", "..."],
      "proposed_correct": 2,
      "explanation": "...",
      "test_inputs": ["f(3)", "f(0)"],
      "fixed_code": "... (bug questions only)"
    }
  ]
}
```

## 7. Data model

| Table       | Columns                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------- |
| `profiles`  | id, participant_code, recovery_code_hash, level, course, ai_use_frequency, consented_at      |
| `snippets`  | id, user_id, source (pasted or bank), language, code, code_hash, created_at                  |
| `questions` | id, snippet_id, concept, type, prompt, options (jsonb), correct_index, explanation, verified |
| `attempts`  | id, user_id, mode (check, trace or drill), snippet_id, started_at, finished_at               |
| `responses` | id, attempt_id, question_id, chosen_index, certainty (1 to 4), is_correct, time_ms           |

Concepts live in one fixed list in the code (loops, conditionals, boundary, initialization, recursion, strings, lists and arrays, dictionaries and objects, functions, scope) so tags stay consistent across languages.

Confidence gap for an attempt is average certainty (rescaled to 0 to 100%) minus accuracy. A positive number means the learner felt surer than their answers justified.

## 8. Pages

| Route                  | Purpose                                          |
| ---------------------- | ------------------------------------------------ |
| `/`                    | Landing page and study notice                    |
| `/consent`             | Study notice and consent, runs on first visit    |
| `/practice`            | Run the practice bank                            |
| `/paste`               | Pick language, paste code, choose Check or Trace |
| `/quiz/[attemptId]`    | Question, certainty rating, feedback and trace   |
| `/results/[attemptId]` | Score, confidence gap and missed concepts        |
| `/drill`               | Practice built from weak concepts                |
| `/progress`            | Weak concepts and confidence gap over time       |

## 9. Build plan

About fourteen days, adjust to your deadline. The order matters more than the dates. Get a learner through the practice bank first, because that already gives a working system you can show.

| Phase                       | Days      | What gets built                                                                      | Done when                                                       |
| --------------------------- | --------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| 0 Setup                     | 1         | Repo, Vercel deploy, SQLite with Drizzle, participant code                           | Consent screen and participant code work on a phone             |
| 1 Quiz core                 | 2 to 4    | Practice bank seed, quiz UI, certainty rating, scoring, results page                 | A learner finishes the bank and sees their confidence gap       |
| 2 Python generate           | 5 to 8    | Pyodide worker, `/api/generate`, verification, fallback to bank                      | A pasted Python function gives three or more verified questions |
| 3 JavaScript and Other      | 9 to 10   | JavaScript runner, TypeScript stripping, "unverified" mode for Other                 | Pasted JavaScript is verified the same way as Python            |
| 4 Trace, Drill and Progress | 11 to 12  | Python trace table, model walkthrough for other languages, Drill mode, progress page | Drill builds a set from a learner's missed concepts             |
| 5 Polish and test           | 13 to 14  | Phone pass, error states, user acceptance test script                                | Five testers finish every task without help                     |
| 6 Pilot                     | 15 onward | Share with 25 to 35 LASU students who code                                           | Responses exported and analysed                                 |

### Splitting the work across five people

One person owns the generate-and-verify pipeline and the language runners, since it is the hardest part. One owns the quiz, results and Drill screens. One owns the progress page and data export. One writes and verifies at least twenty extra snippets in Python and in JavaScript, each with a tested answer, so the bank is bigger than ten. One runs testing, recruits pilot participants and drafts the new chapters. Everyone reviews each other's pull requests.

## 10. Evaluation

The pilot reuses the research instruments so the two parts of the project connect.

- Usability: the same three four-point ratings from the study (code readability, navigation, clarity) plus completion time.
- Task success: a user acceptance test where each tester completes the same tasks (sign up, practice quiz, paste Python, paste JavaScript, read a trace, run Drill, view progress) and failures are logged.
- Comprehension: score and per-concept accuracy, split by language, compared descriptively with the baseline mean of 6.40/10.
- Calibration: average certainty on correct answers against incorrect ones, and the confidence gap per learner.
- Verification quality: out of all generated questions, how many were kept and how many were thrown out. This number is a result in its own right.
- Optional if time allows: a short before and after set of parallel items. With a small sample this stays descriptive, with no causal claims.

State the limits plainly in the write-up: small convenience sample, short exposure, unproctored use, and unverified output for languages other than Python and JavaScript/TypeScript.

## 11. What changes in the paper

| Part                    | Change                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Abstract, 1.6, 3.5, 5.1 | Remove the lines saying no software was developed. Describe Sage and the pilot instead                            |
| Chapter 1               | Add an objective to design and implement the tool, and a matching research question                               |
| Chapter 2               | Add a short section on existing tools that help learners trace code, such as Python Tutor, and say what Sage adds |
| Chapter 3               | Keep the survey as the baseline study. Add system requirements, design and the iterative and incremental method   |
| Chapter 4               | Implementation, testing, pilot results and discussion                                                             |
| Chapter 5               | Summary, conclusion and recommendations covering both the study and the tool                                      |

## 12. Risks and what to cut

Model rate limits or cost: cache by code hash and language, and fall back to the practice bank. Pyodide is a few megabytes and slow on weak connections: load it only when someone picks Python and show a progress bar. Model returns unusable JSON: validate with a schema and retry once before falling back. A learner clears their browser data and loses their history: show the recovery code on first visit and let them re-enter it later.

If time runs short, cut in this order: animated trace, progress charts (keep a plain table), CSV export, Drill mode. Do not cut verification, and do not cut the JavaScript runner if you can avoid it. Verification is what makes the project defensible, and a second language is what makes it feel like a real product.

## 13. Stretch goal: lecturer side

Not part of the core build. Do not start any of this until Alameen says to.

If approved, it adds three things:

- Opt-in classes. A lecturer creates a class and gets a random join code (for example `K7P-4QX`). Students enter the code only if they want to join. A student sees a notice when joining ("Your lecturer can see combined results for this class") and can leave any time. Codes can be regenerated, and a student can be in more than one class.
- A class dashboard with totals only: accuracy per concept, confidence gap per concept, language split and attempts. No individual student's answers are shown, which stays consistent with the paper's no-names ethics approach.
- Assignments. A lecturer pastes a snippet or picks bank questions, previews the generated quiz and deletes any question they dislike, then publishes it with a title and optional due date. Students see it under "Assigned to you". Results appear per assignment as class totals.

Extra data model:

| Table           | Columns                                               |
| --------------- | ----------------------------------------------------- |
| `classes`       | id, name, join_code, owner_id, created_at             |
| `class_members` | class_id, user_id                                     |
| `assignments`   | id, class_id, title, snippet_id, due_at, published_at |

`profiles` also gains a `role` column (learner or lecturer), and the app would need real accounts at that point (Auth.js, for example), since a participant code is not enough to identify a lecturer. Extra pages: `/lecturer`, `/lecturer/class/[id]`, `/lecturer/class/[id]/assign` and a "Join a class" box on the home screen.

Estimated effort: about 3 to 4 extra days on top of the core plan.

## 14. Making it portfolio-ready

- Deploy a public demo with a "try without signing up" path.
- Keep the repo public with a README that opens with the problem and the confidence-gap finding.
- Write a short case study: the research result, the design rule (run the code, don't trust the model), and the verification numbers from the pilot.
- Add two screenshots of the results page and the progress page to the repo.

## 15. Start today

1. Create the Next.js, TypeScript and Tailwind repo and deploy the empty app to Vercel.
2. Set up SQLite with Drizzle, add the tables from section 7, and write the code that creates a participant code on first visit.
3. Convert the ten items in Appendix A into a seed JSON file with options, key, explanation and concept.
4. Build the quiz screen with the certainty rating and scoring against that seed file.
5. Build the results page with score and confidence gap.
6. Only then start on Pyodide, the JavaScript runner and the generate route.
