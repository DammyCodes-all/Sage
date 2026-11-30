"use client";

/**
 * Client-side Python runner. Pyodide downloads on first Python use only,
 * runs inside a Web Worker, and every run has a 5-second timeout so an
 * infinite loop ends with a terminated worker instead of a frozen page.
 */

export type PythonResult =
  { ok: true; output: string } | { ok: false; error: string };

const RUN_TIMEOUT_MS = 5000;

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<
  number,
  { resolve: (result: PythonResult) => void; timer: number }
>();
const pendingTraces = new Map<
  number,
  { resolve: (result: TraceResult) => void; timer: number }
>();

export type TraceStep = { line: number; vars: Record<string, string> };
export type TraceResult =
  | { ok: true; steps: TraceStep[]; output: string }
  | { ok: false; error: string };

function spawn(onReady: () => void, onFail: (message: string) => void) {
  const fresh = new Worker(
    new URL("../workers/pyodide-worker.ts", import.meta.url),
  );

  fresh.onmessage = (
    event: MessageEvent<
      | { kind: "ready" }
      | { kind: "done"; id: number; ok: boolean; output: string }
      | {
          kind: "traced";
          id: number;
          ok: boolean;
          steps: TraceStep[];
          output: string;
        }
    >,
  ) => {
    const message = event.data;

    if (message.kind === "ready") {
      onReady();
      return;
    }

    if (message.kind === "traced") {
      const waiter = pendingTraces.get(message.id);
      if (!waiter) return;
      pendingTraces.delete(message.id);
      window.clearTimeout(waiter.timer);
      waiter.resolve(
        message.ok
          ? { ok: true, steps: message.steps, output: message.output }
          : { ok: false, error: message.output },
      );
      return;
    }

    if (message.id === -1) {
      onFail(message.output || "Python could not start.");
      return;
    }

    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    window.clearTimeout(waiter.timer);
    waiter.resolve(
      message.ok
        ? { ok: true, output: message.output }
        : { ok: false, error: message.output },
    );
  };

  fresh.onerror = () => {
    onFail("Python could not start. Check your connection and try again.");
  };

  fresh.postMessage({ kind: "load" });
  return fresh;
}

/** Download Pyodide if needed. Reports stages for a progress indicator. */
export function ensurePython(
  onStage?: (stage: "starting" | "downloading") => void,
): Promise<void> {
  if (worker) return Promise.resolve();

  onStage?.("starting");

  return new Promise((resolve, reject) => {
    const fresh = spawn(
      () => {
        worker = fresh;
        resolve();
      },
      (message) => {
        fresh.terminate();
        reject(new Error(message));
      },
    );
    onStage?.("downloading");
  });
}

export function runPython(code: string, stdin: string): Promise<PythonResult> {
  if (!worker) {
    return Promise.resolve({ ok: false, error: "Python is not loaded yet." });
  }

  const active = worker;
  const id = nextId++;

  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      pending.delete(id);
      // An infinite loop ends here: the worker is destroyed and rebuilt
      // lazily on the next run.
      active.terminate();
      worker = null;
      resolve({ ok: false, error: "Timed out after 5 seconds." });
    }, RUN_TIMEOUT_MS);

    pending.set(id, { resolve, timer });
    active.postMessage({ kind: "run", id, code, stdin });
  });
}

/** Variable-by-variable trace for Python, capped at 200 steps. */
export function tracePython(
  code: string,
  stdin: string,
): Promise<TraceResult> {
  if (!worker) {
    return Promise.resolve({ ok: false, error: "Python is not loaded yet." });
  }

  const active = worker;
  const id = nextId++;

  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      pendingTraces.delete(id);
      active.terminate();
      worker = null;
      resolve({ ok: false, error: "Timed out after 5 seconds." });
    }, RUN_TIMEOUT_MS);

    pendingTraces.set(id, { resolve, timer });
    active.postMessage({ kind: "trace", id, code, stdin });
  });
}

/** Compare two program outputs the way a learner would read them. */
export function normalizeOutput(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/^\n+/, "")
    .replace(/\s+$/, "");
}

export type Verdict = { keep: true; correctIndex: number } | { keep: false };

/**
 * Execution decides. The correct option is the one that equals the real
 * stdout. For bugs, the fixed program must also run, match its claimed
 * output, and differ from the buggy one, proving the bug is real.
 * With "last-line" scope the FULL claim must still match the FULL run;
 * the correct answer is then taken from its final line, so learners get
 * short options on long runs without losing verification.
 */
export async function verifyQuestion(question: {
  code: string;
  type: "output" | "bug";
  options: string[];
  stdin: string;
  harness: string;
  scope?: "full" | "last-line";
  claimedStdout: string;
  variantCode?: string | null;
  fixedCode: string | null;
  claimedFixedStdout: string | null;
}): Promise<Verdict> {
  const shown =
    question.variantCode && question.variantCode.trim() !== ""
      ? question.variantCode
      : question.code;
  const fullCode = question.harness
    ? `${shown}\n${question.harness}`
    : shown;
  const actual = await runPython(fullCode, question.stdin);

  // Timeouts and load failures are never quiz answers. Thrown errors are:
  // their message text counts as the run's output.
  if (!actual.ok) {
    if (
      actual.error.includes("Timed out") ||
      actual.error.includes("not loaded")
    ) {
      return { keep: false };
    }
  }
  const actualOutput = actual.ok ? actual.output : actual.error;

  if (
    normalizeOutput(actualOutput) !== normalizeOutput(question.claimedStdout)
  ) {
    return { keep: false };
  }

  const targetOutput =
    question.scope === "last-line"
      ? (normalizeOutput(actualOutput).split("\n").pop() ?? "")
      : actualOutput;

  const correctIndex = question.options.findIndex(
    (option) => normalizeOutput(option) === normalizeOutput(targetOutput),
  );

  if (correctIndex === -1) return { keep: false };

  if (question.type === "bug") {
    if (!question.fixedCode || question.claimedFixedStdout === null) {
      return { keep: false };
    }
    const fullFixed = question.harness
      ? `${question.fixedCode}\n${question.harness}`
      : question.fixedCode;
    const fixed = await runPython(fullFixed, question.stdin);
    if (!fixed.ok) {
      if (
        fixed.error.includes("Timed out") ||
        fixed.error.includes("not loaded")
      ) {
        return { keep: false };
      }
    }
    const fixedOutput = fixed.ok ? fixed.output : fixed.error;
    if (
      normalizeOutput(fixedOutput) !==
      normalizeOutput(question.claimedFixedStdout)
    ) {
      return { keep: false };
    }
    if (normalizeOutput(fixedOutput) === normalizeOutput(actualOutput)) {
      return { keep: false };
    }
  }

  return { keep: true, correctIndex };
}
